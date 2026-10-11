# CyberPath

Application web locale pour apprendre la cybersécurité pas à pas : parcours adaptatifs, tuteur IA, révision espacée, veille intégrée et guide des certifications.

## Ce que contient l'application

### Apprendre sans perdre de temps
- **Accueil personnalisé** : métier visé (SOC, GRC, cloud ou exploration), temps disponible, budget. Il en découle un **plan d'étude** recalculé à chaque visite selon ta progression réelle.
- **Test de positionnement adaptatif** : chaque bonne réponse amène une question plus difficile, chaque erreur une plus simple. Il pose 5 questions par parcours, tirées d'une banque de 40, et estime ton niveau.
- **Test express** : un module sous ton niveau se valide en 8 questions difficiles, sans refaire le cours.
- **Leçon « Essentiel » (10 min) ou « Complet » (30 min)** : la version conseillée dépend de ton niveau.
- **Maîtrise par notion** : chaque réponse met à jour ta maîtrise de la notion concernée, et le tuteur s'y adapte. Il ne réexplique pas ce que tu sais, il insiste sur ce qui est fragile.

### Un module = 5 étapes
1. **Découvrir** : la leçon. Surligne un passage pour le faire expliquer par le tuteur.
2. **Comprendre** : le tuteur, en 5 modes (Explique-moi, Socratique, Exercice noté, Simulation de mission, Libre).
3. **Pratiquer** : un exercice concret, des ressources gratuites et les actualités liées au module.
4. **Valider** : un quiz guidé, avec correction immédiate et une question ouverte corrigée par l'IA, ou un test express.
5. **Réviser** : 10 cartes par module en **répétition espacée** (système de Leitner).

### Motivation
XP, rangs (de Recrue à Référent cyber), série de jours consécutifs, objectif quotidien, calendrier d’activité et 13 badges, dans une interface sobre et minimaliste.

### Veille sécurité intégrée
- 12 flux gratuits : CERT-FR (alertes, avis, actualités), CNIL, ZATAZ, Le Monde Informatique, WeLiveSecurity, The Hacker News, BleepingComputer, SANS ISC, Krebs, Google Project Zero.
- Le catalogue **CISA KEV** (vulnérabilités dont l'exploitation est confirmée).
- Chaque article est relié automatiquement aux modules concernés, et chaque module affiche ses actualités.
- **« Explique-moi »** : l'IA explique un article (ce qui se passe, l'impact, les réflexes d'un professionnel). L'explication est mise en cache.
- **Brief de la semaine**, adapté à ton objectif.

### Certifications
23 certifications avec prix relevés en octobre 2026, filtres, comparateur, analyses comparatives, feuilles de route et conseiller IA.

### Confort
Recherche rapide (`Ctrl+K`), thème clair ou sombre, notes par module, export et import de la progression, affichage mobile.

## Coûts de l'IA, maîtrisés

| Profil | Leçons | Quiz et cartes | Tuteur | Corrections, veille |
|---|---|---|---|---|
| Économique | Sonnet 5.5 | Haiku 5.5 | Haiku 5.5 | Haiku 5.5 |
| **Équilibré** (par défaut) | Opus 5.5 | Sonnet 5.5 | Sonnet 5.5 | Haiku 5.5 |
| Qualité maximale | Opus 5.5 | Opus 5.5 | Opus 5.5 | Haiku ou Sonnet |

- Leçons, banques de questions, explications de veille et briefs sont générés **une seule fois** puis enregistrés. Quiz, révisions, plan, positionnement et veille sont ensuite **gratuits**.
- Le cache de prompt de l'API facture à 10 % le contexte déjà envoyé dans les conversations du tuteur.
- L'historique envoyé au tuteur est limité, et ses réponses sont volontairement courtes.
- Un **budget mensuel** (10 $ par défaut) bloque les appels au-delà. Les dépenses sont suivies par tâche dans Paramètres.
- Chaque bouton qui déclenche un appel payant affiche son coût estimé.

Ordre de grandeur en mode Équilibré : environ 5 $ pour générer les leçons essentielles et les quiz des 32 modules, puis quelques centimes par session de tuteur.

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
- `usage.json` : historique des dépenses IA.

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
| Sources de veille et liens actualité → modules | `src/data/veille.ts` |
| Badges | `src/data/badges.ts` |
| Moteur pédagogique (maîtrise, révision espacée, plan, adaptation) | `src/lib/learning.ts` |
| Modèles et coûts par tâche | `src/lib/pricing.ts` |
| Prompts du tuteur, des leçons, des quiz et de la veille | `src/lib/ai/prompts.ts` |

Les prix des certifications changent souvent : vérifie-les sur les sites officiels et mets à jour `PRICES_CHECKED_ON` quand tu les rafraîchis.
