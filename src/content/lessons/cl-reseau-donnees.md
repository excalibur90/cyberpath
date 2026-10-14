L'identité est le premier rempart dans le cloud, mais pas le seul. Le **réseau virtuel** limite ce qui est joignable, le **chiffrement** rend les données illisibles à qui les vole, et une bonne **gestion des secrets** évite que les mots de passe et les clés traînent dans le code. Ce module applique la **défense en profondeur** au cloud : si une couche cède, la suivante tient encore.

> [!IMPORTANT]
> Trois réflexes : ne rien exposer à Internet qui n'ait à l'être (bases de données et administration en **sous-réseau privé**), **chiffrer** au repos et en transit avec des clés que tu contrôles, et ne **jamais** écrire un secret dans le code ou dans une image.

## Le réseau virtuel : VPC et VNet

Un **VPC** (AWS, Google Cloud) ou un **VNet** (Azure) est un réseau privé isolé dans le cloud, avec sa plage d'adresses (par exemple `10.0.0.0/16`), découpée en **sous-réseaux**.

| Sous-réseau | Route vers Internet | On y place |
|---|---|---|
| **Public** | via une **passerelle Internet** (*Internet Gateway*) : joignable depuis Internet | répartiteur de charge, serveur web frontal |
| **Privé** | sortie seulement, via une **passerelle NAT** : injoignable depuis Internet | serveurs d'application, bases de données |
| **Isolé** | aucune | données les plus sensibles, sauvegardes |

```mermaid
flowchart LR
    I["Internet"] --> LB["Répartiteur de charge<br/>sous-réseau public"]
    LB --> APP["Serveurs d'application<br/>sous-réseau privé"]
    APP --> DB[("Base de données<br/>sous-réseau privé")]
    APP -- "sortie seulement" --> NAT["Passerelle NAT"] --> I
    ADM["Administrateur"] -. "Session Manager<br/>ou Azure Bastion" .-> APP
```

On répartit chaque niveau sur **plusieurs zones de disponibilité**. L'administration ne passe pas par un SSH ou un RDP ouvert sur Internet, mais par un **bastion managé** (AWS Systems Manager Session Manager, Azure Bastion), qui trace les sessions.

## Security groups, NACL et NSG

| | **Security group** (AWS) | **NACL** (AWS) | **NSG** (Azure) |
|---|---|---|---|
| S'applique à | une interface réseau (une instance) | un sous-réseau entier | une interface ou un sous-réseau |
| État | **avec état** : la réponse est autorisée automatiquement | **sans état** : il faut autoriser aussi le retour | avec état |
| Règles | autorisations seulement | autorisations **et refus**, évaluées par numéro croissant | autorisations et refus, par priorité |
| Usage typique | la règle fine de chaque service | un garde-fou grossier, par exemple bloquer une plage d'adresses | le filtrage principal sur Azure |

> [!TIP]
> Dans un security group, on peut désigner comme source **un autre security group** plutôt qu'une adresse IP : « la base accepte le port 5432 seulement depuis le groupe des serveurs d'application ». La règle reste juste même quand les adresses changent.

> [!WARNING]
> La règle la plus dangereuse est `0.0.0.0/0` sur un port d'administration (22 pour SSH, 3389 pour RDP) ou de base de données (3306, 5432, 1433, 27017). Des robots balaient tout Internet en permanence et testent ces ports en quelques minutes.

## Les endpoints privés

Par défaut, un serveur privé qui appelle un service du fournisseur (stockage, base managée, coffre de secrets) sort par la passerelle NAT et passe par les adresses publiques du service. Les **endpoints privés** gardent ce trafic à l'intérieur du réseau du fournisseur :

| Fournisseur | Mécanisme |
|---|---|
| AWS | **VPC endpoints** : *gateway* (S3, DynamoDB) ou *interface* (PrivateLink, pour les autres services) |
| Azure | **Private Endpoint** (Private Link), avec désactivation de l'accès public du service |

On peut ensuite exiger dans la politique du bucket ou du coffre que les accès arrivent **uniquement** par cet endpoint : même une clé volée devient inutilisable depuis l'extérieur.

## Chiffrer avec KMS et Key Vault

| Situation | Solution |
|---|---|
| **En transit** | TLS partout, y compris entre services internes ; refuser les connexions non chiffrées |
| **Au repos** | chiffrement des disques, du stockage objet et des bases, activé par défaut chez la plupart des fournisseurs |
| **Contrôle des clés** | clés gérées par le fournisseur, **clés gérées par le client** (CMK) dans KMS ou Key Vault, voire importées (BYOK) ou gardées hors du cloud (HYOK) |

Le **chiffrement par enveloppe** : chaque donnée est chiffrée par une **clé de données**, elle-même chiffrée par une **clé maîtresse** qui ne quitte jamais le KMS (ou un HSM). Avantages : on chiffre de gros volumes rapidement, et désactiver la clé maîtresse rend d'un coup toutes les données illisibles.

Avec une clé gérée par le client, la **politique de clé** devient un contrôle d'accès supplémentaire : pour lire un objet chiffré, il faut à la fois le droit de lire le bucket **et** le droit d'utiliser la clé (`kms:Decrypt`). On active aussi la **rotation** automatique et on journalise chaque usage de la clé.

## Gérer les secrets

Mots de passe de bases, clés d'API, certificats, jetons : ce sont des **secrets**. Ils n'ont rien à faire dans le code, les fichiers de configuration versionnés, les variables d'une image Docker ou les journaux.

| Outil | Fournisseur |
|---|---|
| **AWS Secrets Manager** (et Parameter Store) | AWS |
| **Azure Key Vault** | Azure |
| **Secret Manager** | Google Cloud |
| **HashiCorp Vault**, OpenBao | multicloud, sur site |

Bonnes pratiques : l'application lit le secret **au démarrage**, avec son identité (rôle, identité managée), et jamais avec un autre secret ; **rotation** automatique ; **secrets dynamiques** générés à la demande et de courte durée quand c'est possible ; analyse des dépôts (gitleaks, GitHub *secret scanning*) pour repérer ceux qui ont fui.

> [!NOTE]
> Supprimer un secret du dernier commit ne suffit pas : il reste dans l'**historique Git** et dans les copies du dépôt. Un secret qui a fui doit être **révoqué et remplacé**, pas seulement effacé.

## Buckets publics et fuites de données

Le stockage objet (S3, Azure Blob, Google Cloud Storage) est la source de fuites la plus médiatisée : un conteneur rendu public par erreur, et n'importe qui peut lister et télécharger son contenu.

| Garde-fou | Effet |
|---|---|
| **S3 Block Public Access** | interdit toute exposition publique, au niveau du compte ; activé par défaut sur les nouveaux buckets depuis 2023 |
| **Désactivation des ACL** | les droits ne passent plus que par des politiques, plus lisibles |
| Azure : **accès anonyme interdit** sur le compte de stockage | même effet pour Blob |
| **URL présignées** ou **jetons SAS** courts | partager un fichier précis, pour une durée limitée |
| **Amazon Macie**, Microsoft Purview | découvrir où se trouvent les données sensibles |

> [!EXAMPLE]
> En 2023, des chercheurs ont découvert qu'un jeton SAS publié par une équipe de recherche de Microsoft sur GitHub, censé partager des modèles d'IA, donnait en réalité accès à **38 To** de données internes, avec des droits d'écriture et une expiration lointaine. Un jeton de partage doit viser une ressource précise, en lecture seule, et expirer vite.

## À retenir

- **VPC/VNet** découpé en sous-réseaux **publics** (passerelle Internet) et **privés** (NAT en sortie) ; bases et administration en privé, plusieurs zones.
- **Security group** : avec état, autorisations seulement, par instance. **NACL** : sans état, autorisations et refus, par sous-réseau. **NSG** sur Azure.
- Jamais `0.0.0.0/0` sur un port d'administration ou de base ; administration par **bastion managé**.
- **Endpoints privés** : le trafic vers les services reste interne, et les accès peuvent être limités à l'endpoint.
- Chiffrement **en transit** (TLS) et **au repos** ; **chiffrement par enveloppe** ; clés gérées par le client et politique de clé.
- Secrets dans **Secrets Manager**, **Key Vault** ou **Vault**, lus avec l'identité de l'application ; un secret qui fuit se **révoque**.
- Stockage objet : **Block Public Access**, ACL désactivées, URL présignées et SAS **courts**.
