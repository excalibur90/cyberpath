Un rançongiciel qui chiffre tout le système d'information, un incendie dans la salle serveurs, un fournisseur cloud indisponible pendant trois jours : la question n'est pas *si* une crise majeure arrivera, mais *quand*, et surtout **dans quel état l'organisation en sortira**. La continuité d'activité prépare cette sortie : savoir ce qui doit redémarrer en premier, en combien de temps, avec quelles données, et qui décide pendant la tempête.

> [!IMPORTANT]
> La continuité ne se prépare pas pendant la crise. Il faut avoir décidé **à froid** les priorités (BIA), les objectifs de reprise (RTO, RPO), les plans (PCA, PRA), l'organisation de crise, et avoir **testé** les sauvegardes et les plans par des exercices.

## Le bilan d'impact sur l'activité (BIA)

Le **BIA** (*Business Impact Analysis*) est le point de départ. Pour chaque activité, il mesure ce que coûte son interruption **au fil du temps** :

| Activité | 4 h | 24 h | 3 jours | 1 semaine | DMIA / RTO | PDMA / RPO |
|---|---|---|---|---|---|---|
| Facturation en ligne | gêne | perte de chiffre d'affaires | clients perdus | survie menacée | 24 h | 1 h |
| Paie | aucun | aucun | gêne | retards de salaires, contentieux | 5 jours | 24 h |
| Messagerie | gêne | forte gêne | désorganisation | — | 48 h | 4 h |

Il recense aussi les **dépendances** de chaque activité (applications, fournisseurs, personnes clés, locaux) et les **ressources minimales** pour fonctionner en mode dégradé. Ses résultats fixent l'**ordre de reprise** : on ne restaure pas tout en même temps.

## RTO, RPO et leurs équivalents français

```text
                 sinistre
dernière            │                          service
sauvegarde          ▼                          rétabli
────┬───────────────┬──────────────────────────────┬────────────►
    │◄──── RPO ────►│◄─────────── RTO ────────────►│
      données perdues      durée d'interruption
```

| Terme | Définition | Équivalent français |
|---|---|---|
| **RTO** (*Recovery Time Objective*) | délai maximal pour remettre un service en fonctionnement | proche de la **DMIA**, durée maximale d'interruption admissible |
| **RPO** (*Recovery Point Objective*) | quantité maximale de données qu'on accepte de perdre, exprimée en durée | **PDMA**, perte de données maximale admissible |
| **MTPD** (*Maximum Tolerable Period of Disruption*) | durée au-delà de laquelle l'activité est durablement compromise | le RTO doit rester inférieur |

> [!WARNING]
> Un RPO de 4 heures avec une sauvegarde par nuit est une promesse non tenue : un sinistre en fin de journée fait perdre près de 24 heures de données. La fréquence des sauvegardes (ou la réplication) doit **découler** du RPO, pas l'inverse.

## PCA, PRA, PCI

| Plan | Objet | Exemple de contenu |
|---|---|---|
| **PCA**, plan de continuité d'activité | maintenir les activités essentielles, en mode dégradé si besoin | procédures papier, sites de repli, télétravail, priorités |
| **PRA**, plan de reprise d'activité | restaurer le SI après un sinistre (avec interruption) | ordre de restauration, sauvegardes, site de secours, contacts fournisseurs |
| **PCI**, plan de continuité informatique | éviter l'interruption du SI lui-même | redondance, haute disponibilité, bascule automatique |
| **Plan de gestion de crise** | organiser la décision et la communication | cellule de crise, annuaire, modèles de messages |

Les références : **ISO 22301** (système de management de la continuité, certifiable), **ISO 22313** (guide), **ISO/IEC 27031** (préparation des TIC à la continuité) et, aux États-Unis, le **NIST SP 800-34** (plans de contingence). DORA et NIS 2 exigent explicitement des plans de continuité testés.

## Les sauvegardes face aux rançongiciels

Les attaquants cherchent et détruisent les sauvegardes **avant** de chiffrer : une sauvegarde en ligne, accessible avec un compte administrateur volé, sera chiffrée avec le reste.

| Règle | Contenu |
|---|---|
| **3-2-1** | 3 copies des données, sur 2 supports différents, dont 1 hors site |
| **3-2-1-1-0** | en plus : 1 copie **hors ligne ou immuable**, et **0 erreur** aux tests de restauration |
| **Identifiants distincts** | les comptes d'administration des sauvegardes ne sont pas ceux du domaine, avec MFA |
| **Tests de restauration** | réguliers, chronométrés, comparés au RTO ; une sauvegarde jamais restaurée n'est qu'un espoir |

## La cellule de crise

```mermaid
flowchart TB
    A["Cellule décisionnelle<br/>direction générale<br/>arbitrages, communication,<br/>autorités, assureur"] <--> B["Cellule opérationnelle<br/>DSI, RSSI, CSIRT, prestataires<br/>endiguement, investigation,<br/>reprise"]
    A --> C["Communication<br/>salariés, clients, presse"]
    A --> D["Juridique et conformité<br/>CNIL, ANSSI, plainte"]
    B --> E["Main courante<br/>journal horodaté des faits<br/>et des décisions"]
```

| Point clé | Pourquoi |
|---|---|
| **Moyens hors du SI** | la messagerie et l'annuaire peuvent être compromis ou chiffrés : téléphones, messagerie dédiée, annuaire papier prévus d'avance |
| **Main courante** | mémoire de la crise, preuve pour l'assureur et les autorités, base du retour d'expérience |
| **Rythme** | points de situation réguliers, décisions tracées, relèves organisées : une crise cyber dure souvent des semaines |
| **Notifications** | CNIL sous 72 h (RGPD), ANSSI sous 24 h (NIS 2), autorité financière (DORA), assureur, dépôt de plainte |

## Les exercices de crise

| Format | Principe | Intérêt |
|---|---|---|
| **Sur table** | discussion guidée autour d'un scénario | peu coûteux, idéal pour un premier exercice |
| **Simulation fonctionnelle** | cellule de crise réunie, **injects** diffusés selon un chronogramme | teste les réflexes, la décision et la communication |
| **Grandeur nature** | bascules et restaurations réelles | valide le PRA et les RTO, mais lourd à organiser |

Un exercice se prépare avec un **scénario**, un **chronogramme d'injects** (une alerte EDR, un appel de journaliste, une demande de rançon, une panne qui s'étend), des **observateurs** et se termine par un **retour d'expérience** qui alimente le plan d'action. L'ANSSI publie un guide pour organiser un exercice de gestion de crise cyber.

> [!EXAMPLE]
> Exercice d'une demi-journée, scénario rançongiciel. 9 h : l'EDR signale des chiffrements sur deux serveurs. 9 h 30 : la messagerie tombe. 10 h : un journaliste appelle. 10 h 30 : l'attaquant demande une rançon et menace de publier des données. Décisions attendues : isolement, activation de la cellule, bascule sur les moyens hors SI, notifications (CNIL, ANSSI), position sur la rançon, message aux clients. Le retour d'expérience révèle par exemple que l'annuaire de crise datait de deux ans.

## À retenir

- Le **BIA** mesure l'impact d'une interruption dans le temps, recense les dépendances et fixe l'ordre de reprise.
- **RTO** (délai de reprise, proche de la DMIA) et **RPO** (données perdues, la **PDMA**) ; la fréquence des sauvegardes découle du RPO.
- **PCA** (activité), **PRA** (reprise du SI), **PCI** (continuité informatique), plan de gestion de crise.
- Références : **ISO 22301**, ISO 22313, ISO/IEC 27031, **NIST SP 800-34** ; exigés par DORA et NIS 2.
- Sauvegardes : **3-2-1-1-0**, identifiants distincts, tests de restauration réguliers.
- Cellule de crise **décisionnelle** et **opérationnelle**, moyens **hors du SI**, **main courante**, notifications.
- Exercices sur table, simulation, grandeur nature ; **injects** et **retour d'expérience**.
