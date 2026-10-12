La majorité des serveurs, des équipements réseau, des conteneurs et des outils de sécurité tournent sous Linux. En SOC, tu liras ses journaux ; en audit, tu chercheras ses erreurs de configuration ; en cloud, tu t'y connecteras tous les jours. Cette leçon se concentre sur ce qui sert vraiment en sécurité.

> [!IMPORTANT]
> Sous Linux, **tout est fichier** : la configuration, les journaux, les périphériques, et même les informations sur les processus (`/proc`). Savoir où se trouvent les fichiers et qui a le droit de les lire, c'est déjà la moitié de la sécurité d'un système.

## L'arborescence : où se trouve quoi

Linux suit le **FHS** (*Filesystem Hierarchy Standard*). Une seule racine `/`, pas de lettres de lecteur.

| Répertoire | Contenu | Pourquoi ça t'intéresse |
|---|---|---|
| `/etc` | configuration du système | `passwd`, `shadow`, `sudoers`, `ssh/sshd_config`, `crontab` |
| `/var/log` | journaux | `auth.log` ou `secure`, `syslog`, journaux des services |
| `/home` | dossiers des utilisateurs | `.bash_history`, `.ssh/authorized_keys` |
| `/root` | dossier de l'administrateur | ne doit être lisible que par root |
| `/tmp`, `/dev/shm` | fichiers temporaires, écrits par tous | lieux favoris pour déposer un outil malveillant |
| `/bin`, `/usr/bin`, `/sbin` | programmes | binaires système, à surveiller s'ils changent |
| `/proc` | état du noyau et des processus | `/proc/<pid>/cmdline`, connexions, mémoire |
| `/opt`, `/srv` | applications tierces, données servies | applications métier, sites web |

```bash
pwd                       # où suis-je ?
ls -la /etc/ssh           # lister, fichiers cachés et droits compris
cd /var/log && ls -lt     # trier par date de modification
find / -mmin -60 -type f 2>/dev/null   # fichiers modifiés depuis une heure
```

> [!TIP]
> En investigation, `find` est ton meilleur ami : fichiers récemment modifiés (`-mmin`, `-mtime`), fichiers appartenant à un utilisateur (`-user`), fichiers SUID (`-perm -4000`), fichiers dans `/tmp` qui sont exécutables (`-perm -u+x`).

## Permissions : lire `-rwxr-x---`

Chaque fichier a un **propriétaire**, un **groupe**, et trois triplets de droits :

```text
-rwxr-x---  1  alice  devs  4096  script.sh
│└┬┘└┬┘└┬┘
│ │  │  └── autres : ---  (aucun droit)
│ │  └───── groupe devs : r-x (lire, exécuter)
│ └──────── propriétaire alice : rwx (tout)
└────────── type : - fichier, d dossier, l lien
```

| Droit | Sur un fichier | Sur un dossier | Valeur |
|---|---|---|---|
| `r` | lire le contenu | lister les fichiers | 4 |
| `w` | modifier | créer et supprimer des fichiers dedans | 2 |
| `x` | exécuter | entrer dans le dossier (`cd`) | 1 |

En notation octale, on additionne : `rwx` = 7, `r-x` = 5, `r--` = 4. Donc `chmod 750 script.sh` donne `rwxr-x---`.

```bash
chmod 640 config.ini        # rw- r-- ---
chmod u+x script.sh         # ajoute l'exécution au propriétaire
chown alice:devs fichier    # change propriétaire et groupe
```

> [!EXAMPLE]
> `/etc/shadow` contient les empreintes des mots de passe. Ses droits doivent ressembler à `-rw-r----- root shadow` : lisible par root et le groupe shadow uniquement. Si tu trouves `-rw-r--r--`, n'importe quel utilisateur peut copier les empreintes et tenter de les casser hors ligne : c'est une faille critique.

### SUID, SGID et sticky bit : les droits spéciaux

| Bit | Affichage | Effet | Exemple légitime |
|---|---|---|---|
| **SUID** (4000) | `-rwsr-xr-x` | le programme s'exécute **avec les droits de son propriétaire** | `/usr/bin/passwd` (root) |
| **SGID** (2000) | `-rwxr-sr-x` | s'exécute avec les droits du groupe ; sur un dossier, les fichiers héritent du groupe | dossiers partagés |
| **Sticky** (1000) | `drwxrwxrwt` | dans un dossier, seul le propriétaire d'un fichier peut le supprimer | `/tmp` |

`passwd` doit être SUID root parce qu'un utilisateur normal doit pouvoir modifier **son** mot de passe dans `/etc/shadow`, qu'il ne peut pas écrire lui-même. Le problème : **un programme SUID root mal écrit, c'est une élévation de privilèges toute prête**.

```bash
find / -perm -4000 -type f 2>/dev/null    # tous les binaires SUID
```

> [!WARNING]
> Un binaire SUID root qui appelle une commande **sans chemin absolu** (par exemple `service` au lieu de `/usr/sbin/service`) est exploitable : l'utilisateur place son propre programme nommé `service` dans un dossier, l'ajoute en tête de sa variable `PATH`, et le binaire l'exécute en root. Le site [GTFOBins](https://gtfobins.github.io/) recense les programmes courants détournables quand ils sont SUID ou autorisés dans sudo.

## Utilisateurs, groupes et sudo

| Fichier | Contenu |
|---|---|
| `/etc/passwd` | les comptes : nom, UID, GID, dossier personnel, shell (lisible par tous) |
| `/etc/shadow` | les empreintes des mots de passe (root uniquement) |
| `/etc/group` | les groupes et leurs membres |
| `/etc/sudoers` (et `/etc/sudoers.d/`) | qui peut faire quoi en tant que root |

```text
alice:x:1001:1001:Alice Martin:/home/alice:/bin/bash
│     │ │    │    │            │           └ shell de connexion
│     │ │    │    │            └ dossier personnel
│     │ │    │    └ description
│     │ │    └ GID (groupe principal)
│     │ └ UID
│     └ x = mot de passe stocké dans /etc/shadow
└ nom d'utilisateur
```

L'**UID 0** est root, quel que soit son nom. Un second compte avec l'UID 0 est un signe classique de **persistance** d'un attaquant.

`sudo` permet d'exécuter une commande avec les droits d'un autre utilisateur (root par défaut), en étant **journalisé**. C'est bien mieux que partager le mot de passe root.

```bash
sudo -l                     # ce que j'ai le droit de faire avec sudo
id                          # mon UID, mon groupe et mes groupes secondaires
getent group sudo           # membres du groupe sudo
```

> [!TIP]
> En test d'intrusion comme en audit, `sudo -l` est l'une des premières commandes à lancer. Une ligne comme `alice ALL=(root) NOPASSWD: /usr/bin/vim` donne en réalité un shell root (`:!/bin/sh` depuis vim). Le principe du **moindre privilège** vaut aussi pour sudo.

## Processus et signaux

Chaque programme lancé est un **processus**, avec un identifiant (**PID**), un parent (**PPID**), un utilisateur et une ligne de commande.

```bash
ps aux                      # tous les processus
ps -ef --forest             # avec l'arborescence parent → enfant
top                         # en temps réel (ou htop)
ss -tulpn                   # ports en écoute et processus associés
lsof -p 1234                # fichiers et connexions ouverts par le PID 1234
```

L'**arborescence des processus** est précieuse en détection : `nginx` qui lance `/bin/sh`, qui lance `curl http://…/x.sh | bash`, c'est le signe qu'une application web a été compromise.

```mermaid
flowchart LR
    A["systemd (PID 1)"] --> B["nginx"]
    B --> C["php-fpm"]
    C -->|anormal| D["/bin/sh"]
    D --> E["curl … | bash"]
    style D stroke:#dc2626,stroke-width:2px
    style E stroke:#dc2626,stroke-width:2px
```

Les **signaux** permettent de parler à un processus :

| Signal | Numéro | Effet |
|---|---|---|
| SIGTERM | 15 | demande d'arrêt propre (par défaut avec `kill`) |
| SIGKILL | 9 | arrêt immédiat, impossible à intercepter |
| SIGHUP | 1 | souvent : recharger la configuration |
| SIGINT | 2 | ce que fait Ctrl+C |
| SIGSTOP | 19 | suspendre (utile pour figer un processus suspect avant analyse) |

> [!NOTE]
> Face à un processus malveillant, ne te précipite pas sur `kill -9` : tu perds sa mémoire, qui contient souvent des preuves (clés, adresses de serveur de commande). On commence par **isoler** la machine du réseau, éventuellement **suspendre** le processus (`kill -STOP`), puis on **collecte** avant d'éradiquer.

## systemd et journald

**systemd** (le PID 1 de la plupart des distributions) démarre et surveille les services. **journald** collecte leurs journaux.

```bash
systemctl status ssh            # état du service
systemctl list-units --type=service --state=running
systemctl list-timers           # tâches planifiées gérées par systemd
journalctl -u ssh --since "1 hour ago"
journalctl -p err -b            # erreurs depuis le dernier démarrage
journalctl _UID=1001            # tout ce qu'a fait l'utilisateur 1001
```

Les services sont décrits par des fichiers d'unité (`/etc/systemd/system/*.service`). Un attaquant qui veut survivre à un redémarrage peut en créer un : c'est la technique de persistance **T1543.002** de MITRE ATT&CK. Les autres endroits classiques à vérifier : `crontab -l`, `/etc/cron.*`, `~/.bashrc` et `~/.ssh/authorized_keys`.

## Les journaux de `/var/log`

| Fichier | Distribution | Contenu |
|---|---|---|
| `/var/log/auth.log` | Debian, Ubuntu | authentifications : SSH, sudo, su |
| `/var/log/secure` | RHEL, Rocky, Fedora | équivalent d'`auth.log` |
| `/var/log/syslog` ou `messages` | toutes | messages généraux du système |
| `/var/log/apache2/`, `/var/log/nginx/` | serveurs web | `access.log` et `error.log` |
| `/var/log/wtmp`, `btmp` | toutes (binaires) | connexions réussies (`last`) et échouées (`lastb`) |

Les lignes à reconnaître dans `auth.log` :

```text
Oct 12 03:14:07 web01 sshd[2211]: Failed password for invalid user admin from 203.0.113.45 port 51122 ssh2
Oct 12 03:14:09 web01 sshd[2213]: Failed password for root from 203.0.113.45 port 51130 ssh2
Oct 12 03:15:41 web01 sshd[2290]: Accepted password for deploy from 203.0.113.45 port 51388 ssh2
Oct 12 03:16:02 web01 sudo:   deploy : TTY=pts/0 ; PWD=/home/deploy ; USER=root ; COMMAND=/bin/bash
```

> [!EXAMPLE]
> Ces quatre lignes racontent une histoire complète : une **force brute** depuis 203.0.113.45 (comptes `admin`, `root`…), puis une **connexion réussie** sur `deploy` depuis la **même IP**, puis une **élévation en root** une vingtaine de secondes plus tard. C'est un incident à escalader immédiatement.

## Pipes et redirections : analyser sans outil

La puissance de la ligne de commande vient de la composition : la sortie d'une commande devient l'entrée de la suivante avec le **pipe** `|`.

| Symbole | Effet |
|---|---|
| `cmd > f` | écrit la sortie dans `f` (écrase) |
| `cmd >> f` | ajoute à la fin de `f` |
| `cmd 2> f` | écrit les **erreurs** dans `f` (`2>/dev/null` pour les jeter) |
| `cmd < f` | lit l'entrée depuis `f` |
| `a \| b` | la sortie de `a` devient l'entrée de `b` |

La boîte à outils de l'analyste : `grep` (filtrer), `cut` et `awk` (extraire des colonnes), `sort`, `uniq -c` (compter), `head`, `tail -f` (suivre en direct), `wc -l` (compter les lignes).

```bash
# Les 10 IP qui ont le plus échoué en SSH
grep "Failed password" /var/log/auth.log \
  | grep -oE "from [0-9.]+" | awk '{print $2}' \
  | sort | uniq -c | sort -rn | head
```

```mermaid
flowchart LR
    A["auth.log<br/>50 000 lignes"] -->|grep Failed| B["2 300 échecs"]
    B -->|"grep -o + awk"| C["2 300 IP"]
    C -->|"sort puis uniq -c"| D["IP + nombre"]
    D -->|"sort -rn puis head"| E["Top 10"]
```

> [!TIP]
> Le lab [Force brute SSH dans auth.log](/labs/lab-ssh-bruteforce) te fait mener exactement cette analyse sur un vrai extrait de journal. Pour t'entraîner sur la ligne de commande en général, les niveaux 0 à 15 de [Bandit](https://overthewire.org/wargames/bandit/) sont la meilleure porte d'entrée.

## À retenir

- Tout est fichier ; la configuration est dans `/etc`, les journaux dans `/var/log`, les dépôts suspects souvent dans `/tmp` et `/dev/shm`.
- `rwx` = 4 + 2 + 1, pour propriétaire, groupe et autres. `/etc/shadow` ne doit jamais être lisible par tous.
- SUID root = exécution avec les droits root : à inventorier (`find / -perm -4000`) et à surveiller.
- UID 0 = root. `sudo -l` révèle souvent un chemin vers root.
- L'arborescence des processus trahit les compromissions (un serveur web qui lance un shell).
- Persistance classique : services systemd, cron, `.bashrc`, clés SSH autorisées.
- `grep | awk | sort | uniq -c | sort -rn | head` : la ligne qui résout la moitié des analyses de journaux.
