# CyberPath

Application web locale pour apprendre la cybersécurité pas à pas : parcours adaptatifs, tuteur IA, révision espacée, veille intégrée et guide des certifications.

## Ce que contient l'application

Une interface simple, organisée autour de ce qu'on fait chaque jour : **Aujourd'hui**, **Parcours**, **Révision**, **Veille**, **Certifications**. Les paramètres sont en bas de la barre latérale, et tout est accessible par la recherche `Ctrl+K`.

### Aujourd'hui
La liste des actions utiles du moment, chacune avec son bouton :
- reprendre le module en cours, directement à la bonne étape ;
- réviser les cartes dues ;
- commencer le prochain module du plan, ou le valider par test express s'il est sous ton niveau.

On y trouve aussi le programme de la semaine, les dernières alertes de sécurité et l'avancement par parcours.

### Apprendre sans perdre de temps
- **Accueil personnalisé** : métier visé, temps disponible, budget. Il en découle un **plan d'étude** recalculé à chaque visite.
- **Test de positionnement adaptatif** : 5 questions par parcours, de difficulté ajustée à chaque réponse.
- **Test express** : un module sous ton niveau se valide en 8 questions difficiles.
- **Leçon « Essentiel » (10 min) ou « Complet » (30 min)**, selon ton niveau.
- **Maîtrise par notion**, utilisée par le tuteur et par le choix des questions.

### Un module = 5 étapes
Découvrir (leçon), Comprendre (tuteur), Pratiquer (exercice et ressources), Valider (quiz ou test express), Réviser (cartes en répétition espacée). Un bouton « Étape suivante » enchaîne les étapes, et chaque étape a son lien direct (`?etape=1` à `5`).

### Efficacité
- **Préparer à l'avance** (page Plan) : les leçons et quiz de la semaine, de 4 semaines ou de tout le plan sont générés en lot par l'API Batch d'Anthropic, **50 % moins cher**, sans attente pendant l'étude.
- **Quiz au clavier** : 1 à 4 (ou A à D) pour répondre, Entrée pour continuer.
- **Relances en un clic** dans le tuteur : plus simple, un exemple concret, vérifie que j'ai compris, résume en 3 points.
- **Surligner un passage** de la leçon pour le faire expliquer.
- **Ctrl+K** : continuer le module en cours, réviser, ouvrir n'importe quel module, notion ou certification.
- **Veille** : compteur d'articles non lus et « Tout marquer comme lu ».

### Examens blancs et labs (sans IA, gratuits)
- **Examens blancs** pour 10 certifications (Security+, ISC2 CC, CySA+, SC-200, ISO 27001 LI, EBIOS RM, CISSP, SC-900, AWS Security, CCSK) : chronomètre, domaines pondérés comme l'examen officiel (répartition indicative), questions marquées pour revoir, raccourcis clavier, score par domaine et modules à revoir. Questions tirées d'une banque fixe de 98 questions rédigées à la main et des banques générées.
- **10 labs interactifs** : force brute SSH dans auth.log, événements Windows, en-têtes de phishing, beaconing dans des logs proxy, politique IAM AWS, pod Kubernetes dangereux, analyse de risque EBIOS, en-têtes HTTP, priorisation CVSS/EPSS/KEV, et un générateur infini d'exercices de sous-réseaux. Correction automatique, indices progressifs, score.
- La banque fixe enrichit aussi les quiz de module, et permet un **entraînement gratuit** même avant de générer la banque d'un module.

### Veille sécurité intégrée
12 flux gratuits (CERT-FR, CNIL, ZATAZ, Le Monde Informatique, WeLiveSecurity, The Hacker News, BleepingComputer, SANS ISC, Krebs, Google Project Zero) et le catalogue **CISA KEV**. Chaque article est relié aux modules concernés. L'IA peut expliquer un article à la demande, et un brief hebdomadaire est disponible (tous deux mis en cache).

### Certifications
23 certifications avec prix relevés en octobre 2026 : tes objectifs et leur avancement, filtres, comparateur, analyses comparatives et conseiller IA.

## Coûts de l'IA, maîtrisés

| Profil | Leçons | Quiz et cartes | Tuteur | Corrections, veille |
|---|---|---|---|---|
| Économique | Sonnet 5.5 | Haiku 5.5 | Haiku 5.5 | Haiku 5.5 |
| **Équilibré** (par défaut) | Opus 5.5 | Sonnet 5.5 | Sonnet 5.5 | Haiku 5.5 |
| Qualité maximale | Opus 5.5 | Opus 5.5 | Opus 5.5 | Haiku ou Sonnet |

- Leçons, banques de questions, explications de veille et briefs sont générés **une seule fois** puis enregistrés. Quiz, révisions, plan, positionnement et veille sont ensuite **gratuits**.
- La **préparation en lot** (API Batch) divise par deux le coût des leçons et des quiz.
- Le cache de prompt de l'API facture à 10 % le contexte déjà envoyé dans les conversations du tuteur.
- L'historique envoyé au tuteur est limité, et ses réponses sont volontairement courtes.
- Un **budget mensuel** (10 $ par défaut) bloque les appels au-delà. Les dépenses sont suivies par tâche dans Paramètres.
- Chaque bouton qui déclenche un appel payant affiche son coût estimé.

Ordre de grandeur pour les 32 modules en mode Équilibré : environ 7,70 $ pour les leçons complètes et les quiz, ou **3,90 $ préparés en lot**. Ensuite, environ 0,02 $ par message au tuteur.

## Installation

Prérequis : Node.js 20 ou plus récent.

```bash
npm install
```

### Option 1 : Claude (recommandé)

1. Crée une clé API sur la console Anthropic et fixe une limite de dépense mensuelle.
2. Copie `.env.example` en `.env.local` et colle ta clé :

   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ```

### Option 2 : IA locale gratuite (Ollama)

1. Installe Ollama depuis ollama.com.
2. Télécharge un modèle : `ollama pull qwen3:8b` (environ 5 Go, 16 Go de RAM conseillés).
3. Dans **Paramètres**, choisis « IA locale ».

## Lancer l'application

```bash
npm run dev
```

Puis ouvre http://127.0.0.1:3000.

## Tes données

Tout reste sur ton poste, dans le dossier `data/` (ignoré par git) :

- `progress.json` : progression, maîtrise, révisions, notes ;
- `settings.json` : paramètres ;
- `lessons/`, `banks/` : contenu généré par l'IA (réutilisé gratuitement) ;
- `veille/` : cache des flux, explications et briefs ;
- `usage.json` : historique des dépenses IA ;
- `batches.json` : préparations en lot en cours ou terminées.

Pense à exporter ta progression depuis **Paramètres** de temps en temps.

## Sécurité

- Le serveur n'écoute que sur `127.0.0.1` : il n'est pas accessible depuis le réseau.
- La clé API n'est jamais saisie dans l'interface : elle reste dans `.env.local`.
- Les routes API refusent les requêtes venant d'autres sites (protection CSRF), ce qui empêche une page web d'utiliser tes crédits.
- Toutes les entrées sont validées (schémas Zod) et les identifiants de module sont vérifiés contre le catalogue (pas de traversée de répertoire).
- Veille :
  - l'explication d'un article ne télécharge que des pages des domaines des sources configurées, en revérifiant le domaine à chaque redirection (pas de SSRF) ;
  - le contenu des articles est présenté à l'IA comme une donnée, jamais comme une instruction (prévention de l'injection de prompt).
- L'adresse d'Ollama doit pointer vers la machine locale.

## Faire évoluer le contenu

| Quoi | Où |
|---|---|
| Parcours et modules | `src/data/tracks.ts` |
| Certifications, prix, analyses comparatives | `src/data/certifications.ts` |
| Test de positionnement | `src/data/diagnostic.ts` |
| Banque fixe de questions | `src/data/questions.ts` |
| Examens blancs | `src/data/exams.ts` |
| Labs interactifs | `src/data/labs.ts` |
| Sources de veille et liens actualité → modules | `src/data/veille.ts` |
| Moteur pédagogique (maîtrise, révision espacée, plan, adaptation) | `src/lib/learning.ts` |
| Modèles et coûts par tâche | `src/lib/pricing.ts` |
| Préparation en lot (API Batch) | `src/lib/ai/batch.ts` |
| Prompts du tuteur, des leçons, des quiz et de la veille | `src/lib/ai/prompts.ts` |

Les prix des certifications changent souvent : vérifie-les sur les sites officiels et mets à jour `PRICES_CHECKED_ON` quand tu les rafraîchis.
