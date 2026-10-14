Le SIEM est l'outil central d'un SOC : il rassemble les journaux de toute l'entreprise, permet d'y chercher en quelques secondes et déclenche des alertes. Mais un SIEM ne détecte rien tout seul. Ce sont des **règles écrites par des humains** qui transforment des milliards d'événements en quelques dizaines d'alertes utiles. Savoir écrire, tester et régler ces règles, c'est l'**ingénierie de détection** : la compétence qui fait passer d'analyste N1 à N2.

> [!IMPORTANT]
> Une bonne détection est **précise** (peu de faux positifs), **robuste** (difficile à contourner en changeant un détail) et **documentée** (ce qu'elle détecte, ses faux positifs connus, la technique ATT&CK couverte). Une règle que personne ne comprend finit désactivée.

## L'architecture d'un SIEM

```mermaid
flowchart LR
    A["Sources<br/>Windows, Linux,<br/>proxy, cloud"] -->|"agents, syslog,<br/>API"| B["Collecte"]
    B --> C["Parsing et<br/>normalisation"]
    C --> D["Indexation<br/>et stockage"]
    D --> E["Recherche"]
    D --> F["Règles de<br/>corrélation"]
    F --> G["Alertes<br/>et tickets"]
```

| Étape | Rôle | Ce qui peut mal tourner |
|---|---|---|
| **Collecte** | agents (Splunk Universal Forwarder, Azure Monitor Agent, Elastic Agent), syslog, connecteurs API pour le cloud | une source arrête de remonter sans que personne ne le voie |
| **Parsing** | découper chaque événement brut en champs (IP, compte, code) | un champ mal extrait rend la règle aveugle |
| **Normalisation** | donner un nom commun aux champs (ECS, CIM, ASIM) | une règle écrite pour un nom de champ rate les autres sources |
| **Indexation et stockage** | rendre la recherche rapide, conserver selon la politique de rétention | le coût suit le volume : on hésite à tout collecter |

Les principaux SIEM du marché : **Splunk** (langage SPL), **Microsoft Sentinel** et Defender XDR (langage KQL), **Elastic Security** (KQL d'Elastic, EQL, ES|QL), **Google SecOps**, **QRadar**. SPL et KQL représentent l'essentiel des offres d'emploi : ce sont les deux langages de ce module.

> [!TIP]
> Vérifie régulièrement que chaque source **remonte encore**. Une règle simple qui alerte quand une source critique n'a envoyé aucun événement depuis une heure évite des semaines d'angle mort.

## SPL : le langage de Splunk

Une recherche SPL est une suite de commandes séparées par des pipes `|`. La première partie **filtre** les événements, les suivantes **transforment** les résultats.

```text
index=wineventlog EventCode=4625
| stats count AS echecs, dc(Account_Name) AS comptes BY src_ip
| where echecs > 20
| sort - echecs
```

Cette requête compte, pour chaque IP source, les échecs de connexion et le nombre de comptes distincts visés, garde les IP au-delà de 20 échecs et les trie.

| Commande | Rôle | Exemple |
|---|---|---|
| `index=… sourcetype=…` | choisir les données | `index=proxy sourcetype=squid` |
| `stats` | agréger | `stats count, dc(user) by src_ip` |
| `where` | filtrer sur un calcul | `where count > 20` |
| `eval` | créer un champ | `eval taille_mo = bytes / 1048576` |
| `table` | choisir les colonnes | `table _time, user, url` |
| `sort` | trier | `sort - count` |
| `timechart` | série temporelle | `timechart span=1h count by action` |
| `bin` | regrouper le temps en tranches | `bin _time span=10m` |

> [!WARNING]
> L'ordre des commandes compte. `… | where count > 20 | stats count by src_ip` ne renvoie rien : au moment du `where`, le champ `count` n'existe pas encore. Il est créé par `stats`, qui doit donc venir avant.

## KQL : le langage de Sentinel et Defender

KQL (*Kusto Query Language*) part d'une **table**, puis enchaîne les opérateurs avec `|`.

```text
SecurityEvent
| where TimeGenerated > ago(1h)
| where EventID == 4625
| summarize Echecs = count(), Comptes = dcount(TargetAccount) by IpAddress
| where Echecs > 20
| order by Echecs desc
```

| Opérateur | Rôle | Équivalent SPL |
|---|---|---|
| `where` | filtrer les lignes | recherche initiale, `where` |
| `project` | choisir les colonnes | `table` |
| `summarize … by` | agréger | `stats … by` |
| `extend` | ajouter une colonne calculée | `eval` |
| `order by` | trier | `sort` |
| `bin(TimeGenerated, 1h)` | tranches de temps | `bin _time span=1h` |
| `join` | croiser deux tables | `join` (à éviter en SPL, coûteux) |

Les tables à connaître : `SecurityEvent` (journaux Windows), `SigninLogs` (connexions Entra ID), `DeviceProcessEvents` et `DeviceNetworkEvents` (Defender for Endpoint), `OfficeActivity` (Microsoft 365).

```text
DeviceProcessEvents
| where FileName =~ "powershell.exe"
| where ProcessCommandLine has_any ("-enc", "-EncodedCommand")
| where InitiatingProcessFileName in~ ("winword.exe", "excel.exe", "outlook.exe")
| project Timestamp, DeviceName, AccountName, InitiatingProcessFileName, ProcessCommandLine
```

## Sigma : écrire une fois, détecter partout

**Sigma** est un format ouvert, en YAML, pour décrire une détection **indépendamment du SIEM**. Le dépôt SigmaHQ en partage plusieurs milliers. Une règle se convertit ensuite vers SPL, KQL ou Elastic avec **sigma-cli** (bibliothèque pySigma).

```yaml
title: PowerShell encodé lancé par une application Office
status: experimental
description: Détecte PowerShell avec une commande encodée, lancé par Word, Excel ou Outlook.
tags:
  - attack.execution
  - attack.t1059.001
logsource:
  product: windows
  category: process_creation
detection:
  parent:
    ParentImage|endswith:
      - '\winword.exe'
      - '\excel.exe'
      - '\outlook.exe'
  enfant:
    Image|endswith: '\powershell.exe'
    CommandLine|contains:
      - ' -enc'
      - ' -e '
      - ' -EncodedCommand'
  condition: parent and enfant
falsepositives:
  - Rares compléments Office légitimes
level: high
```

```text
sigma convert -t splunk -p sysmon regle.yml        # vers SPL, champs Sysmon
sigma convert -t kusto -p microsoft_xdr regle.yml  # vers KQL, tables Defender
```

Les blocs à connaître : **logsource** (quelles données), **detection** (sélections nommées et `condition` qui les combine), **falsepositives** et **level** (pour le tri), **tags** (lien avec ATT&CK).

> [!NOTE]
> La règle prévoit `-e`, `-enc` et `-EncodedCommand` : PowerShell accepte n'importe quelle abréviation non ambiguë d'un paramètre. Une règle qui ne cherche que `-EncodedCommand` se contourne en écrivant `-ec`. Penser aux variantes, c'est rendre une détection **robuste**.

## Corrélation et seuils

Une alerte sur un événement isolé est rarement suffisante. La **corrélation** relie plusieurs événements dans une fenêtre de temps :

| Logique | Exemple | Ce qu'elle détecte |
|---|---|---|
| **Seuil** | plus de 20 échecs par IP en 10 minutes | force brute |
| **Séquence** | échecs puis succès, même source, même compte | force brute **réussie** |
| **Comptage distinct** | une IP qui échoue sur plus de 30 comptes différents | pulvérisation de mots de passe |
| **Rareté** | premier lancement de ce binaire dans tout le parc | outil d'attaque déposé |
| **Écart à la normale** | un compte qui télécharge 10 fois plus que d'habitude | exfiltration |

```text
index=wineventlog (EventCode=4625 OR EventCode=4624) Logon_Type=10
| bin _time span=10m
| stats count(eval(EventCode=4625)) AS echecs,
        count(eval(EventCode=4624)) AS succes
        BY _time, src_ip, Account_Name
| where echecs >= 10 AND succes >= 1
```

> [!WARNING]
> Un seuil fixe se contourne toujours en restant juste en dessous : un essai par compte, une IP différente par essai, quelques tentatives par heure. On combine plusieurs agrégations (par IP, par compte, global) et du contexte (pays, user-agent, réputation).

## Régler les règles : le tuning

Une règle neuve produit presque toujours trop de faux positifs. Les régler est un travail continu :

- **exclure le plus étroitement possible** : ce compte, sur ce serveur, pour ce script ou ce hash, jamais « tous les comptes de service » ou « la nuit » ;
- **documenter** chaque exclusion (qui, pourquoi, jusqu'à quand) et la revoir régulièrement ;
- **ajouter du contexte** plutôt que supprimer : l'actif est-il critique ? l'utilisateur est-il administrateur ?
- **mesurer** chaque règle : volume d'alertes, taux de faux positifs, temps de traitement.

> [!EXAMPLE]
> La règle « PowerShell encodé » se déclenche chaque nuit pour l'outil de déploiement de logiciels. Mauvais réglage : exclure tout PowerShell entre 22 h et 6 h (un attaquant n'a plus qu'à agir la nuit). Bon réglage : exclure le compte `svc_deploy`, sur `SRV-DEPLOY01`, quand le parent est `C:\Program Files\DeployTool\agent.exe`.

Certains SOC adoptent l'**alerte fondée sur le risque** (*risk-based alerting*) : chaque observation suspecte ajoute un score à un utilisateur ou à une machine, et l'alerte part quand le score cumulé dépasse un seuil. Moins d'alertes, mais mieux étayées.

## Detection-as-code

```mermaid
flowchart LR
    A["Idée de détection<br/>(technique ATT&CK,<br/>rapport CTI)"] --> B["Règle écrite<br/>dans Git"]
    B --> C["Revue par<br/>un pair"]
    C --> D["Tests sur des journaux<br/>d'attaque rejoués"]
    D --> E["Déploiement<br/>automatique"]
    E --> F["Mesure : volume,<br/>faux positifs"]
    F -->|"réglage"| B
```

Les règles sont gérées **comme du code** : un dépôt Git, une revue avant chaque changement, des tests automatiques (des journaux d'attaque rejoués doivent déclencher la règle, des journaux normaux ne doivent pas), un déploiement automatique vers le SIEM et un historique complet. Des outils comme **Atomic Red Team** permettent de rejouer des techniques ATT&CK pour vérifier qu'une règle les voit vraiment.

> [!TIP]
> Le lab [Chasse dans le SIEM](/labs/lab-siem-hunt) te fait écrire de vraies requêtes, exécutées sur les journaux d'une attaque : démêler le bruit, repérer un compte volé et suivre son déplacement.

## À retenir

- Un SIEM **collecte, analyse, normalise, indexe** et alerte ; il ne détecte que ce que les règles décrivent.
- **SPL** : `index=… | stats count by … | where … | sort`. L'ordre des commandes compte.
- **KQL** : `Table | where | summarize … by | project | order by`. Tables clés : `SecurityEvent`, `SigninLogs`, `DeviceProcessEvents`.
- **Sigma** : une détection en YAML, convertible vers chaque SIEM avec sigma-cli ; logsource, detection, condition, tags ATT&CK.
- **Corrélation** : seuils, séquences, comptages distincts, rareté. Un seuil fixe se contourne.
- **Tuning** : exclusions étroites et documentées, contexte plutôt que suppression, mesures par règle.
- **Detection-as-code** : Git, revue, tests sur des attaques rejouées, déploiement automatique.
