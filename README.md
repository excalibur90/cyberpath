<div align="center">

# CyberPath

**Apprendre la cybersécurité pas à pas, de la licence au premier poste.**

Une feuille de route complète et une application web gratuite : leçons illustrées, quiz adaptatifs, révision espacée, labs corrigés, examens blancs et veille automatisée. En français, sans abonnement, et l'essentiel fonctionne sans IA.

[![Code : MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE)
[![Contenu : CC BY-NC-SA 4.0](https://img.shields.io/badge/contenu-CC%20BY--NC--SA%204.0-lightgrey.svg)](LICENSE-CONTENT.md)
[![Node.js 20+](https://img.shields.io/badge/Node.js-20%2B-339933.svg?logo=node.js&logoColor=white)](https://nodejs.org/)
[![CI](https://github.com/excalibur90/cyberpath/actions/workflows/ci.yml/badge.svg)](https://github.com/excalibur90/cyberpath/actions/workflows/ci.yml)

[**Feuille de route**](ROADMAP.md) · [Installer l'application](#installer-lapplication) · [Contribuer](CONTRIBUTING.md)

<img src="docs/images/lecon.webp" alt="Une leçon de CyberPath : texte, sommaire et schéma de séquence ARP" width="860">

</div>

## Trois façons de l'utiliser

| | Pour qui | Comment |
|---|---|---|
| 🗺️ **Comme feuille de route** | Tu veux savoir **quoi apprendre et dans quel ordre** | Ouvre [ROADMAP.md](ROADMAP.md) : 5 parcours, 38 modules, objectifs à cocher, exercices pratiques, ressources gratuites et certifications conseillées. Rien à installer. |
| 📖 **Comme cours** | Tu veux **lire les leçons** | Les 38 leçons sont dans [`src/content/lessons/`](src/content/lessons) et s'affichent directement sur GitHub, schémas compris. |
| 💻 **Comme application** | Tu veux **t'entraîner et suivre ta progression** | [Installe-la](#installer-lapplication) sur ton ordinateur (5 minutes) : quiz, révision espacée, labs corrigés automatiquement, examens blancs, plan d'étude personnalisé. |

## Pour qui ?

- **Étudiants en licence, BUT ou BTS** : les Fondamentaux partent de zéro (réseau, Linux, Windows, cryptographie, web) et vont jusqu'au niveau attendu en stage.
- **Étudiants en master ou en école d'ingénieur** : un test de positionnement adaptatif valide ce que tu sais déjà, pour que tu passes ton temps sur ta spécialité.
- **Personnes en reconversion** : un plan d'étude calculé selon ton temps disponible, et un parcours SOC accessible pour un premier poste.
- **Enseignants et formateurs** : les leçons, QCM et labs sont réutilisables dans un cours non commercial, en citant la source (voir [la licence du contenu](LICENSE-CONTENT.md)).

## Le programme

```mermaid
flowchart LR
    FD["Fondamentaux<br/>10 modules · 77 h"] --> SOC["Défensif / SOC<br/>9 modules · 76 h"]
    FD --> GRC["GRC<br/>7 modules · 59 h"]
    FD --> CL["Sécurité du cloud<br/>6 modules · 49 h"]
    FD -.-> AS["Sécurité applicative<br/>6 modules · 44 h"]
```

| Parcours | Ce que tu apprends | Métiers visés | Certification cible |
|---|---|---|---|
| **Fondamentaux** | Réseaux, protocoles, Linux, Windows et Active Directory, cryptographie, web, identités, Python, menaces, veille | Tous | CompTIA Security+ |
| **Défensif / SOC** | Journaux, SIEM, phishing, EDR, réseau, forensique, analyse de malware, threat intelligence | Analyste SOC, incident responder, threat hunter | BTL1 |
| **GRC** | Gouvernance, réglementation (NIS 2, RGPD, DORA), ISO 27001, EBIOS RM, audit, continuité, tiers | Consultant GRC, auditeur, risk manager | ISO 27001 Lead Implementer |
| **Sécurité du cloud** | IAM, réseau et données, détection, conteneurs et Kubernetes, posture | Ingénieur sécurité cloud | AWS Security Specialty |
| **Sécurité applicative** | SSDLC, modélisation des menaces, code sûr, tests automatisés, supply chain, API | AppSec, DevSecOps | CSSLP |

Le détail de chaque module (objectifs, notions, exercice, ressources) est dans la [feuille de route](ROADMAP.md).

## Ce que contient l'application

<table>
<tr>
<td width="50%"><img src="docs/images/accueil.webp" alt="Page d'accueil : prochaine étape, test de positionnement, préparation à la certification"></td>
<td width="50%"><img src="docs/images/lab.webp" alt="Lab SIEM : console de requêtes sur des journaux Windows fictifs"></td>
</tr>
<tr>
<td><img src="docs/images/parcours.webp" alt="Parcours Défensif / SOC et ses modules"></td>
<td><img src="docs/images/certifications.webp" alt="Catalogue des certifications avec prix et analyses"></td>
</tr>
</table>

**Chaque module suit le même chemin, en cinq étapes :**

1. **Découvrir** : une leçon rédigée, avec schémas, tableaux, exemples concrets et encadrés « À retenir ». Tu peux aussi l'écouter (synthèse vocale de l'appareil).
2. **Comprendre** : explique chaque notion avec tes mots (technique de Feynman).
3. **Pratiquer** : un exercice guidé, un lab interactif, des ressources gratuites et l'actualité liée au module.
4. **Valider** : un quiz à 80 % qui cible tes points faibles, puis une question ouverte à comparer au corrigé. Ou un test express si tu maîtrises déjà le sujet.
5. **Réviser** : des cartes en répétition espacée, reposées juste avant que tu les oublies.

**En chiffres :** 38 leçons · 456 QCM · 76 questions ouvertes · 340 cartes de révision · 20 labs · 11 examens blancs · 43 certifications analysées.

**Et aussi :**

- **Test de positionnement adaptatif** et **plan d'étude** calculé selon ton objectif et ton temps disponible.
- **20 labs** sur des données fictives réalistes : force brute SSH, chasse dans un SIEM, arbre de processus EDR, chronologie forensique, règle YARA, en-têtes de phishing, politique IAM AWS, fuite de clé CloudTrail, pod Kubernetes, API vulnérable (BOLA), revue de code, workflow GitHub Actions, analyse EBIOS RM, audit ISO 27001…
- **Examens blancs** chronométrés pour 11 certifications (Security+, ISC2 CC, CySA+, SC-200, ISO 27001 LI, EBIOS RM, CISSP, SC-900, AWS Security, CCSK, CSSLP), avec un score par domaine.
- **Veille automatisée** : 12 sources fiables (CERT-FR, CNIL, BleepingComputer, SANS ISC…) croisées avec le catalogue CISA KEV, reliées aux modules et priorisées, avec un brief de la semaine.
- **Guide des certifications** : prix, prérequis, reconnaissance en France et à l'international, comparateur, parcours conseillé par métier.

## L'IA, seulement si tu le veux

Tout fonctionne **sans IA et gratuitement**. Un tuteur IA est disponible en option, avec ta propre clé Claude ou un modèle local gratuit (Ollama).

| Usage | Sans IA | Avec IA (facultatif) |
|---|---|---|
| Leçons, QCM, cartes, labs, examens, veille | ✓ gratuit | |
| Question ouverte | comparaison au corrigé | correction détaillée |
| Comprendre une notion | explication avec tes mots | tuteur : explications, exercices, simulations d'entretien |
| Choisir une certification | catalogue et comparateur | conseiller personnalisé |
| Plus de questions | 9 à 16 par module | 12 de plus, à la demande |

Avec Claude, compte environ 0,02 $ par message au tuteur. Un **budget mensuel** (10 $ par défaut) bloque les appels au-delà, et chaque bouton payant affiche son coût estimé. Avec Ollama, tout reste gratuit et sur ta machine.

## Installer l'application

Prérequis : [Node.js](https://nodejs.org/) 20 ou plus récent, et [Git](https://git-scm.com/).

```bash
git clone https://github.com/excalibur90/cyberpath.git
cd cyberpath
npm install
npm run build
npm start
```

Puis ouvre http://127.0.0.1:3000. Indique ton objectif, ta situation et ton rythme : l'application te propose un plan d'étude.

Pour développer, `npm run dev` recharge l'application à chaque modification.

**Activer le tuteur IA (facultatif)** : copie `.env.example` en `.env.local`, puis :

- **Claude** : crée une clé sur la [console Anthropic](https://console.anthropic.com/), fixe une limite de dépense, et colle-la dans `.env.local` (`ANTHROPIC_API_KEY=…`). Ne commite jamais ce fichier, il est ignoré par git.
- **IA locale gratuite** : installe [Ollama](https://ollama.com/), télécharge un modèle (`ollama pull qwen3:8b`, 16 Go de RAM conseillés), puis choisis « IA locale » dans Paramètres.

Démarrage automatique sous Windows, accès depuis un téléphone, sauvegardes : voir le [guide d'installation détaillé](docs/installation.md).

## Tes données restent chez toi

Pas de compte, pas de serveur distant, pas de suivi. Ta progression, tes paramètres et le cache de la veille sont enregistrés sur ton ordinateur, dans le dossier `data/` (ignoré par git), avec une sauvegarde automatique quotidienne. Le serveur n'écoute que sur `127.0.0.1`. Les seuls appels externes sont les flux de veille et, si tu l'actives, l'IA.

Les choix de sécurité de l'application sont détaillés dans [SECURITY.md](SECURITY.md).

## Contribuer

Une erreur dans une leçon, un QCM ambigu, une ressource à ajouter, un lab à proposer ? Toutes les contributions sont bienvenues, même petites :

- 🐛 [Signaler une erreur dans le contenu](https://github.com/excalibur90/cyberpath/issues/new?template=erreur-contenu.yml)
- 💡 [Proposer une idée](https://github.com/excalibur90/cyberpath/issues/new?template=suggestion.yml)
- 🛠️ Lire le [guide de contribution](CONTRIBUTING.md) : structure du contenu, règles de rédaction des QCM, vérifications automatiques.

Si CyberPath t'aide, une ⭐ sur le dépôt aide d'autres étudiants à le trouver.

## Licence

- **Code** : [MIT](LICENSE). Tu peux le réutiliser librement.
- **Contenu pédagogique** (leçons, questions, cartes, labs, examens, parcours, analyses) : [CC BY-NC-SA 4.0](LICENSE-CONTENT.md). Tu peux l'utiliser, le partager et l'adapter gratuitement, en citant CyberPath, sans usage commercial et sous la même licence.

## Avertissements

- Le contenu est pédagogique. Les techniques d'attaque y sont expliquées pour **comprendre, détecter et corriger** : ne les teste que sur tes propres machines ou sur des plateformes prévues pour ça (TryHackMe, Hack The Box, Root-Me, PortSwigger Academy).
- Les labs utilisent des **données fictives** : adresses IP de documentation, faux comptes, fausses clés d'accès et code volontairement vulnérable.
- Les prix des certifications changent souvent : vérifie-les sur le site officiel avant d'acheter.
- CyberPath n'est affilié à aucun éditeur ni organisme de certification. Les marques citées appartiennent à leurs propriétaires.
