Dans un centre de données, un attaquant doit d'abord franchir le réseau. Dans le cloud, une **identité** suffit : une clé d'accès volée ou un compte sans MFA ouvre directement les API qui créent, lisent et suppriment tout. C'est pourquoi on dit que **l'identité est le nouveau périmètre**. Ce module couvre AWS IAM et Microsoft Entra ID, les deux systèmes les plus répandus, et la façon d'y appliquer le moindre privilège.

> [!IMPORTANT]
> Trois règles couvrent l'essentiel : **MFA partout** pour les humains, **pas de clés d'accès longues** (des rôles et des identifiants temporaires à la place), et **le moindre privilège**, vérifié régulièrement avec des outils plutôt qu'à l'œil.

## AWS IAM : les briques

| Brique | Rôle |
|---|---|
| **Utilisateur IAM** | identité durable, avec mot de passe et/ou clés d'accès ; à éviter pour les humains au profit de l'authentification centralisée (IAM Identity Center) |
| **Groupe** | ensemble d'utilisateurs qui partagent des politiques |
| **Rôle** | identité **sans identifiants permanents**, endossée temporairement par un humain, un service ou une autre application |
| **Politique** | document JSON qui autorise ou refuse des actions |

## Lire une politique IAM

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "LectureRapports",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:ListBucket"],
      "Resource": ["arn:aws:s3:::rapports-finance", "arn:aws:s3:::rapports-finance/*"],
      "Condition": { "IpAddress": { "aws:SourceIp": "203.0.113.0/24" } }
    }
  ]
}
```

| Élément | Sens |
|---|---|
| **Effect** | `Allow` ou `Deny` |
| **Action** | les appels d'API concernés (`service:Action`) ; `*` veut dire tout |
| **Resource** | les ressources visées, désignées par leur ARN |
| **Condition** | les circonstances : adresse IP source, MFA présent, région, étiquettes… |
| **Principal** | qui est concerné ; présent dans les politiques **de ressource** (bucket, clé KMS, rôle) |

La logique d'évaluation est simple et se retient en une ligne : **un refus explicite l'emporte toujours, puis il faut une autorisation explicite, sinon c'est refusé**.

```mermaid
flowchart LR
    A["Requête"] --> B{"Un Deny<br/>explicite ?"}
    B -- oui --> R["Refusé"]
    B -- non --> C{"Un Allow<br/>explicite ?"}
    C -- non --> R
    C -- oui --> OK["Autorisé"]
```

Au niveau de l'organisation, les **SCP** (*Service Control Policies*) fixent un plafond que même un administrateur d'un compte ne peut dépasser, par exemple « interdit de désactiver CloudTrail » ou « interdit hors des régions européennes ». Les **permission boundaries** jouent le même rôle pour une identité.

## Les rôles et AssumeRole

Un rôle a deux politiques : la **politique de confiance** (*trust policy*) dit **qui** peut l'endosser, les politiques de permissions disent **ce qu'il** permet. L'appel `sts:AssumeRole` renvoie des identifiants **temporaires** (de 15 minutes à 12 heures).

| Usage | Exemple |
|---|---|
| Accès d'un humain | un ingénieur se connecte via l'annuaire de l'entreprise et endosse le rôle « lecture seule production » |
| Service AWS | une machine EC2 ou une fonction Lambda reçoit un rôle, sans aucune clé stockée |
| Accès entre comptes | le compte de sécurité endosse un rôle d'audit dans chaque compte de l'organisation |

> [!WARNING]
> Une machine EC2 obtient les identifiants de son rôle via le **service de métadonnées** (IMDS, à l'adresse `169.254.169.254`). Une faille SSRF dans l'application peut les lui faire révéler : c'est le scénario Capital One. **IMDSv2**, qui exige un jeton de session, bloque la plupart de ces attaques et doit être imposé.

## Microsoft Entra ID et le RBAC Azure

**Entra ID** (anciennement Azure AD) est l'annuaire d'identité de Microsoft 365 et d'Azure. Deux systèmes de rôles coexistent, souvent confondus :

| Système | Portée | Exemples de rôles |
|---|---|---|
| **Rôles Entra ID** | l'annuaire : utilisateurs, applications, Microsoft 365 | Administrateur général, Administrateur des utilisateurs, Administrateur d'applications |
| **RBAC Azure** | les ressources Azure | **Owner** (tout, y compris donner des droits), **Contributor** (tout sauf les droits), **Reader**, **User Access Administrator** |

Le RBAC Azure s'applique à une **portée** qui hérite vers le bas : groupe d'administration → abonnement → groupe de ressources → ressource. Un rôle Contributor attribué sur un abonnement vaut pour toutes ses ressources.

**PIM** (*Privileged Identity Management*) rend les rôles sensibles **éligibles** plutôt que permanents : l'administrateur les active pour quelques heures, avec justification, MFA et parfois approbation. C'est l'accès **juste-à-temps**.

## L'accès conditionnel

L'accès conditionnel d'Entra ID applique des règles « **si** ces signaux, **alors** cette décision » à chaque connexion :

| Signaux | Décisions |
|---|---|
| utilisateur et groupe, application visée, localisation et IP, état de l'appareil (conforme, joint au domaine), niveau de risque de la connexion | autoriser, **exiger le MFA**, exiger un appareil conforme, limiter la session, **bloquer** |

Exemples de politiques courantes : MFA pour tous ; MFA résistant à l'hameçonnage (FIDO2) pour les administrateurs ; blocage de l'authentification héritée (protocoles sans MFA comme IMAP ou POP) ; blocage des pays où l'entreprise n'opère pas.

## Les identités de charge de travail

Les applications ont aussi besoin de s'authentifier. Le piège classique : un secret ou une clé écrits dans le code ou dans la configuration de la chaîne CI/CD.

| Besoin | Mauvaise pratique | Bonne pratique |
|---|---|---|
| Une VM Azure lit un Key Vault | secret d'application dans un fichier | **identité managée** |
| Une fonction AWS écrit dans S3 | clé d'accès dans une variable d'environnement | **rôle IAM** attaché à la fonction |
| Un pod Kubernetes appelle une API cloud | clé montée en secret Kubernetes | **workload identity** (IRSA sur EKS, Workload Identity sur AKS et GKE) |
| GitHub Actions déploie sur AWS | clé stockée dans les secrets du dépôt | **fédération OIDC** : le pipeline échange un jeton signé contre un rôle temporaire |

## Clés d'accès et secrets

Une clé d'accès AWS commence par `AKIA` lorsqu'elle est **permanente** et par `ASIA` lorsqu'elle est **temporaire**. Les clés permanentes fuient : dépôts Git, images Docker, journaux, postes de développeurs. Des robots parcourent GitHub en continu et les exploitent en quelques minutes.

- supprimer les clés inutilisées, faire tourner les autres, préférer les rôles ;
- activer l'analyse de secrets sur les dépôts (GitHub *secret scanning*, gitleaks) ;
- surveiller l'usage des clés (dernière utilisation, région, adresse IP).

## L'élévation de privilèges IAM

Certaines permissions, anodines en apparence, permettent de **s'attribuer davantage de droits**. Un auditeur doit savoir les repérer :

| Permission | Pourquoi elle est dangereuse |
|---|---|
| `iam:CreatePolicyVersion`, `iam:AttachUserPolicy`, `iam:PutUserPolicy` | modifier ses propres politiques, jusqu'à devenir administrateur |
| `iam:PassRole` + `ec2:RunInstances` ou `lambda:CreateFunction` | lancer une ressource avec un rôle plus puissant que soi, puis utiliser ses droits |
| `iam:CreateAccessKey` sur d'autres utilisateurs | se créer une clé au nom d'un administrateur |
| `iam:UpdateAssumeRolePolicy` | s'ajouter dans la politique de confiance d'un rôle privilégié |
| Azure : **Owner** ou **User Access Administrator** | pouvoir s'attribuer n'importe quel rôle sur la portée |

Les outils d'audit le font à grande échelle : **IAM Access Analyzer** (accès externes, droits inutilisés), **Prowler** et **ScoutSuite** (contrôles de configuration), **PMapper** (chemins d'élévation).

> [!EXAMPLE]
> Une politique pour un développeur contient `"Action": ["s3:*", "iam:PassRole", "lambda:*"]` avec `"Resource": "*"`. Prise isolément, chaque action paraît liée à son travail. Ensemble, elles lui permettent de créer une fonction Lambda à laquelle il passe le rôle d'administration du compte : élévation complète. Correction : limiter `iam:PassRole` aux seuls rôles prévus pour ses fonctions, avec une condition `iam:PassedToService`.

## À retenir

- **L'identité est le périmètre** : MFA, pas de clés longues, moindre privilège.
- Politique IAM : **Effect**, **Action**, **Resource**, **Condition** (et **Principal** pour une politique de ressource).
- Évaluation : **Deny explicite** > **Allow explicite** > refus implicite ; SCP et permission boundaries plafonnent les droits.
- **Rôles** et `sts:AssumeRole` : identifiants temporaires ; imposer **IMDSv2**.
- Entra ID : **rôles d'annuaire** ≠ **RBAC Azure** (Owner, Contributor, Reader, User Access Administrator), portées héritées, **PIM** juste-à-temps.
- **Accès conditionnel** : signaux → décision (MFA, appareil conforme, blocage).
- Charges de travail : **identités managées**, rôles, **workload identity**, **fédération OIDC**.
- Élévation de privilèges : `iam:PassRole`, `CreatePolicyVersion`, `CreateAccessKey`, `UpdateAssumeRolePolicy`, Owner.
