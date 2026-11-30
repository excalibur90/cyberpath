# Guide d'installation détaillé

Le [README](../README.md) suffit pour lancer CyberPath. Cette page couvre le reste : configuration, démarrage automatique, accès depuis un téléphone et sauvegardes.

## Prérequis

- [Node.js](https://nodejs.org/) 20 ou plus récent (`node --version` pour vérifier)
- [Git](https://git-scm.com/)
- Une connexion Internet pour l'installation et la compilation (dépendances et polices), puis pour la veille. Le reste fonctionne hors ligne.

## Installation

```bash
git clone https://github.com/excalibur90/cyberpath.git
cd cyberpath
npm install
cp .env.example .env.local   # sous Windows : copy .env.example .env.local
npm run build
npm start
```

Ouvre ensuite http://127.0.0.1:3000.

Pour récupérer les nouveautés plus tard :

```bash
git pull
npm install
npm run build
npm start
```

Ta progression n'est pas touchée : elle est dans le dossier `data/`, que git ignore.

## Configuration (`.env.local`)

Toutes les variables sont facultatives.

| Variable | Rôle |
|---|---|
| `ANTHROPIC_API_KEY` | Clé de l'API Claude, pour le tuteur et la correction détaillée. Fixe une limite de dépense mensuelle dans la console Anthropic. |
| `APP_PASSWORD` | Mot de passe de l'application. Conseillé dès que tu y accèdes depuis un autre appareil. |
| `ALLOWED_ORIGINS` | Adresses supplémentaires autorisées à envoyer des requêtes (rarement utile). |

> [!WARNING]
> `.env.local` contient tes secrets : il est ignoré par git, ne le renomme pas et ne le partage jamais. La clé n'est jamais saisie dans l'interface.

### IA locale gratuite (Ollama)

1. Installe [Ollama](https://ollama.com/).
2. Télécharge un modèle : `ollama pull qwen3:8b` (16 Go de RAM conseillés).
3. Dans CyberPath, ouvre **Paramètres** et choisis « IA locale ».

L'adresse d'Ollama doit pointer vers la machine locale.

## Démarrage automatique (Windows)

Pour que CyberPath se lance tout seul, sans fenêtre, à chaque ouverture de session :

```powershell
powershell -ExecutionPolicy Bypass -File scripts\install-autostart.ps1
```

Le script de démarrage ne fait rien si l'application tourne déjà, et recompile automatiquement si le code a changé. Ses messages sont dans `data\server.log`.

| Pour | Commande |
|---|---|
| Lancer maintenant en arrière-plan | `powershell -ExecutionPolicy Bypass -File scripts\start-cyberpath.ps1` |
| Arrêter | `powershell -ExecutionPolicy Bypass -File scripts\stop-cyberpath.ps1` |
| Désactiver le démarrage automatique | `powershell -ExecutionPolicy Bypass -File scripts\uninstall-autostart.ps1` |

## Depuis un téléphone (iPhone ou Android)

Le serveur n'écoute que sur ta machine. Pour l'ouvrir depuis ton téléphone, le plus simple et le plus sûr est **[Tailscale](https://tailscale.com/)** : un réseau privé chiffré entre tes appareils, gratuit pour un usage personnel, qui fournit une adresse HTTPS valide. Rien n'est exposé sur Internet.

1. Installe Tailscale sur ton ordinateur et sur ton téléphone, et connecte-toi avec le même compte.
2. Dans la console Tailscale, active **MagicDNS** et **HTTPS Certificates** (section DNS).
3. Dans `.env.local`, définis un mot de passe : `APP_PASSWORD=…`.
4. Lance l'application (`npm run build` puis `npm start`), puis dans un autre terminal :

   ```bash
   tailscale serve --bg 3000
   ```

   La commande affiche l'adresse, du type `https://mon-pc.tail1234.ts.net`.
5. Sur le téléphone, ouvre cette adresse, connecte-toi, puis ajoute la page à l'écran d'accueil (sur iPhone : **Partager → Sur l'écran d'accueil**). CyberPath s'ouvre alors en plein écran, comme une application.

À savoir :

- ta progression est la même sur l'ordinateur et sur le téléphone (elle est enregistrée sur l'ordinateur) ;
- l'ordinateur doit être allumé et connecté ; `tailscale serve --bg` reste actif après un redémarrage ;
- pour arrêter le partage : `tailscale serve reset`.

> [!CAUTION]
> N'expose pas CyberPath directement sur Internet (redirection de port, hébergement public) : l'application est conçue pour un seul utilisateur, sur sa propre machine.

## Tes données et les sauvegardes

Tout reste sur ton ordinateur, dans le dossier `data/` : progression, paramètres, questions supplémentaires générées, cache de la veille, historique des dépenses IA.

La progression est sauvegardée automatiquement dans `data/backups/` : une copie par jour (30 jours conservés) et une copie de sécurité avant toute action qui la ferait baisser (réinitialisation, import, restauration). Dans **Paramètres**, tu peux ajouter un dossier de copie (cloud synchronisé, clé USB…) pour survivre à une panne du disque, sauvegarder à la demande et restaurer une copie.

## En cas de problème

| Symptôme | Piste |
|---|---|
| `npm install` échoue | Vérifie ta version de Node.js (20 ou plus récent). |
| Le port 3000 est déjà utilisé | Une autre instance tourne peut-être déjà ; sinon lance `npx next start -H 127.0.0.1 -p 3001`. |
| Le tuteur IA ne répond pas | Vérifie la clé dans `.env.local` et redémarre l'application. La page Paramètres affiche l'état de l'IA. |
| La veille est vide | Elle a besoin d'Internet ; les flux sont rafraîchis au plus toutes les 5 minutes. |

Toujours bloqué ? [Ouvre une issue](https://github.com/excalibur90/cyberpath/issues/new?template=bug.yml) en décrivant ton système et le message d'erreur (sans jamais y coller ta clé API).
