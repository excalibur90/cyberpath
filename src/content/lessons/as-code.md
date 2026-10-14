Le module Fondamentaux sur les applications web t'a montré les grandes attaques (injection, XSS, CSRF, IDOR). Ici, on se place **du côté du code** : reconnaître le motif fautif dans une fonction, comprendre **pourquoi** il est dangereux, et le corriger à la racine plutôt que de colmater un symptôme. C'est la compétence centrale d'une revue de code de sécurité.

> [!IMPORTANT]
> Quatre principes couvrent la majorité des cas : **ne jamais faire confiance aux entrées**, **séparer les données du code** (requêtes paramétrées, encodage), **refuser par défaut** (autorisation vérifiée côté serveur à chaque requête) et **ne pas réinventer la sécurité** (bibliothèques éprouvées pour les mots de passe, les sessions, la cryptographie).

## Le CWE Top 25

Le **CWE** (*Common Weakness Enumeration*, MITRE) est le catalogue des **faiblesses** logicielles, là où le CVE recense des **vulnérabilités** dans des produits précis. Le **CWE Top 25** classe chaque année les faiblesses les plus dangereuses, d'après les vulnérabilités réellement publiées. On y retrouve toujours :

| Faiblesse | Exemple de CWE |
|---|---|
| Injection de script (XSS) | CWE-79 |
| Écriture ou lecture hors limites de la mémoire | CWE-787, CWE-125 |
| Injection SQL | CWE-89 |
| Contrôle d'accès manquant ou défaillant | CWE-862, CWE-863 |
| Traversée de répertoire | CWE-22 |
| Injection de commande système | CWE-78 |
| Utilisation de mémoire libérée | CWE-416 |
| Téléversement de fichier dangereux | CWE-434 |
| Désérialisation de données non fiables | CWE-502 |

> [!TIP]
> Citer le CWE dans un constat de revue de code donne un vocabulaire commun avec les outils (qui l'affichent), les développeurs et les rapports d'audit. Les faiblesses mémoire (C, C++) expliquent pourquoi les agences de cybersécurité encouragent les langages **sûrs pour la mémoire** (Rust, Go, Java, C#…).

## Valider les entrées, encoder les sorties

| Principe | En pratique |
|---|---|
| **Valider en entrée** | par **liste d'autorisation** (format, type, longueur, valeurs permises), côté **serveur** ; une validation côté navigateur se contourne |
| **Encoder en sortie** | selon le **contexte** où la donnée est insérée : HTML, attribut, JavaScript, URL, CSS |
| **Utiliser le cadriciel** | React, Angular, les moteurs de gabarits modernes encodent par défaut ; les échappatoires (`dangerouslySetInnerHTML`, le filtre `safe`, `v-html`) sont des points à revoir |
| **Défense en profondeur** | une **CSP** stricte limite l'impact d'un XSS oublié |

La validation ne remplace pas l'encodage : un nom comme `O'Brien` est valide, mais doit quand même être inséré sans casser la requête ou la page.

## Les requêtes paramétrées

```python
# Fautif : la donnée devient du code SQL (CWE-89)
cur.execute(f"SELECT * FROM factures WHERE client = '{client_id}'")

# Correct : la requête et la donnée voyagent séparément
cur.execute("SELECT * FROM factures WHERE client = %s", (client_id,))
```

Le même principe vaut partout : **ne pas construire une commande en concaténant des chaînes**. Pour le système, passer une liste d'arguments sans interpréteur de commandes (`subprocess.run(["convert", fichier, "sortie.png"])` plutôt que `shell=True`) ; pour les chemins de fichiers, résoudre le chemin et vérifier qu'il reste dans le répertoire autorisé.

> [!WARNING]
> Un ORM protège des injections… tant qu'on n'utilise pas ses fonctions de requête brute avec une concaténation. Et un nom de **colonne** ou de **tri** ne peut pas être paramétré : on le choisit dans une liste d'autorisation.

## Mots de passe et sessions

| Sujet | Bonne pratique |
|---|---|
| **Stockage des mots de passe** | fonction de hachage **lente et salée** : **Argon2id** (recommandé), scrypt, bcrypt ; jamais MD5, SHA-1 ou SHA-256 seuls |
| **Politique** | longueur minimale (12 caractères ou plus), pas de règles de complexité absurdes, vérification contre les mots de passe compromis, MFA |
| **Identifiant de session** | aléatoire, long, **régénéré à la connexion** (contre la fixation de session), invalidé à la déconnexion |
| **Cookie de session** | attributs `HttpOnly`, `Secure`, `SameSite=Lax` ou `Strict` |
| **Messages** | identiques que le compte existe ou non, pour ne pas permettre l'énumération |
| **Tentatives** | limitation de débit et verrouillage progressif |

## La cryptographie dans le code

| Erreur fréquente | Correction |
|---|---|
| Algorithme maison ou obsolète (DES, RC4, MD5) | bibliothèque éprouvée (libsodium, la bibliothèque standard du langage) et algorithmes actuels : AES-GCM, ChaCha20-Poly1305 |
| Chiffrement sans authentification (AES-CBC seul, mode ECB) | chiffrement **authentifié** (AEAD) : AES-GCM |
| Vecteur d'initialisation fixe ou réutilisé | IV ou nonce aléatoire et unique à chaque chiffrement |
| `random()` pour un jeton ou une clé | générateur **cryptographique** (`secrets` en Python, `crypto.randomBytes` en Node.js) |
| Clé écrite dans le code | coffre de secrets ou KMS |
| Vérification TLS désactivée (`verify=False`) | ne jamais la désactiver, même « temporairement » |
| Comparaison de jetons avec `==` | comparaison à temps constant (`hmac.compare_digest`) |

## Erreurs et journalisation

- **Erreurs** : un message générique pour l'utilisateur, le détail (trace, requête SQL) seulement dans les journaux internes.
- **Journaliser** les événements de sécurité : connexions réussies et échouées, changements de droits, accès refusés, actions d'administration.
- **Ne jamais journaliser** mots de passe, jetons, numéros de carte ou données de santé.
- Neutraliser les retours à la ligne dans les données journalisées (**injection dans les journaux**, CWE-117).
- Échouer de façon **fermée** : en cas d'erreur pendant une vérification d'autorisation, on refuse.

## Mener une revue de code sécurité

Une revue efficace ne lit pas tout le code ligne à ligne. Elle suit les **données** et les **décisions de sécurité** :

| Étape | Questions |
|---|---|
| **Points d'entrée** | où arrivent les données externes ? (routes, formulaires, fichiers, en-têtes, messages) |
| **Puits dangereux** | où ces données atteignent-elles une requête SQL, une commande, un chemin, une page HTML, une désérialisation ? |
| **Contrôles** | l'authentification et l'**autorisation** sont-elles vérifiées sur chaque route ? côté serveur ? |
| **Secrets et configuration** | clés dans le code, mode débogage, CORS trop ouvert, vérification TLS désactivée ? |
| **Dépendances** | bibliothèques à jour, sans vulnérabilité connue ? |

```text
CONSTAT    Injection SQL dans la recherche de factures (CWE-89) — gravité élevée
EMPLACEMENT  api/factures.py, ligne 42, fonction rechercher()
DESCRIPTION  Le paramètre « client » de la requête HTTP est inséré par f-string dans la requête SQL.
RISQUE     Lecture de toutes les factures, voire modification de la base.
CORRECTION   Requête paramétrée : cur.execute("... WHERE client = %s", (client,)).
             Vérifier aussi que le client demandé est celui de la session (contrôle d'accès).
```

> [!EXAMPLE]
> Dans une revue, la route `GET /api/factures/<id>` récupère la facture par son identifiant et la renvoie. Elle vérifie bien que l'utilisateur est connecté, mais pas que la facture **lui appartient**. Aucun outil SAST ne le signale : le code est syntaxiquement irréprochable. C'est l'intérêt de la revue humaine, guidée par la question « qui a le droit de faire ça ? ».

## À retenir

- **CWE** : catalogue des faiblesses ; le **CWE Top 25** classe les plus dangereuses ; on le cite dans les constats.
- **Valider** les entrées par liste d'autorisation côté serveur, **encoder** les sorties selon le contexte, CSP en défense en profondeur.
- **Requêtes paramétrées** et arguments séparés : jamais de concaténation pour construire une commande.
- Mots de passe en **Argon2id**, sessions régénérées à la connexion, cookies `HttpOnly`, `Secure`, `SameSite`.
- Cryptographie : bibliothèques éprouvées, **chiffrement authentifié**, générateur aléatoire cryptographique, pas de clé dans le code.
- Erreurs génériques, journalisation des événements de sécurité **sans secrets**, échec fermé.
- Revue : suivre les **données** des points d'entrée aux puits dangereux, vérifier l'**autorisation**, rédiger des constats précis avec le CWE.
