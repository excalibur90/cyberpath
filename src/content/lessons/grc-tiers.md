Une organisation ne travaille jamais seule : infogérance, éditeurs SaaS, hébergeurs, cabinets comptables, prestataires de maintenance. Chacun a un accès, une donnée ou une dépendance qui peut devenir **la porte d'entrée** d'une attaque. Ce module couvre deux sujets complémentaires du quotidien d'un responsable GRC : **maîtriser le risque lié aux tiers**, et **rendre compte** à la direction avec des indicateurs qui servent à décider.

> [!IMPORTANT]
> On peut externaliser une activité, jamais la **responsabilité**. Si un sous-traitant fuit les données de tes clients, c'est ton organisation qui en répond devant la CNIL, les clients et la presse. NIS 2 et DORA font d'ailleurs de la sécurité de la chaîne d'approvisionnement une obligation explicite.

## Le risque tiers et la supply chain

Les attaques par la chaîne d'approvisionnement passent par un fournisseur pour atteindre ses clients :

| Attaque | Vecteur | Leçon |
|---|---|---|
| **SolarWinds** (2020) | mise à jour logicielle piégée chez l'éditeur | un logiciel de confiance peut devenir un cheval de Troie |
| **Kaseya** (2021) | outil de gestion à distance d'infogéreurs | un prestataire compromis touche tous ses clients à la fois |
| **MOVEit** (2023) | vulnérabilité d'un logiciel de transfert de fichiers | des centaines d'organisations exposées par un seul produit |
| **Cible : la donnée** | sous-traitant RH, cabinet comptable, centre d'appels | une fuite chez le tiers reste ta fuite |

## Le cycle de vie d'un tiers

```mermaid
flowchart LR
    A["Classer<br/>criticité du tiers"] --> B["Évaluer<br/>avant contrat"]
    B --> C["Contractualiser<br/>clauses, PAS,<br/>droit d'audit"]
    C --> D["Suivre<br/>revues, audits,<br/>incidents"]
    D --> E["Sortir<br/>réversibilité,<br/>restitution, effacement"]
    D --> A
```

**1. Classer.** Tous les fournisseurs ne méritent pas le même effort. La criticité dépend de l'**accès** (aucun, données, réseau, administration), de la **sensibilité** des données confiées et de la **dépendance** (l'activité s'arrête-t-elle sans lui ?). Un prestataire de nettoyage et un infogéreur avec des droits d'administration ne relèvent pas du même niveau.

**2. Évaluer.** Pour un tiers critique, on combine plusieurs sources :

| Source | Apport | Limite |
|---|---|---|
| **Questionnaire de sécurité** | couvre largement les pratiques déclarées | déclaratif : à étayer par des preuves |
| **Certificat ISO 27001** | système de management audité par un tiers | vérifier le **périmètre** et la **déclaration d'applicabilité** |
| **Rapport SOC 2 Type II** | contrôles testés sur une période | lire les exceptions et les contrôles laissés au client |
| **Qualification** (SecNumCloud, HDS) | exigences fortes, contrôlées par l'ANSSI ou un certificateur | périmètre de service précis |
| **Notation externe** | surface d'exposition vue d'Internet | ne voit pas l'intérieur |
| **Audit sur site** | preuve la plus forte | coûteux : à réserver aux plus critiques |

> [!TIP]
> Un certificat ISO 27001 ne vaut que pour son **périmètre**. Un hébergeur certifié pour son datacenter de Lyon ne l'est pas forcément pour le service de support qui administre tes serveurs. Demande toujours le certificat **et** son périmètre.

Les questionnaires standardisés évitent de réinventer la roue : **SIG** (Shared Assessments), **CAIQ** de la CSA pour le cloud, ou les questionnaires sectoriels.

**3. Contractualiser.** Les clauses de sécurité attendues :

- obligations de sécurité alignées sur ta politique, ou un **Plan d'assurance sécurité (PAS)** ;
- **notification des incidents** dans un délai fixé (par exemple 24 h) ;
- **droit d'audit** ;
- encadrement de la **sous-traitance en cascade** ;
- localisation des données et conformité au RGPD (accord de sous-traitance, article 28) ;
- **réversibilité** et restitution ou destruction des données en fin de contrat.

**4. Suivre.** Revue périodique proportionnée à la criticité (annuelle pour les tiers critiques), suivi des incidents, des certificats qui expirent et des plans d'action promis.

**5. Sortir.** Révocation des accès, restitution et effacement prouvés des données, bascule vers le nouveau prestataire sans rupture.

## Le Plan d'assurance sécurité (PAS)

Le **PAS** est un document contractuel dans lequel le prestataire décrit **comment** il répond aux exigences de sécurité du client pour une prestation donnée. Il est courant en France, notamment en infogérance (l'ANSSI y consacre un guide).

| Rubrique | Exemple |
|---|---|
| Organisation | responsable sécurité du prestataire, interlocuteurs, comitologie |
| Gestion des accès | comptes nominatifs, MFA, bastion, revue trimestrielle |
| Protection des données | chiffrement, localisation, sauvegardes |
| Gestion des incidents | délai de notification, procédure d'escalade |
| Contrôle | indicateurs fournis, droit d'audit, revue annuelle |
| Réversibilité | modalités de sortie et de restitution |

## Les indicateurs : KPI et KRI

| Type | Question | Exemples |
|---|---|---|
| **KPI** (*Key Performance Indicator*) | un processus de sécurité fonctionne-t-il bien ? | % de postes avec EDR actif ; délai moyen de correction des vulnérabilités critiques ; % de revues d'accès réalisées |
| **KRI** (*Key Risk Indicator*) | le niveau de risque augmente-t-il ? | nombre de vulnérabilités critiques exposées sur Internet depuis plus de 30 jours ; comptes à privilèges sans MFA ; tiers critiques non évalués |

Un bon indicateur est **mesurable**, **comparable dans le temps**, assorti d'une **cible** et d'un **seuil d'alerte**, et surtout **actionnable** : s'il passe au rouge, on sait qui fait quoi.

> [!WARNING]
> Les indicateurs « de vanité » rassurent sans aider à décider : « 2 millions d'attaques bloquées par le pare-feu ce mois-ci ». Ce chiffre ne dit rien du risque réel. Préfère « 12 serveurs exposés à Internet ont une vulnérabilité critique non corrigée depuis plus de 30 jours, cible : 0 ».

## Le tableau de bord et le reporting à la direction

Une direction générale ne lit pas une liste de CVE. Elle veut savoir : **sommes-nous exposés, est-ce que ça s'améliore, et que dois-je décider ?**

| Niveau | Public | Contenu | Rythme |
|---|---|---|---|
| **Stratégique** | comité de direction, conseil | 5 à 8 indicateurs, tendance, principaux risques, décisions demandées | trimestriel |
| **Tactique** | RSSI, DSI, métiers | avancement du plan d'action, conformité, tiers | mensuel |
| **Opérationnel** | équipes SOC, IT | alertes, vulnérabilités, correctifs | hebdomadaire |

```text
COMITÉ DE DIRECTION — Sécurité — T3 2026                       tendance
────────────────────────────────────────────────────────────────────────
Postes et serveurs avec EDR actif             97 %   cible 98 %    ↗
Vulnérabilités critiques exposées > 30 jours    4    cible 0       ↘
Comptes à privilèges protégés par MFA         100 %  cible 100 %   =
Taux de clic, campagne d'hameçonnage            6 %  cible < 5 %   ↘
Tiers critiques évalués dans l'année           70 %  cible 100 %   ↗
Restauration testée des systèmes critiques     3/5   cible 5/5     ↗
────────────────────────────────────────────────────────────────────────
Décision demandée : budget pour évaluer les 6 tiers critiques restants.
```

> [!EXAMPLE]
> La note d'une page qui accompagne ce tableau suit la même logique : **situation** (ce qui va, ce qui ne va pas), **risques principaux** exprimés en impact métier (« un rançongiciel arrêterait la facturation plusieurs jours »), **décisions demandées** avec leur coût. Les détails techniques vont en annexe.

## À retenir

- On externalise une activité, pas la **responsabilité** ; NIS 2 et DORA imposent la maîtrise de la **supply chain**.
- Cycle de vie d'un tiers : **classer** par criticité, **évaluer**, **contractualiser**, **suivre**, **sortir** (réversibilité).
- Évaluer : questionnaire (SIG, CAIQ), ISO 27001 **et son périmètre**, SOC 2 Type II, qualifications, audit sur site.
- Le **PAS** décrit comment le prestataire répond aux exigences de sécurité du client.
- **KPI** : performance d'un processus ; **KRI** : évolution du risque ; un indicateur a une cible, un seuil et un responsable.
- Le reporting à la direction parle **impact métier**, **tendance** et **décisions demandées**, pas technique.
