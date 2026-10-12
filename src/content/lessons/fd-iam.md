Avec le télétravail et le cloud, il n'y a plus vraiment de « réseau interne » à protéger : les applications sont partout, les utilisateurs aussi. Ce qui reste, c'est **l'identité**. La plupart des intrusions récentes ne commencent plus par une faille technique, mais par un **compte volé** : mot de passe réutilisé, phishing, jeton dérobé. On dit que l'identité est devenue **le nouveau périmètre**.

> [!IMPORTANT]
> Deux questions à ne jamais confondre : **qui es-tu ?** (authentification) et **qu'as-tu le droit de faire ?** (autorisation). OAuth répond à la seconde, OpenID Connect et SAML à la première. Beaucoup de failles viennent de ce mélange.

## AAA : authentification, autorisation, traçabilité

| | Question | Exemples |
|---|---|---|
| **Authentification** | qui es-tu ? | mot de passe, MFA, certificat, passkey |
| **Autorisation** | qu'as-tu le droit de faire ? | rôles, groupes, permissions, politiques |
| **Traçabilité** (*Accounting*) | qu'as-tu fait, et quand ? | journaux de connexion, d'accès, d'administration |

Le troisième A est souvent négligé, alors qu'il est indispensable : sans journaux, impossible de détecter un compte compromis ni de reconstituer un incident. Les protocoles **RADIUS** et **TACACS+** sont les implémentations historiques de l'AAA pour les accès réseau (Wi-Fi d'entreprise, VPN, administration des équipements).

## MFA : tous les facteurs ne se valent pas

L'authentification multifacteur combine au moins deux catégories : **ce que je sais** (mot de passe), **ce que je possède** (téléphone, clé de sécurité), **ce que je suis** (biométrie). Deux mots de passe ne font pas un MFA.

Mais face au phishing moderne, la vraie question est : **le facteur résiste-t-il à un faux site ?**

| Méthode | Résiste au phishing ? | Pourquoi |
|---|---|---|
| SMS | non | code recopiable, détournement de carte SIM (*SIM swapping*) |
| Code TOTP (application) | non | l'utilisateur recopie le code sur le faux site, qui le rejoue aussitôt |
| Notification push | non | fatigue MFA : l'attaquant envoie des dizaines de demandes jusqu'à ce que la victime accepte |
| Push avec saisie d'un nombre | partiellement | limite la fatigue MFA, pas le relais en temps réel |
| **FIDO2 / WebAuthn** (clé de sécurité, passkey) | **oui** | la clé vérifie elle-même le **nom de domaine** du site : sur un faux site, elle ne signe rien |

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant P as Faux site (proxy de phishing)
    participant R as Vrai site
    U->>P: Identifiant + mot de passe
    P->>R: Relaie identifiant + mot de passe
    R-->>P: Demande le code MFA
    P-->>U: Demande le code MFA
    U->>P: Code TOTP 482913
    P->>R: Relaie le code
    R-->>P: Cookie de session
    Note over P: L'attaquant a la session.<br/>Avec FIDO2, la clé aurait refusé :<br/>le domaine ne correspond pas.
```

Ce scénario, appelé **AiTM** (*Adversary-in-the-Middle*), est automatisé par des outils comme Evilginx et largement utilisé contre Microsoft 365. Il explique pourquoi l'ANSSI, la CISA et Microsoft recommandent des méthodes **résistantes au phishing** pour les comptes à privilèges en priorité.

> [!NOTE]
> Une **passkey** est un identifiant FIDO2 stocké dans le téléphone ou l'ordinateur (et éventuellement synchronisé). Elle remplace le mot de passe : la connexion se fait avec l'empreinte ou le code de déverrouillage de l'appareil, et la clé privée ne quitte jamais l'appareil.

## OAuth 2.0 : déléguer un accès

**OAuth 2.0** est un protocole de **délégation d'autorisation** : il permet à une application d'agir sur une ressource **au nom de l'utilisateur**, sans connaître son mot de passe. Exemple : autoriser une application de facturation à lire ton agenda Google.

| Rôle | Exemple |
|---|---|
| **Propriétaire de la ressource** | toi |
| **Client** | l'application de facturation |
| **Serveur d'autorisation** | accounts.google.com |
| **Serveur de ressources** | l'API Google Agenda |

Le flux recommandé pour presque tous les cas est le **code d'autorisation avec PKCE** :

```mermaid
sequenceDiagram
    participant U as Navigateur
    participant C as Application cliente
    participant AS as Serveur d'autorisation
    participant API as API (ressource)
    C->>C: Génère un code_verifier secret<br/>et son empreinte code_challenge
    C->>U: Redirection vers AS (scope=agenda.lecture, code_challenge)
    U->>AS: Connexion + consentement
    AS-->>U: Redirection vers le client avec un code
    U->>C: code
    C->>AS: code + code_verifier
    AS-->>C: access_token (+ refresh_token)
    C->>API: Requête avec Authorization: Bearer access_token
```

| Élément | Rôle |
|---|---|
| **Scope** | l'étendue de l'accès demandé (`agenda.lecture`), à garder minimale |
| **Access token** | jeton de courte durée présenté à l'API |
| **Refresh token** | jeton de longue durée pour obtenir de nouveaux access tokens ; très sensible |
| **PKCE** | prouve que celui qui échange le code est bien celui qui l'a demandé ; empêche l'utilisation d'un code intercepté |

> [!WARNING]
> Attaque très répandue : le **consent phishing**. L'attaquant crée une application OAuth au nom rassurant (« Lecteur PDF sécurisé ») et envoie un lien de consentement. La victime se connecte **sur le vrai site** de Microsoft ou Google, accepte les permissions, et l'application obtient un accès durable à ses mails, **sans mot de passe volé et malgré le MFA**. Parade : restreindre le consentement des utilisateurs aux applications vérifiées, et auditer les applications autorisées.

## OpenID Connect et les JWT

OAuth ne dit pas **qui** est l'utilisateur. **OpenID Connect** (OIDC) ajoute cette couche d'authentification au-dessus d'OAuth 2.0 : en plus de l'access token, le client reçoit un **ID token** qui décrit l'utilisateur. C'est ce qu'il y a derrière les boutons « Se connecter avec Google » ou « avec Microsoft ».

L'ID token est un **JWT** (*JSON Web Token*), formé de trois parties encodées en Base64URL et séparées par des points :

```text
eyJhbGciOiJSUzI1NiIsImtpZCI6IjEifQ . eyJzdWIiOiI0MiIsImVtYWlsIjoi… . SflKxwRJSMeKKF2QT4fwpM…
└────────── en-tête ─────────────┘   └──────── charge utile ──────┘   └──────── signature ─────┘
```

```json
{ "alg": "RS256", "kid": "1" }
{ "iss": "https://accounts.google.com", "sub": "42", "aud": "mon-app", "email": "alice@example.com", "exp": 1791800000 }
```

| Champ | Sens | À vérifier |
|---|---|---|
| `iss` | émetteur | c'est bien le fournisseur attendu |
| `aud` | destinataire | c'est bien **ton** application |
| `exp` | expiration | le jeton n'est pas expiré |
| `sub` | identifiant unique de l'utilisateur | c'est lui qu'on stocke, pas l'e-mail |
| signature | intégrité | vérifiée avec la clé publique de l'émetteur |

> [!WARNING]
> Un JWT est **signé, pas chiffré** : n'importe qui peut lire son contenu (essaie avec un jeton de test sur jwt.io). On n'y met donc jamais de secret. Erreurs d'implémentation classiques : accepter `"alg": "none"`, ne pas vérifier la signature, ne pas vérifier `aud` (un jeton émis pour une autre application est alors accepté), ou utiliser une clé HMAC faible qui se casse hors ligne.

## SAML

**SAML 2.0** est l'ancêtre d'OIDC pour l'authentification unique (**SSO**) en entreprise. Il échange des **assertions XML signées** entre un **fournisseur d'identité** (IdP : Entra ID, Okta, ADFS) et un **fournisseur de service** (SP : Salesforce, l'intranet…).

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant SP as Application (SP)
    participant IdP as Fournisseur d'identité
    U->>SP: Accède à l'application
    SP-->>U: Redirection vers l'IdP (AuthnRequest)
    U->>IdP: S'authentifie (mot de passe + MFA)
    IdP-->>U: Assertion SAML signée
    U->>SP: Transmet l'assertion
    SP->>SP: Vérifie signature, audience, dates
    SP-->>U: Session ouverte
```

| | SAML 2.0 | OpenID Connect |
|---|---|---|
| Format | XML | JSON (JWT) |
| Usage typique | SSO d'entreprise, applications historiques | applications web modernes, mobiles, API |
| Complexité | élevée (signatures XML délicates) | plus simple |

Le SSO est un gain énorme de sécurité (un seul endroit pour imposer le MFA et désactiver un compte) et un risque concentré : **compromettre l'IdP, c'est compromettre toutes les applications**. Les attaques de type **Golden SAML** consistent justement à voler la clé de signature de l'IdP pour forger des assertions.

## RBAC et ABAC

| Modèle | Principe | Exemple | Limites |
|---|---|---|---|
| **RBAC** (*Role-Based*) | les droits sont attachés à des **rôles**, attribués aux utilisateurs | rôle « Comptable » : lire et créer des factures | explosion du nombre de rôles pour les cas particuliers |
| **ABAC** (*Attribute-Based*) | une politique évalue des **attributs** de l'utilisateur, de la ressource et du contexte | « un médecin peut lire le dossier d'un patient **de son service**, **pendant sa garde**, depuis **un poste de l'hôpital** » | plus complexe à concevoir et à auditer |

En pratique, on combine souvent les deux : des rôles pour l'essentiel, des conditions (lieu, appareil, heure, niveau de risque) pour les accès sensibles. C'est exactement ce que font les **politiques d'accès conditionnel** d'Entra ID ou les politiques IAM du cloud.

Le principe directeur reste le **moindre privilège** : chaque compte reçoit uniquement les droits nécessaires, pour la durée nécessaire. Et on vérifie régulièrement : les **revues d'accès** retirent les droits accumulés au fil des changements de poste.

## PAM : gérer les accès à privilèges

Les comptes à privilèges (administrateurs du domaine, root, comptes cloud de haut niveau, comptes de service) sont la cible numéro un. Une solution de **PAM** (*Privileged Access Management*) les encadre :

| Fonction | Ce qu'elle apporte |
|---|---|
| **Coffre-fort de mots de passe** | les mots de passe des comptes sensibles sont stockés, renouvelés automatiquement, jamais connus des humains |
| **Accès juste-à-temps** (JIT) | les droits élevés sont accordés pour une durée limitée, sur demande validée |
| **Bastion / session enregistrée** | les connexions d'administration passent par un point unique, filmé et journalisé |
| **Séparation des comptes** | un compte normal pour le quotidien, un compte d'administration distinct |
| **Comptes de secours** (*break glass*) | un ou deux comptes d'urgence, très protégés et surveillés |

> [!TIP]
> En entretien, une réponse solide à « Comment protéger les comptes administrateurs ? » tient en cinq points : comptes séparés, MFA résistant au phishing, droits juste-à-temps, connexions via un bastion enregistré, et alertes sur toute utilisation des comptes les plus sensibles.

## À retenir

- **AAA** : authentification (qui ?), autorisation (quoi ?), traçabilité (qu'a-t-il fait ?).
- Seuls **FIDO2 / WebAuthn et les passkeys** résistent vraiment au phishing ; SMS, TOTP et push sont contournables par AiTM.
- **OAuth 2.0** délègue une **autorisation** (scopes, access token, refresh token) ; flux recommandé : code d'autorisation + **PKCE**.
- **OIDC** ajoute l'**authentification** avec un ID token **JWT** : signé, lisible par tous ; vérifier signature, `iss`, `aud`, `exp`.
- **SAML** : assertions XML signées entre IdP et SP ; l'IdP est un point de concentration du risque.
- **RBAC** par rôles, **ABAC** par attributs et contexte ; toujours le moindre privilège et des revues d'accès.
- **PAM** : coffre-fort, juste-à-temps, bastion, comptes séparés.
