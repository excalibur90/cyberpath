Une politique de sécurité peut être parfaitement rédigée et jamais appliquée. L'audit sert à le vérifier : les règles **existent-elles**, sont-elles **appliquées**, et sont-elles **efficaces** ? Auditer, ce n'est ni chercher des coupables ni donner son avis : c'est comparer des **faits prouvés** à des **critères** connus d'avance. Ce module te donne la méthode, utilisée aussi bien en cabinet qu'en audit interne, et partout dans le monde.

> [!IMPORTANT]
> Un audit repose sur trois éléments : des **critères** (l'exigence : une norme, une politique, une loi), des **preuves** (des faits vérifiables) et des **constats** (l'écart, ou non, entre les deux). Sans preuve, pas de constat ; sans critère, pas d'écart.

## Les types d'audit

| Type | Qui audite qui | Exemple |
|---|---|---|
| **Première partie** (audit interne) | l'organisation s'audite elle-même, avec des auditeurs indépendants de ce qu'ils auditent | audit interne du SMSI exigé par ISO 27001 (9.2) |
| **Seconde partie** | un client audite son fournisseur | une banque audite son infogéreur avant de signer |
| **Tierce partie** | un organisme indépendant et accrédité | audit de certification ISO 27001 |

Les normes à connaître : **ISO 19011** (lignes directrices pour auditer tout système de management), **ISO/IEC 27007** (audit d'un SMSI), **ISO/IEC 27006** (exigences pour les organismes de certification).

> [!NOTE]
> Aux États-Unis, l'équivalent le plus demandé d'une certification est le rapport **SOC 2** (référentiel de l'AICPA), établi par un cabinet d'audit. Le **Type I** décrit la conception des contrôles à une date donnée ; le **Type II** vérifie leur **fonctionnement effectif sur une période** (souvent 6 à 12 mois). Beaucoup d'éditeurs SaaS présentent à la fois un certificat ISO 27001 et un rapport SOC 2 Type II.

## Les principes de l'audit

L'ISO 19011 fixe sept principes :

| Principe | Ce qu'il implique |
|---|---|
| **Intégrité** | honnêteté, impartialité, compétence |
| **Présentation impartiale** | rapporter fidèlement, y compris les désaccords |
| **Conscience professionnelle** | rigueur et jugement |
| **Confidentialité** | protéger les informations recueillies |
| **Indépendance** | ne pas auditer son propre travail ni son propre service |
| **Approche fondée sur la preuve** | conclusions vérifiables, à partir d'échantillons |
| **Approche par les risques** | concentrer l'effort là où les enjeux sont forts |

## Le déroulement d'un audit

```mermaid
flowchart LR
    A["Préparation<br/>objectifs, périmètre,<br/>critères, plan"] --> B["Réunion<br/>d'ouverture"]
    B --> C["Collecte<br/>des preuves"]
    C --> D["Constats<br/>classés"]
    D --> E["Réunion<br/>de clôture"]
    E --> F["Rapport"]
    F --> G["Suivi des<br/>actions correctives"]
```

Le **programme d'audit** couvre l'ensemble des audits prévus sur une période (par exemple sur trois ans, tout le périmètre du SMSI). Le **plan d'audit** décrit un audit précis : objectifs, critères, horaires, interlocuteurs, sites.

## Collecter des preuves

| Méthode | Exemple | Force |
|---|---|---|
| **Entretien** | « comment traitez-vous un départ de salarié ? » | comprend le fonctionnement réel ; à confirmer par des traces |
| **Examen documentaire** | politique, procédure, contrat | montre ce qui est **prévu** |
| **Examen d'enregistrements** | tickets, journaux, comptes rendus | prouve ce qui est **fait** |
| **Observation** | visite des locaux, écran d'une console | constat direct |
| **Test** (réexécution) | refaire le contrôle : tenter une connexion avec un compte désactivé | la preuve la plus forte |

### L'échantillonnage

Un audit dure quelques jours : on ne peut pas tout vérifier. L'auditeur **choisit lui-même** un échantillon, jamais l'audité :

- **aléatoire**, pour une conclusion représentative (25 comptes tirés au hasard parmi 2 000) ;
- **raisonné**, pour viser les zones à risque (tous les comptes administrateurs, les départs du dernier trimestre).

> [!TIP]
> La preuve la plus convaincante est un **enregistrement** ou un **test**, pas une déclaration. « Oui, on fait les revues d'accès » ne vaut rien sans les comptes rendus des revues ; et une procédure parfaite ne prouve pas qu'elle est appliquée.

## Classer les constats

| Classement | Définition | Conséquence |
|---|---|---|
| **Non-conformité majeure** | exigence absente ou défaillance qui remet en cause l'efficacité du système (ou accumulation de mineures sur une même exigence) | bloque la certification tant qu'elle n'est pas corrigée |
| **Non-conformité mineure** | écart ponctuel dans un processus qui existe | plan d'action à présenter, vérifié à l'audit suivant |
| **Observation** (point sensible) | pas d'écart aujourd'hui, mais un risque d'écart futur | à surveiller |
| **Opportunité d'amélioration** | suggestion | libre à l'audité |

> [!EXAMPLE]
> Sur 25 comptes échantillonnés, **un** ancien salarié a encore un accès actif, alors que le processus de départ existe et fonctionne pour les 24 autres : **non-conformité mineure**. Si aucun processus de départ n'existait, ou si la moitié des anciens salariés gardaient leurs accès : **non-conformité majeure**.

Un constat bien rédigé tient en trois éléments :

```text
CRITÈRE   ISO 27001, mesure 5.18 « droits d'accès » ; politique de gestion des accès §4 :
          « les accès sont retirés le jour du départ ».
FAIT      Le compte de J. Leroy, parti le 30/06/2026, était encore actif le 14/10/2026
          (dernière connexion VPN le 02/09/2026).
PREUVE    Export de l'annuaire du 14/10/2026 ; journal VPN ; liste RH des départs du trimestre.
          Échantillon : 25 départs sur 140.
```

## Le rapport d'audit

Un rapport utile se lit en deux temps :

- une **synthèse pour la direction** (une page) : conclusion générale, principaux constats, niveau de risque, priorités ;
- le **détail** : périmètre, critères, méthode, échantillons, constats classés avec preuves, **recommandations priorisées**, annexes.

L'auditeur **recommande** ; c'est l'audité qui choisit la solution et la porte dans un plan d'action, suivi jusqu'à sa clôture.

## Audit technique : les PASSI

En France, l'ANSSI qualifie des **prestataires d'audit de la sécurité des systèmes d'information** (PASSI). Ils sont exigés pour certains audits réglementaires (OIV, administrations, homologations) et couvrent :

| Activité | Contenu |
|---|---|
| Audit d'architecture | conception du SI, segmentation, flux |
| Audit de configuration | paramétrage des serveurs, équipements, annuaire |
| Audit de code source | vulnérabilités dans le code d'une application |
| Test d'intrusion | exploitation contrôlée des vulnérabilités |
| Audit organisationnel et physique | politiques, processus, locaux |

## À retenir

- Un audit compare des **preuves** à des **critères** et en tire des **constats** factuels.
- **Première partie** (interne), **seconde partie** (client → fournisseur), **tierce partie** (certification).
- Normes : **ISO 19011**, **ISO 27007**, **ISO 27006** ; aux États-Unis, le **SOC 2** (Type I : conception ; Type II : fonctionnement sur une période).
- Sept principes, dont l'**indépendance** et l'**approche fondée sur la preuve**.
- Preuves : entretien, documents, **enregistrements**, observation, **test** ; échantillon choisi par l'auditeur.
- Classement : **NC majeure**, **NC mineure**, observation, opportunité d'amélioration.
- Constat = critère + fait + preuve ; rapport = synthèse pour la direction + détail et recommandations.
- **PASSI** : audits techniques et organisationnels qualifiés par l'ANSSI.
