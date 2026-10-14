Corriger une faille de conception découverte en production coûte des semaines de travail, un incident et parfois un rappel de produit. La même faille repérée sur un schéma, avant d'écrire le code, coûte une discussion d'une heure. La **sécurité applicative** consiste à placer les bons contrôles au bon moment du développement, plutôt qu'à tout miser sur un test d'intrusion juste avant la mise en production.

> [!IMPORTANT]
> Le *shift left* (« décaler vers la gauche » sur la frise du projet) ne veut pas dire faire porter toute la sécurité aux développeurs. Il veut dire : **exigences** claires dès le départ, **conception** revue, **outils** automatisés dans la chaîne, et **experts** disponibles quand il le faut.

## Le cycle de développement sécurisé (SSDLC)

```mermaid
flowchart LR
    A["Exigences<br/>exigences de sécurité,<br/>classification des données"] --> B["Conception<br/>modélisation<br/>des menaces"]
    B --> C["Développement<br/>codage sûr,<br/>revue de code"]
    C --> D["Tests<br/>SAST, SCA, DAST,<br/>tests d'abus"]
    D --> E["Déploiement<br/>configuration durcie,<br/>secrets, signature"]
    E --> F["Exploitation<br/>surveillance, correctifs,<br/>gestion des vulnérabilités"]
    F --> A
```

| Phase | Activité de sécurité | Livrable |
|---|---|---|
| **Exigences** | identifier les données sensibles, les obligations (RGPD, sectorielles), choisir un niveau d'exigences | exigences de sécurité, critères d'acceptation |
| **Conception** | modélisation des menaces, revue d'architecture | menaces et contre-mesures |
| **Développement** | bibliothèques sûres, revue de code, analyse dans l'éditeur | code relu, faiblesses corrigées |
| **Tests** | analyse statique (SAST), des dépendances (SCA), dynamique (DAST), tests des cas d'abus | résultats triés |
| **Déploiement** | durcissement, gestion des secrets, signature des artefacts | configuration validée |
| **Exploitation** | journalisation, surveillance, correctifs, programme de divulgation des vulnérabilités | vulnérabilités suivies jusqu'à correction |

En méthode agile, ces activités ne sont pas une étape à part : elles s'intègrent à chaque **sprint**, à la **définition de « terminé »** (*Definition of Done*) et à la chaîne CI/CD.

## Les référentiels

| Référentiel | Usage |
|---|---|
| **OWASP SAMM** (*Software Assurance Maturity Model*) | mesurer la **maturité** d'une organisation : 5 fonctions métier (gouvernance, conception, implémentation, vérification, exploitation), chacune notée de 0 à 3, pour construire une feuille de route |
| **NIST SSDF** (SP 800-218) | liste de **pratiques** de développement sécurisé en 4 groupes : préparer l'organisation, protéger le logiciel, produire un logiciel sûr, répondre aux vulnérabilités ; exigé des fournisseurs de l'administration américaine |
| **OWASP ASVS** (*Application Security Verification Standard*) | catalogue d'**exigences vérifiables** pour une application, en 3 niveaux |
| **Microsoft SDL** | le cycle historique, à l'origine de nombreuses pratiques actuelles |
| **Cyber Resilience Act** (UE) | impose la sécurité dès la conception et la gestion des vulnérabilités pour les produits comportant des éléments numériques vendus en Europe |

### L'OWASP ASVS en pratique

| Niveau | Pour quelles applications |
|---|---|
| **1** | toute application : le minimum, vérifiable en partie par des tests automatisés |
| **2** | la plupart des applications qui traitent des données sensibles : le niveau recommandé par défaut |
| **3** | applications critiques : santé, finance, infrastructures, données très sensibles |

Les exigences ASVS sont formulées pour être **testables**, par exemple : « vérifier que les mots de passe d'au moins 12 caractères sont acceptés » ou « vérifier que l'application applique les contrôles d'accès côté serveur ». On en tire directement des **critères d'acceptation**.

## Des exigences de sécurité dans les user stories

Une exigence vague (« l'application doit être sécurisée ») ne sert à rien. Une bonne exigence est **précise**, **vérifiable** et attachée à une fonctionnalité :

```text
EN TANT QUE client, JE VEUX consulter mes factures POUR suivre mes dépenses.

Critères de sécurité :
- Un client ne voit que ses propres factures : contrôle côté serveur sur chaque requête.
- Les identifiants de facture ne sont pas devinables (UUID) — défense en profondeur, pas un contrôle d'accès.
- L'accès aux factures est journalisé (qui, quoi, quand).
- Test automatisé : un client A qui demande une facture du client B reçoit une erreur 404 ou 403.
```

On complète par des **cas d'abus** (*abuse cases*) : « en tant qu'attaquant, je veux lire les factures d'un autre client en changeant l'identifiant dans l'URL ». Ils donnent aux testeurs et aux développeurs le point de vue de l'adversaire.

## Les security champions

Une équipe AppSec compte souvent une personne pour 50 à 100 développeurs : impossible d'être partout. Le programme de **security champions** désigne dans chaque équipe un développeur volontaire, formé et outillé, qui :

- relaie les bonnes pratiques et les alertes ;
- participe aux modélisations de menaces et aux revues ;
- trie en premier les résultats des outils pour son équipe ;
- fait remonter les besoins à l'équipe sécurité.

Pour que ça fonctionne : du **temps** réservé (par exemple 10 à 20 %), une **formation** continue, une **communauté** qui se réunit, et une **reconnaissance** visible.

## Mesurer la démarche

| Indicateur | Ce qu'il révèle |
|---|---|
| Délai moyen de correction des vulnérabilités, par sévérité | la capacité réelle à corriger, comparée aux objectifs (par exemple critique sous 7 jours) |
| Part des vulnérabilités trouvées avant la production | l'efficacité du *shift left* |
| Couverture des outils (dépôts analysés, applications modélisées) | les angles morts |
| Vulnérabilités récurrentes par catégorie | les besoins de formation |

> [!EXAMPLE]
> Une équipe découvre en test d'intrusion, deux semaines avant le lancement, que n'importe quel utilisateur peut lire les commandes des autres en changeant un numéro dans l'URL. Correction en urgence, lancement repoussé. Avec une démarche SSDLC, l'exigence ASVS « contrôle d'accès côté serveur sur chaque objet » aurait été un critère d'acceptation, la modélisation des menaces aurait signalé le risque, et un test automatisé l'aurait vérifié à chaque fusion.

## À retenir

- La sécurité s'intègre à **chaque phase** : exigences, conception, code, tests, déploiement, exploitation.
- **OWASP SAMM** mesure la maturité ; **NIST SSDF** liste les pratiques ; **OWASP ASVS** fournit des exigences vérifiables (niveaux 1, 2, 3).
- Une exigence de sécurité est **précise et testable**, attachée à une user story, complétée par des **cas d'abus**.
- Les **security champions** démultiplient l'équipe sécurité, à condition d'avoir du temps et du soutien.
- On mesure : délais de correction, part trouvée avant la production, couverture, récurrences.
