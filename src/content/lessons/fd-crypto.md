La cryptographie fait peur parce qu'elle repose sur des mathématiques. Bonne nouvelle : en tant que professionnel de la sécurité, on ne te demandera presque jamais de calculer quoi que ce soit. On te demandera de **choisir le bon outil** (chiffrer, hacher, signer), de **reconnaître une mauvaise configuration** et d'expliquer **pourquoi** elle est dangereuse.

> [!IMPORTANT]
> Règle numéro un : **on n'invente jamais sa propre cryptographie**. On utilise des algorithmes standards, dans des bibliothèques éprouvées, avec leurs paramètres recommandés. La quasi-totalité des failles cryptographiques réelles viennent d'une **mauvaise utilisation**, pas d'un algorithme cassé.

## Ce que la cryptographie garantit

| Propriété | Question | Outil |
|---|---|---|
| **Confidentialité** | personne d'autre ne peut lire ? | chiffrement (AES, ChaCha20) |
| **Intégrité** | le message n'a pas été modifié ? | hachage, HMAC, chiffrement authentifié |
| **Authenticité** | vient-il bien de l'expéditeur annoncé ? | HMAC (clé partagée), signature (clé privée) |
| **Non-répudiation** | l'expéditeur ne peut pas nier l'avoir envoyé ? | signature numérique uniquement |

> [!EXAMPLE]
> Un hachage SHA-256 publié à côté d'un fichier téléchargeable prouve que le fichier n'a pas été **abîmé**. Il ne prouve pas qu'il vient de l'éditeur : un attaquant qui remplace le fichier peut aussi remplacer le hachage. Seule une **signature** (vérifiable avec la clé publique de l'éditeur) prouve l'origine.

## Chiffrement symétrique : AES et ses modes

En chiffrement **symétrique**, la même clé chiffre et déchiffre. C'est très rapide : c'est ce qui chiffre tes disques, tes connexions TLS (une fois la clé établie) et tes sauvegardes. Le standard est **AES**, avec des clés de 128 ou 256 bits.

AES chiffre des blocs de 16 octets. Pour chiffrer un message plus long, il faut un **mode d'opération**, et c'est là que se cachent les erreurs :

| Mode | Principe | Verdict |
|---|---|---|
| **ECB** | chaque bloc chiffré indépendamment | **à proscrire** : deux blocs identiques donnent deux chiffrés identiques, les motifs restent visibles |
| **CBC** | chaque bloc est mélangé au chiffré précédent, avec un vecteur d'initialisation (IV) aléatoire | acceptable mais fragile : ne garantit pas l'intégrité, attaques par oracle de padding |
| **GCM** | mode compteur + étiquette d'authentification | **recommandé** : chiffrement **authentifié** (confidentialité + intégrité) |

```mermaid
flowchart TB
    subgraph ECB["ECB : les motifs restent"]
        direction TB
        A1["bloc « AAAA »"] --> B1["chiffré X"]
        A2["bloc « AAAA »"] --> B2["chiffré X (identique)"]
    end
    subgraph GCM["GCM : tout change"]
        direction TB
        C1["bloc « AAAA »"] --> D1["chiffré Q"]
        C2["bloc « AAAA »"] --> D2["chiffré R"]
        D1 & D2 --> T["+ étiquette d'intégrité du message"]
    end
    ECB ~~~ GCM
```

> [!WARNING]
> Avec GCM, un **nonce** (nombre utilisé une seule fois) ne doit **jamais** être réutilisé avec la même clé. Une seule réutilisation peut révéler le contenu et permettre de forger des messages. Les bibliothèques modernes s'en chargent : c'est une raison de plus de ne pas tout réécrire soi-même.

## Chiffrement asymétrique : RSA, Diffie-Hellman et courbes elliptiques

Le symétrique a un problème : **comment partager la clé** avec quelqu'un qu'on n'a jamais rencontré ? L'asymétrique le résout avec une **paire de clés** : une **clé publique** que tout le monde peut connaître, et une **clé privée** que seul le propriétaire garde.

| Usage | On utilise | Qui peut le faire |
|---|---|---|
| Chiffrer pour quelqu'un | sa clé **publique** | tout le monde |
| Déchiffrer | sa clé **privée** | lui seul |
| Signer | sa clé **privée** | lui seul |
| Vérifier une signature | sa clé **publique** | tout le monde |

| Algorithme | Sert à | Taille recommandée |
|---|---|---|
| **RSA** | chiffrer de petites données, signer | 3 072 bits (2 048 au minimum) |
| **Diffie-Hellman** (ECDHE) | **convenir d'une clé secrète** sur un canal public | courbe X25519 ou P-256 |
| **ECDSA, Ed25519** | signer | 256 bits (équivaut à RSA 3 072) |

Diffie-Hellman est l'idée la plus élégante de la discipline : deux personnes échangent des valeurs **en public** et obtiennent pourtant un secret commun que personne d'autre ne peut calculer.

```mermaid
sequenceDiagram
    participant A as Alice
    participant B as Bob
    Note over A,B: Paramètres publics connus de tous
    A->>B: A = g^a (a reste secret)
    B->>A: B = g^b (b reste secret)
    Note over A: calcule B^a = g^(ab)
    Note over B: calcule A^b = g^(ab)
    Note over A,B: Même secret, jamais transmis
```

En pratique, on combine tout : l'asymétrique pour **établir** une clé et **authentifier**, puis le symétrique pour **chiffrer** les données. C'est le principe de TLS.

> [!NOTE]
> Les ordinateurs quantiques pourraient un jour casser RSA et les courbes elliptiques. Des algorithmes **post-quantiques** sont standardisés depuis 2024 (ML-KEM, ML-DSA) et commencent à être déployés, souvent en mode hybride. L'ANSSI recommande d'anticiper cette transition dès maintenant pour les données qui doivent rester secrètes longtemps.

## Fonctions de hachage et HMAC

Une **fonction de hachage** transforme n'importe quelle donnée en une empreinte de taille fixe. Elle doit être :

- **à sens unique** : impossible de retrouver la donnée depuis l'empreinte ;
- **résistante aux collisions** : impossible de trouver deux données de même empreinte ;
- **sensible** : changer un seul bit change toute l'empreinte.

| Algorithme | Taille | Statut |
|---|---|---|
| MD5 | 128 bits | **cassé** (collisions faciles) : à éviter, sauf pour repérer des doublons |
| SHA-1 | 160 bits | **cassé** (collision pratique en 2017) |
| SHA-256, SHA-512 (SHA-2) | 256, 512 bits | recommandé |
| SHA-3 | variable | recommandé |

Un hachage seul ne prouve pas l'authenticité, puisque tout le monde peut le calculer. Le **HMAC** ajoute une **clé secrète** : seul celui qui connaît la clé peut produire l'empreinte correcte. On l'utilise pour signer des cookies, des jetons, des webhooks ou des requêtes d'API.

```python
import hmac, hashlib
signature = hmac.new(cle_secrete, message, hashlib.sha256).hexdigest()
# Comparer en temps constant pour éviter les attaques temporelles
hmac.compare_digest(signature, signature_recue)
```

## Stocker des mots de passe

C'est l'erreur cryptographique la plus fréquente dans les applications. Un mot de passe ne se **chiffre** pas (il faudrait garder la clé quelque part) : il se **hache**, mais pas avec n'importe quoi.

| Méthode | Problème |
|---|---|
| En clair | une fuite expose tout |
| Chiffré | la clé est sur le même serveur : une fuite expose tout |
| SHA-256 simple | une carte graphique teste des milliards de mots de passe par seconde ; tables arc-en-ciel |
| SHA-256 + sel | mieux, mais toujours beaucoup trop rapide à attaquer |
| **Argon2id, scrypt, bcrypt** | **lents par conception**, avec sel intégré : la bonne réponse |

Le **sel** est une valeur aléatoire, différente pour chaque utilisateur, ajoutée avant le hachage. Il garantit que deux utilisateurs ayant le même mot de passe n'ont pas la même empreinte, et rend inutiles les tables précalculées.

Les fonctions comme **Argon2id** (recommandée par l'OWASP), **scrypt** ou **bcrypt** sont volontairement **lentes et coûteuses en mémoire** : quelques dizaines de millisecondes pour un utilisateur qui se connecte, mais des années de calcul pour un attaquant qui doit en tester des milliards.

```text
$argon2id$v=19$m=19456,t=2,p=1$c2VsYWxlYXRvaXJl$Zm9vYmFy…
│         │    │                │                └ empreinte
│         │    │                └ sel (unique par utilisateur)
│         │    └ coût : mémoire, itérations, parallélisme
│         └ version
└ algorithme
```

## PKI : certificats, chaîne de confiance et révocation

La clé publique résout le partage de clé, mais pose une nouvelle question : **comment savoir que cette clé publique appartient bien à `banque.fr`** et pas à un attaquant ? C'est le rôle de la **PKI** (infrastructure à clés publiques) : une **autorité de certification** (AC) signe un **certificat** qui associe une clé publique à une identité.

```mermaid
flowchart TB
    R["AC racine<br/>(dans le magasin de confiance<br/>du navigateur ou du système)"] -->|"signe"| I["AC intermédiaire"]
    I -->|"signe"| L["Certificat du site<br/>banque.fr + clé publique<br/>valide jusqu'au 12/03"]
    L -.->|"présenté lors du handshake TLS"| N["Navigateur"]
    N -.->|"vérifie la chaîne jusqu'à une racine de confiance"| R
```

Le navigateur vérifie :

1. que le certificat couvre bien le **nom** visité (champ SAN) ;
2. qu'il est dans sa **période de validité** ;
3. que la **chaîne de signatures** remonte jusqu'à une AC racine de confiance ;
4. qu'il n'a pas été **révoqué**.

La **révocation** sert quand une clé privée est volée avant l'expiration du certificat. Deux mécanismes : les **CRL** (listes de certificats révoqués, téléchargées périodiquement) et **OCSP** (interrogation en temps réel, souvent « agrafée » par le serveur lui-même : *OCSP stapling*). Comme la révocation fonctionne mal en pratique, la tendance est aux certificats de **courte durée** : la durée maximale va passer progressivement à 47 jours d'ici 2029.

> [!WARNING]
> Une entreprise qui inspecte le trafic HTTPS installe sa propre AC racine sur tous les postes : son proxy peut alors présenter un certificat valide pour n'importe quel site. C'est légitime sur un parc géré et annoncé, mais c'est exactement la même technique qu'utiliserait un attaquant. **Ajouter une AC racine à un magasin de confiance est un acte de sécurité majeur.**

## Choisir le bon outil

| Besoin | Outil |
|---|---|
| Chiffrer un fichier, un disque, des données | AES-256-GCM (ou ChaCha20-Poly1305) |
| Établir une clé avec quelqu'un | ECDHE (X25519) |
| Prouver l'origine d'un document ou d'un logiciel | signature Ed25519, ECDSA ou RSA |
| Vérifier qu'un fichier n'a pas été altéré | SHA-256 |
| Authentifier un message entre deux systèmes qui partagent une clé | HMAC-SHA-256 |
| Stocker des mots de passe | Argon2id (ou bcrypt, scrypt) |
| Protéger un site web | TLS 1.3 avec un certificat d'une AC reconnue |

## À retenir

- Confidentialité → chiffrement ; intégrité → hachage ou HMAC ; authenticité → HMAC ou signature ; non-répudiation → signature seulement.
- **AES-GCM** oui, **ECB** jamais. Ne jamais réutiliser un nonce.
- Asymétrique : on **chiffre** avec la clé publique du destinataire, on **signe** avec sa propre clé privée.
- **Diffie-Hellman** crée un secret commun sans jamais le transmettre ; combiné à des clés éphémères, il assure la confidentialité persistante.
- MD5 et SHA-1 sont cassés ; SHA-256 est le choix par défaut.
- Mots de passe : **Argon2id, bcrypt ou scrypt**, avec un sel unique. Jamais de chiffrement, jamais de SHA-256 seul.
- PKI : nom, validité, chaîne jusqu'à une racine de confiance, révocation (CRL, OCSP).
