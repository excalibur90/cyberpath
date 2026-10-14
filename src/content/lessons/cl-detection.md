Dans un compte cloud, chaque action passe par une **API** : créer une machine, lire un fichier, attribuer un rôle, supprimer un journal. Bonne nouvelle pour le défenseur : chacune de ces actions peut être **enregistrée**. Mauvaise nouvelle : un attaquant qui possède une identité valide agit avec les mêmes API qu'un administrateur, depuis n'importe où, et en quelques minutes. La détection cloud consiste donc à **collecter les bons journaux**, à **repérer les usages anormaux d'identités** et à **réagir vite**.

> [!IMPORTANT]
> Avant de détecter quoi que ce soit, il faut que les journaux **existent**, soient **centralisés** hors de portée d'un administrateur compromis, et **conservés** assez longtemps. Beaucoup d'enquêtes cloud échouent simplement parce que la journalisation n'était pas activée.

## AWS CloudTrail

**CloudTrail** enregistre les appels d'API d'un compte AWS.

| Type d'événement | Contenu | Par défaut |
|---|---|---|
| **Événements de gestion** | actions sur la configuration : `CreateUser`, `RunInstances`, `PutBucketPolicy`, `ConsoleLogin` | consultables 90 jours dans l'historique |
| **Événements de données** | actions sur les données : `GetObject` sur S3, `Invoke` sur Lambda | **désactivés** (volumineux et payants) |
| **Événements d'activité réseau** | appels passant par les VPC endpoints | désactivés |

Pour conserver au-delà de 90 jours et protéger les journaux, on crée un **trail d'organisation** qui écrit dans un bucket d'un **compte de journalisation séparé**, avec **validation d'intégrité** des fichiers.

```json
{
  "eventTime": "2026-10-14T03:12:44Z",
  "eventSource": "iam.amazonaws.com",
  "eventName": "CreateAccessKey",
  "awsRegion": "us-east-1",
  "sourceIPAddress": "198.51.100.23",
  "userAgent": "aws-cli/2.15.0 Python/3.11",
  "userIdentity": {
    "type": "IAMUser",
    "arn": "arn:aws:iam::111122223333:user/dev-julie",
    "accessKeyId": "AKIAEXAMPLEKEY123456"
  },
  "requestParameters": { "userName": "admin-backup" }
}
```

Lecture : à 3 h du matin, la clé de `dev-julie`, utilisée depuis une adresse jamais vue dans l'entreprise, avec l'outil en ligne de commande, crée une clé d'accès pour **un autre utilisateur**, `admin-backup`. C'est un mécanisme de **persistance** typique.

Autres sources AWS : **VPC Flow Logs** (flux réseau), journaux d'accès S3, **Route 53 Resolver** (requêtes DNS), CloudWatch (journaux applicatifs).

## Les journaux Azure et Entra ID

| Journal | Contenu | Conservation par défaut |
|---|---|---|
| **Journal d'activité** (Activity log) | opérations sur les ressources Azure (création, suppression, attribution de rôle) | 90 jours |
| **Journaux de connexion Entra ID** | chaque authentification : utilisateur, application, IP, pays, MFA, résultat, accès conditionnel appliqué | 30 jours (licence P1/P2) |
| **Journaux d'audit Entra ID** | modifications de l'annuaire : utilisateurs, groupes, rôles, applications, consentements | 30 jours |
| **Journaux de ressources** | activité interne d'un service (lectures dans un Key Vault, requêtes SQL) | à activer via les **paramètres de diagnostic** |

On les envoie dans un **espace de travail Log Analytics**, interrogé en **KQL** :

```text
SigninLogs
| where TimeGenerated > ago(1d)
| where ResultType == "0"
| summarize pays = dcount(Location), liste = make_set(Location) by UserPrincipalName
| where pays > 1
```

Cette requête liste les comptes qui se sont connectés avec succès depuis plusieurs pays en une journée : piste classique de vol de session ou d'identifiants.

## Les services de détection

| Service | Rôle |
|---|---|
| **Amazon GuardDuty** | détection de menaces à partir de CloudTrail, des flux VPC et du DNS, sans agent ; produit des *findings* typés |
| **AWS Security Hub** | agrège les alertes et les écarts de conformité de tout le compte ou de l'organisation |
| **Microsoft Defender for Cloud** | posture (score de sécurité, recommandations) **et** protection des charges : plans Defender pour serveurs, stockage, bases, conteneurs |
| **Microsoft Sentinel** | **SIEM et SOAR** cloud, sur Log Analytics : règles analytiques en KQL, incidents, *playbooks* d'automatisation |

Exemples de *findings* GuardDuty : `UnauthorizedAccess:IAMUser/InstanceCredentialExfiltration.OutsideAWS` (identifiants d'une instance utilisés hors d'AWS), `CryptoCurrency:EC2/BitcoinTool.B!DNS` (instance qui contacte un pool de minage), `Stealth:IAMUser/CloudTrailLoggingDisabled` (journalisation arrêtée).

## Les scénarios classiques à détecter

| Scénario | Événements à surveiller |
|---|---|
| **Effacement des traces** | `StopLogging`, `DeleteTrail`, `UpdateTrail`, suppression des paramètres de diagnostic Azure |
| **Clé volée** | appels depuis une IP, un pays ou un outil inhabituels ; `GetCallerIdentity` (l'attaquant vérifie à qui appartient la clé) |
| **Persistance** | `CreateUser`, `CreateAccessKey` pour un autre utilisateur, `CreateLoginProfile`, modification d'une politique de confiance ; nouvelle application ou nouveau secret d'application dans Entra ID |
| **Élévation** | `AttachUserPolicy`, `PutRolePolicy`, attribution du rôle Owner ou Administrateur général |
| **Minage** | `RunInstances` de grosses instances GPU, souvent dans une région jamais utilisée ; alerte de budget |
| **Exfiltration** | `PutBucketPolicy` rendant un bucket public, `GetObject` massifs, partage d'un instantané de disque (`ModifySnapshotAttribute`) avec un compte externe |
| **Compte racine** | toute utilisation du compte racine AWS (`userIdentity.type = Root`) |

> [!TIP]
> Le champ `userAgent` trahit souvent l'outil de l'attaquant (une bibliothèque Python, un outil offensif connu, une version de CLI jamais vue dans l'entreprise). Et une série d'appels en échec `AccessDenied` sur des services variés révèle quelqu'un qui **explore les droits** d'une clé volée.

## La réponse à incident cloud

Les phases restent celles du NIST SP 800-61 (préparation, détection et analyse, endiguement, éradication, reprise, retour d'expérience), mais les gestes changent :

| Phase | Gestes cloud |
|---|---|
| **Préparation** | journalisation centralisée, rôle d'investigation prêt dans chaque compte, contacts du support du fournisseur, procédures écrites |
| **Endiguement** | **désactiver** la clé d'accès ; révoquer les sessions actives du rôle (politique de refus sur les jetons émis avant une date) ; sur Entra ID, **révoquer les sessions** et désactiver le compte ; isoler une instance avec un security group sans règle |
| **Préservation des preuves** | **instantané** des disques, copie de la mémoire si possible, export des journaux, étiquetage des ressources ; ne pas supprimer l'instance compromise |
| **Éradication** | chercher **toute** la persistance : utilisateurs, clés, rôles, politiques de confiance, fonctions Lambda, applications Entra ID, règles de transfert de messagerie |
| **Reprise** | redéployer depuis une source saine (Infrastructure as Code), faire tourner les secrets exposés, surveiller de près |

> [!WARNING]
> Changer le mot de passe d'un utilisateur IAM **ne révoque pas** ses clés d'accès, et sur Entra ID les jetons déjà émis restent valides jusqu'à leur expiration si on ne **révoque pas les sessions**. L'endiguement doit viser les identifiants réellement utilisés par l'attaquant.

## À retenir

- **CloudTrail** : événements de **gestion** (par défaut) et de **données** (à activer) ; trail d'organisation vers un compte de journalisation séparé.
- Champs clés : `eventName`, `userIdentity`, `sourceIPAddress`, `userAgent`, `errorCode`, `requestParameters`.
- Azure : **journal d'activité**, **connexions** et **audit** Entra ID, **paramètres de diagnostic**, Log Analytics et **KQL**.
- **GuardDuty** (menaces AWS), **Security Hub** (agrégation), **Defender for Cloud** (posture et protection), **Sentinel** (SIEM et SOAR).
- À détecter : arrêt des journaux, clé utilisée d'ailleurs, persistance, élévation, minage, exfiltration, usage du compte racine.
- Réponse : désactiver et **révoquer les sessions**, préserver par **instantanés**, traquer **toute** la persistance, redéployer depuis l'IaC.
