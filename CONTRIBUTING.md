# Contribuer à CyberPath

Merci de vouloir améliorer CyberPath ! Le projet sert à des étudiants qui apprennent seuls : chaque correction d'erreur, chaque QCM mieux formulé, chaque ressource ajoutée leur fait gagner du temps.

Tu n'as pas besoin d'être expert pour contribuer. Signaler une phrase confuse ou une réponse discutable est déjà très utile.

## Par où commencer

| Tu veux… | Fais ceci |
|---|---|
| Signaler une erreur dans une leçon, un QCM ou un lab | [Ouvre une issue « Erreur dans le contenu »](https://github.com/excalibur90/cyberpath/issues/new?template=erreur-contenu.yml) |
| Proposer une idée, un module, un lab | [Ouvre une issue « Suggestion »](https://github.com/excalibur90/cyberpath/issues/new?template=suggestion.yml) |
| Signaler un bug de l'application | [Ouvre une issue « Bug »](https://github.com/excalibur90/cyberpath/issues/new?template=bug.yml) |
| Corriger une coquille | Clique sur ✏️ en haut du fichier sur GitHub : il crée la pull request pour toi |
| Proposer une modification plus importante | Ouvre d'abord une issue pour en discuter, puis une pull request |

Les issues étiquetées [`good first issue`](https://github.com/excalibur90/cyberpath/labels/good%20first%20issue) sont de bons points de départ.

## Installer le projet pour développer

```bash
git clone https://github.com/<ton-compte>/cyberpath.git   # ton fork
cd cyberpath
npm install
npm run dev
```

Avant d'ouvrir une pull request, lance les vérifications (la CI les relance de toute façon) :

```bash
npm run lint          # style du code
npx tsc --noEmit      # types (après un premier npm run build)
npm run check:qcm     # équilibre des QCM
npm run docs:roadmap  # régénère ROADMAP.md si tu as touché aux parcours, labs ou certifications
npm run build         # compilation
```

## Où se trouve quoi

| Quoi | Où |
|---|---|
| Leçons (Markdown, schémas Mermaid, encadrés) | `src/content/lessons/<module>.md` |
| QCM, questions ouvertes et cartes de chaque module | `src/data/content/<parcours>.ts` |
| Banque complémentaire de QCM (examens blancs) | `src/data/questions.ts` |
| Parcours, modules, objectifs, exercices, ressources | `src/data/tracks.ts` |
| Labs interactifs | `src/data/labs.ts`, `src/data/labs-soc.ts`, `src/data/labs-extra.ts` |
| Examens blancs | `src/data/exams.ts` |
| Test de positionnement | `src/data/diagnostic.ts` |
| Certifications, prix, analyses comparatives | `src/data/certifications.ts` |
| Sources de veille et rattachement aux modules | `src/data/veille.ts`, `src/data/reflexes.ts` |
| Moteur pédagogique (maîtrise, révision espacée, plan) | `src/lib/learning.ts` |
| Prompts et coûts de l'IA | `src/lib/ai/prompts.ts`, `src/lib/pricing.ts` |
| Feuille de route (générée) | `ROADMAP.md`, via `scripts/generate-roadmap.mjs` |

## Règles de rédaction du contenu

### Ton et style

- **Tutoiement**, phrases courtes, vocabulaire du métier expliqué à sa première apparition.
- **Typographie française** : espace avant `:` `;` `?` `!`, guillemets « … », pas de point d'exclamation superflu.
- **Concret avant tout** : une commande, un extrait de journal, un cas d'entreprise valent mieux qu'une définition abstraite.
- **Exact et sourcé** : versions de normes, articles de loi, numéros d'événements Windows, prix. En cas de doute, renvoie vers la source officielle.

### Leçons

- Une leçon par module, nommée d'après l'identifiant du module (`fd-reseau.md`).
- Pas de titre de niveau 1 : le titre vient du module. Les sections commencent au niveau 2 (`##`).
- Encadrés disponibles : `> [!TIP]`, `> [!NOTE]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!EXAMPLE]`.
- Schémas en Mermaid (`flowchart`, `sequenceDiagram`…), avec des libellés courts.
- Termine par une section « À retenir ».

### QCM

Les QCM sont l'outil principal d'auto-évaluation : une question mal construite apprend de mauvais réflexes.

- **La bonne réponse est toujours la première option** dans le fichier. L'ordre est mélangé à l'affichage.
- **Quatre options de longueur et de forme comparables.** La bonne réponse ne doit jamais se deviner parce qu'elle est la plus longue, la plus nuancée ou la seule à contenir « généralement ». `npm run check:qcm` le vérifie sur toute la banque.
- **Des distracteurs plausibles**, tirés d'erreurs fréquentes, jamais absurdes.
- **Une explication** qui dit pourquoi la bonne réponse est juste et pourquoi les autres sont fausses.
- **Un niveau** : 1 (bases), 2 (application), 3 (cas avancé, analyse).
- **Une notion** : elle doit correspondre exactement à l'une des notions du module dans `tracks.ts`.

### Ne jamais réordonner les listes

Dans `src/data/content/`, les identifiants des questions, des questions ouvertes et des cartes dépendent de leur **position** dans chaque liste : ils servent au suivi de la révision des apprenants.

- ✅ Ajouter à la **fin** d'une liste.
- ✅ Réécrire le texte d'une question, de ses options ou de son explication.
- ❌ Insérer au milieu, supprimer ou réordonner des éléments : cela décale les identifiants et fait perdre l'historique de révision.

Pour retirer une question fausse, réécris-la plutôt que de la supprimer.

### Labs

- **Données 100 % fictives** : adresses IP de documentation (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`) ou privées, domaines `example.com`, comptes inventés, fausses clés (`AKIAEXAMPLE…`).
- Jamais de vraie charge malveillante, de vrai secret ni de donnée personnelle réelle.
- Chaque tâche doit pouvoir se résoudre à partir de l'artefact fourni.

### Certifications

Les prix changent souvent. Si tu mets un prix à jour, indique ta source dans la pull request et mets à jour `PRICES_CHECKED_ON` dans `src/data/certifications.ts`.

## Règles de sécurité pour les contributeurs

- **Ne commite jamais de secret** : clé API, mot de passe, jeton. Le fichier `.env.local` est ignoré par git, garde-le ainsi.
- Ne commite pas le dossier `data/` : il contient ta progression personnelle.
- Le contenu offensif reste au niveau nécessaire pour **comprendre, détecter et corriger** : pas de code d'exploitation prêt à l'emploi contre des cibles réelles.

## Pull requests

1. Fais un fork, puis une branche par sujet (`git checkout -b correction-qcm-tls`).
2. Garde chaque pull request centrée sur un seul sujet.
3. Remplis le modèle de pull request : ce qui change, pourquoi, et comment tu l'as vérifié.
4. Lance les vérifications ci-dessus.

En contribuant, tu acceptes que ton code soit publié sous licence [MIT](LICENSE) et ton contenu pédagogique sous licence [CC BY-NC-SA 4.0](LICENSE-CONTENT.md).

Merci de respecter le [code de conduite](CODE_OF_CONDUCT.md) dans tous les échanges.
