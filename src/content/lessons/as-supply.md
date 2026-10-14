Un attaquant qui compromet **une** bibliothèque populaire, **un** outil de construction ou **une** chaîne CI/CD atteint d'un coup tous ceux qui l'utilisent. C'est ce qui rend les attaques sur la chaîne d'approvisionnement logicielle si rentables : SolarWinds (2020) a diffusé une mise à jour piégée à des milliers de clients, et en 2024 la porte dérobée glissée dans **xz utils** par un mainteneur infiltré pendant deux ans a failli toucher une grande partie des serveurs Linux. Protéger ce qui **fabrique** le logiciel devient aussi important que protéger le logiciel lui-même.

> [!IMPORTANT]
> La chaîne d'approvisionnement couvre tout ce qui va du code source à l'artefact déployé : **dépendances**, **dépôt de code**, **pipeline CI/CD**, **outils de construction**, **registres** et **déploiement**. Chaque maillon doit être protégé, et chaque artefact doit pouvoir prouver **d'où il vient**.

## Les attaques sur les dépendances

| Attaque | Principe | Défense |
|---|---|---|
| **Typosquatting** | publier `reqeusts` ou `crossenv` en espérant une faute de frappe | revue des ajouts de dépendances, listes d'autorisation, registre interne |
| **Confusion de dépendances** | publier sur le registre public un paquet portant le nom d'un paquet **interne**, avec une version plus élevée | espaces de noms réservés (*scopes*), registre interne configuré en priorité, épinglage |
| **Mainteneur compromis ou malveillant** | compte de mainteneur volé, ou mainteneur infiltré (xz utils) | versions épinglées, délai avant d'adopter une nouvelle version, surveillance des comportements |
| **Paquet malveillant** | code exécuté **à l'installation** (scripts `postinstall`) qui vole les secrets du poste ou de la CI | désactiver les scripts d'installation quand c'est possible, CI isolée sans secrets inutiles |
| **Protestware, sabotage** | un mainteneur modifie volontairement son paquet | épinglage, revue des mises à jour majeures |

## Sécuriser le pipeline CI/CD

L'OWASP publie un **Top 10 des risques CI/CD** : contrôle de flux insuffisant (pousser en production sans revue), gestion des identités faible, empoisonnement du pipeline (*poisoned pipeline execution*), hygiène des identifiants, configuration non sécurisée, composants tiers non maîtrisés, journalisation insuffisante…

| Mesure | Exemple sur GitHub Actions |
|---|---|
| **Permissions minimales** du jeton du pipeline | `permissions: contents: read` en tête du workflow, élargies seulement pour la tâche qui en a besoin |
| **Actions tierces épinglées par empreinte** | `uses: actions/checkout@<empreinte SHA complète>` plutôt qu'une étiquette `@v4` modifiable |
| **Pas de secrets pour le code non fiable** | les demandes de fusion venant de dépôts dupliqués (*forks*) ne reçoivent pas les secrets ; prudence avec `pull_request_target` |
| **Fédération OIDC** au lieu de clés cloud | le pipeline échange un jeton signé contre un rôle temporaire, restreint au dépôt et à la branche |
| **Branches protégées** | revue obligatoire, vérifications obligatoires, pas de poussée directe sur `main` |
| **Environnements protégés** | le déploiement en production exige une approbation |
| **Exécuteurs éphémères** | une machine neuve par tâche : une compromission ne persiste pas |

```yaml
name: ci
on: [pull_request]
permissions:
  contents: read            # le jeton ne peut rien écrire par défaut
jobs:
  tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@<empreinte-sha-complète>   # épinglée, pas @v4
      - run: npm ci --ignore-scripts                       # pas de scripts d'installation
      - run: npm test
```

> [!WARNING]
> Une étiquette comme `@v4` peut être déplacée vers un autre commit par quiconque contrôle le dépôt de l'action. En 2025, la compromission de l'action populaire `tj-actions/changed-files` a ainsi exposé les secrets de milliers de pipelines qui la référençaient par étiquette.

## Les secrets en CI/CD

- préférer la **fédération OIDC** aux clés stockées ;
- limiter chaque secret à l'**environnement** qui en a besoin (production séparée de la recette) ;
- masquer les secrets dans les journaux, et ne jamais les afficher pour « déboguer » ;
- **faire tourner** régulièrement ceux qui restent, et immédiatement en cas de doute.

## SBOM et VEX

Le **SBOM** (*Software Bill of Materials*) est l'inventaire des composants d'un logiciel : noms, versions, fournisseurs, licences, relations. Formats standard : **SPDX** et **CycloneDX** ; outils de génération : Syft, Trivy, les extensions des gestionnaires de paquets.

| Usage | Bénéfice |
|---|---|
| Nouvelle vulnérabilité critique | savoir **en quelques minutes** quels produits l'embarquent |
| Clients et réglementation | le **Cyber Resilience Act** européen impose aux fabricants de documenter leurs composants |
| Licences | repérer une licence incompatible avec l'usage commercial |

Le **VEX** (*Vulnerability Exploitability eXchange*) accompagne le SBOM : il indique, pour une vulnérabilité donnée, si le produit est **réellement affecté** (« non affecté : la fonction vulnérable n'est pas utilisée »). Il évite aux clients de traiter des centaines d'alertes sans objet.

## SLSA, provenance et signature

**SLSA** (*Supply-chain Levels for Software Artifacts*, prononcé « salsa ») définit des niveaux de garantie sur la **fabrication** d'un artefact :

| Niveau (piste « Build ») | Exigence |
|---|---|
| **1** | une **provenance** existe : un document qui décrit comment l'artefact a été construit |
| **2** | la provenance est **signée** par une plateforme de construction hébergée |
| **3** | la plateforme de construction est **durcie** : les constructions sont isolées et la provenance infalsifiable par l'utilisateur |

La **signature** des artefacts (Sigstore et cosign, signatures de paquets) et la **vérification** au déploiement bouclent la chaîne : on ne déploie que ce qui a été construit par le pipeline attendu, à partir du code attendu. Pour évaluer un projet open source avant de l'adopter, **OpenSSF Scorecard** note ses pratiques (revue de code, branches protégées, dépendances épinglées, signature des versions…).

## Mettre à jour les dépendances

| Pratique | Pourquoi |
|---|---|
| **Fichier de verrouillage** commité (`package-lock.json`, `poetry.lock`…) | la même version partout, des constructions reproductibles |
| **Mises à jour automatisées** (Dependabot, Renovate) | des petites mises à jour fréquentes, plus faciles que de gros rattrapages |
| **Tests automatisés** solides | ils rendent les mises à jour sûres |
| **Délai de maturité** pour les versions toutes neuves | une version malveillante est souvent retirée en quelques jours |
| **Inventaire et retrait** des dépendances inutiles | moins de code, moins de risques |

> [!EXAMPLE]
> Une entreprise utilise un paquet interne `acme-auth`, publié sur son registre privé. Un attaquant publie `acme-auth` en version 99.0.0 sur le registre public npm. Le pipeline, mal configuré, préfère la version la plus élevée : il installe le paquet de l'attaquant, dont le script `postinstall` envoie les variables d'environnement, avec les secrets du pipeline. Défenses : espace de noms réservé (`@acme/auth`), registre interne prioritaire, fichier de verrouillage, `--ignore-scripts` et pipeline sans secrets inutiles.

## À retenir

- La chaîne d'approvisionnement : dépendances, dépôt, **pipeline**, construction, registres, déploiement.
- Attaques : **typosquatting**, **confusion de dépendances**, mainteneur compromis (**xz utils**), paquets malveillants, actions CI compromises.
- Pipeline : **permissions minimales**, actions **épinglées par empreinte**, pas de secrets pour le code non fiable, **OIDC**, branches et environnements protégés.
- **SBOM** (SPDX, CycloneDX) pour l'inventaire, **VEX** pour dire ce qui est réellement affecté.
- **SLSA** : provenance, provenance signée, plateforme durcie ; **signature** et vérification au déploiement ; **OpenSSF Scorecard**.
- Dépendances : fichier de verrouillage, mises à jour automatisées et testées, délai de maturité, retrait de l'inutile.
