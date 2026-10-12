Chaque jour, plusieurs dizaines de vulnérabilités sont publiées. Personne ne peut tout lire, et ce n'est pas ce qu'on attend de toi. On attend que tu saches **repérer ce qui compte pour ton organisation**, le vérifier à la source, et le transmettre clairement. C'est une compétence que les recruteurs testent presque toujours : « Quelle est la dernière actualité cyber qui t'a marqué, et pourquoi ? »

> [!IMPORTANT]
> Une bonne veille tient en trois verbes : **filtrer** (peu de sources, mais fiables), **prioriser** (exploitée ? exposée chez nous ?) et **restituer** (quelques lignes utiles pour l'équipe). Lire beaucoup sans rien transmettre ne sert à rien.

## Sources primaires et sources secondaires

| Type | Définition | Exemples | Usage |
|---|---|---|---|
| **Primaire** | celui qui découvre, corrige ou constate | bulletin de l'éditeur (Microsoft, Fortinet…), CERT-FR, CISA, NVD, rapport de chercheur | vérifier les faits, versions, correctifs |
| **Secondaire** | celui qui relaie et commente | presse spécialisée (LeMagIT, The Hacker News, BleepingComputer), blogs, réseaux sociaux | découvrir vite, comprendre le contexte |

La règle : **on découvre par le secondaire, on agit sur le primaire.** Un article de presse peut se tromper de version affectée, exagérer la gravité ou dater d'une mise à jour. Avant d'alerter une équipe, remonte toujours au bulletin de l'éditeur ou à l'avis CERT-FR.

```mermaid
flowchart LR
    A["Article de presse<br/>(source secondaire)"] -->|"je découvre"| B["Bulletin éditeur<br/>Avis CERT-FR, NVD<br/>(source primaire)"]
    B -->|"je vérifie : versions,<br/>correctif, exploitation"| C{"Suis-je concerné ?"}
    C -->|"oui"| D["Je priorise<br/>et j'alerte"]
    C -->|"non"| E["Je note pour la<br/>synthèse hebdomadaire"]
```

## Le CERT-FR : alertes et avis

Le CERT-FR, rattaché à l'ANSSI, est la source de référence en France. Il publie plusieurs types de documents :

| Publication | Contenu | Réaction attendue |
|---|---|---|
| **Alerte** | menace critique, souvent une exploitation **en cours** | traiter immédiatement, vérifier l'exposition aujourd'hui |
| **Avis** | vulnérabilités corrigées par un éditeur | planifier la correction selon l'exposition |
| **Actualité** | sujet d'intérêt général, retour d'expérience | lire pour comprendre les tendances |
| **CTI / rapports de menace** | analyses de modes opératoires d'attaquants | nourrir la détection et l'analyse de risque |

Les alertes sont rares (quelques dizaines par an) : quand il y en a une, c'est rarement anodin. Les avis sont quotidiens.

## Le catalogue KEV de la CISA

La CISA (agence américaine) maintient le catalogue **KEV** (*Known Exploited Vulnerabilities*) : la liste des vulnérabilités dont **l'exploitation réelle est confirmée**. Il compte un peu plus d'un millier d'entrées, soit **moins de 1 %** de toutes les CVE publiées.

C'est l'outil de priorisation le plus simple et le plus efficace qui existe : **si une vulnérabilité de ton parc est dans le KEV, elle passe devant toutes les autres**, même si son score CVSS est plus faible. Chaque entrée précise le produit, une date limite de correction pour les agences fédérales, et si la faille est utilisée dans des campagnes de **rançongiciel**.

> [!TIP]
> La page Veille de CyberPath croise automatiquement chaque article avec le catalogue KEV : un article qui cite une CVE exploitée reçoit le badge « exploitation confirmée » et remonte en priorité.

## Prioriser : CVSS, EPSS et KEV

Trois indicateurs, trois questions différentes :

| Indicateur | Question | Échelle | Limite |
|---|---|---|---|
| **CVSS** | si elle est exploitée, **à quel point est-ce grave** ? | 0 à 10 | ne dit rien de la probabilité d'exploitation |
| **EPSS** | quelle est la **probabilité** qu'elle soit exploitée dans les 30 jours ? | 0 à 100 % | modèle statistique, pas une certitude |
| **KEV** | est-elle **déjà exploitée** ? | oui / non | ne couvre que les cas confirmés |

### Lire un vecteur CVSS

```text
CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H   → 9.8 Critique
```

| Métrique | Valeur ici | Sens |
|---|---|---|
| AV (vecteur d'attaque) | N | par le réseau, à distance |
| AC (complexité) | L | facile à exploiter |
| PR (privilèges requis) | N | aucun compte nécessaire |
| UI (interaction utilisateur) | N | personne n'a besoin de cliquer |
| C / I / A | H / H / H | impact élevé sur confidentialité, intégrité, disponibilité |

« AV:N/PR:N/UI:N » est la combinaison qui doit t'alerter : exploitable à distance, sans compte, sans victime qui clique. C'est le profil des vers et des campagnes massives.

### La méthode de tri

```mermaid
flowchart TB
    A["Nouvelle vulnérabilité"] --> B{"Le produit est-il<br/>dans notre parc ?"}
    B -->|non| Z["Ignorer (noter si tendance)"]
    B -->|oui| C{"Dans le KEV ?"}
    C -->|oui| P1["Priorité 1<br/>corriger sous quelques jours"]
    C -->|non| D{"Exposé sur Internet<br/>et EPSS élevé ?"}
    D -->|oui| P2["Priorité 2<br/>corriger sous 2 semaines"]
    D -->|non| P3["Priorité 3<br/>cycle normal de correctifs"]
```

> [!EXAMPLE]
> Deux vulnérabilités arrivent le même jour. La première : CVSS 9.1, EPSS 0,4 %, sur un serveur interne non exposé. La seconde : CVSS 7.5, EPSS 92 %, présente dans le KEV, sur le VPN exposé à Internet. **La seconde passe en premier**, sans discussion. Le lab [Prioriser une vulnérabilité critique](/labs/lab-cvss-triage) te fait pratiquer ce raisonnement.

## Flux RSS et agrégateurs

Inutile de visiter vingt sites chaque matin. Presque toutes les sources sérieuses publient un **flux RSS** (ou Atom) : un fichier qui liste leurs dernières publications, lisible par un **agrégateur** (Feedly, Inoreader, NetNewsWire, ou la page Veille de CyberPath, qui en suit douze).

| Outil | Pour quoi faire |
|---|---|
| Agrégateur RSS | regrouper les sources en un seul endroit, marquer comme lu |
| Alertes de mots-clés | suivre tes éditeurs (« Fortinet », « Citrix ») ou ton secteur |
| Mastodon, Bluesky, LinkedIn | suivre des chercheurs, au prix de beaucoup de bruit |
| Listes de diffusion | bulletins éditeurs, avis CERT-FR par e-mail |

> [!WARNING]
> Le piège classique est d'ajouter des sources jusqu'à l'indigestion. Au-delà d'une quinzaine de sources actives, tu ne lis plus, tu survoles. Mieux vaut cinq sources lues chaque jour que cinquante ignorées.

## Une routine de 15 minutes par jour

| Moment | Durée | Action |
|---|---|---|
| Chaque matin | 5 min | alertes CERT-FR et nouvelles entrées KEV : suis-je concerné ? |
| Chaque matin | 10 min | parcourir les titres, lire en entier 1 ou 2 articles liés à ton métier |
| Chaque vendredi | 20 min | rédiger la note de veille de la semaine |
| Chaque mois | 30 min | faire le tri dans les sources, ajouter ou retirer |

L'essentiel est la **régularité** : quinze minutes tous les jours valent bien mieux que deux heures une fois par mois. Au bout de quelques semaines, tu reconnais les noms de produits, de groupes d'attaquants et de techniques, et la lecture devient beaucoup plus rapide.

## Restituer : la note de veille

Une veille qui reste dans ta tête n'a aucune valeur pour l'équipe. Le format le plus utile est une **note courte et actionnable**.

```text
VEILLE SÉCURITÉ – semaine 41

À TRAITER
• CVE-2026-XXXX – Citrix NetScaler (KEV, exploitée)
  Concerné : oui, 2 boîtiers exposés. Correctif publié le 09/10.
  Action : mise à jour avant vendredi (équipe réseau), recherche
  d'indicateurs de compromission dans les journaux (SOC).

À SURVEILLER
• Campagne de phishing visant les comptes Microsoft 365 du secteur
  santé (CERT Santé). Rappel aux utilisateurs prévu lundi.

POUR INFORMATION
• Publication de la nouvelle version du référentiel X.
```

Les règles d'une bonne note :

- **Classer par action**, pas par source : à traiter, à surveiller, pour information.
- Pour chaque point : **quoi**, **suis-je concerné**, **que faire**, **qui s'en charge**.
- Citer la **source primaire** (lien vers l'avis ou le bulletin).
- Tenir sur **une page**. Au-delà, personne ne la lit.

> [!TIP]
> Pour un entretien, prépare deux ou trois actualités récentes que tu sais raconter en une minute : ce qui s'est passé, pourquoi c'est important, ce qu'une équipe aurait dû faire. C'est exactement le format de la note de veille, à l'oral.

## À retenir

- On découvre avec les sources secondaires, on vérifie et on agit avec les sources **primaires**.
- CERT-FR : une **alerte** se traite tout de suite, un **avis** se planifie.
- **KEV** = exploitation confirmée : priorité absolue si le produit est chez toi.
- **CVSS** mesure la gravité, **EPSS** la probabilité d'exploitation, **KEV** le fait accompli.
- Un agrégateur RSS et peu de sources fiables valent mieux qu'une avalanche de liens.
- 15 minutes par jour, une note d'une page par semaine, classée par action.
