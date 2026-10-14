Une attaque laisse des traces presque partout : une ouverture de session sur un serveur, un processus inhabituel sur un poste, une requête DNS vers un domaine inconnu, un volume anormal qui sort par le proxy. Le problème n'est pas l'absence de traces, mais de savoir **où les chercher** et de s'assurer qu'elles **existent encore** le jour où on en a besoin. Ce module te donne la carte des journaux qu'un analyste SOC lit tous les jours.

> [!IMPORTANT]
> Un journal non collecté, mal horodaté ou écrasé au bout de six heures ne sert à rien. La journalisation se prépare **avant** l'incident : quelles sources, quels événements activés, quelle durée de conservation, et des horloges synchronisées.

## Le chemin d'un journal

```mermaid
flowchart LR
    A["Sources<br/>postes, serveurs, AD,<br/>proxy, DNS, pare-feu"] -->|"agent, WEF,<br/>syslog"| B["Collecte"]
    B --> C["Analyse et<br/>normalisation<br/>(champs communs)"]
    C --> D["Stockage<br/>indexé"]
    D --> E["Recherches,<br/>règles, alertes"]
```

Chaque étape peut casser l'investigation : un événement non activé n'est jamais produit, un agent arrêté ne collecte plus, un champ mal analysé rend la recherche aveugle. Un analyste doit savoir vérifier qu'une source **remonte bien** avant de conclure « rien à signaler ».

## Les journaux de sécurité Windows

Le journal **Sécurité** est la première source d'un SOC dans un environnement Windows. Les événements à connaître par cœur :

| Event ID | Signification | Pourquoi c'est utile |
|---|---|---|
| **4624** | ouverture de session réussie | qui s'est connecté, où, comment (type de session), depuis quelle IP |
| **4625** | échec d'ouverture de session | force brute, pulvérisation de mots de passe |
| **4688** | création de processus | ce qui a été exécuté, et par quel processus parent |
| **4697** | service installé | persistance, déplacement latéral (PsExec crée un service) |
| **4720** | compte utilisateur créé | persistance |
| **4728 / 4732** | ajout à un groupe global / local | élévation de privilèges (Admins du domaine, Administrateurs) |
| **4768 / 4769** | ticket Kerberos TGT / de service demandé | Kerberoasting (beaucoup de 4769 en RC4) |
| **1102** | journal de sécurité effacé | un attaquant efface ses traces : **alerte critique** |

### Les types d'ouverture de session (4624)

| Type | Signification | Exemple |
|---|---|---|
| 2 | interactif | quelqu'un tape son mot de passe au clavier |
| 3 | réseau | accès à un partage, à une ressource SMB |
| 5 | service | un service démarre sous un compte |
| 7 | déverrouillage | retour sur une session verrouillée |
| 10 | Bureau à distance | connexion RDP |
| 11 | interactif en cache | portable hors du réseau de l'entreprise |

```text
Événement 4624 – Une session a été ouverte avec succès.
  Nom du compte :          helpdesk
  Domaine :                CORP
  Type d'ouverture :       10
  Adresse réseau source :  198.51.100.23
  Processus :              C:\Windows\System32\svchost.exe
```

Lu par un analyste : le compte `helpdesk` s'est connecté **en RDP** depuis une adresse **externe**. Si une série de 4625 depuis la même adresse précède cet événement, c'est une force brute réussie.

> [!TIP]
> Dans un 4625, le champ **Sub Status** dit pourquoi l'échec a eu lieu : `0xC000006A` mauvais mot de passe, `0xC0000064` compte inexistant, `0xC0000234` compte verrouillé. Beaucoup de « compte inexistant » sur des noms variés trahit une énumération ; un mot de passe essayé sur des centaines de comptes, une pulvérisation (*password spraying*).

## La politique d'audit Windows

Beaucoup de ces événements ne sont **pas produits par défaut**. Il faut les activer par GPO, dans la **stratégie d'audit avancée** :

| Catégorie | Sous-catégorie | Événements obtenus |
|---|---|---|
| Ouverture/fermeture de session | Ouvrir la session (succès, échec) | 4624, 4625 |
| Suivi détaillé | Création du processus | 4688 |
| Gestion des comptes | Gestion des comptes d'utilisateur, des groupes de sécurité | 4720, 4728, 4732 |
| Connexion de compte | Service d'authentification Kerberos, opérations de ticket | 4768, 4769 |
| Système | Extension système de sécurité | 4697 |

Deux réglages oubliés presque partout :

- **la ligne de commande dans les 4688** (modèles d'administration, « Inclure la ligne de commande dans les événements de création de processus ») : sans elle, tu vois `powershell.exe` mais pas `-enc SQBFAFgA…` ;
- **la taille du journal** : 20 Mo par défaut pour le journal Sécurité, soit parfois quelques heures seulement sur un serveur actif.

```text
auditpol /get /category:*        # politique d'audit réellement appliquée
wevtutil gl Security             # taille maximale et comportement du journal
```

> [!NOTE]
> PowerShell a ses propres journaux : l'événement **4104** (journal *Microsoft-Windows-PowerShell/Operational*, « script block logging ») enregistre le script réellement exécuté, **après décodage**. C'est souvent la meilleure trace d'une attaque « sans fichier ».

## Sysmon : la télémétrie enrichie

**Sysmon** (Sysinternals, Microsoft) est un service gratuit qui enrichit fortement ce que Windows enregistre. Il écrit dans le journal *Microsoft-Windows-Sysmon/Operational* et se règle par un fichier de configuration XML (celui de SwiftOnSecurity ou d'Olaf Hartong sont des bases courantes).

| ID Sysmon | Événement | Ce qu'il apporte en plus |
|---|---|---|
| **1** | création de processus | ligne de commande, **hash** du binaire, processus parent complet |
| **3** | connexion réseau | quel **processus** a ouvert quelle connexion |
| **11** | création de fichier | fichiers déposés (charges, scripts) |
| **13** | valeur de registre modifiée | persistance (clés Run) |
| **22** | requête DNS | quel **processus** a résolu quel domaine |
| 8 / 10 | thread distant / accès à un processus | injection, lecture de la mémoire de LSASS |

```text
Sysmon – Event ID 1 – Process Create
  Image:             C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe
  CommandLine:       powershell.exe -nop -w hidden -enc SQBFAFgAIAAoAE4AZQB3AC0A…
  ParentImage:       C:\Program Files\Microsoft Office\root\Office16\WINWORD.EXE
  User:              CORP\m.durand
  Hashes:            SHA256=9F2C…
```

Word qui lance un PowerShell caché et encodé : en une ligne, Sysmon raconte l'attaque. Les règles de détection du module SIEM s'appuieront directement sur ces champs.

> [!WARNING]
> Sysmon est un **capteur**, pas une protection : il ne bloque rien. Et une configuration trop large noie le SIEM (des millions d'événements de chargement de DLL par jour). On part d'une configuration communautaire éprouvée et on l'ajuste.

## Linux et syslog

Sous Linux, les journaux passent par **journald** et **rsyslog**. Les fichiers clés :

| Fichier | Contenu |
|---|---|
| `/var/log/auth.log` (Debian, Ubuntu) ou `/var/log/secure` (RHEL) | SSH, sudo, su |
| `/var/log/syslog` ou `/var/log/messages` | messages système généraux |
| `journalctl` | tout ce que collecte journald, filtrable par service et par date |
| `/var/log/audit/audit.log` | **auditd** : appels système surveillés (exécutions, accès à des fichiers sensibles) |

**Syslog** est aussi le protocole qui transporte les journaux de la plupart des équipements réseau (pare-feu, routeurs, proxy) vers le SIEM.

```text
<38>1 2026-10-14T08:14:22Z srv-web01 sshd 2211 - - Failed password for root from 203.0.113.45 port 52344 ssh2
```

| Élément | Valeur | Sens |
|---|---|---|
| Priorité | `<38>` | facility × 8 + severity : 38 = 4 × 8 + 6, soit **auth** et **info** |
| Horodatage | `2026-10-14T08:14:22Z` | le `Z` signifie UTC |
| Hôte, programme, PID | `srv-web01 sshd 2211` | qui parle |
| Message | `Failed password for root…` | l'événement lui-même |

La **severity** va de 0 (*emergency*) à 7 (*debug*). Le transport historique est **UDP 514**, sans garantie de livraison ; on préfère **TCP**, et **TLS sur le port 6514** pour que rien ne se perde ni ne circule en clair.

## Proxy, DNS et pare-feu

Ces trois sources voient ce qui **entre et sort** du réseau. Ensemble, elles reconstituent presque toujours le chemin d'une exfiltration ou d'un canal de commande.

| Source | Ce qu'elle montre | Questions auxquelles elle répond |
|---|---|---|
| **Proxy web** | utilisateur, domaine ou URL, méthode, code de réponse, octets, user-agent | quel site, combien de données, par quel programme ? |
| **DNS** | nom demandé, type d'enregistrement, réponse, client | quels domaines ont été résolus ? tunnel DNS ? domaines récents ? |
| **Pare-feu** | IP et ports source et destination, protocole, décision (autorisé, bloqué) | quels flux ont été tentés, lesquels sont passés ? |
| **DHCP, VPN** | quelle IP était attribuée à quel poste ou quel utilisateur, à quelle heure | à qui appartenait cette IP à 14 h 07 ? |

```text
2026-10-14T10:02:14Z 10.20.4.17 m.durand TCP_TUNNEL/200 CONNECT cdn-update-check.net:443 - 312 bytes "Mozilla/4.0 (compatible; MSIE 7.0; Windows NT 6.1)"
```

Une connexion toutes les 60 secondes, toujours 312 octets, avec un user-agent d'Internet Explorer 7 sur un poste Windows 11 : c'est le profil d'un implant qui vient chercher ses ordres. Le lab [Repérer un beaconing](/labs/lab-beaconing) part d'un journal de ce type.

## Normaliser et horodater

Le même concept porte un nom différent dans chaque source : `src_ip` pour le pare-feu, `client.ip` pour le proxy, `IpAddress` pour Windows. Le SIEM les **normalise** vers un schéma commun pour qu'une seule recherche couvre toutes les sources.

| Schéma | Utilisé par |
|---|---|
| **ECS** (Elastic Common Schema) | Elastic |
| **CIM** (Common Information Model) | Splunk |
| **ASIM** (Advanced Security Information Model) | Microsoft Sentinel |
| **OCSF** (Open Cybersecurity Schema Framework) | standard ouvert, adopté par de nombreux éditeurs |

L'horodatage compte autant que les champs. Une investigation reconstitue une **chronologie** : si un serveur est à l'heure de Paris, un autre en UTC et un troisième a dix minutes d'avance, l'enchaînement des faits devient faux. Deux règles : **toutes les horloges synchronisées par NTP**, et **tous les horodatages stockés en UTC**, convertis à l'affichage seulement.

## Quelles sources collecter en priorité ?

Personne ne collecte tout dès le premier jour. L'ordre recommandé (et repris dans les guides de l'ANSSI) :

```mermaid
flowchart TB
    A["1. Contrôleurs de domaine<br/>authentifications, comptes, groupes"] --> B["2. EDR ou Sysmon<br/>postes et serveurs"]
    B --> C["3. Proxy web et DNS<br/>sorties vers Internet"]
    C --> D["4. Pare-feu et VPN<br/>accès entrants, flux"]
    D --> E["5. Messagerie et cloud<br/>Microsoft 365, Google Workspace"]
```

> [!EXAMPLE]
> Une force brute RDP réussie laisse, dans l'ordre : une série de **4625** depuis la même IP externe, un **4624 de type 10**, puis des **4688** (ou Sysmon 1) pour les commandes lancées, un **4720** et un **4732** si l'attaquant crée un compte administrateur, et parfois un **1102** à la fin. Le lab [Journaux Windows d'une intrusion](/labs/lab-windows-events) te fait reconstituer exactement cette séquence.

## À retenir

- **4624/4625** (sessions), **4688** (processus), **4697** (services), **4720/4728/4732** (comptes et groupes), **1102** (journal effacé).
- Type de session 4624 : **2** clavier, **3** réseau, **10** RDP.
- Beaucoup d'événements ne sont produits qu'après activation de la **stratégie d'audit avancée** ; ajoute la ligne de commande aux 4688 et agrandis le journal.
- **Sysmon** : 1 processus (avec hash et parent), 3 réseau, 11 fichier, 13 registre, 22 DNS. Un capteur, pas une protection.
- **Syslog** : facility et severity, UDP 514 historique, TCP 6514 avec TLS de préférence.
- **Proxy, DNS, pare-feu, DHCP** reconstituent les échanges avec l'extérieur.
- **Normaliser** les champs (ECS, CIM, ASIM, OCSF) et **horodater en UTC** avec des horloges synchronisées.
