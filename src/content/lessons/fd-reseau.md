Quand tu analyses une alerte, que tu lis une capture Wireshark ou que tu écris une règle de pare-feu, tu manipules toujours les mêmes briques : des adresses, des ports, des couches et des routes. Cette leçon les reprend depuis le début, avec un objectif simple : qu'à la fin tu saches dire **ce qui se passe réellement sur le réseau** quand ton navigateur ouvre une page.

> [!IMPORTANT]
> Le fil rouge de la leçon : chaque couche ajoute son en-tête au message (c'est l'**encapsulation**), et chaque équipement ne lit que les couches dont il a besoin. Un switch lit les adresses MAC, un routeur lit les adresses IP, un pare-feu applicatif lit tout.

## Les modèles en couches : OSI et TCP/IP

Un réseau est découpé en couches pour que chaque problème soit traité une seule fois : le câble n'a pas à connaître HTTP, et HTTP n'a pas à savoir si tu es en Wi-Fi ou en fibre.

| Couche OSI | Nom | TCP/IP | Ce qu'on y trouve | Unité |
|---|---|---|---|---|
| 7 | Application | Application | HTTP, DNS, SMTP, SSH | message |
| 6 | Présentation | Application | encodage, chiffrement TLS (en pratique) | |
| 5 | Session | Application | ouverture et reprise de sessions | |
| 4 | Transport | Transport | **TCP, UDP**, ports | segment / datagramme |
| 3 | Réseau | Internet | **IP**, ICMP, routage | paquet |
| 2 | Liaison | Accès réseau | **Ethernet, MAC**, ARP, VLAN | trame |
| 1 | Physique | Accès réseau | câble, fibre, ondes radio | bits |

Le modèle **OSI** (7 couches) sert surtout à parler : « c'est un problème de couche 2 » veut dire « regarde les switchs et les VLAN ». Le modèle **TCP/IP** (4 couches) décrit ce qui est réellement implémenté sur Internet.

```mermaid
flowchart LR
    A["Données HTTP"] --> B["En-tête TCP + données<br/>(segment)"]
    B --> C["En-tête IP + segment<br/>(paquet)"]
    C --> D["En-tête Ethernet + paquet + FCS<br/>(trame)"]
    D --> E["Bits sur le câble"]
```

> [!TIP]
> Moyen mnémotechnique de la couche 1 à 7 : « **P**our **L**e **R**éseau, **T**out **S**e **P**asse **A**utomatiquement » (Physique, Liaison, Réseau, Transport, Session, Présentation, Application).

**Pourquoi c'est utile en sécurité ?** Parce que chaque attaque vise une couche : l'usurpation ARP vise la couche 2, l'usurpation d'adresse IP la couche 3, un scan de ports la couche 4, une injection SQL la couche 7. Et chaque défense aussi : un pare-feu classique filtre en couches 3 et 4, un WAF en couche 7.

## Adressage IPv4 et notation CIDR

Une adresse IPv4 fait **32 bits**, écrite en 4 octets décimaux : `192.168.10.37`. Elle se découpe en deux parties :

- la **partie réseau**, commune à toutes les machines du même réseau ;
- la **partie hôte**, propre à chaque machine.

Le **masque** dit où s'arrête la partie réseau. En notation **CIDR**, on écrit simplement le nombre de bits réseau après une barre : `192.168.10.0/24` signifie « les 24 premiers bits identifient le réseau ».

| CIDR | Masque | Adresses au total | Hôtes utilisables |
|---|---|---|---|
| /30 | 255.255.255.252 | 4 | 2 |
| /29 | 255.255.255.248 | 8 | 6 |
| /28 | 255.255.255.240 | 16 | 14 |
| /27 | 255.255.255.224 | 32 | 30 |
| /26 | 255.255.255.192 | 64 | 62 |
| /24 | 255.255.255.0 | 256 | 254 |
| /16 | 255.255.0.0 | 65 536 | 65 534 |

La formule à retenir : **hôtes utilisables = 2^(32 − préfixe) − 2**. On retire deux adresses : l'**adresse réseau** (tous les bits hôte à 0) et l'adresse de **broadcast** (tous les bits hôte à 1).

> [!EXAMPLE]
> **Calcul complet de `172.16.5.130/26`.**
> 1. /26 laisse 32 − 26 = **6 bits** pour les hôtes, donc des blocs de 2⁶ = **64 adresses**.
> 2. Les blocs du dernier octet commencent à 0, 64, 128, 192. 130 tombe dans le bloc **128 à 191**.
> 3. Adresse réseau : `172.16.5.128`. Broadcast : `172.16.5.191`.
> 4. Plage d'hôtes : `172.16.5.129` à `172.16.5.190`, soit **62 hôtes**.

La méthode du « nombre magique » marche à tous les coups : **256 − valeur du masque dans l'octet concerné** donne la taille du bloc. Pour un /26, le masque vaut 192 dans le dernier octet : 256 − 192 = 64.

### Adresses privées et adresses spéciales

Trois plages sont réservées aux réseaux internes (RFC 1918) et ne sont jamais routées sur Internet :

| Plage | CIDR | Usage typique |
|---|---|---|
| 10.0.0.0 à 10.255.255.255 | 10.0.0.0/8 | grandes entreprises, cloud |
| 172.16.0.0 à 172.31.255.255 | 172.16.0.0/12 | entreprises, Docker |
| 192.168.0.0 à 192.168.255.255 | 192.168.0.0/16 | box, petits réseaux |

À connaître aussi : `127.0.0.0/8` (la boucle locale, ta propre machine), `169.254.0.0/16` (adresse APIPA : la machine n'a pas obtenu de DHCP, c'est souvent le signe d'une panne) et `0.0.0.0` (« toutes les interfaces » quand un service écoute).

> [!WARNING]
> Un service qui écoute sur `0.0.0.0` est joignable depuis **toutes** les interfaces, y compris celle exposée sur le réseau. Un service sur `127.0.0.1` n'est joignable que depuis la machine elle-même. C'est l'une des premières choses à vérifier lors d'un audit (`ss -tlnp` sous Linux).

### IPv6 en bref

IPv6 utilise **128 bits**, écrits en 8 groupes hexadécimaux : `2001:0db8:0000:0000:0000:0000:0000:0001`, que l'on abrège en `2001:db8::1` (les zéros de tête sautent, et `::` remplace une seule suite de groupes nuls). Il n'y a plus de broadcast ni, en général, de NAT. Les adresses commençant par `fe80::` sont locales au lien.

Point de sécurité souvent oublié : beaucoup de machines ont IPv6 **activé par défaut**. Si ton pare-feu ne filtre que l'IPv4, une partie du trafic passe à côté.

## ARP et adresses MAC

Sur un réseau local, les trames Ethernet ne connaissent pas les adresses IP : elles circulent d'une **adresse MAC** à une autre (48 bits, par exemple `3c:22:fb:8a:01:7e`, gravée dans la carte réseau). Il faut donc un mécanisme pour trouver la MAC qui correspond à une IP : c'est **ARP**.

```mermaid
sequenceDiagram
    participant PC as PC 192.168.1.20
    participant LAN as Tout le réseau local
    participant GW as Box 192.168.1.1
    PC->>LAN: ARP Request (broadcast) : qui a 192.168.1.1 ?
    GW-->>PC: ARP Reply : 192.168.1.1 est à aa:bb:cc:11:22:33
    Note over PC: Le PC garde la correspondance<br/>dans son cache ARP
```

Le problème : **ARP n'a aucune authentification**. N'importe quelle machine peut répondre « c'est moi » à la place de la passerelle. C'est l'**ARP spoofing** (ou ARP poisoning) : l'attaquant se place au milieu et voit passer tout le trafic de la victime.

> [!NOTE]
> Les défenses existent au niveau des switchs : **Dynamic ARP Inspection** (le switch vérifie les réponses ARP contre la table DHCP), la sécurité de port, et bien sûr le chiffrement de bout en bout (TLS), qui rend l'interception inutile même si elle réussit.

## Switch, routeur et table de routage

| Équipement | Couche | Il lit | Son rôle |
|---|---|---|---|
| Switch | 2 | adresses MAC | relier les machines d'un même réseau |
| Routeur | 3 | adresses IP | relier des réseaux différents |
| Pare-feu | 3 à 7 | IP, ports, parfois le contenu | autoriser ou bloquer des flux |

Quand ta machine veut joindre une adresse IP, elle se pose une seule question : **la destination est-elle dans mon réseau ?** Si oui, elle envoie directement (après un ARP). Si non, elle envoie à sa **passerelle par défaut**, qui fera suivre.

Chaque routeur prend sa décision avec sa **table de routage** et la règle du **préfixe le plus long** (*longest prefix match*) : parmi les routes qui correspondent, il choisit la plus précise.

```text
Destination        Passerelle      Interface
0.0.0.0/0          203.0.113.1     wan0      ← route par défaut
10.0.0.0/8         10.255.0.1      lan1
10.20.0.0/16       10.20.0.254     lan2
```

> [!EXAMPLE]
> Un paquet pour `10.20.4.7` correspond à la fois à `0.0.0.0/0`, `10.0.0.0/8` et `10.20.0.0/16`. Le routeur choisit **/16**, la plus précise, et l'envoie sur `lan2`. Un paquet pour `8.8.8.8` ne correspond qu'à la route par défaut : il part vers Internet.

Sous Linux, `ip route` affiche la table ; sous Windows, `route print`. Et `traceroute` (ou `tracert`) montre chaque routeur traversé, grâce au champ **TTL** de l'en-tête IP, qui diminue de 1 à chaque saut.

## TCP, UDP et les ports

La couche transport ajoute les **ports** : l'adresse IP désigne la machine, le port désigne le service sur cette machine. Les ports 0 à 1023 sont dits « bien connus » : 22 SSH, 25 SMTP, 53 DNS, 80 HTTP, 443 HTTPS, 445 SMB, 3389 RDP.

| | TCP | UDP |
|---|---|---|
| Connexion | oui, établie avant l'échange | non |
| Fiabilité | accusés de réception, retransmission, ordre garanti | aucune garantie |
| Vitesse | plus lent | plus rapide |
| Exemples | HTTP, SSH, SMTP | DNS, DHCP, VoIP, jeux, QUIC |

### Le handshake en trois temps

Avant d'échanger la moindre donnée, TCP établit une connexion en trois messages :

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Serveur :443
    C->>S: SYN (seq = x)
    S-->>C: SYN-ACK (seq = y, ack = x + 1)
    C->>S: ACK (ack = y + 1)
    Note over C,S: Connexion établie (ESTABLISHED)
    C->>S: Données (requête HTTP chiffrée)
    C->>S: FIN
    S-->>C: ACK puis FIN
    C->>S: ACK
```

Les **drapeaux** (*flags*) TCP à reconnaître dans une capture :

| Flag | Sens | Ce que ça révèle en sécurité |
|---|---|---|
| SYN | demande d'ouverture | beaucoup de SYN sans suite : scan ou SYN flood |
| ACK | accusé de réception | présent dans presque tous les segments après l'ouverture |
| FIN | fermeture propre | fin normale d'une connexion |
| RST | coupure brutale | port fermé, ou connexion refusée par un pare-feu |
| PSH | données à transmettre tout de suite | sessions interactives |
| URG | données urgentes | rare, parfois utilisé pour l'évasion |

> [!TIP]
> Un **scan SYN** (`nmap -sS`) envoie un SYN et regarde la réponse : **SYN-ACK** = port ouvert, **RST** = port fermé, **aucune réponse** = port filtré par un pare-feu. Le scanner n'envoie jamais le dernier ACK, d'où le nom de « scan semi-ouvert ».

## NAT et PAT

Il y a beaucoup plus d'appareils que d'adresses IPv4 publiques. La solution est le **NAT** (*Network Address Translation*) : la box ou le pare-feu remplace l'adresse privée de la source par sa propre adresse publique.

La forme la plus courante est le **PAT** (*Port Address Translation*, aussi appelé NAT overload) : des dizaines de machines partagent **une seule adresse publique**, et le routeur les distingue grâce au **port source**.

```mermaid
flowchart LR
    A["PC 192.168.1.20:51000"] --> N
    B["PC 192.168.1.21:51000"] --> N
    N["Box (PAT)<br/>table de traduction"] -->|"203.0.113.5:40001"| I(("Internet"))
    N -->|"203.0.113.5:40002"| I
```

| Interne | Externe (après PAT) | Destination |
|---|---|---|
| 192.168.1.20:51000 | 203.0.113.5:40001 | 93.184.216.34:443 |
| 192.168.1.21:51000 | 203.0.113.5:40002 | 93.184.216.34:443 |

Conséquences pratiques :

- depuis Internet, on ne peut pas joindre directement une machine interne : il faut une **redirection de port** (port forwarding), à ouvrir avec prudence ;
- dans les journaux d'un site web, toute ton entreprise apparaît souvent sous **la même adresse IP**. Pour identifier un poste lors d'une enquête, il faut les **journaux du NAT** (date, heure, port source).

> [!WARNING]
> Le NAT n'est **pas** un pare-feu. Il bloque par effet de bord les connexions entrantes non sollicitées, mais il ne filtre rien de ce qui sort : un logiciel malveillant peut parfaitement contacter son serveur de commande.

## VLAN : segmenter sans recâbler

Un **VLAN** découpe un switch physique en plusieurs réseaux logiques isolés. Les postes des RH, les caméras et les serveurs peuvent partager les mêmes switchs sans pouvoir se parler directement : pour passer d'un VLAN à l'autre, il faut traverser un routeur ou un pare-feu, où l'on applique des règles.

- Un **port d'accès** appartient à un seul VLAN (le poste ne voit rien de particulier).
- Un **port trunk** transporte plusieurs VLAN entre switchs : chaque trame reçoit une étiquette **802.1Q** de 4 octets avec le numéro de VLAN.

```mermaid
flowchart TB
    FW["Pare-feu / routeur<br/>filtre entre VLAN"]
    SW["Switch"]
    FW <-->|"trunk 802.1Q"| SW
    SW --- U["VLAN 10 Utilisateurs"]
    SW --- S["VLAN 20 Serveurs"]
    SW --- C["VLAN 30 Caméras (IoT)"]
```

La segmentation est l'une des mesures les plus efficaces contre les rançongiciels : si l'attaquant compromet un poste, il ne peut pas atteindre directement les serveurs de sauvegarde ou les automates industriels.

> [!NOTE]
> Attaque connue : le **VLAN hopping**, par usurpation de trunk (le switch négocie un trunk avec l'attaquant via DTP) ou par double étiquetage. Défense : désactiver la négociation automatique (DTP), ne pas utiliser le VLAN 1, et forcer les ports utilisateurs en mode accès.

## Ce qui se passe quand tu ouvres une page web

Toutes les notions de la leçon s'enchaînent en quelques millisecondes :

```mermaid
sequenceDiagram
    participant PC as Ton PC
    participant GW as Passerelle
    participant DNS as Serveur DNS
    participant W as Serveur web
    PC->>GW: ARP : qui a l'adresse de la passerelle ?
    GW-->>PC: Voici ma MAC
    PC->>DNS: DNS (UDP 53) : adresse de example.com ?
    DNS-->>PC: 93.184.216.34
    PC->>W: TCP SYN vers 443 (via la passerelle, avec PAT)
    W-->>PC: SYN-ACK
    PC->>W: ACK puis handshake TLS
    PC->>W: Requête HTTP chiffrée
    W-->>PC: Page web
```

Si tu sais expliquer chaque flèche de ce schéma, tu as le socle réseau attendu en entretien.

## À retenir

- Chaque couche encapsule la précédente ; chaque équipement lit seulement ce dont il a besoin (switch : MAC, routeur : IP).
- Hôtes utilisables d'un réseau = 2^(32 − préfixe) − 2. Taille du bloc = 256 − valeur du masque.
- ARP traduit IP → MAC sans authentification : c'est la porte ouverte à l'interception sur un réseau local.
- Le routeur choisit la route au **préfixe le plus long** ; la route par défaut est `0.0.0.0/0`.
- TCP s'ouvre en SYN, SYN-ACK, ACK. Un RST signifie souvent « port fermé ».
- Le PAT partage une IP publique grâce aux ports source ; ce n'est pas une mesure de sécurité.
- Les VLAN segmentent le réseau ; le filtrage se fait au passage entre VLAN.

> [!TIP]
> Pour ancrer tout ça, fais le lab [Sous-réseaux à volonté](/labs/lab-subnet) (il génère de nouveaux exercices à chaque fois), puis ouvre Wireshark et retrouve dans ta propre capture un ARP, une requête DNS et un handshake TCP complet. Filtres utiles : `arp`, `dns`, `tcp.flags.syn == 1`.
