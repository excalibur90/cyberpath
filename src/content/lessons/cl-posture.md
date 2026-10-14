Une entreprise de taille moyenne peut avoir des dizaines de comptes cloud, des milliers de ressources créées et modifiées chaque jour par des équipes différentes. Impossible de vérifier tout cela à la main. La **gestion de la posture** consiste à mesurer en continu l'écart entre ce qui est déployé et ce qui devrait l'être, à **prioriser** les corrections, et surtout à **empêcher** les erreurs d'arriver en production en contrôlant le code d'infrastructure avant son déploiement.

> [!IMPORTANT]
> Deux temps complémentaires : **détecter** ce qui est déjà mal configuré (CSPM, benchmarks), et **prévenir** en amont (analyse de l'Infrastructure as Code, *policy as code*, garde-fous d'organisation). Plus une erreur est corrigée tôt, moins elle coûte : c'est le principe du *shift left*.

## CSPM, CWPP, CIEM et CNAPP

| Sigle | Rôle | Exemple de constat |
|---|---|---|
| **CSPM** (*Cloud Security Posture Management*) | compare en continu la configuration à des référentiels | bucket public, journalisation désactivée, MFA absent sur le compte racine |
| **CWPP** (*Cloud Workload Protection Platform*) | protège les charges de travail : machines, conteneurs, fonctions | vulnérabilité critique dans une image, processus suspect |
| **CIEM** (*Cloud Infrastructure Entitlement Management*) | analyse les droits des identités | rôle avec des droits d'administration jamais utilisés |
| **CNAPP** (*Cloud-Native Application Protection Platform*) | réunit les précédents, et souvent l'analyse d'IaC, dans une vue unique | — |

Outils natifs : **AWS Security Hub** et AWS Config, **Microsoft Defender for Cloud**, Google **Security Command Center**. Outils libres : **Prowler**, ScoutSuite. Et de nombreuses plateformes commerciales (CNAPP).

### Prioriser : les combinaisons toxiques

Un CSPM peut produire des milliers de constats. Tout traiter au même niveau ne fonctionne pas. On priorise les **combinaisons** qui forment un chemin d'attaque réel :

```mermaid
flowchart LR
    A["Machine exposée<br/>à Internet"] --> B["Vulnérabilité critique<br/>exploitable"]
    B --> C["Rôle IAM<br/>trop puissant"]
    C --> D[("Données sensibles<br/>clients")]
```

Une vulnérabilité critique sur une machine **isolée**, sans droits ni données, est moins urgente qu'une vulnérabilité moyenne sur une machine **exposée** qui peut lire la base clients. Les CNAPP calculent ces **chemins d'attaque** ; à défaut, on croise exposition, vulnérabilité, droits et sensibilité des données.

## Les CIS Benchmarks

Le **Center for Internet Security** publie des guides de configuration sécurisée, élaborés par consensus : **CIS AWS Foundations**, Azure, Google Cloud, Kubernetes, Docker, systèmes d'exploitation…

| Élément | Contenu |
|---|---|
| **Niveau 1** | mesures de base, applicables partout sans gêner l'activité |
| **Niveau 2** | défense en profondeur pour les environnements sensibles, avec un impact possible |
| **Recommandation** | justification, procédure d'audit, procédure de correction |

Exemples tirés du benchmark AWS : pas de clé d'accès sur le compte racine, MFA sur le compte racine, CloudTrail activé dans toutes les régions, blocage de l'accès public S3, pas de security group ouvert à `0.0.0.0/0` sur les ports d'administration. La plupart des CSPM proposent ces benchmarks comme référentiels prêts à l'emploi.

## L'Infrastructure as Code

Avec l'**Infrastructure as Code** (IaC), l'infrastructure est décrite dans des fichiers versionnés plutôt que créée à la main dans une console. **Terraform** (et son équivalent libre **OpenTofu**) est le plus répandu ; on trouve aussi CloudFormation (AWS), Bicep (Azure), Pulumi.

```hcl
resource "aws_s3_bucket" "factures" {
  bucket = "factures-clients-prod"
}

resource "aws_security_group" "admin" {
  name = "admin"
  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
```

Avantages pour la sécurité : chaque changement passe par une **revue de code**, l'historique Git dit **qui a changé quoi**, une configuration validée se **réplique** à l'identique, et on peut **redéployer** proprement après un incident.

> [!WARNING]
> Le fichier d'**état** de Terraform (`terraform.tfstate`) contient la description complète de l'infrastructure, et souvent des **secrets en clair** (mots de passe générés, clés). Il se stocke dans un backend distant **chiffré**, à accès restreint et verrouillé, jamais dans le dépôt Git.

## Analyser l'IaC avant déploiement

Des outils comme **Checkov**, Trivy (qui a absorbé tfsec) ou KICS analysent le code IaC et signalent les erreurs **avant** qu'elles n'existent dans le cloud :

```text
$ checkov -d infra/
Check: CKV_AWS_24: "Ensure no security groups allow ingress from 0.0.0.0:0 to port 22"
	FAILED for resource: aws_security_group.admin
	File: /main.tf:5-13
Check: CKV2_AWS_6: "Ensure that S3 bucket has a Public Access block"
	FAILED for resource: aws_s3_bucket.factures
	File: /main.tf:1-3
```

Ces outils s'intègrent dans la **chaîne CI/CD** : une demande de fusion qui introduit une erreur grave est bloquée, avec l'explication pour la corriger. Une exception justifiée se documente dans le code (une annotation de suppression avec sa raison), ce qui laisse une trace auditable.

## Policy as code et garde-fous

La *policy as code* exprime les règles de sécurité dans un langage exécutable, versionné et testé comme du code :

| Outil | Où il agit |
|---|---|
| **OPA** (*Open Policy Agent*) et son langage **Rego** | CI/CD, Kubernetes (Gatekeeper), API, Terraform (via conftest) |
| **Kyverno** | Kubernetes, avec des politiques écrites en YAML |
| **Sentinel** | plateformes HashiCorp (Terraform Cloud et Enterprise) |
| **SCP** (AWS Organizations) | plafond de droits sur tous les comptes : **prévention** |
| **Azure Policy** | effets *deny* (bloquer), *audit* (signaler), *modify* et *deployIfNotExists* (corriger) |

On distingue les garde-fous **préventifs**, qui empêchent l'erreur (SCP interdisant de désactiver CloudTrail, Azure Policy refusant les comptes de stockage publics), et **détectifs**, qui la signalent après coup (règles AWS Config, CSPM). Une bonne organisation combine les deux, avec une **zone d'atterrissage** (*landing zone*) qui applique ces garde-fous à chaque nouveau compte.

## Relier le cloud aux référentiels

| Référentiel | Contenu |
|---|---|
| **CSA Cloud Controls Matrix** (CCM v4) | 197 objectifs de contrôle répartis en 17 domaines, avec les correspondances vers ISO 27001, NIST et d'autres ; le questionnaire **CAIQ** en découle, et le registre **STAR** publie les autoévaluations et certifications des fournisseurs |
| **ISO/IEC 27017** | mesures de sécurité propres au cloud, en complément d'ISO 27002, pour le **fournisseur** comme pour le **client** (responsabilités partagées, séparation des environnements virtuels, suppression des données) |
| **ISO/IEC 27018** | protection des **données personnelles** dans le cloud public, pour les fournisseurs qui agissent en sous-traitants (consentement, transparence, restitution et effacement) |
| **SecNumCloud** | qualification française, exigée pour les données sensibles de l'État |

> [!EXAMPLE]
> Un auditeur ISO 27001 demande la preuve que la mesure 8.9 « gestion de la configuration » est appliquée dans le cloud. Réponse solide : l'infrastructure est décrite en Terraform, chaque changement passe par une revue et une analyse Checkov dans la CI, un CSPM mesure en continu l'écart au CIS Benchmark, et le tableau de bord montre le taux de conformité et les exceptions validées.

## À retenir

- **CSPM** (configuration), **CWPP** (charges de travail), **CIEM** (droits), réunis dans un **CNAPP**.
- Prioriser par **combinaisons toxiques** : exposition + vulnérabilité + droits + données sensibles.
- **CIS Benchmarks** : guides de configuration par technologie, niveaux 1 et 2.
- **IaC** (Terraform, OpenTofu, Bicep) : revue, traçabilité, reproductibilité ; protéger le **fichier d'état**.
- Analyse d'IaC (**Checkov**, Trivy, KICS) dans la CI : le *shift left*.
- **Policy as code** (OPA/Rego, Kyverno, Sentinel) ; garde-fous **préventifs** (SCP, Azure Policy *deny*) et **détectifs** (Config, CSPM).
- Référentiels : **CSA CCM** et CAIQ/STAR, **ISO 27017** (sécurité du cloud), **ISO 27018** (données personnelles), SecNumCloud.
