Dans presque chaque incident, tu croiseras les mêmes protocoles : un domaine malveillant résolu par **DNS**, une adresse attribuée par **DHCP**, une requête **HTTP** suspecte, un certificat **TLS** douteux, un e-mail de phishing transporté par **SMTP**. Les connaître, c'est savoir où regarder et quoi chercher.

> [!IMPORTANT]
> Pour chaque protocole, retiens trois choses : **à quoi il sert**, **ce qu'il laisse dans les journaux**, et **comment un attaquant le détourne**. C'est exactement ce qu'on te demandera en entretien comme en SOC.

## DNS : l'annuaire d'Internet

Le DNS traduit un nom (`www.example.com`) en adresse IP. Il utilise **UDP sur le port 53** pour les requêtes courantes, et **TCP 53** pour les réponses volumineuses et les transferts de zone.

### Une résolution complète

Ta machine ne fait presque rien elle-même : elle demande à un **résolveur récursif** (celui de ta box, de ton entreprise, ou 1.1.1.1), qui fait tout le travail en interrogeant les serveurs **de manière itérative**.

```mermaid
sequenceDiagram
    participant PC as Ton PC
    participant R as Résolveur récursif
    participant Root as Serveur racine
    participant TLD as Serveur .com
    participant Auth as Serveur faisant autorité<br/>example.com
    PC->>R: www.example.com ?
    R->>Root: www.example.com ?
    Root-->>R: Demande aux serveurs de .com
    R->>TLD: www.example.com ?
    TLD-->>R: Demande à ns1.example.com
    R->>Auth: www.example.com ?
    Auth-->>R: 93.184.216.34 (TTL 3600)
    R-->>PC: 93.184.216.34
    Note over R: La réponse est gardée en cache<br/>pendant le TTL
```

### Les types d'enregistrements

| Type | Contenu | Exemple | Intérêt en sécurité |
|---|---|---|---|
| **A** | adresse IPv4 | `example.com → 93.184.216.34` | savoir où pointe un domaine |
| **AAAA** | adresse IPv6 | `example.com → 2606:2800::1` | ne pas oublier l'IPv6 |
| **CNAME** | alias vers un autre nom | `www → example.com` | prise de contrôle de sous-domaine (*subdomain takeover*) |
| **MX** | serveurs de messagerie | `10 mail.example.com` | savoir qui reçoit les e-mails |
| **TXT** | texte libre | `v=spf1 include:_spf.google.com -all` | SPF, DMARC, vérifications de domaine |
| **NS** | serveurs faisant autorité | `ns1.example.com` | qui contrôle la zone |
| **PTR** | résolution inverse IP → nom | `34.216.184.93.in-addr.arpa` | identifier une IP dans les journaux |

```bash
dig example.com A +short
dig example.com MX
dig _dmarc.example.com TXT +short
nslookup -type=txt example.com     # équivalent sous Windows
```

### Comment le DNS est détourné

- **Tunneling DNS** : des données sont exfiltrées dans des sous-domaines (`aGVsbG8.attaquant.com`). Indices : noms très longs, aléatoires, beaucoup de requêtes TXT vers un même domaine.
- **Domaines fraîchement créés et DGA** : les logiciels malveillants génèrent des noms aléatoires pour joindre leur serveur de commande.
- **Empoisonnement de cache** : faire accepter une fausse réponse à un résolveur. Le **DNSSEC** signe les réponses pour l'empêcher.
- **Subdomain takeover** : un CNAME pointe vers un service cloud supprimé ; l'attaquant recrée le service et récupère le sous-domaine.

> [!TIP]
> Les journaux DNS sont parmi les plus rentables d'un SOC : presque toutes les connexions commencent par une résolution. Un poste qui interroge un domaine créé il y a deux jours mérite toujours un coup d'œil.

## DHCP : obtenir une adresse automatiquement

À son arrivée sur le réseau, une machine n'a pas d'adresse. Elle la demande en quatre messages, résumés par l'acronyme **DORA** (UDP, ports 67 côté serveur et 68 côté client) :

```mermaid
sequenceDiagram
    participant C as Nouveau poste (0.0.0.0)
    participant S as Serveur DHCP
    C->>S: Discover (broadcast) : un serveur DHCP ?
    S-->>C: Offer : je te propose 192.168.1.42
    C->>S: Request (broadcast) : j'accepte 192.168.1.42
    S-->>C: Ack : c'est à toi pour 24 h (bail)
```

L'**Offer** contient aussi le masque, la **passerelle par défaut** et les **serveurs DNS**. C'est ce qui rend DHCP sensible : un faux serveur DHCP (*rogue DHCP*) peut annoncer sa propre machine comme passerelle ou DNS et intercepter tout le trafic.

> [!NOTE]
> Défenses : **DHCP snooping** sur les switchs (seuls les ports de confiance peuvent envoyer des Offer), et conservation des **journaux de baux DHCP**. En enquête, ce sont eux qui permettent de savoir quel poste avait telle adresse IP à telle heure.

## HTTP : le langage du web

HTTP est un protocole texte de **requête et réponse**. Il ne garde aucune mémoire entre deux requêtes (il est *sans état*) : c'est pour ça qu'on utilise des cookies.

```http
POST /connexion HTTP/1.1
Host: banque.example
User-Agent: Mozilla/5.0
Content-Type: application/x-www-form-urlencoded
Cookie: session=8f2a…

identifiant=alice&mot_de_passe=…
```

```http
HTTP/1.1 302 Found
Location: /compte
Set-Cookie: session=c41d…; HttpOnly; Secure; SameSite=Lax
Strict-Transport-Security: max-age=31536000
```

### Méthodes

| Méthode | Usage | À retenir |
|---|---|---|
| GET | lire une ressource | les paramètres sont dans l'URL, donc dans les journaux |
| POST | envoyer des données | formulaires, connexions |
| PUT / PATCH | remplacer ou modifier | API REST |
| DELETE | supprimer | doit être protégée par un contrôle d'accès |
| OPTIONS | connaître les méthodes permises | utilisée par le CORS |

### Codes de statut

| Famille | Sens | Exemples courants |
|---|---|---|
| 2xx | succès | **200** OK, 201 Created, 204 No Content |
| 3xx | redirection | **301** définitive, **302** temporaire, 304 Not Modified |
| 4xx | erreur du client | **400** mal formée, **401** non authentifié, **403** interdit, **404** introuvable, 429 trop de requêtes |
| 5xx | erreur du serveur | **500** erreur interne, 502 Bad Gateway, 503 indisponible |

> [!EXAMPLE]
> Dans les journaux d'un serveur web, des centaines de **404** en quelques secondes depuis la même IP, sur des chemins comme `/wp-admin`, `/.env` ou `/phpmyadmin`, signalent un **scanner automatique**. Une rafale de **401** sur `/login` signale une attaque par force brute ou par *credential stuffing*.

### Cookies et leurs attributs

Le serveur pose un cookie avec `Set-Cookie`, le navigateur le renvoie à chaque requête. Un cookie de session **est** l'identité de l'utilisateur : le voler, c'est prendre sa place. D'où ses attributs de protection :

| Attribut | Protège contre |
|---|---|
| `HttpOnly` | le vol du cookie par du JavaScript (XSS) |
| `Secure` | l'envoi du cookie en HTTP non chiffré |
| `SameSite=Lax` ou `Strict` | l'envoi du cookie depuis un autre site (CSRF) |

## TLS 1.3 : chiffrer et authentifier

TLS ajoute trois garanties au-dessus de TCP : la **confidentialité** (personne ne lit), l'**intégrité** (personne ne modifie) et l'**authentification du serveur** (tu parles bien au bon site, grâce à son certificat). HTTPS, c'est simplement HTTP dans TLS.

TLS 1.3 n'a besoin que d'**un aller-retour** pour établir la connexion :

```mermaid
sequenceDiagram
    participant C as Navigateur
    participant S as Serveur
    C->>S: ClientHello : versions, suites, part de clé (ECDHE), SNI = banque.example
    S-->>C: ServerHello : suite choisie, part de clé
    S-->>C: Certificat + signature + Finished (déjà chiffrés)
    Note over C: Vérifie le certificat :<br/>nom, dates, chaîne jusqu'à une AC de confiance
    C->>S: Finished
    Note over C,S: Données applicatives chiffrées (AES-GCM ou ChaCha20)
```

Points clés :

- Les deux parties calculent une clé commune par **Diffie-Hellman éphémère** : même si la clé privée du serveur est volée plus tard, les échanges passés restent protégés (*confidentialité persistante*).
- Le **SNI** (*Server Name Indication*) indique dans le ClientHello le nom du site visé, pour qu'un même serveur héberge plusieurs certificats. Il circule **en clair** : c'est ce que lisent les proxys et pare-feu pour filtrer HTTPS sans le déchiffrer.
- TLS 1.3 a supprimé les mécanismes faibles de TLS 1.2 (RSA statique, RC4, CBC, SHA-1). SSL 3.0, TLS 1.0 et 1.1 sont à désactiver.

> [!WARNING]
> Le cadenas ne veut pas dire « site honnête ». Il veut dire « connexion chiffrée vers le site dont le nom est dans la barre d'adresse ». La plupart des sites de phishing ont un certificat valide, obtenu gratuitement en quelques secondes.

### Lire une erreur de certificat

| Message | Cause probable |
|---|---|
| `ERR_CERT_COMMON_NAME_INVALID` | le certificat ne couvre pas ce nom de domaine |
| `ERR_CERT_DATE_INVALID` | certificat expiré (ou horloge du poste fausse) |
| `ERR_CERT_AUTHORITY_INVALID` | autorité inconnue : certificat auto-signé ou **interception** |

```bash
curl -vI https://example.com          # voir la négociation TLS et les en-têtes
openssl s_client -connect example.com:443 -servername example.com
```

## SMTP, SPF, DKIM et DMARC

**SMTP** (port 25 entre serveurs, 587 pour l'envoi authentifié) transporte les e-mails. Il a été conçu sans aucune vérification : n'importe qui peut écrire `From: president@entreprise.fr`. Trois mécanismes, tous publiés dans le **DNS**, corrigent ce défaut :

```mermaid
flowchart LR
    M["E-mail reçu<br/>From: service@banque.fr"] --> SPF{"SPF<br/>l'IP d'envoi est-elle<br/>autorisée par banque.fr ?"}
    M --> DKIM{"DKIM<br/>la signature est-elle<br/>valide ?"}
    SPF --> D{"DMARC<br/>SPF ou DKIM passe ET<br/>le domaine est aligné<br/>avec le From ?"}
    DKIM --> D
    D -->|oui| OK["Distribué"]
    D -->|non| P["Politique du domaine :<br/>none, quarantine ou reject"]
```

| Mécanisme | Ce qu'il vérifie | Enregistrement DNS |
|---|---|---|
| **SPF** | l'IP du serveur d'envoi est autorisée par le domaine | `TXT v=spf1 ip4:198.51.100.0/24 include:_spf.google.com -all` |
| **DKIM** | le message est signé par le domaine et n'a pas été modifié | `TXT` sur `selecteur._domainkey.domaine` (clé publique) |
| **DMARC** | SPF ou DKIM passe **et** correspond au domaine du `From` visible ; dit quoi faire sinon | `TXT` sur `_dmarc.domaine` : `v=DMARC1; p=reject; rua=mailto:…` |

> [!IMPORTANT]
> SPF seul ne protège pas le `From` affiché à l'utilisateur : il vérifie l'adresse technique d'enveloppe. C'est **DMARC**, avec l'**alignement**, qui relie la vérification au nom que voit la victime. Une politique `p=none` ne bloque rien : elle ne fait que collecter des rapports.

Dans un e-mail suspect, l'en-tête `Authentication-Results` résume tout : `spf=fail`, `dkim=none`, `dmarc=fail` sur un message qui prétend venir de ta banque, c'est un signal fort. Le lab [En-têtes d'un e-mail de phishing](/labs/lab-phishing-headers) te fait pratiquer exactement cette lecture.

## Repérer ces protocoles dans une capture

| Protocole | Filtre Wireshark | Ce que tu y vois |
|---|---|---|
| DNS | `dns` | noms demandés et réponses |
| DHCP | `dhcp` | DORA, nom d'hôte du poste |
| HTTP | `http` | requêtes et réponses en clair |
| TLS | `tls.handshake.type == 1` | ClientHello, dont le **SNI** |
| SMTP | `smtp` | dialogue entre serveurs de messagerie |

## À retenir

- **DNS** : UDP 53, récursif côté client, itératif côté résolveur. A, AAAA, CNAME, MX, TXT, NS. Très utile pour détecter domaines malveillants et tunnels.
- **DHCP** : Discover, Offer, Request, Ack. Il distribue aussi passerelle et DNS, d'où le danger d'un faux serveur. Ses journaux relient une IP à un poste.
- **HTTP** : sans état, méthodes et codes de statut. Le cookie de session est l'identité : `HttpOnly`, `Secure`, `SameSite`.
- **TLS 1.3** : un aller-retour, Diffie-Hellman éphémère, certificat vérifié par une chaîne d'autorités. Le SNI reste en clair. Le cadenas n'est pas un gage d'honnêteté.
- **E-mail** : SPF (IP autorisée), DKIM (signature), DMARC (alignement avec le From et politique). `p=reject` protège, `p=none` observe.
