# Politique de sécurité

CyberPath enseigne la sécurité : il doit lui-même être irréprochable. Merci de prendre le temps de signaler une faille de façon responsable.

## Signaler une vulnérabilité

**N'ouvre pas d'issue publique** pour une faille de sécurité.

Utilise le [signalement privé de GitHub](https://github.com/excalibur90/cyberpath/security/advisories/new) (onglet **Security** → **Report a vulnerability**). Indique :

- la version ou le commit concerné ;
- les étapes pour reproduire ;
- l'impact (ce qu'un attaquant pourrait faire) ;
- si possible, une piste de correction.

Tu recevras une réponse dès que possible. Le correctif est publié avant toute divulgation, et ton nom figure dans les remerciements si tu le souhaites.

Seule la dernière version de la branche `master` est maintenue.

## Ce qui n'est pas une vulnérabilité

Le contenu pédagogique contient volontairement des éléments qui ressemblent à des problèmes de sécurité :

- **fausses clés et faux secrets** dans les leçons et les labs (`AKIAEXAMPLEKEY123456`, comptes AWS `111122223333`, `app.secret_key = "factures-2026"`…) ;
- **code volontairement vulnérable** dans les labs de revue de code et d'API (injection SQL, BOLA, workflow GitHub Actions mal configuré…) ;
- **adresses IP, domaines et journaux fictifs** (plages de documentation RFC 5737, `example.com`) ;
- **commandes malveillantes décrites** dans les labs de forensique et d'EDR (arbre de processus, chronologie), sans charge réelle.

Si l'un de ces exemples te semble dangereux en dehors de son contexte pédagogique, ouvre une issue normale.

## Modèle de sécurité de l'application

CyberPath est conçu pour **un seul utilisateur, sur sa propre machine** :

- le serveur n'écoute que sur `127.0.0.1` ; l'accès depuis un téléphone passe par Tailscale, chiffré et limité aux appareils de l'utilisateur ;
- mot de passe facultatif (`APP_PASSWORD`) : cookie de session `HttpOnly`, `SameSite=Lax` et `Secure` en HTTPS, comparaison à temps constant, limitation des essais, aucune redirection ouverte ;
- les routes API refusent les requêtes venant d'autres sites (protection CSRF), ce qui empêche une page web d'utiliser les crédits d'API de l'utilisateur ;
- toutes les entrées sont validées (schémas Zod) et les identifiants vérifiés contre le catalogue (pas de traversée de répertoire) ;
- les schémas des leçons sont rendus en mode strict, et le contenu des flux de veille n'est jamais interprété comme du HTML ;
- la clé API reste dans `.env.local`, jamais dans l'interface ni dans le dépôt ; l'adresse d'Ollama doit pointer vers la machine locale.

Exposer l'application directement sur Internet sort de ce modèle et n'est pas pris en charge.
