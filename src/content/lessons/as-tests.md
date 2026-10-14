Une équipe qui livre plusieurs fois par jour ne peut pas attendre un audit manuel à chaque modification. Les **tests de sécurité automatisés** vérifient le code, les dépendances, les secrets et l'application en fonctionnement à chaque fusion. Mais mal réglés, ils produisent des centaines d'alertes que personne ne lit. Ce module explique ce que chaque outil voit et ne voit pas, comment l'intégrer sans bloquer les équipes, et comment **trier**.

> [!IMPORTANT]
> Aucun outil ne trouve tout. L'analyse statique ne voit pas la logique métier, l'analyse dynamique ne voit que ce qu'elle atteint, et aucune ne remplace la modélisation des menaces ni la revue humaine. On **combine** les outils, et on mesure leur valeur au nombre de vraies failles **corrigées**, pas au nombre d'alertes.

## Les familles d'outils

| Outil | Ce qu'il analyse | Quand | Exemples |
|---|---|---|---|
| **SAST** (*Static Application Security Testing*) | le **code source**, sans l'exécuter | dans l'éditeur, à chaque fusion | Semgrep, CodeQL, SonarQube |
| **SCA** (*Software Composition Analysis*) | les **dépendances** et leurs vulnérabilités connues, ainsi que les licences | à chaque fusion, et en continu | Dependabot, Renovate, OWASP Dependency-Check, Trivy, Grype |
| **Détection de secrets** | clés, mots de passe et jetons dans le code et l'historique | avant le commit et à chaque fusion | gitleaks, TruffleHog, GitHub *secret scanning* |
| **DAST** (*Dynamic Application Security Testing*) | l'application **en fonctionnement**, de l'extérieur | en recette, sur un environnement de test | ZAP, Burp Suite (scanner) |
| **IAST** | l'application de l'intérieur, pendant les tests fonctionnels | en recette | agents instrumentés |
| **Analyse d'IaC et de conteneurs** | Terraform, Dockerfile, manifestes Kubernetes, images | à chaque fusion | Checkov, Trivy, KICS |
| **Fuzzing** | le comportement face à des entrées aléatoires ou malformées | en continu, sur le code critique | AFL++, libFuzzer, OSS-Fuzz |

### SAST : forces et limites

L'analyse statique suit le **flux des données** d'une **source** (paramètre HTTP) vers un **puits** dangereux (requête SQL) sans passer par une fonction de nettoyage. Elle repère tôt les injections, les fonctions dangereuses, les secrets et la cryptographie faible. Elle produit en revanche des **faux positifs** (elle ne sait pas qu'une donnée est déjà validée ailleurs) et ne voit pas les failles de **logique** : une route qui oublie de vérifier que la facture appartient au client lui paraît correcte.

```yaml
# Règle Semgrep : interdire subprocess avec shell=True
rules:
  - id: subprocess-shell-true
    languages: [python]
    severity: ERROR
    message: Commande exécutée par un shell : risque d'injection de commande (CWE-78).
    pattern: subprocess.$FUNC(..., shell=True, ...)
```

Écrire ses propres règles permet d'encoder les erreurs déjà rencontrées dans **ton** code : chaque incident devient une règle qui empêche sa répétition.

### SCA : la majorité du code n'est pas le tien

Une application moderne contient souvent bien plus de code issu de **dépendances** open source que de code écrit par l'équipe, y compris les dépendances **transitives** (les dépendances des dépendances). L'analyse de composition les compare aux bases de vulnérabilités et propose des mises à jour. La question clé du tri : la fonction vulnérable est-elle **réellement appelée** par ton code (*atteignabilité*) ?

### DAST : voir l'application comme un attaquant

Le DAST envoie des requêtes à l'application déployée et observe les réponses : en-têtes de sécurité manquants, injections, erreurs bavardes, cookies mal configurés. Il ne dépend pas du langage, mais il doit être **authentifié** pour couvrir les pages internes, et on ne le lance que sur un environnement **de test**, jamais en production sans accord.

## Intégrer dans la chaîne CI/CD

```mermaid
flowchart LR
    A["Poste du développeur<br/>extension de l'éditeur,<br/>hook avant commit (secrets)"] --> B["Demande de fusion<br/>SAST et SCA sur le diff,<br/>secrets, IaC"]
    B --> C["Construction<br/>analyse de l'image,<br/>SBOM"]
    C --> D["Recette<br/>DAST authentifié"]
    D --> E["Production<br/>SCA en continu<br/>sur les nouvelles CVE"]
```

| Bonne pratique | Pourquoi |
|---|---|
| Résultats **dans la demande de fusion**, sur les lignes modifiées | le développeur corrige pendant qu'il a le contexte |
| Ne **bloquer** que sur un petit ensemble de règles fiables et graves | un blocage sur des faux positifs fait désactiver l'outil |
| Commencer en mode **signalement**, puis durcir | on mesure le bruit avant d'imposer |
| Analyser le **diff** à chaque fusion, tout le dépôt la nuit | rapidité et couverture |
| Une **exception** se justifie dans le code ou l'outil, avec une date de revue | traçabilité pour l'audit |

## Trier les résultats

| Statut | Signification | Action |
|---|---|---|
| **Vrai positif** | la faille existe et elle est exploitable | corriger, selon la priorité |
| **Faux positif** | l'outil se trompe (donnée déjà validée, code mort, test) | marquer, avec la justification ; ajuster la règle si c'est récurrent |
| **Risque accepté** | réel mais non corrigé pour l'instant | décision du responsable, avec une date de réexamen |

> [!TIP]
> Un faux positif fréquent signale souvent une règle trop générale. Ajuster la règle (ou ajouter un nettoyeur reconnu) profite à toutes les équipes, alors que marquer les alertes une par une ne règle rien.

## Prioriser : CVSS, EPSS et KEV

| Mesure | Question | Source |
|---|---|---|
| **CVSS** (*Common Vulnerability Scoring System*, 0 à 10) | quelle est la **gravité technique** si la faille est exploitée ? | FIRST, fourni avec la CVE |
| **EPSS** (*Exploit Prediction Scoring System*, 0 à 1) | quelle est la **probabilité** qu'elle soit exploitée dans les 30 prochains jours ? | FIRST, mis à jour chaque jour |
| **KEV** (*Known Exploited Vulnerabilities*) | est-elle **déjà exploitée** dans la nature ? | catalogue de la CISA |
| **Contexte** | l'application est-elle exposée ? la fonction est-elle atteignable ? quelles données ? | ton inventaire |

Une vulnérabilité CVSS 9,8 dans une bibliothèque jamais appelée, sur un outil interne, passe après une CVSS 7,5 présente dans le catalogue KEV, sur une application exposée à Internet. On fixe des **délais de correction** par priorité (par exemple 7 jours pour les plus urgentes, 30 jours pour les élevées) et on les suit comme indicateur.

> [!EXAMPLE]
> Une équipe active SAST et SCA en mode bloquant sur tout : 400 alertes le premier jour, les fusions s'arrêtent, l'outil est désactivé une semaine plus tard. Reprise : signalement seul pendant un mois, tri des 400 alertes (60 % de faux positifs liés à trois règles, ajustées), puis blocage limité aux secrets, aux injections confirmées par le flux de données et aux dépendances présentes dans le catalogue KEV. Les fusions reprennent, et les vraies failles sont corrigées en moins de deux semaines.

## À retenir

- **SAST** (code), **SCA** (dépendances), **secrets**, **DAST** (application en fonctionnement), IAST, IaC et conteneurs, fuzzing : chacun voit ce que les autres ne voient pas.
- Le SAST ne voit pas la **logique métier** ; le DAST ne voit que ce qu'il atteint ; aucun ne remplace la revue ni la modélisation.
- Résultats **dans la demande de fusion**, blocage limité aux règles **fiables et graves**, démarrage en signalement.
- Trier : vrai positif, **faux positif** justifié (et règle ajustée), risque accepté daté.
- Prioriser avec **CVSS** (gravité), **EPSS** (probabilité), **KEV** (exploitée) et le **contexte** (exposition, atteignabilité).
