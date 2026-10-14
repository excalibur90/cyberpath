Après un incident, il faut répondre à des questions précises : par où l'attaquant est-il entré, qu'a-t-il exécuté, quelles données a-t-il touchées, depuis quand est-il là ? La forensique numérique reconstitue ces faits à partir des traces laissées sur les systèmes, avec une exigence de plus que l'investigation courante : **des preuves fiables**, que l'on peut défendre devant une direction, un assureur ou un tribunal.

> [!IMPORTANT]
> Trois principes guident tout le travail : **préserver** (ne jamais modifier l'original, collecter du plus volatil au moins volatil), **documenter** (chaque action horodatée, chaque preuve hachée et tracée), **travailler sur des copies**. Une preuve mal collectée ne se rattrape pas.

## La démarche

```mermaid
flowchart LR
    A["Identifier<br/>quels systèmes,<br/>quelles preuves"] --> B["Préserver<br/>isoler sans éteindre"]
    B --> C["Collecter<br/>mémoire, triage,<br/>disque"]
    C --> D["Examiner<br/>artefacts, mémoire,<br/>journaux"]
    D --> E["Analyser<br/>chronologie,<br/>hypothèses"]
    E --> F["Rapporter<br/>faits, preuves,<br/>conclusions"]
```

## L'ordre de volatilité

Certaines traces disparaissent en quelques secondes, d'autres durent des années. La **RFC 3227** fixe l'ordre de collecte, du plus volatil au moins volatil :

| Ordre | Source | Durée de vie |
|---|---|---|
| 1 | registres et cache du processeur | nanosecondes |
| 2 | **mémoire vive** : processus, connexions réseau, table ARP, clés de chiffrement | jusqu'à l'extinction |
| 3 | fichiers temporaires, fichier d'échange | jusqu'au redémarrage ou à l'écrasement |
| 4 | **disque** | jusqu'à l'écrasement des données |
| 5 | journaux distants (SIEM), supervision | selon la rétention |
| 6 | sauvegardes, archives | des mois, des années |

> [!WARNING]
> Éteindre une machine compromise efface la mémoire vive : processus injectés, connexions vers le serveur de commande, commandes tapées, parfois même la clé de chiffrement d'un rançongiciel. Le bon réflexe est d'**isoler du réseau** (idéalement par l'EDR, qui garde la console connectée) et de collecter la mémoire **avant** toute autre action.

## Acquérir les preuves

| Quoi | Outils | Points d'attention |
|---|---|---|
| **Mémoire vive** | WinPmem, DumpIt, Magnet RAM Capture ; sous Linux AVML, LiME | l'outil modifie un peu la mémoire : le documenter |
| **Disque** | FTK Imager, `ewfacquire`, `dd` ; formats brut (`.raw`) ou E01 | **bloqueur d'écriture** pour un disque physique |
| **Collecte de triage** | **KAPE**, **Velociraptor** | récupère en minutes les artefacts utiles, sans image complète |
| **Machines virtuelles et cloud** | instantané de VM, *snapshot* de volume cloud | rapide, sans arrêter la machine |

Chaque élément collecté est **haché** (SHA-256) dès l'acquisition. L'analyse se fait sur une **copie**, dont on vérifie qu'elle a le même hash que l'original : c'est ce qui prouve que rien n'a été modifié.

> [!TIP]
> Sur un serveur de plusieurs téraoctets qui doit redémarrer vite, la combinaison la plus réaliste est : **mémoire**, puis **collecte de triage** (journaux, registre, MFT, Prefetch, Amcache), puis instantané ou image complète si nécessaire. Restaurer sans rien collecter, c'est renoncer à comprendre l'attaque et risquer qu'elle recommence.

## La chaîne de conservation

La **chaîne de conservation** (*chain of custody*) trace la vie de chaque preuve, de sa collecte à sa restitution :

```text
PREUVE PC-COMPTA-07-RAM
Description   Image mémoire de PC-COMPTA-07 (16 Go), outil WinPmem 4.0
Acquisition   14/10/2026 11:05 UTC par A. Martin (SOC), poste isolé par l'EDR à 10:51
SHA-256       9b1e…c4a2
Stockage      coffre chiffré INC-2026-031, accès restreint au CSIRT
Transferts    14/10 14:20 UTC  A. Martin → J. Leroy (N3), analyse, hash vérifié
```

Une rupture de cette chaîne (une preuve dont on ne sait pas qui l'a eue entre les mains) permet de la contester.

## La mémoire avec Volatility 3

**Volatility 3** analyse une image mémoire. La syntaxe : `vol -f memoire.raw <plugin>`.

| Plugin | Ce qu'il montre |
|---|---|
| `windows.info` | version du système, date de l'image |
| `windows.pslist` / `windows.pstree` | processus actifs, et leur généalogie |
| `windows.psscan` | processus retrouvés dans toute la mémoire, y compris terminés ou cachés |
| `windows.cmdline` | ligne de commande de chaque processus |
| `windows.netscan` | connexions et ports en écoute, avec le processus propriétaire |
| `windows.malfind` | régions mémoire exécutables suspectes (code injecté) |
| `windows.dlllist`, `windows.handles` | bibliothèques chargées, objets ouverts |
| `windows.filescan`, `windows.dumpfiles` | fichiers présents en mémoire, et leur extraction |

> [!EXAMPLE]
> `windows.pstree` montre `winword.exe → powershell.exe → rundll32.exe`. `windows.cmdline` révèle `powershell -w hidden -enc …`. `windows.netscan` attribue à `rundll32.exe` une connexion vers `203.0.113.80:443`. `windows.malfind` signale une région exécutable sans fichier associé dans ce même `rundll32.exe`. En quatre commandes : document piégé, chargeur PowerShell, implant injecté et son serveur de commande.

Un processus présent dans `psscan` mais absent de `pslist` est soit terminé, soit **caché** par un rootkit qui s'est retiré de la liste des processus actifs.

## Les artefacts Windows

Windows enregistre énormément de choses, souvent pour des raisons de performance ou de compatibilité. Ce sont autant de preuves.

| Artefact | Emplacement | Ce qu'il prouve |
|---|---|---|
| **Prefetch** | `C:\Windows\Prefetch\*.pf` | **exécution** d'un programme : nombre, jusqu'à 8 dernières dates (activé sur les postes, souvent désactivé sur les serveurs) |
| **Amcache** | `C:\Windows\AppCompat\Programs\Amcache.hve` | programmes présents ou exécutés, avec chemin et **hash SHA-1** |
| **ShimCache** | ruche `SYSTEM` | **présence** d'un programme sur le disque (pas toujours son exécution) |
| **$MFT** | racine du volume NTFS | tous les fichiers, avec leurs horodatages, même supprimés récemment |
| **$UsnJrnl** | `$Extend\$UsnJrnl:$J` | journal des modifications de fichiers (créations, renommages, suppressions) |
| **Registre** | ruches `SYSTEM`, `SOFTWARE`, `SAM`, `SECURITY`, `NTUSER.DAT`, `UsrClass.dat` | configuration, persistance, comptes, activité de l'utilisateur |
| **UserAssist, ShellBags** | `NTUSER.DAT`, `UsrClass.dat` | programmes lancés par l'utilisateur, dossiers ouverts |
| **LNK, Jump Lists** | profil de l'utilisateur | fichiers ouverts, y compris sur des supports amovibles |
| **SRUM** | `C:\Windows\System32\sru\SRUDB.dat` | volume réseau consommé par application, sur environ 30 jours |
| **Journaux** | `C:\Windows\System32\winevt\Logs\*.evtx` | voir le module Journaux |

Les outils de référence sont gratuits : les **outils d'Eric Zimmerman** (PECmd pour le Prefetch, AmcacheParser, AppCompatCacheParser, MFTECmd, RECmd et Registry Explorer, EvtxECmd, Timeline Explorer).

### Les deux horloges de la MFT

Chaque fichier NTFS porte deux jeux d'horodatages : **$STANDARD_INFORMATION** ($SI, affiché par l'Explorateur, facile à modifier) et **$FILE_NAME** ($FN, géré par le système, beaucoup plus difficile à falsifier). Un fichier dont la date de création $SI est en 2019 mais la date $FN d'hier a très probablement été **antidaté** (*timestomping*, T1070.006).

## La super-timeline

La question centrale d'une investigation est « **que s'est-il passé, dans quel ordre ?** ». La **super-timeline** fusionne tous les horodatages d'un système en une seule chronologie.

```text
log2timeline.py --storage-file pc07.plaso image_pc07.E01   # extraction
psort.py -o l2tcsv -w pc07.csv pc07.plaso "date > '2026-10-14 10:00:00'"
```

| Heure (UTC) | Source | Événement |
|---|---|---|
| 10:38:12 | Navigateur / Outlook | ouverture de la pièce jointe `Facture_2026.docm` |
| 10:42:05 | Prefetch | première exécution de `POWERSHELL.EXE` dans la journée |
| 10:42:07 | $MFT | création de `C:\Users\Public\update.exe` |
| 10:42:09 | Registre (Run) | valeur `Updater` → `C:\Users\Public\update.exe` |
| 10:44:31 | Sysmon 10 | `update.exe` accède à `lsass.exe` |
| 10:51:00 | EDR | poste isolé par le SOC |

On analyse ensuite la chronologie dans **Timesketch** ou **Timeline Explorer** : on part d'un point connu (l'alerte), on regarde ce qui précède (comment est-il entré ?) et ce qui suit (qu'a-t-il fait ?).

> [!TIP]
> Le lab [Chronologie d'une compromission](/labs/lab-forensic-timeline) te fait remettre dans l'ordre des artefacts de sources et de fuseaux différents, et repérer un fichier antidaté.

## À retenir

- **Préserver, documenter, travailler sur des copies.** Isoler sans éteindre.
- **Ordre de volatilité** (RFC 3227) : mémoire d'abord, disque ensuite, journaux et sauvegardes enfin.
- Acquisition : mémoire (WinPmem, DumpIt), disque (FTK Imager, E01, bloqueur d'écriture), **triage** (KAPE, Velociraptor). Un **hash SHA-256** pour chaque preuve.
- **Chaîne de conservation** : qui, quand, pourquoi, hash vérifié, à chaque transfert.
- **Volatility 3** : `pstree`, `cmdline`, `netscan`, `malfind`, et `psscan` pour les processus cachés.
- Artefacts : **Prefetch** et **Amcache** (exécution), **ShimCache** (présence), **$MFT** et **$UsnJrnl** (fichiers), registre, LNK, SRUM.
- $SI se falsifie, $FN beaucoup moins : un écart trahit le **timestomping**.
- **Super-timeline** avec plaso (log2timeline, psort), analysée dans Timesketch ou Timeline Explorer.
