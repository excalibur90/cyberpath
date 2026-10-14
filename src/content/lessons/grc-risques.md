On ne peut pas tout protéger au même niveau : le budget, le temps et les compétences sont limités. L'analyse de risques sert à **choisir** : quels scénarios menacent vraiment l'organisation, lesquels sont inacceptables, et quelles mesures rapportent le plus de sécurité pour l'effort consenti. C'est le cœur du métier GRC, et la base de toute démarche ISO 27001, NIS 2 ou DORA.

> [!IMPORTANT]
> Un risque, c'est la combinaison d'une **vraisemblance** (à quel point le scénario est probable) et d'une **gravité** (les conséquences pour l'organisation s'il se produit). L'analyse ne cherche pas à tout lister, mais à **prioriser** et à faire **décider** la direction sur ce qui reste.

## Le processus ISO 27005

L'**ISO/IEC 27005:2022** décrit le processus de gestion des risques de sécurité de l'information, compatible avec ISO 27001 et avec la norme générale ISO 31000.

```mermaid
flowchart LR
    A["Établir<br/>le contexte<br/>critères, échelles"] --> B["Identifier<br/>les risques"]
    B --> C["Analyser<br/>vraisemblance,<br/>conséquences"]
    C --> D["Évaluer<br/>comparer aux critères,<br/>prioriser"]
    D --> E["Traiter<br/>réduire, transférer,<br/>éviter, accepter"]
    E --> F["Accepter<br/>le risque résiduel"]
    F -->|"surveillance et revue"| A
```

L'identification peut suivre deux approches, toutes deux admises par la norme :

| Approche | Principe | Intérêt |
|---|---|---|
| **Par événements** | partir de scénarios stratégiques (« un cybercriminel chiffre nos serveurs ») | vue d'ensemble rapide, parlante pour la direction |
| **Par actifs** | pour chaque actif, lister menaces et vulnérabilités | exhaustive, mais lourde |

## Vraisemblance et gravité

Les échelles sont définies **avant** l'analyse, avec la direction, pour que tout le monde évalue de la même façon :

| Niveau | Gravité | Vraisemblance |
|---|---|---|
| 1 | mineure : gêne sans impact durable | peu vraisemblable : attaque très difficile ou sans intérêt |
| 2 | significative : dégradation, perte limitée | vraisemblable : possible, quelques cas connus |
| 3 | grave : forte dégradation, perte importante, atteinte à l'image | très vraisemblable : attaques fréquentes dans le secteur |
| 4 | critique : survie de l'organisation, mise en danger de personnes | quasi certaine : déjà observée, ou triviale à mener |

La **matrice** croise les deux et place chaque risque dans une zone : **acceptable**, **à traiter**, **inacceptable**. Ces seuils traduisent l'appétence au risque fixée par la direction.

> [!NOTE]
> Hors de France, on rencontre aussi le **NIST SP 800-30** (guide américain d'appréciation des risques) et **FAIR** (*Factor Analysis of Information Risk*), une méthode **quantitative** qui estime la fréquence et l'ampleur des pertes pour exprimer le risque **en euros**. Elle parle le langage des directions financières, mais demande des données et du temps.

## EBIOS Risk Manager

**EBIOS RM** est la méthode de l'ANSSI, conforme à ISO 27005 et très utilisée en France (secteur public, défense, OIV, santé). Elle part du point de vue de l'**attaquant** et s'organise en cinq ateliers :

| Atelier | Question | Résultats |
|---|---|---|
| **1. Cadrage et socle de sécurité** | que protège-t-on, que redoute-t-on ? | missions, **valeurs métier**, **biens supports**, **événements redoutés** et leur gravité, socle de sécurité (référentiels applicables, écarts) |
| **2. Sources de risque** | qui pourrait attaquer, pour obtenir quoi ? | couples **source de risque / objectif visé** retenus |
| **3. Scénarios stratégiques** | par où passerait-il ? | cartographie de l'**écosystème**, parties prenantes critiques, chemins d'attaque, mesures sur l'écosystème |
| **4. Scénarios opérationnels** | comment, techniquement ? | modes opératoires (souvent avec ATT&CK), **vraisemblance** |
| **5. Traitement du risque** | que décide-t-on ? | stratégie de traitement, plan d'amélioration continue de la sécurité (PACS), **risques résiduels**, suivi |

```mermaid
flowchart TB
    A1["Atelier 1<br/>valeurs métier, biens supports,<br/>événements redoutés, socle"] --> A2["Atelier 2<br/>sources de risque<br/>et objectifs visés"]
    A2 --> A3["Atelier 3<br/>écosystème,<br/>scénarios stratégiques"]
    A3 --> A4["Atelier 4<br/>scénarios opérationnels,<br/>vraisemblance"]
    A4 --> A5["Atelier 5<br/>traitement,<br/>risques résiduels"]
```

La méthode fonctionne en deux cycles : un **cycle stratégique**, revu environ tous les trois ans, et un **cycle opérationnel**, revu chaque année au rythme des menaces et des mesures.

### Le vocabulaire qui fait la différence

| Notion | Définition | Exemple (clinique) |
|---|---|---|
| **Valeur métier** | mission ou information importante | soigner les patients ; le dossier patient |
| **Bien support** | ce qui porte la valeur métier | serveur du dossier patient, messagerie, infogéreur |
| **Événement redouté** | atteinte à une valeur métier | dossiers patients indisponibles pendant 3 jours (gravité 4) |
| **Source de risque** | qui attaque | groupe cybercriminel |
| **Objectif visé** | ce qu'il cherche | gain financier par rançon |
| **Partie prenante** | acteur de l'écosystème | prestataire d'infogérance, laboratoire partenaire |

> [!WARNING]
> Confusion classique : prendre un bien support pour une valeur métier. Le serveur n'est pas ce qu'on protège pour lui-même ; on le protège parce qu'il porte une mission. Raisonner sur les **valeurs métier** permet de parler à la direction en termes d'activité, pas de technique.

## Traiter le risque

| Option | Principe | Exemple |
|---|---|---|
| **Réduire** | mettre en place des mesures | MFA, sauvegardes hors ligne, segmentation |
| **Transférer (partager)** | confier une partie des conséquences à un tiers | cyber-assurance, clauses contractuelles |
| **Éviter** | renoncer à l'activité qui crée le risque | ne plus stocker les numéros de carte, passer par un prestataire de paiement |
| **Accepter** | conserver le risque en connaissance de cause | décision **formelle et documentée** du propriétaire du risque |

Une mesure agit le plus souvent sur la **vraisemblance** (rendre l'attaque plus difficile) ; certaines agissent sur la **gravité** (sauvegardes, plan de continuité, chiffrement des données volées). Ce qui reste après traitement est le **risque résiduel**, que le propriétaire du risque doit **accepter** formellement, ou faire réduire encore.

> [!EXAMPLE]
> Rançongiciel sur le dossier patient : gravité 4, vraisemblance 3, niveau 12, **inacceptable**. Mesures : sauvegardes hors ligne testées et segmentation, la vraisemblance passe à 2 (niveau 8, à traiter). La cyber-assurance **transfère** une partie de l'impact financier, mais ne change ni la vraisemblance ni la mise en danger des patients. Le lab [Analyse de risque d'une clinique](/labs/lab-ebios-clinique) reprend ce raisonnement.

## À retenir

- **Risque = vraisemblance × gravité**, sur des échelles définies avant l'analyse avec la direction.
- **ISO 27005** : contexte, identification, analyse, évaluation, traitement, acceptation, en boucle. Approche par **événements** ou par **actifs**.
- Repères internationaux : **NIST SP 800-30** et **FAIR**, qui exprime le risque en euros.
- **EBIOS RM** : 5 ateliers (cadrage et socle, sources de risque, scénarios stratégiques, scénarios opérationnels, traitement), deux cycles.
- **Valeurs métier** (ce qui compte) contre **biens supports** (ce qui les porte) ; **source de risque** et **objectif visé** ; **écosystème** des parties prenantes.
- Traitement : **réduire**, **transférer**, **éviter**, **accepter** ; le **risque résiduel** est accepté formellement par son propriétaire.
