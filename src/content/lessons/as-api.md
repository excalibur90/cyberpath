Les applications modernes sont faites d'**API** : l'application mobile, le site web, les partenaires et les services internes échangent tous par des appels HTTP qui renvoient directement des données structurées. Une API mal protégée n'a pas besoin d'être « piratée » au sens classique : il suffit souvent de **changer un identifiant** dans une requête pour lire les données d'un autre client. C'est pourquoi l'OWASP tient un Top 10 dédié aux API.

> [!IMPORTANT]
> La règle d'or : **chaque requête** doit être **authentifiée** et **autorisée côté serveur**, pour **chaque objet** et **chaque propriété** concernés. L'interface (application mobile, site) ne protège rien : un attaquant appelle l'API directement.

## L'OWASP API Security Top 10 (2023)

| Rang | Risque | En une phrase |
|---|---|---|
| API1 | **Broken Object Level Authorization (BOLA)** | changer l'identifiant d'un objet donne accès aux objets des autres |
| API2 | **Broken Authentication** | jetons mal validés, connexion sans limitation de tentatives |
| API3 | **Broken Object Property Level Authorization** | l'API renvoie ou accepte des propriétés qu'elle ne devrait pas (exposition excessive, affectation de masse) |
| API4 | **Unrestricted Resource Consumption** | pas de quotas : saturation, factures qui explosent |
| API5 | **Broken Function Level Authorization** | un utilisateur ordinaire appelle une fonction d'administration |
| API6 | **Unrestricted Access to Sensitive Business Flows** | abus automatisé d'un parcours métier (réservations, achats en masse) |
| API7 | **Server Side Request Forgery (SSRF)** | l'API va chercher une URL fournie par l'utilisateur |
| API8 | **Security Misconfiguration** | CORS trop ouvert, erreurs détaillées, en-têtes manquants |
| API9 | **Improper Inventory Management** | anciennes versions et API oubliées toujours en ligne |
| API10 | **Unsafe Consumption of APIs** | faire aveuglément confiance aux réponses d'API tierces |

## BOLA et autorisation

```text
GET /api/v1/factures/1043      ← la facture du client connecté
GET /api/v1/factures/1044      ← la facture d'un autre client : renvoyée quand même ?
```

```python
@app.get("/api/v1/factures/<int:facture_id>")
@login_required
def lire_facture(facture_id):
    # Fautif : n'importe quel utilisateur connecté lit n'importe quelle facture
    # facture = Facture.query.get_or_404(facture_id)

    # Correct : la requête est restreinte aux objets de l'utilisateur
    facture = Facture.query.filter_by(id=facture_id, client_id=current_user.client_id).first_or_404()
    return facture.to_public_dict()
```

| Bonne pratique | Pourquoi |
|---|---|
| Vérifier la propriété **dans la requête de données** (filtre par utilisateur ou par organisation) | l'oubli devient impossible si c'est le comportement par défaut |
| Centraliser les règles d'autorisation (politiques, *middleware*) | un seul endroit à relire et à tester |
| Identifiants non devinables (UUID) | défense en profondeur, **pas** un contrôle d'accès |
| **Tests automatisés** « utilisateur A lit l'objet de B → refus » | la régression est détectée à chaque fusion |
| Renvoyer **404** plutôt que 403 pour un objet d'autrui | ne pas confirmer son existence |

### Les propriétés : exposition et affectation de masse

- **Exposition excessive** : l'API renvoie l'objet complet de la base (`mot_de_passe_hash`, `role`, `notes_internes`) en comptant sur l'interface pour trier. Correction : un **schéma de sortie** explicite par cas d'usage.
- **Affectation de masse** : l'API accepte tout le corps JSON et met à jour l'objet, y compris `"role": "admin"` ou `"solde": 100000`. Correction : une **liste des champs modifiables**.

## OAuth 2.0 et OpenID Connect

| Protocole | Rôle |
|---|---|
| **OAuth 2.0** | **délégation d'autorisation** : une application obtient un **jeton d'accès** pour appeler une API au nom d'un utilisateur, sans connaître son mot de passe |
| **OpenID Connect** (OIDC) | couche d'**authentification** au-dessus d'OAuth 2.0 : un **jeton d'identité** dit qui est l'utilisateur |

Les bonnes pratiques actuelles (RFC 9700, 2025, et OAuth 2.1 en préparation) :

| À faire | À éviter |
|---|---|
| flux **Authorization Code avec PKCE**, pour toutes les applications, y compris mobiles et monopages | flux **Implicit** et **Resource Owner Password**, abandonnés |
| `redirect_uri` comparées **exactement** à une liste enregistrée | jokers ou correspondances partielles |
| jetons d'accès **courts**, à **portée limitée** (*scopes*), destinés à une API précise (*audience*) | jetons à longue durée et tous droits |
| paramètre `state` (ou PKCE) contre le CSRF sur le retour | redirection acceptée sans vérification |
| **Client Credentials** pour les échanges entre services | partager le compte d'un utilisateur entre services |

## Les JWT et leurs pièges

Un **JWT** (*JSON Web Token*) est un jeton signé en trois parties : en-tête, contenu (*claims*), signature. Il est **encodé**, pas chiffré : tout le monde peut lire son contenu.

| Piège | Correction |
|---|---|
| Accepter `"alg": "none"` (jeton non signé) | fixer côté serveur la liste des algorithmes acceptés |
| Confusion d'algorithme (clé publique RS256 utilisée comme secret HS256) | une clé par algorithme, algorithme imposé par le serveur |
| Secret HMAC faible, devinable hors ligne | secret long et aléatoire, ou signature asymétrique |
| Ne pas vérifier `exp`, `iss`, `aud` | valider expiration, émetteur et audience à chaque requête |
| Données sensibles dans le contenu | le contenu est lisible : n'y mettre que le nécessaire |
| Pas de révocation possible | jetons courts et jeton d'actualisation révocable côté serveur |

> [!TIP]
> Ne réimplémente pas la validation d'un JWT : utilise une bibliothèque reconnue, configurée avec l'algorithme, l'émetteur et l'audience attendus. Les failles viennent presque toujours d'une validation partielle.

## Limitation de débit, passerelle et validation de schéma

| Mesure | Contenu |
|---|---|
| **Limitation de débit et quotas** | par utilisateur, par clé d'API, par adresse IP ; plafonds sur la taille des requêtes, la pagination, la profondeur des requêtes GraphQL |
| **Protection des flux métier** | détection des automatismes sur les parcours sensibles (création de comptes, réservations, achats) |
| **Passerelle d'API** | point d'entrée unique : authentification, quotas, journalisation, routage, versions |
| **Validation de schéma** | chaque requête est comparée à la **spécification OpenAPI** : champs inattendus refusés, types et formats contrôlés |
| **SSRF** | liste d'autorisation des destinations, blocage des adresses internes et du service de métadonnées cloud |

## L'inventaire des API

On ne protège pas ce qu'on ne connaît pas. Les API **fantômes** (jamais documentées) et **zombies** (anciennes versions jamais retirées, comme une `/v1` sans les correctifs de la `/v2`) sont une cause fréquente de fuite.

- une **spécification OpenAPI** à jour pour chaque API, générée ou vérifiée dans la CI ;
- un **inventaire** : propriétaire, exposition (interne, partenaire, publique), données traitées, versions ;
- un **cycle de vie** : dépréciation annoncée, puis retrait effectif des anciennes versions ;
- une **découverte** par l'observation du trafic (passerelle, journaux) pour trouver ce qui manque.

> [!EXAMPLE]
> Une application mobile affiche seulement le prénom des autres membres d'un club. Mais l'API `GET /api/membres` renvoie pour chacun l'objet complet : adresse, téléphone, date de naissance. L'application filtre à l'affichage, l'API non. N'importe qui, avec un compte gratuit, récupère toute la base. Corrections : schéma de sortie limité au prénom, vérification d'autorisation, quotas et pagination, test automatisé sur les champs renvoyés.

## À retenir

- **OWASP API Security Top 10** : BOLA en tête, puis authentification, propriétés, consommation, fonctions, flux métier, SSRF, configuration, inventaire, API tierces.
- Autorisation **côté serveur**, sur **chaque objet** (BOLA) et **chaque propriété** (exposition, affectation de masse), testée automatiquement.
- **OAuth 2.0** délègue l'autorisation, **OpenID Connect** authentifie ; Authorization Code + **PKCE**, jetons courts et ciblés.
- **JWT** : algorithme imposé, signature vérifiée, `exp`, `iss`, `aud` contrôlés, rien de sensible dans le contenu.
- **Quotas**, **passerelle**, **validation de schéma OpenAPI**, protection contre la SSRF.
- **Inventaire** des API et retrait des anciennes versions.
