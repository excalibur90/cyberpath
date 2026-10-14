# CyberPath

Application web pour apprendre la cybersécurité pas à pas, jusqu'à vraiment maîtriser les notions : leçons illustrées, quiz adaptatifs, révision espacée, labs, examens blancs, veille automatisée et guide des certifications. Elle tourne sur ton ordinateur et s'utilise aussi depuis ton iPhone.

**L'essentiel fonctionne sans IA et ne coûte rien.** L'IA (Claude ou un modèle local) sert seulement de tuteur, quand tu le demandes.

## Ce que contient l'application

Cinq espaces, ce qu'on fait chaque jour : **Aujourd'hui**, **Parcours**, **Révision**, **Veille**, **Certifications**. Tout est aussi accessible par la recherche (`Ctrl+K`).

### Quatre parcours, un module en cinq étapes
Fondamentaux, Défensif / SOC, GRC, Sécurité du cloud : 32 modules au total. Chaque module suit le même chemin :

1. **Découvrir** : une leçon rédigée, avec schémas (séquences, flux, architectures), tableaux, exemples concrets et encadrés « À retenir ». Surligne un passage pour le faire expliquer par le tuteur.
2. **Comprendre** : explique chaque notion avec tes mots (technique de Feynman), sans IA ; le tuteur reste disponible pour aller plus loin.
3. **Pratiquer** : un exercice guidé, un lab interactif corrigé automatiquement, des ressources gratuites et l'actualité liée au module.
4. **Valider** : un quiz à 80 % (questions choisies selon tes points faibles), suivi d'une question ouverte que tu compares au corrigé. Ou un **test express** pour valider directement ce que tu sais déjà.
5. **Réviser** : des cartes en répétition espacée, reposées juste avant que tu les oublies.

| Parcours | Leçons | QCM | Questions ouvertes | Cartes |
|---|---|---|---|---|
| Fondamentaux | 10/10 | 120 | 20 | 86 |
| Défensif / SOC, GRC, Cloud | en cours de rédaction | banque initiale | | |

### Ne pas perdre de temps
- **Test de positionnement adaptatif** : 5 questions par parcours, dont la difficulté s'ajuste à chaque réponse. Les modules sous ton niveau se valident par test express.
- **Plan d'étude** calculé selon ton objectif et ton temps disponible.
- **Maîtrise par notion**, mise à jour à chaque réponse, utilisée pour choisir les questions.
- **Clavier** : 1 à 4 pour répondre, Entrée pour continuer.

### Examens blancs et labs
- **Examens blancs** pour 10 certifications (Security+, ISC2 CC, CySA+, SC-200, ISO 27001 LI, EBIOS RM, CISSP, SC-900, AWS Security, CCSK) : chronomètre, domaines pondérés comme l'examen, questions à revoir, score par domaine.
- **10 labs interactifs** : force brute SSH, événements Windows, en-têtes de phishing, beaconing, politique IAM AWS, pod Kubernetes, analyse de risque EBIOS, en-têtes HTTP, priorisation CVSS/EPSS/KEV, et un générateur infini de sous-réseaux.

### Veille automatisée
12 sources fiables (CERT-FR, CNIL, ZATAZ, Le Monde Informatique, WeLiveSecurity, The Hacker News, BleepingComputer, SANS ISC, Krebs, Google Project Zero…) et le catalogue **CISA KEV**, rafraîchis automatiquement. Sans aucun appel à l'IA :

- chaque article est **relié aux modules** concernés et reçoit une **priorité** (gravité, exploitation confirmée, lien avec ton objectif, fraîcheur) ;
- les CVE citées sont **croisées avec le catalogue KEV** : « exploitation confirmée », usage par des rançongiciels ;
- une **analyse** par article : pourquoi c'est important, CVE avec liens NVD, réflexes professionnels à appliquer ;
- un **brief de la semaine** : articles prioritaires, sujets dominants, failles exploitées par éditeur, et une action concrète (le lab ou l'exercice du sujet le plus présent).

### Certifications
23 certifications avec prix relevés en octobre 2026, filtres, comparateur, analyses comparatives, parcours conseillé par métier et examens blancs.

## L'IA, seulement quand elle est utile

| Usage | Sans IA | Avec IA (facultatif) |
|---|---|---|
| Leçons, QCM, cartes, labs, examens, veille | ✓ gratuit | |
| Question ouverte | comparaison au corrigé | correction détaillée |
| Comprendre une notion | explication avec tes mots | tuteur : explications, exercices, simulations d'entretien |
| Choisir une certification | catalogue et comparateur | conseiller personnalisé |
| Plus de questions | 12 par module (Fondamentaux) | 12 de plus, à la demande |

Coût indicatif avec le profil Équilibré : environ **0,02 $ par message** au tuteur (Sonnet 5.5), moins d'un centime par correction (Haiku 5.5). Le cache de prompt réduit le coût des conversations, un **budget mensuel** (10 $ par défaut) bloque les appels au-delà, et chaque bouton payant affiche son coût estimé.

## Installation

Prérequis : Node.js 20 ou plus récent.

```bash
npm install
cp .env.example .env.local
```

L'IA est facultative. Pour l'activer :

- **Claude** : crée une clé sur la console Anthropic, fixe une limite de dépense mensuelle, puis colle-la dans `.env.local` (`ANTHROPIC_API_KEY=…`). La clé n'est jamais saisie dans l'interface.
- **IA locale gratuite (Ollama)** : installe Ollama, télécharge un modèle (`ollama pull qwen3:8b`, 16 Go de RAM conseillés), puis choisis « IA locale » dans Paramètres.

## Lancer l'application

```bash
npm run build
npm start
```

Puis ouvre http://127.0.0.1:3000. Pour développer, `npm run dev` recharge l'application à chaque modification.

### Démarrage automatique (Windows)

Pour que CyberPath se lance tout seul, sans fenêtre, à chaque ouverture de session :

```powershell
powershell -ExecutionPolicy Bypass -File scripts\install-autostart.ps1
```

Le script de démarrage ne fait rien si l'application tourne déjà, et recompile automatiquement si le code a changé depuis la dernière fois. Ses messages sont dans `data\server.log`.

| Pour | Commande |
|---|---|
| Lancer maintenant en arrière-plan | `powershell -ExecutionPolicy Bypass -File scripts\start-cyberpath.ps1` |
| Arrêter | `powershell -ExecutionPolicy Bypass -File scripts\stop-cyberpath.ps1` |
| Désactiver le démarrage automatique | `powershell -ExecutionPolicy Bypass -File scripts\uninstall-autostart.ps1` |

## Sur iPhone

Le serveur n'écoute que sur ta machine. Pour l'ouvrir depuis ton iPhone, le plus simple et le plus sûr est **Tailscale** : un réseau privé chiffré entre tes appareils, gratuit pour un usage personnel, qui fournit une adresse HTTPS valide. Rien n'est exposé sur Internet.

1. Installe Tailscale sur ton ordinateur et sur ton iPhone (App Store), et connecte-toi avec le même compte.
2. Dans la console Tailscale, active **MagicDNS** et **HTTPS Certificates** (section DNS).
3. Dans `.env.local`, définis un mot de passe : `APP_PASSWORD=…` (protection supplémentaire, conseillée).
4. Lance l'application (`npm run build` puis `npm start`), puis dans un autre terminal :

   ```bash
   tailscale serve --bg 3000
   ```

   La commande affiche l'adresse, du type `https://mon-pc.tail1234.ts.net`.
5. Sur l'iPhone, ouvre cette adresse dans Safari, connecte-toi, puis **Partager → Sur l'écran d'accueil**. CyberPath s'ouvre alors en plein écran, comme une application, avec une barre d'onglets en bas.

À savoir :

- ta progression est la même sur l'ordinateur et sur l'iPhone (elle est enregistrée sur l'ordinateur) ;
- l'ordinateur doit être allumé et connecté ; `tailscale serve --bg` reste actif après un redémarrage, et avec le démarrage automatique (ci-dessus) l'application se relance seule ;
- pour arrêter le partage : `tailscale serve reset`.

## Tes données

Tout reste sur ton ordinateur, dans le dossier `data/` (ignoré par git) : progression, paramètres, questions supplémentaires générées, cache de la veille, historique des dépenses IA.

La progression est sauvegardée automatiquement dans `data/backups/` : une copie par jour (30 jours conservés) et une copie de sécurité avant toute action qui la ferait baisser (réinitialisation, import, restauration). Dans **Paramètres**, tu peux ajouter un dossier de copie (OneDrive, clé USB…) pour survivre à une panne du disque, sauvegarder à la demande et restaurer une copie.

## Sécurité

- Le serveur n'écoute que sur `127.0.0.1`. L'accès depuis le téléphone passe par Tailscale, chiffré et limité à tes appareils.
- Mot de passe facultatif (`APP_PASSWORD`) : cookie de session `HttpOnly`, `SameSite=Lax` et `Secure` en HTTPS, comparaison à temps constant, limitation des essais, aucune redirection ouverte.
- Les routes API refusent les requêtes venant d'autres sites (protection CSRF), ce qui empêche une page web d'utiliser tes crédits d'API.
- Toutes les entrées sont validées (schémas Zod) et les identifiants vérifiés contre le catalogue (pas de traversée de répertoire).
- Les schémas des leçons sont rendus en mode strict, et le contenu des flux de veille n'est jamais interprété comme du HTML.
- La clé API reste dans `.env.local`, jamais dans l'interface ni dans le dépôt. L'adresse d'Ollama doit pointer vers la machine locale.

## Faire évoluer le contenu

| Quoi | Où |
|---|---|
| Leçons (Markdown, schémas Mermaid, encadrés `> [!TIP]`) | `src/content/lessons/<module>.md` |
| QCM, questions ouvertes et cartes de chaque module | `src/data/content/<parcours>.ts` |
| Parcours et modules | `src/data/tracks.ts` |
| Certifications, prix, analyses comparatives | `src/data/certifications.ts` |
| Examens blancs | `src/data/exams.ts` |
| Labs interactifs | `src/data/labs.ts` |
| Test de positionnement | `src/data/diagnostic.ts` |
| Sources de veille, rattachement aux modules, réflexes | `src/data/veille.ts`, `src/data/reflexes.ts` |
| Priorité et brief de la veille | `src/lib/digest.ts` |
| Moteur pédagogique (maîtrise, révision espacée, plan) | `src/lib/learning.ts` |
| Modèles et coûts de l'IA | `src/lib/pricing.ts`, `src/lib/ai/prompts.ts` |

Dans `src/data/content`, les identifiants des questions et des cartes dépendent de leur position : on ajoute toujours à la fin d'une liste, pour ne pas perdre l'historique de révision. On peut en revanche réécrire le texte des options d'un QCM sans rien perdre.

Les quatre options d'un QCM doivent avoir une longueur et une forme comparables, avec des erreurs fréquentes comme distracteurs : la bonne réponse ne doit pas se deviner parce qu'elle est la plus longue ou la plus nuancée. `npm run check:qcm` le vérifie sur toute la banque, le test de positionnement et les labs.

Les prix des certifications changent souvent : vérifie-les sur les sites officiels et mets à jour `PRICES_CHECKED_ON`.
