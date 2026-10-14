L'**ISO/IEC 27001** est la norme de sécurité la plus utilisée au monde : plusieurs dizaines de milliers d'organisations sont certifiées, dans tous les pays. Elle ne dit pas « installe tel pare-feu » ; elle décrit comment **organiser** la sécurité pour qu'elle soit pilotée, mesurée et améliorée en permanence. C'est ce qu'on appelle un **SMSI**, système de management de la sécurité de l'information. Comprendre cette norme, c'est comprendre la langue commune de la GRC partout dans le monde.

> [!IMPORTANT]
> La logique de la norme tient en une phrase : **on part des risques**, on choisit les mesures qui les traitent, on **prouve** qu'elles sont appliquées, et on **améliore** ce qui ne fonctionne pas. Un SMSI ne vise pas le risque zéro, mais un risque **maîtrisé et décidé** par la direction.

## Le cycle PDCA

```mermaid
flowchart LR
    P["Plan<br/>contexte, risques,<br/>objectifs, politique"] --> D["Do<br/>mettre en œuvre<br/>les mesures"]
    D --> C["Check<br/>mesurer, auditer,<br/>revue de direction"]
    C --> A["Act<br/>corriger,<br/>améliorer"]
    A --> P
```

Le cycle **Plan-Do-Check-Act** (roue de Deming) structure toute la norme : le SMSI n'est jamais « terminé », il tourne en continu.

## Les clauses 4 à 10

Les clauses 4 à 10 contiennent les **exigences** sur lesquelles porte la certification. Elles suivent la structure commune à toutes les normes de management ISO (9001 pour la qualité, 22301 pour la continuité…).

| Clause | Contenu | Exemples d'exigences |
|---|---|---|
| **4. Contexte** | enjeux, parties intéressées, **périmètre** | quels sites, activités, systèmes sont couverts |
| **5. Leadership** | engagement de la direction, **politique**, rôles | politique signée, responsabilités attribuées |
| **6. Planification** | **risques** et opportunités, objectifs | méthode d'appréciation, plan de traitement, **DdA** |
| **7. Support** | ressources, compétences, sensibilisation, communication, documentation | plan de formation, gestion documentaire |
| **8. Fonctionnement** | mise en œuvre : appréciation et traitement des risques réalisés | plan de traitement exécuté |
| **9. Évaluation des performances** | surveillance et mesure, **audit interne**, **revue de direction** | indicateurs, programme d'audit |
| **10. Amélioration** | amélioration continue, **non-conformités** et actions correctives | registre des écarts, actions suivies |

> [!NOTE]
> Un amendement de 2024 a ajouté une exigence de prise en compte du **changement climatique** dans le contexte (clauses 4.1 et 4.2). Les organisations certifiées selon l'ancienne version (2013) avaient jusqu'au 31 octobre 2025 pour passer à la version 2022.

## L'annexe A : 93 mesures

L'annexe A liste les **mesures de sécurité** de référence, regroupées depuis 2022 en quatre thèmes :

| Thème | Nombre | Exemples |
|---|---|---|
| **Organisationnelles** (5.x) | 37 | politiques, rôles, gestion des actifs, fournisseurs, incidents, continuité, conformité |
| **Humaines** (6.x) | 8 | sélection du personnel, sensibilisation, télétravail, signalement des événements |
| **Physiques** (7.x) | 14 | périmètres, contrôle d'accès physique, protection du matériel, bureau propre |
| **Technologiques** (8.x) | 34 | contrôle d'accès, cryptographie, journalisation, sauvegarde, développement sécurisé |

La version 2022 a fusionné les 114 mesures de 2013 et en a ajouté **11 nouvelles**, qui reflètent les menaces actuelles : renseignement sur les menaces (5.7), sécurité des services cloud (5.23), préparation des TIC à la continuité (5.30), surveillance de la sécurité physique (7.4), gestion des configurations (8.9), suppression des informations (8.10), masquage des données (8.11), prévention des fuites de données (8.12), surveillance des activités (8.16), filtrage web (8.23) et développement sécurisé (8.28).

### L'ISO 27002

L'**ISO/IEC 27002:2022** est le guide de mise en œuvre de ces mesures : pour chacune, elle explique l'objectif et la façon de l'appliquer. Elle n'est **pas certifiable**. Elle ajoute aussi des **attributs** à chaque mesure (type préventif, détectif ou correctif ; propriétés DIC ; concepts du NIST CSF…), utiles pour trier et cartographier les mesures.

## La déclaration d'applicabilité

La **déclaration d'applicabilité** (DdA, en anglais *Statement of Applicability*, SoA) est le document pivot entre les risques et les mesures. Pour **chacune des 93 mesures**, elle indique :

| Colonne | Exemple |
|---|---|
| Mesure | 8.28, développement sécurisé |
| Applicable ? | non |
| Justification | aucun développement logiciel interne ; les applications sont achetées et maintenues par l'éditeur (voir mesure 5.21, fournisseurs) |
| État de mise en œuvre | — |
| Lien avec les risques | risque R12 traité par la mesure 5.21 |

> [!WARNING]
> Une exclusion sans justification, ou une mesure déclarée « appliquée » sans preuve, est l'une des non-conformités les plus fréquentes en audit. La DdA doit être **cohérente avec l'analyse de risques** : une mesure exclue alors qu'un risque l'exige ne tient pas.

## Mesurer et piloter

La clause 9 oblige à **prouver** que le SMSI fonctionne :

- **Surveillance et mesure** (9.1) : des indicateurs définis (quoi, comment, quand, qui analyse), par exemple le taux de postes à jour ou le délai moyen de traitement des incidents ;
- **Audit interne** (9.2) : un programme d'audits planifiés, menés par des personnes indépendantes de ce qu'elles auditent ;
- **Revue de direction** (9.3) : à intervalles planifiés, la direction examine l'état des actions, les changements de contexte, les indicateurs, les audits, les non-conformités et les risques, puis **décide** (améliorations, ressources, changements).

## Non-conformités et amélioration

Quand un écart est constaté (audit, incident, indicateur), la clause 10.2 impose une démarche précise :

```mermaid
flowchart LR
    A["Non-conformité<br/>constatée"] --> B["Correction<br/>traiter l'écart"]
    B --> C["Analyse<br/>des causes"]
    C --> D["Action corrective<br/>supprimer la cause"]
    D --> E["Vérification<br/>de l'efficacité"]
```

> [!EXAMPLE]
> L'audit interne constate que les revues trimestrielles des droits d'accès n'ont pas été faites. **Correction** : faire les revues en retard. **Cause** : personne n'était désigné et aucun rappel n'existait. **Action corrective** : nommer un responsable, automatiser un rappel et un rapport dans l'outil de gestion des identités. **Vérification** : contrôler au trimestre suivant que la revue a bien eu lieu.

## Le chemin vers la certification

| Étape | Contenu |
|---|---|
| **Audit de certification, étape 1** | revue documentaire : périmètre, politique, risques, DdA ; vérifie que l'organisation est prête |
| **Audit de certification, étape 2** | sur le terrain : les mesures sont-elles appliquées et efficaces ? entretiens, preuves, échantillons |
| **Certificat** | valable **3 ans** |
| **Audits de surveillance** | chaque année, sur une partie du périmètre |
| **Renouvellement** | nouvel audit complet au bout de 3 ans |

L'audit de certification est mené par un **organisme de certification accrédité** (en France par le COFRAC, au Royaume-Uni par l'UKAS) : c'est ce qui donne au certificat sa valeur internationale.

## À retenir

- Un **SMSI** pilote la sécurité par les risques, selon le cycle **PDCA**.
- Clauses **4 à 10** : contexte, leadership, planification, support, fonctionnement, évaluation, amélioration.
- **Annexe A** : 93 mesures en 4 thèmes (37 organisationnelles, 8 humaines, 14 physiques, 34 technologiques), dont 11 nouvelles en 2022.
- **ISO 27002** : guide de mise en œuvre des mesures, non certifiable.
- **DdA** : pour chaque mesure, applicable ou non, avec justification et lien avec les risques.
- Clause 9 : indicateurs, **audit interne**, **revue de direction** ; clause 10 : correction, cause, **action corrective**, vérification.
- Certification : audit en deux étapes, certificat de 3 ans, surveillance annuelle, organisme accrédité.
