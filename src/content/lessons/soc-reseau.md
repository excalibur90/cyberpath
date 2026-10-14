Un poste peut mentir : un malware efface ses fichiers, désactive des journaux, se cache dans un processus légitime. Le réseau, lui, ne ment pas : pour recevoir ses ordres ou sortir des données, un attaquant **doit communiquer**. L'analyse du trafic permet de repérer un scan, un canal de commande (C2) ou une exfiltration, même quand rien n'a été vu sur les postes. Avec un trafic presque entièrement chiffré, l'enjeu n'est plus de tout lire, mais de savoir exploiter les **métadonnées**.

> [!IMPORTANT]
> Trois niveaux de détail, trois usages : la **capture complète** (pcap) prouve et montre le contenu, les **métadonnées** (Zeek, flux) permettent de chercher sur des semaines, les **alertes IDS** (Suricata) signalent ce qui est déjà connu. Un SOC les combine.

## Où et quoi capturer

```mermaid
flowchart LR
    A["Trafic réseau"] -->|"port miroir (SPAN)<br/>ou TAP"| B["Sonde"]
    B --> C["Capture complète<br/>pcap"]
    B --> D["Zeek<br/>métadonnées"]
    B --> E["Suricata<br/>alertes IDS"]
    D --> F["SIEM"]
    E --> F
```

| Source | Contenu | Durée de conservation typique | Limite |
|---|---|---|---|
| **pcap** | tous les paquets, contenu compris | quelques heures à quelques jours | énorme, souvent chiffré |
| **Zeek** | un résumé par connexion, requête DNS, requête HTTP, poignée de main TLS | des mois | pas le contenu |
| **NetFlow, IPFIX** | IP, ports, volumes, durées (équipements réseau) | des mois | très peu de contexte |
| **Suricata** | alertes sur signatures, journaux de protocoles (eve.json) | des mois | ne voit que ce que décrivent les règles |

Le chiffrement (TLS 1.3, et bientôt le SNI chiffré par ECH) réduit ce qu'on peut lire. Ce qui reste visible devient d'autant plus précieux : **qui parle à qui, quand, combien, à quel rythme, avec quel client TLS**.

## Wireshark : les filtres

Deux syntaxes à ne pas confondre :

| | Filtre de **capture** | Filtre d'**affichage** |
|---|---|---|
| Rôle | décide de ce qui est **enregistré** | masque à l'écran des paquets **déjà capturés** |
| Syntaxe | BPF (celle de tcpdump) | champs Wireshark |
| Exemple | `host 10.20.4.17 and port 443` | `ip.addr == 10.20.4.17 && tcp.port == 443` |
| Erreur possible | ce qui est exclu est **perdu** | aucune perte, on peut changer à tout moment |

Les filtres d'affichage à connaître :

| Filtre | Ce qu'il montre |
|---|---|
| `ip.addr == 10.20.4.17` | tout le trafic d'une machine |
| `tcp.flags.syn == 1 && tcp.flags.ack == 0` | les tentatives d'ouverture de connexion (un scan en produit des milliers) |
| `dns.qry.name contains "update"` | les requêtes DNS qui contiennent un mot |
| `http.request.method == "POST"` | les envois de données en HTTP |
| `tls.handshake.extensions_server_name` | le **SNI** : le nom du site demandé en HTTPS, en clair |
| `frame contains "password"` | les paquets contenant une chaîne |
| `!(arp or dns or icmp)` | enlever le bruit de fond |

Avant de filtrer, les menus **Statistiques** donnent la vue d'ensemble : *Conversations* (qui parle le plus avec qui), *Hiérarchie des protocoles* (un protocole inattendu ?), *Endpoints* (les machines présentes).

## Reconstituer un échange

**Suivre le flux TCP** (*Follow TCP Stream*) recolle les segments dans l'ordre et affiche la conversation complète, une couleur par sens. C'est la façon la plus rapide de lire une requête HTTP en clair, une commande envoyée à un serveur ou un mot de passe transmis sans chiffrement.

**Fichier > Exporter les objets > HTTP** récupère les fichiers transférés en clair (exécutables, scripts, documents) : on calcule ensuite leur hash pour en vérifier la réputation, **sans les ouvrir**.

> [!WARNING]
> Une capture issue d'un incident contient du code malveillant et parfois des données personnelles. On l'ouvre dans une VM d'analyse isolée, on ne double-clique jamais sur un objet exporté, et on la stocke comme une preuve (hash, accès restreint).

## Zeek : les métadonnées

**Zeek** observe le trafic et écrit des journaux structurés par protocole. Le champ **uid** relie tous les journaux d'une même connexion.

| Journal | Contenu |
|---|---|
| `conn.log` | chaque connexion : IP et ports, protocole, service détecté, durée, **octets envoyés et reçus**, état |
| `dns.log` | requête, type (A, TXT…), réponses, code de retour (NXDOMAIN…) |
| `http.log` | hôte, URI, méthode, user-agent, code de réponse |
| `ssl.log` | version TLS, SNI, résultat de la validation du certificat |
| `files.log` | fichiers vus passer, avec leur hash |

```text
$ cat conn.log | zeek-cut ts id.orig_h id.resp_h id.resp_p orig_bytes resp_bytes
1791965414.12   10.20.4.17   203.0.113.80   443   312   1180
1791965474.09   10.20.4.17   203.0.113.80   443   312   1180
1791965534.15   10.20.4.17   203.0.113.80   443   312   1180
1791965594.11   10.20.4.17   203.0.113.80   443   312   1180
```

Le même poste, la même destination, **toutes les 60 secondes**, toujours **312 octets** envoyés : un humain ne navigue pas ainsi. C'est la signature d'un implant qui vient chercher ses ordres.

> [!TIP]
> Le sens des octets raconte l'histoire. `orig_bytes` (envoyés par le client) très supérieur à `resp_bytes` signale une **sortie** de données ; l'inverse, un téléchargement.

## Suricata : les règles IDS

**Suricata** (comme Snort) compare le trafic à des **signatures**. Le jeu de règles gratuit le plus utilisé est **ET Open** (Emerging Threats). Une règle a trois parties : l'action, l'en-tête, les options.

```text
alert http $HOME_NET any -> $EXTERNAL_NET any (
    msg:"Implant : envoi POST vers /gate.php";
    flow:established,to_server;
    http.method; content:"POST";
    http.uri; content:"/gate.php"; endswith;
    classtype:trojan-activity; sid:1000001; rev:1;)
```

| Partie | Ici | Sens |
|---|---|---|
| Action | `alert` | alerter (`drop` pour bloquer en IPS) |
| En-tête | `http $HOME_NET any -> $EXTERNAL_NET any` | protocole, source, destination, sens |
| Options | `content`, `http.uri`, `sid`… | ce qu'il faut trouver, et l'identifiant de la règle |

En **IDS**, Suricata reçoit une copie du trafic et alerte. En **IPS**, il est placé **en coupure** : une règle `drop` bloque réellement le paquet, avec le risque de couper un flux légitime si la règle se trompe.

## Beaconing et empreintes TLS

Un **beacon** est la connexion périodique d'un implant vers son serveur de commande. Ses signes :

| Indice | Ce qu'on observe |
|---|---|
| **Régularité** | intervalle stable, même avec un **jitter** (variation aléatoire de ± 10 à 50 %) |
| **Taille constante** | des requêtes et réponses presque identiques quand il n'y a pas d'ordre |
| **Durée** | des connexions qui continuent jour et nuit, week-end compris |
| **Destination rare** | un domaine que presque aucun autre poste ne contacte, souvent récent |

Même avec du jitter, sur des centaines de connexions, la distribution des intervalles reste resserrée : des outils comme **RITA** (sur les journaux Zeek) calculent un score de beaconing à partir de ces indices.

**JA3** et **JA4** identifient le **client TLS** sans rien déchiffrer : ce sont des empreintes calculées à partir du ClientHello (version, suites de chiffrement, extensions). Un navigateur, un script Python ou un implant Cobalt Strike par défaut n'ont pas la même empreinte. JA4, plus récent, reste stable malgré l'ordre aléatoire des extensions qu'utilisent les navigateurs modernes, et se lit plus facilement.

> [!NOTE]
> Une empreinte TLS ne prouve rien à elle seule : des programmes différents peuvent partager la même, et un attaquant peut imiter celle d'un navigateur. C'est un indice à combiner avec la régularité, la destination et le processus à l'origine sur le poste.

## Exfiltration et tunnel DNS

| Technique | Indices réseau |
|---|---|
| **Envoi HTTPS** vers un stockage cloud ou un serveur loué | gros `orig_bytes`, destination rare, horaire inhabituel |
| **Tunnel DNS** | sous-domaines longs et aléatoires sous un même domaine, beaucoup de noms uniques, types TXT ou NULL |
| **Tunnel ICMP** | pings anormalement gros ou nombreux |
| **Protocoles inattendus** | SSH, FTP ou SMB sortant vers Internet depuis un poste utilisateur |

```text
dns.log
query                                                     qtype
a3f9c2e17b0d44e1.9f2a7c.data.exfil-cdn.net                TXT
0c71e9ab2f4d8813.9f2a7c.data.exfil-cdn.net                TXT
e48b0a6c93f1d257.9f2a7c.data.exfil-cdn.net                TXT
```

Compter les **sous-domaines distincts par domaine parent** est une détection simple et efficace : un domaine normal en a quelques-uns, un tunnel des milliers.

Le lab [Repérer un beaconing](/labs/lab-beaconing) te fait appliquer ce raisonnement à un journal de proxy.

## À retenir

- **pcap** pour prouver et lire le contenu, **Zeek** pour chercher sur la durée, **Suricata** pour les menaces connues.
- Filtre de **capture** (BPF) : ce qui est exclu est perdu. Filtre d'**affichage** : on masque seulement.
- Filtres utiles : `ip.addr`, `tcp.flags.syn == 1 && tcp.flags.ack == 0`, `dns.qry.name`, `tls.handshake.extensions_server_name`.
- **Follow TCP Stream** pour lire un échange, **Export Objects** pour récupérer les fichiers (et les hacher sans les ouvrir).
- Zeek : `conn.log` (volumes et durées), `dns.log`, `http.log`, `ssl.log`, reliés par **uid**.
- Règle Suricata : action, en-tête, options. IDS alerte, IPS bloque en coupure.
- Beaconing : régularité (même avec jitter), taille constante, durée, destination rare. **JA3/JA4** identifient le client TLS.
- Exfiltration : sens des octets ; tunnel DNS : beaucoup de sous-domaines longs et uniques sous un même domaine.
