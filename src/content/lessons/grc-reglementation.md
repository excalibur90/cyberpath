En quelques années, la cybersécurité est devenue une obligation légale pour une grande partie des organisations européennes. Un consultant GRC doit savoir répondre très vite à la question que pose tout client : **« quels textes s'appliquent à nous, et qu'exigent-ils concrètement ? »**. Ce module te donne la carte des principaux textes, leurs critères d'application et leurs obligations, avec les repères internationaux pour ne pas raisonner qu'à l'échelle française.

> [!IMPORTANT]
> Pour chaque texte, retiens quatre choses : **qui** est concerné (secteur, taille, type de données ou de produit), **quoi** (les obligations), **en combien de temps** (délais de notification) et **combien** (sanctions). Les dates d'application évoluent : vérifie toujours le calendrier en vigueur sur le site de l'autorité.

## Vue d'ensemble

| Texte | Nature | Qui est concerné | Cœur des obligations |
|---|---|---|---|
| **RGPD** (2016, appliqué depuis 2018) | règlement | tout organisme qui traite des données personnelles de personnes dans l'UE | licéité, droits des personnes, sécurité, notification des violations |
| **NIS 2** (2022) | directive, transposée par chaque État | entités essentielles et importantes de 18 secteurs, à partir des moyennes entreprises | gestion des risques, notification des incidents, responsabilité de la direction |
| **DORA** (appliqué depuis le 17/01/2025) | règlement | secteur financier et ses prestataires TIC critiques | résilience opérationnelle numérique |
| **Cyber Resilience Act** (2024) | règlement | fabricants et vendeurs de produits comportant des éléments numériques | sécurité dès la conception, gestion des vulnérabilités, mises à jour |
| **AI Act** (2024) | règlement | fournisseurs et utilisateurs de systèmes d'IA | exigences selon le niveau de risque |
| **LPM** (France) | loi | opérateurs d'importance vitale (OIV) | règles de l'ANSSI sur leurs systèmes vitaux |
| **HDS**, **SecNumCloud** (France) | certification, qualification | hébergeurs de données de santé ; fournisseurs de cloud de confiance | exigences d'hébergement et de souveraineté |

```mermaid
flowchart TB
    A["Organisation"] --> B{"Traite des données<br/>personnelles ?"}
    B -->|"oui"| R["RGPD"]
    A --> C{"Secteur NIS 2 et<br/>au moins moyenne taille ?"}
    C -->|"oui"| N["NIS 2"]
    A --> D{"Entité financière ou<br/>prestataire TIC critique ?"}
    D -->|"oui"| F["DORA"]
    A --> E{"Vend un produit<br/>numérique dans l'UE ?"}
    E -->|"oui"| P["Cyber Resilience Act"]
    A --> G{"Fournit ou utilise<br/>un système d'IA ?"}
    G -->|"oui"| I["AI Act"]
```

## RGPD

Le **règlement général sur la protection des données** s'applique à tout traitement de données personnelles de personnes situées dans l'UE, quel que soit le pays de l'organisme.

| Notion | Ce qu'il faut savoir |
|---|---|
| **Six bases légales** | consentement, contrat, obligation légale, intérêts vitaux, mission d'intérêt public, intérêts légitimes |
| **Droits des personnes** | accès, rectification, effacement, limitation, portabilité, opposition, refus d'une décision entièrement automatisée |
| **Registre des traitements** (art. 30) | inventaire des traitements, finalités, données, destinataires, durées, mesures de sécurité |
| **AIPD** (art. 35) | analyse d'impact obligatoire si le traitement présente un **risque élevé** pour les personnes |
| **Sécurité** (art. 32) | mesures « appropriées » au risque : chiffrement, pseudonymisation, résilience, tests |
| **Sous-traitant** (art. 28) | agit pour le compte du responsable, sous contrat qui fixe ses obligations |
| **Sanctions** | jusqu'à 20 M€ ou 4 % du chiffre d'affaires annuel mondial |

### Notification des violations

| Destinataire | Délai | Condition |
|---|---|---|
| **Autorité de contrôle** (CNIL en France) | **72 heures** après en avoir pris connaissance | sauf si la violation est peu susceptible d'engendrer un risque |
| **Personnes concernées** | dans les meilleurs délais | si le risque est **élevé** |
| **Registre interne des violations** | toujours | même si aucune notification n'est due |

## NIS 2

La directive **NIS 2** élargit fortement la directive NIS de 2016 : elle concerne des milliers d'entités en France, des collectivités aux PME de secteurs critiques.

| Élément | Contenu |
|---|---|
| **Périmètre** | 18 secteurs (énergie, transports, santé, banque, eau, numérique, administrations, alimentation, industrie…), à partir des moyennes entreprises (50 salariés ou 10 M€ de chiffre d'affaires) |
| **Deux catégories** | **entités essentielles** (contrôle a priori, sanctions jusqu'à 10 M€ ou 2 % du CA mondial) et **entités importantes** (contrôle a posteriori, jusqu'à 7 M€ ou 1,4 %) |
| **Mesures** (art. 21) | analyse de risques, gestion des incidents, continuité, sécurité de la chaîne d'approvisionnement, cryptographie, contrôle d'accès, MFA, formation… |
| **Direction** (art. 20) | approuve les mesures, se forme, peut être tenue **personnellement responsable** |
| **Notification** (art. 23) | **alerte précoce sous 24 h**, notification sous 72 h, rapport final sous un mois |

En France, l'ANSSI est l'autorité compétente ; elle propose un espace en ligne (MonEspaceNIS2) pour vérifier si une organisation est concernée.

## DORA

Le règlement **DORA** (*Digital Operational Resilience Act*) s'applique depuis le 17 janvier 2025 aux banques, assurances, sociétés de gestion, prestataires de paiement, plateformes de crypto-actifs… et place sous surveillance européenne leurs **prestataires TIC critiques** (grands fournisseurs de cloud, par exemple).

| Pilier | Exigence |
|---|---|
| **Gestion du risque TIC** | cadre de gestion approuvé par la direction, identification, protection, détection, réponse, restauration |
| **Incidents TIC majeurs** | classification selon des critères communs, notification à l'autorité en quelques heures |
| **Tests de résilience** | programme de tests ; tests d'intrusion fondés sur la menace (TLPT) tous les 3 ans pour les plus grandes entités |
| **Risque des prestataires TIC** | registre de tous les contrats TIC, clauses contractuelles obligatoires, stratégie de sortie |
| **Partage d'informations** | échanges volontaires sur les menaces entre entités financières |

## Cyber Resilience Act et AI Act

Le **Cyber Resilience Act** impose des exigences aux **produits** numériques vendus dans l'UE (objets connectés, logiciels, équipements) : sécurité dès la conception, absence de vulnérabilité connue exploitable à la mise sur le marché, gestion des vulnérabilités, mises à jour de sécurité pendant la durée de support, marquage CE. Depuis le 11 septembre 2026, les fabricants doivent signaler les vulnérabilités activement exploitées ; l'essentiel des exigences s'applique à partir de décembre 2027.

L'**AI Act** classe les systèmes d'IA par niveau de risque :

| Niveau | Exemples | Régime |
|---|---|---|
| **Inacceptable** | notation sociale, manipulation | interdit (depuis février 2025) |
| **Haut risque** | recrutement, crédit, infrastructures critiques, santé | exigences fortes : gestion des risques, données, documentation, supervision humaine, cybersécurité |
| **Risque limité** | agents conversationnels, contenus générés | obligations de transparence |
| **Minimal** | filtres anti-spam, jeux | pas d'obligation spécifique |

Son application est progressive de 2025 à 2027, et le calendrier de certaines obligations a fait l'objet de discussions de report : vérifie les dates en vigueur.

## Les spécificités françaises

| Dispositif | Contenu |
|---|---|
| **LPM et OIV** | la loi de programmation militaire (2013) impose aux opérateurs d'importance vitale des règles de l'ANSSI sur leurs systèmes d'information d'importance vitale (SIIV) : homologation, détection par des prestataires qualifiés (PDIS), notification des incidents |
| **HDS** | certification obligatoire pour héberger des données de santé pour le compte d'un tiers |
| **SecNumCloud** | qualification ANSSI des offres cloud, avec des exigences de sécurité élevées et une protection contre les lois extra-européennes ; exigée pour certaines données sensibles de l'État |

> [!NOTE]
> **Hors de l'Union européenne**, la logique est la même mais les textes changent. Aux États-Unis, il n'y a pas de loi fédérale générale sur les données personnelles : des lois sectorielles (HIPAA pour la santé, GLBA pour la finance), des lois d'État (CCPA en Californie) et, pour les sociétés cotées, la règle de la SEC (2023) qui impose de déclarer un incident important sous quatre jours ouvrés après l'avoir jugé significatif. Le Royaume-Uni applique l'UK GDPR, très proche du RGPD. Les référentiels (ISO 27001, NIST CSF) restent communs à tous les pays.

> [!EXAMPLE]
> Une clinique privée de 300 salariés qui héberge son dossier patient chez un prestataire : **RGPD** (données de santé, AIPD obligatoire), **NIS 2** (secteur de la santé, au-dessus des seuils), **HDS** (exigé de son hébergeur). Une fuite de dossiers déclenche deux notifications : la CNIL sous 72 h (RGPD) et l'ANSSI avec une alerte précoce sous 24 h (NIS 2).

## À retenir

- **RGPD** : six bases légales, droits des personnes, registre, AIPD si risque élevé, notification à l'autorité sous **72 h**, sanctions jusqu'à 4 % du CA mondial.
- **NIS 2** : 18 secteurs, entités **essentielles** et **importantes**, direction responsable, **24 h / 72 h / 1 mois**.
- **DORA** : finance et prestataires TIC critiques, cinq piliers, depuis le 17 janvier 2025.
- **Cyber Resilience Act** : la sécurité des **produits** numériques vendus dans l'UE ; **AI Act** : obligations selon le **niveau de risque**.
- France : **OIV** (LPM), **HDS** pour la santé, **SecNumCloud** pour le cloud de confiance.
- Hors UE : lois sectorielles et d'État aux États-Unis, règle de la SEC, UK GDPR ; ISO 27001 et NIST CSF partout.
