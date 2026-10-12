Cette leçon donne le **vocabulaire commun** à tous les métiers de la cybersécurité. Un analyste SOC, un auditeur, un RSSI et un pentesteur ne font pas le même travail, mais ils utilisent les mêmes mots : risque, vulnérabilité, CVE, tactique, défense en profondeur. Les employer avec précision est l'un des signes qui distinguent immédiatement un professionnel en entretien.

> [!IMPORTANT]
> Si tu ne retiens qu'une phrase : **un risque n'existe que si une menace peut exploiter une vulnérabilité pour causer un impact sur quelque chose qui a de la valeur.** Retire un seul de ces éléments, et le risque disparaît (ou diminue).

## La triade DIC (CIA)

Tout ce que la sécurité protège se ramène à trois propriétés :

| Propriété | En anglais | Question | Atteinte typique |
|---|---|---|---|
| **Disponibilité** | Availability | l'information est-elle accessible quand on en a besoin ? | rançongiciel, déni de service, panne |
| **Intégrité** | Integrity | est-elle exacte et non modifiée ? | modification d'un virement, altération d'un journal |
| **Confidentialité** | Confidentiality | seules les personnes autorisées y accèdent-elles ? | fuite de données, vol de base clients |

On y ajoute souvent la **traçabilité** (ou preuve) : pouvoir dire qui a fait quoi, et quand. En France, on parle alors de critères **DICT** (ou DICP).

> [!EXAMPLE]
> Un rançongiciel touche d'abord la **disponibilité** (les fichiers sont chiffrés). Mais les groupes actuels volent aussi les données avant de chiffrer, puis menacent de les publier : c'est la **double extorsion**, qui touche aussi la **confidentialité**. Un bon diagnostic identifie toutes les propriétés atteintes.

## Menace, vulnérabilité, risque

Ces trois mots sont constamment confondus. Ils ne désignent pas du tout la même chose :

| Terme | Définition | Exemple |
|---|---|---|
| **Actif** (bien support) | ce qui a de la valeur | le serveur de paie |
| **Vulnérabilité** | une faiblesse | le serveur n'a pas reçu le correctif de mars |
| **Menace** | ce qui pourrait exploiter la faiblesse | un groupe criminel qui scanne Internet |
| **Impact** | la conséquence si cela arrive | paie bloquée, données personnelles volées, amende |
| **Vraisemblance** | la probabilité que cela arrive | élevée : serveur exposé, faille connue et exploitée |
| **Risque** | la combinaison : vraisemblance × impact | **risque élevé** |

```mermaid
flowchart LR
    M["Menace<br/>(groupe criminel)"] -->|"exploite"| V["Vulnérabilité<br/>(correctif manquant)"]
    V -->|"sur"| A["Actif<br/>(serveur de paie)"]
    A -->|"provoque"| I["Impact<br/>(paie bloquée, fuite)"]
    I --> R(("Risque =<br/>vraisemblance × impact"))
```

On ne supprime presque jamais la menace (les attaquants existeront toujours) : on agit sur la **vulnérabilité** (corriger, durcir) et sur l'**impact** (sauvegardes, segmentation, chiffrement). Face à un risque, quatre options : le **réduire**, le **transférer** (assurance, sous-traitance), l'**éviter** (renoncer à l'activité) ou l'**accepter** en connaissance de cause.

## CVE, CVSS, EPSS et KEV

Quand une vulnérabilité est découverte dans un produit, elle reçoit un identifiant **CVE** (*Common Vulnerabilities and Exposures*) : `CVE-2026-12345` (année, puis numéro). C'est simplement un **nom commun** pour que tout le monde parle de la même faille. Le programme est géré par MITRE ; la base **NVD** du NIST enrichit chaque CVE (score, produits concernés).

Pour décider quoi corriger en premier, trois indicateurs se complètent :

| | Mesure | Échelle |
|---|---|---|
| **CVSS** | la **gravité** si la faille est exploitée | 0 à 10 (critique à partir de 9) |
| **EPSS** | la **probabilité** d'exploitation dans les 30 jours | 0 à 100 % |
| **KEV** | l'exploitation **déjà constatée** (catalogue de la CISA) | oui / non |

> [!TIP]
> Le module [Faire sa veille cyber](/parcours/fondamentaux/fd-veille) détaille la lecture d'un vecteur CVSS et la méthode de tri. Ce qu'il faut retenir ici : **le CVSS seul trompe**. Une faille à 9,8 jamais exploitée sur un serveur isolé est moins urgente qu'une faille à 7,5 présente dans le KEV sur ton VPN.

## La Cyber Kill Chain

Proposée par Lockheed Martin en 2011, la **Cyber Kill Chain** découpe une attaque ciblée en sept étapes. Son message : **casser n'importe quel maillon arrête l'attaque**, et plus on intervient tôt, moins cela coûte.

```mermaid
flowchart LR
    A["1. Reconnaissance"] --> B["2. Armement"]
    B --> C["3. Livraison"]
    C --> D["4. Exploitation"]
    D --> E["5. Installation"]
    E --> F["6. Commande et contrôle"]
    F --> G["7. Actions sur objectifs"]
```

| Étape | Ce que fait l'attaquant | Ce que fait le défenseur |
|---|---|---|
| Reconnaissance | collecte des noms, e-mails, technologies exposées | réduire l'exposition, surveiller les scans |
| Armement | prépare un document piégé, un exploit | (rien de visible côté défense) |
| Livraison | envoie un e-mail, un lien, une clé USB | filtrage de messagerie, sensibilisation |
| Exploitation | la faille est déclenchée | correctifs, durcissement, EDR |
| Installation | pose une porte dérobée, une persistance | contrôle applicatif, surveillance des services |
| Commande et contrôle (C2) | la machine contacte l'attaquant | filtrage DNS et proxy, détection de beaconing |
| Actions sur objectifs | vol, chiffrement, sabotage | segmentation, sauvegardes, détection des exfiltrations |

Sa limite : elle est très linéaire et centrée sur le premier poste. Les attaques modernes (vol d'identifiants, déplacements latéraux, abus d'outils légitimes) sont mieux décrites par ATT&CK.

## MITRE ATT&CK

**MITRE ATT&CK** est une base de connaissances, gratuite et publique, des **comportements réels** des attaquants, observés lors de vraies intrusions. C'est aujourd'hui la langue commune entre équipes rouges, équipes de détection et analystes de la menace.

| Niveau | Question | Exemple |
|---|---|---|
| **Tactique** | **pourquoi** ? (l'objectif de l'étape) | TA0006 Accès aux identifiants |
| **Technique** | **comment** ? | T1003 OS Credential Dumping |
| **Sous-technique** | comment, précisément ? | T1003.001 LSASS Memory |
| **Procédure** | comment tel groupe l'a fait | un groupe utilise Mimikatz contre LSASS |

Les 14 tactiques de la matrice Entreprise, dans l'ordre approximatif d'une attaque :

```text
Reconnaissance → Développement de ressources → Accès initial → Exécution → Persistance
→ Élévation de privilèges → Évasion des défenses → Accès aux identifiants → Découverte
→ Mouvement latéral → Collecte → Commande et contrôle → Exfiltration → Impact
```

Chaque fiche technique décrit le comportement, les groupes qui l'utilisent, les **sources de données** qui permettent de la détecter et les **mesures d'atténuation**. C'est ce qui la rend si utile : on part d'une menace et on arrive à une règle de détection.

> [!EXAMPLE]
> T1059.001 (PowerShell). Détection : journaux de création de processus (4688, Sysmon 1) et journalisation des blocs de script PowerShell (événement 4104), en cherchant `-EncodedCommand`, `IEX`, `DownloadString`. Atténuation : mode de langage contraint, signature des scripts, AMSI. Un analyste SOC passe ses journées à faire ce lien entre technique, journal et règle.

L'outil **ATT&CK Navigator** permet de colorier la matrice : par exemple, les techniques d'un groupe qui vise ton secteur en rouge, celles que tu sais détecter en vert. Les zones rouges sans vert sont tes priorités.

## La défense en profondeur

Aucune mesure n'est parfaite. La **défense en profondeur** empile des protections **indépendantes**, pour que la défaillance de l'une soit rattrapée par une autre. L'image classique est celle des tranches de fromage suisse : chaque tranche a des trous, mais ils s'alignent rarement.

```mermaid
flowchart TB
    A["Attaque"] --> L1["Politiques, sensibilisation"]
    L1 --> L2["Périmètre : pare-feu, filtrage mail"]
    L2 --> L3["Réseau : segmentation, IDS"]
    L3 --> L4["Poste et serveur : correctifs, EDR, durcissement"]
    L4 --> L5["Application : authentification, validation des entrées"]
    L5 --> L6["Données : chiffrement, sauvegardes hors ligne"]
    L6 --> D["Actif protégé"]
```

Chaque couche combine trois natures de mesures : **prévenir** (empêcher), **détecter** (voir), **réagir** (contenir et restaurer). Une organisation qui n'a que de la prévention découvre ses incidents des mois plus tard.

## Zero Trust

Le modèle traditionnel, dit du **château fort**, fait confiance à tout ce qui est à l'intérieur du réseau. Il ne résiste plus aux réalités actuelles : télétravail, cloud, prestataires, et surtout attaquants qui, une fois entrés, circulent librement.

Le **Zero Trust** renverse le principe : **« ne jamais faire confiance, toujours vérifier »**. Être sur le réseau de l'entreprise ne donne plus aucun droit.

| Principe | En pratique |
|---|---|
| Vérifier explicitement | chaque accès est authentifié et autorisé selon l'identité, l'état de l'appareil, le contexte |
| Moindre privilège | accès juste suffisant, juste à temps, à une application précise et non au réseau entier |
| Supposer la compromission | segmenter finement, chiffrer partout, journaliser et analyser en continu |

> [!WARNING]
> Le Zero Trust n'est **pas un produit** qu'on achète, même si beaucoup d'éditeurs le vendent ainsi. C'est une **architecture** et une démarche progressive : inventaire des identités et des appareils, MFA partout, accès conditionnel, remplacement du VPN global par des accès par application (ZTNA), microsegmentation.

## À retenir

- **DIC (CIA)** : disponibilité, intégrité, confidentialité ; plus la traçabilité (DICT).
- **Risque = vraisemblance × impact** d'une **menace** qui exploite une **vulnérabilité** sur un **actif**. Options : réduire, transférer, éviter, accepter.
- **CVE** = un nom ; **CVSS** = gravité ; **EPSS** = probabilité ; **KEV** = exploitation constatée.
- **Kill Chain** : 7 étapes, couper un maillon arrête l'attaque.
- **ATT&CK** : tactiques (pourquoi), techniques (comment), avec détections et atténuations ; c'est le pont entre menace et détection.
- **Défense en profondeur** : des couches indépendantes, qui préviennent, détectent et réagissent.
- **Zero Trust** : ne jamais faire confiance, toujours vérifier ; une démarche, pas un produit.
