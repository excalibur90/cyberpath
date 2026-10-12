Un analyste qui sait écrire un script de 30 lignes gagne des heures chaque semaine : extraire les adresses IP d'un journal, enrichir une liste d'indicateurs avec une API, comparer deux exports, générer un rapport. Python est le langage de référence pour ça : lisible, installé partout, avec une bibliothèque pour presque tout.

> [!IMPORTANT]
> L'objectif n'est pas de devenir développeur, mais d'**automatiser ce que tu ferais à la main**. Un bon script de sécurité est court, lisible, et fait une seule chose bien. À la fin de cette leçon, tu sauras écrire un petit outil complet : il lit un journal, extrait des indicateurs, les vérifie auprès d'une API et produit un résultat exploitable.

## Les structures de données utiles

| Structure | Syntaxe | Propriétés | Usage en sécurité |
|---|---|---|---|
| **Liste** | `[1, 2, 2]` | ordonnée, doublons permis | lignes d'un journal, résultats dans l'ordre |
| **Dictionnaire** | `{"ip": "1.2.3.4", "score": 90}` | associe des clés à des valeurs | un événement, une réponse d'API, des compteurs |
| **Ensemble** (*set*) | `{"1.2.3.4", "5.6.7.8"}` | sans doublons, test d'appartenance très rapide | IP uniques, liste de blocage |
| **Tuple** | `("1.2.3.4", 22)` | non modifiable | couples IP / port |

```python
from collections import Counter

ips = ["203.0.113.5", "198.51.100.7", "203.0.113.5", "203.0.113.5"]

uniques = set(ips)                    # {'203.0.113.5', '198.51.100.7'}
compte = Counter(ips)                 # Counter({'203.0.113.5': 3, '198.51.100.7': 1})
print(compte.most_common(1))          # [('203.0.113.5', 3)]

blocage = {"203.0.113.5", "192.0.2.66"}
a_bloquer = uniques & blocage         # intersection : {'203.0.113.5'}
```

> [!TIP]
> `Counter` et les ensembles sont les deux outils les plus rentables pour l'analyse de journaux. Tester si une IP est dans un ensemble de 100 000 éléments est quasi instantané ; dans une liste, il faut parcourir chaque élément.

## Lire des fichiers : texte, CSV et JSON

On ouvre toujours un fichier avec `with`, qui le referme automatiquement même en cas d'erreur, et on précise l'encodage.

```python
# Journal texte, ligne par ligne (sans tout charger en mémoire)
with open("auth.log", encoding="utf-8", errors="replace") as f:
    for ligne in f:
        if "Failed password" in ligne:
            print(ligne.strip())
```

```python
import csv

# Export CSV d'un SIEM ou d'un outil
with open("alertes.csv", newline="", encoding="utf-8") as f:
    for alerte in csv.DictReader(f):        # chaque ligne devient un dictionnaire
        if alerte["severite"] == "haute":
            print(alerte["date"], alerte["hote"])
```

```python
import json

with open("evenements.json", encoding="utf-8") as f:
    evenements = json.load(f)              # fichier → objets Python

with open("rapport.json", "w", encoding="utf-8") as f:
    json.dump({"total": len(evenements)}, f, indent=2, ensure_ascii=False)
```

Beaucoup d'outils produisent du **JSON Lines** (un objet JSON par ligne) : on le lit avec une boucle sur les lignes et `json.loads(ligne)` pour chacune.

## Les expressions régulières

Une **expression régulière** décrit un motif de texte. C'est l'outil idéal pour extraire des indicateurs (IP, domaines, empreintes, CVE) d'un texte non structuré.

| Motif | Signification | Exemple |
|---|---|---|
| `\d` | un chiffre | `\d{4}` : 2026 |
| `\w` | lettre, chiffre ou `_` | `\w+` : un mot |
| `\s` | espace, tabulation | |
| `.` | n'importe quel caractère (`\.` pour un vrai point) | |
| `+`, `*`, `?`, `{n,m}` | répétitions : 1 ou plus, 0 ou plus, 0 ou 1, de n à m | |
| `[a-f0-9]` | un caractère parmi | hexadécimal |
| `( )` | groupe capturé | |
| `\b` | frontière de mot | évite de couper au milieu d'un mot |

```python
import re

texte = open("rapport_cti.txt", encoding="utf-8").read()

ipv4  = re.findall(r"\b(?:\d{1,3}\.){3}\d{1,3}\b", texte)
sha256 = re.findall(r"\b[a-fA-F0-9]{64}\b", texte)
cves  = re.findall(r"CVE-\d{4}-\d{4,}", texte)

# Avec des groupes : extraire l'utilisateur et l'IP des échecs SSH
motif = re.compile(r"Failed password for (?:invalid user )?(\S+) from (\S+)")
for m in motif.finditer(open("auth.log").read()):
    utilisateur, ip = m.groups()
```

> [!WARNING]
> Le motif IPv4 ci-dessus accepte aussi `999.999.999.999`. Pour valider réellement une adresse, on passe le résultat au module standard : `ipaddress.ip_address(chaine)` lève une erreur si l'adresse est invalide, et `ip.is_private` dit si elle est interne. Utilise toujours des chaînes brutes `r"…"` pour les motifs, sinon les `\` sont interprétés par Python.

> [!NOTE]
> Les rapports de menace publient souvent des indicateurs « désarmés » pour éviter les clics accidentels : `hxxp://exemple[.]com`, `192.168.1[.]10`. Pense à les « réarmer » (`.replace("[.]", ".")`) avant de les rechercher, et à faire l'inverse dans tes propres rapports.

## Appeler une API REST avec requests

La plupart des services de sécurité offrent une **API REST** : on envoie une requête HTTP, on reçoit du JSON. La bibliothèque `requests` (`pip install requests`) rend cela très simple.

```python
import os
import requests

CLE = os.environ["ABUSEIPDB_KEY"]          # jamais écrite dans le code

def reputation(ip: str) -> int:
    r = requests.get(
        "https://api.abuseipdb.com/api/v2/check",
        headers={"Key": CLE, "Accept": "application/json"},
        params={"ipAddress": ip, "maxAgeInDays": 90},
        timeout=10,
    )
    r.raise_for_status()                    # erreur explicite si code 4xx ou 5xx
    return r.json()["data"]["abuseConfidenceScore"]
```

| Bonne pratique | Pourquoi |
|---|---|
| Toujours un `timeout` | sans lui, un service qui ne répond pas bloque ton script indéfiniment |
| `raise_for_status()` | ne pas traiter une page d'erreur comme un résultat |
| Respecter les **quotas** | les API gratuites limitent le nombre de requêtes ; un code **429** veut dire « ralentis » |
| Mettre en cache | ne pas interroger deux fois la même IP |
| Ne jamais désactiver la vérification TLS (`verify=False`) | sinon n'importe qui peut intercepter la clé d'API |

```mermaid
flowchart LR
    A["auth.log"] -->|"regex"| B["IP uniques<br/>(set)"]
    B -->|"requests + clé d'API"| C["Score de réputation<br/>par IP"]
    C -->|"filtre score ≥ 75"| D["rapport.csv<br/>IP à bloquer"]
```

> [!WARNING]
> Attention à ce que tu envoies : soumettre un fichier interne à un service public d'analyse (VirusTotal par exemple) le rend souvent **visible par d'autres abonnés**. Pour un document confidentiel ou une IP de ton propre réseau, vérifie d'abord la politique de ton organisation. Envoyer une empreinte (SHA-256) plutôt que le fichier est en général sans risque.

## Gérer les secrets

Une clé d'API dans le code finit tôt ou tard sur un dépôt Git, parfois public. Des robots parcourent GitHub en permanence pour les récupérer, en quelques minutes.

| À faire | À ne jamais faire |
|---|---|
| lire la clé depuis une **variable d'environnement** (`os.environ`) | écrire la clé dans le script |
| utiliser un fichier `.env` **ignoré par Git** (`.gitignore`) | passer la clé en argument de ligne de commande (visible dans `ps` et l'historique) |
| en entreprise, un coffre-fort de secrets (Vault, gestionnaire du cloud) | partager la clé par messagerie |
| révoquer et renouveler immédiatement une clé exposée | se contenter de supprimer le commit : l'historique la garde |

```bash
export ABUSEIPDB_KEY="…"      # Linux et macOS, pour la session en cours
python reputation.py auth.log
```

## Un outil propre avec argparse

`argparse` (bibliothèque standard) transforme un script en véritable outil en ligne de commande, avec aide intégrée et vérification des arguments.

```python
import argparse
import re
from collections import Counter
from pathlib import Path

def main() -> None:
    parser = argparse.ArgumentParser(description="Top des IP en échec SSH dans un journal.")
    parser.add_argument("journal", type=Path, help="chemin du fichier auth.log")
    parser.add_argument("-n", "--top", type=int, default=10, help="nombre d'IP à afficher (10 par défaut)")
    parser.add_argument("--seuil", type=int, default=5, help="nombre minimal d'échecs")
    args = parser.parse_args()

    motif = re.compile(r"Failed password .* from (\S+)")
    compte = Counter(
        m.group(1)
        for ligne in args.journal.open(encoding="utf-8", errors="replace")
        if (m := motif.search(ligne))
    )
    for ip, n in compte.most_common(args.top):
        if n >= args.seuil:
            print(f"{ip:<16} {n}")

if __name__ == "__main__":
    main()
```

```text
$ python top_ssh.py /var/log/auth.log --top 5 --seuil 20
203.0.113.45     1834
198.51.100.23     412
192.0.2.77         96
```

`python top_ssh.py -h` affiche automatiquement l'aide. Le bloc `if __name__ == "__main__":` permet aussi de réutiliser les fonctions du fichier dans un autre script sans lancer l'outil.

> [!TIP]
> Pour t'entraîner, reprends le lab [Force brute SSH dans auth.log](/labs/lab-ssh-bruteforce) et résous-le cette fois avec un script Python plutôt qu'avec `grep`. Puis ajoute une option `--csv` qui écrit le résultat dans un fichier.

## À retenir

- Listes pour l'ordre, dictionnaires pour les données structurées, **ensembles** pour l'unicité et les recherches rapides, **Counter** pour compter.
- Fichiers avec `with open(…, encoding="utf-8")` ; `csv.DictReader` ; `json.load` et `json.dump`.
- Regex en chaînes brutes `r"…"` ; valider les IP avec `ipaddress` ; réarmer les indicateurs `[.]`.
- `requests` : toujours un `timeout`, `raise_for_status()`, respect des quotas, jamais `verify=False`.
- Secrets dans des **variables d'environnement**, jamais dans le code ni dans Git ; une clé exposée se révoque.
- `argparse` pour un outil propre, `if __name__ == "__main__":` pour un code réutilisable.
