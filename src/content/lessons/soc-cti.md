Un SOC qui ne sait pas **qui** l'attaque ni **comment** détecte au hasard. Le renseignement sur la menace (*Cyber Threat Intelligence*, CTI) répond à ces questions : quels groupes ciblent notre secteur, avec quelles méthodes, et que devons-nous surveiller en priorité ? Ce module t'apprend à passer d'une liste d'indicateurs à une compréhension des **comportements** des attaquants, et à transformer un rapport en détections concrètes.

> [!IMPORTANT]
> Le renseignement n'est utile que s'il **change une décision** : une règle de détection écrite, une recherche dans l'historique, une priorité de correctif, une alerte à la direction. Un rapport lu puis rangé n'est que de la lecture.

## Les niveaux du renseignement

| Niveau | Question | Public | Exemple |
|---|---|---|---|
| **Stratégique** | qui nous menace et pourquoi ? | direction, RSSI | « les rançongiciels ciblent le secteur de la santé en Europe » |
| **Opérationnel** | quelles campagnes, quand, contre qui ? | responsables SOC et CSIRT | « campagne de phishing en cours contre les hôpitaux français » |
| **Tactique** | comment opèrent-ils ? | ingénieurs détection, chasseurs | « accès initial par VPN non corrigé, puis RDP et PsExec » |
| **Technique** | quelles traces précises ? | analystes, outils | hash, IP, domaines, empreintes JA4 |

Le renseignement suit un **cycle** : on part d'un besoin, pas d'une collecte au hasard.

```mermaid
flowchart LR
    A["Orientation<br/>quels besoins ?"] --> B["Collecte"]
    B --> C["Traitement<br/>tri, normalisation"]
    C --> D["Analyse"]
    D --> E["Diffusion<br/>au bon public"]
    E --> F["Retour<br/>était-ce utile ?"]
    F --> A
```

## IOC et TTP

| | **IOC** (indicateur de compromission) | **TTP** (tactiques, techniques, procédures) |
|---|---|---|
| Nature | une trace précise | un comportement |
| Exemples | hash d'un fichier, IP d'un serveur C2, domaine de phishing | persistance par tâche planifiée, vol d'identifiants dans LSASS, exfiltration vers un stockage cloud |
| Durée de vie | courte : l'attaquant en change à chaque campagne | longue : changer de méthode coûte cher |
| Usage | blocage, recherche dans l'historique | règles de détection comportementales, chasse |

> [!WARNING]
> Un IOC **vieillit**. Une IP louée chez un hébergeur change de locataire en quelques jours ; bloquer en masse les IP d'un rapport vieux de huit mois produit surtout des faux positifs. On note la **date** et la **confiance** de chaque indicateur, on l'utilise d'abord pour **chercher dans l'historique**, et on le fait expirer.

## La pyramide de la douleur

Proposée par David Bianco, elle classe les indicateurs selon la **douleur** qu'on inflige à l'attaquant en les détectant :

| Niveau | Exemple | Coût pour l'attaquant s'il doit en changer |
|---|---|---|
| **TTP** | vol d'identifiants par dump de LSASS | très élevé : réapprendre à opérer |
| **Outils** | Cobalt Strike, Mimikatz | élevé : développer ou acheter autre chose |
| **Artefacts réseau et hôte** | user-agent particulier, clé de registre, chemin d'installation | gênant |
| **Noms de domaine** | `facture-portail.com` | faible : quelques euros |
| **Adresses IP** | `203.0.113.80` | très faible |
| **Hash** | SHA-256 d'un fichier | trivial : recompiler, ajouter un octet |

La conséquence pour un SOC : les blocages d'IOC sont utiles mais périssables ; l'investissement durable, ce sont les **détections comportementales**, celles du haut de la pyramide.

## MITRE ATT&CK en pratique

Le module Menaces a posé les bases (tactique = pourquoi, technique = comment). La matrice **Entreprise** compte **14 tactiques**, de la reconnaissance à l'impact, et plusieurs centaines de techniques et sous-techniques. Elle décrit aussi :

| Objet | Identifiant | Exemple |
|---|---|---|
| **Technique** | T + numéro | T1059.001 : PowerShell |
| **Groupe** | G + numéro | G0016 : APT29 |
| **Logiciel** | S + numéro | S0002 : Mimikatz |
| **Atténuation** | M + numéro | M1026 : gestion des comptes à privilèges |
| **Source de données** | DS + numéro | DS0009 : processus |

### Cartographier un incident

> [!EXAMPLE]
> Un incident de rançongiciel, traduit en ATT&CK : accès par un VPN non corrigé (**T1190**, Initial Access), connexion RDP avec un compte volé (**T1021.001**, Lateral Movement), dump de LSASS (**T1003.001**, Credential Access), suppression des clichés instantanés avec `vssadmin delete shadows` (**T1490**, Impact), puis chiffrement (**T1486**, Impact). Chaque technique renvoie à des sources de données et à des détections possibles.

### ATT&CK Navigator

**Navigator** colore la matrice par **couches** (*layers*). L'usage le plus utile pour un SOC : superposer deux couches.

```mermaid
flowchart LR
    A["Couche 1<br/>techniques des groupes<br/>qui ciblent notre secteur"] --> C["Comparaison"]
    B["Couche 2<br/>techniques que nous<br/>détectons aujourd'hui"] --> C
    C --> D["Techniques utilisées<br/>contre nous mais<br/>non détectées :<br/>priorités de détection"]
```

## Le Diamond Model

Le **Diamond Model** décrit chaque événement d'intrusion par quatre sommets reliés entre eux :

```mermaid
flowchart TB
    A["Adversaire<br/>qui ?"] --- B["Capacité<br/>outils, malwares"]
    A --- C["Infrastructure<br/>serveurs, domaines"]
    B --- D["Victime<br/>organisation, personne, système"]
    C --- D
```

Son intérêt est le **pivot** : depuis un sommet connu, on cherche les autres. Un serveur C2 (infrastructure) mène à son certificat TLS, puis à d'autres serveurs partageant ce certificat, puis à d'autres victimes et à d'autres malwares (capacités). C'est ainsi qu'on relie des événements isolés en une **campagne**.

## Outils et formats

| Outil ou format | Rôle |
|---|---|
| **MISP** | plateforme libre de partage : événements, attributs (IOC), corrélations, groupes de partage, flux |
| **OpenCTI** | plateforme de connaissance en graphe (entités et relations), fondée sur STIX 2.1 |
| **STIX 2.1** | format standard pour décrire le renseignement (indicateurs, malwares, groupes, relations) |
| **TAXII 2.1** | protocole pour échanger du STIX entre plateformes |

Les sources à connaître : rapports CTI du **CERT-FR**, avis de la **CISA**, publications d'éditeurs (Microsoft, Mandiant, CrowdStrike…), et les projets gratuits d'**abuse.ch** (URLhaus pour les URL malveillantes, MalwareBazaar pour les échantillons, ThreatFox pour les IOC).

## Partager : le TLP

Le **Traffic Light Protocol** (version 2.0 du FIRST, 2022) indique jusqu'où une information peut circuler :

| Marquage | Partage autorisé |
|---|---|
| **TLP:RED** | uniquement les personnes présentes à l'échange |
| **TLP:AMBER+STRICT** | l'organisation du destinataire, et elle seule |
| **TLP:AMBER** | l'organisation du destinataire et ses clients, au besoin d'en connaître |
| **TLP:GREEN** | la communauté (secteur, CERT), mais pas publiquement |
| **TLP:CLEAR** | sans restriction (anciennement TLP:WHITE) |

## Rédiger une fiche de renseignement

```text
TLP:AMBER – Fiche CTI – 14/10/2026

EN BREF   Campagne de rançongiciel ciblant les établissements de santé
          français, accès initial par la passerelle VPN « SecureGate » non corrigée.
CONCERNÉ  Oui : 2 passerelles SecureGate exposées (correctif appliqué le 13/10).
TTP       T1190 accès initial par le VPN → T1021.001 RDP → T1003.001 dump de LSASS
          → T1490 suppression des clichés instantanés → T1486 chiffrement
IOC       203.0.113.80 (C2, vu le 10/10, confiance moyenne)
          facture-portail[.]com (phishing, vu le 08/10, confiance élevée)
ACTIONS   1. Rechercher les IOC dans les journaux VPN et proxy depuis le 01/10 (SOC)
          2. Vérifier la règle « vssadmin delete shadows » (ingénierie détection)
          3. Contrôler les sauvegardes hors ligne (équipe infrastructure)
SOURCES   Avis CERT-FR, rapport de l'éditeur (liens)
```

Les règles : l'**essentiel d'abord** (en une ou deux lignes), la question « sommes-nous concernés ? », les **TTP** plutôt qu'une simple liste d'IOC, des indicateurs **datés, défangés et qualifiés**, des **actions** avec un responsable, et le marquage **TLP**.

## À retenir

- Quatre niveaux : **stratégique**, **opérationnel**, **tactique**, **technique** ; un cycle qui part d'un besoin.
- **IOC** : traces précises et périssables. **TTP** : comportements stables, base des détections durables.
- **Pyramide de la douleur** : hash, IP, domaines, artefacts, outils, TTP ; plus on monte, plus l'attaquant souffre.
- **ATT&CK** : 14 tactiques, techniques (T), groupes (G), logiciels (S), atténuations (M). **Navigator** révèle les trous de détection.
- **Diamond Model** : adversaire, capacité, infrastructure, victime ; on **pivote** d'un sommet à l'autre.
- **MISP** (partage d'IOC), **OpenCTI** (graphe), **STIX** (format), **TAXII** (échange).
- **TLP 2.0** : RED, AMBER+STRICT, AMBER, GREEN, CLEAR.
- Une fiche utile : l'essentiel d'abord, « sommes-nous concernés ? », TTP, IOC datés, actions, TLP.
