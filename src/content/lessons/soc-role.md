Un SOC reçoit chaque jour des centaines, parfois des milliers d'alertes. La très grande majorité ne sont pas des attaques. Le travail d'un analyste n'est donc pas de « regarder des écrans », mais de **décider vite et bien** : cette alerte est-elle réelle ? grave ? qui doit s'en occuper ? Ce module pose le cadre de tout le parcours SOC : l'organisation des équipes, le déroulé d'un incident, et la façon de trier, prioriser et documenter.

> [!IMPORTANT]
> Trois réflexes structurent le métier : **qualifier** chaque alerte (réelle ou non, malveillante ou non), **prioriser** selon la gravité et l'actif touché, et **tracer** chaque action dans un ticket que quelqu'un d'autre pourra reprendre.

## SOC, CSIRT, CERT : qui fait quoi ?

| Équipe | Mission | Quand intervient-elle ? |
|---|---|---|
| **SOC** (*Security Operations Center*) | superviser en continu, détecter, qualifier les alertes | en permanence, souvent 24 h/24 et 7 j/7 |
| **CSIRT** (*Computer Security Incident Response Team*) | répondre aux incidents : investigation, confinement, coordination, communication | dès qu'un incident est confirmé |
| **CERT** | même rôle qu'un CSIRT ; le terme est une marque déposée de l'université Carnegie Mellon | CERT-FR au niveau national, CERT sectoriels (santé, finance…) |

Dans une petite structure, une même équipe porte souvent les deux rôles. Dans un grand groupe, le SOC détecte et escalade, le CSIRT prend la main sur les incidents graves. Beaucoup d'entreprises externalisent leur SOC auprès d'un prestataire (on parle de **SOC managé** ou de MDR).

> [!NOTE]
> L'ANSSI qualifie des prestataires de confiance : les **PDIS** (prestataires de détection des incidents de sécurité, c'est-à-dire des SOC) et les **PRIS** (prestataires de réponse aux incidents de sécurité). Les opérateurs d'importance vitale et de nombreux organismes publics doivent y recourir.

## Les niveaux N1, N2, N3

| Niveau | Rôle | Exemples de tâches |
|---|---|---|
| **N1** | trier et qualifier | lire l'alerte, vérifier le contexte, écarter les faux positifs, escalader avec un ticket complet |
| **N2** | investiguer et remédier | analyser l'arbre de processus, chercher l'étendue de la compromission, piloter le confinement |
| **N3** | expertise | cas complexes, forensique, analyse de malware, chasse aux menaces, amélioration des règles de détection |

```mermaid
flowchart LR
    A["Alerte<br/>SIEM, EDR, utilisateur"] --> B["N1<br/>triage et qualification"]
    B -->|"faux positif<br/>ou bénin"| C["Clôture documentée<br/>et réglage de la règle"]
    B -->|"incident probable"| D["N2<br/>investigation"]
    D -->|"incident grave<br/>ou complexe"| E["N3 et CSIRT<br/>réponse, forensique"]
    D -->|"incident maîtrisé"| F["Remédiation<br/>et clôture"]
    E --> F
```

Le N1 n'est pas « le niveau qui ne sait rien » : c'est lui qui voit le plus d'alertes, et un bon N1 est celui dont les tickets permettent au N2 d'agir sans tout reprendre depuis le début.

## Le cycle de réponse à incident

La référence est le guide **NIST SP 800-61**. Le cycle classique compte quatre phases, qui reviennent dans toutes les certifications (Security+, CySA+, SC-200) et dans le modèle **PICERL** du SANS.

```mermaid
flowchart LR
    P["1. Préparation"] --> D["2. Détection<br/>et analyse"]
    D --> C["3. Confinement,<br/>éradication,<br/>restauration"]
    C --> R["4. Retour<br/>d'expérience"]
    R -->|"améliorations"| P
    C -->|"nouveaux indices"| D
```

| Phase | Objectif | Exemple face à un rançongiciel |
|---|---|---|
| **Préparation** | être prêt avant l'incident | sauvegardes hors ligne testées, playbook rançongiciel, annuaire de crise |
| **Détection et analyse** | confirmer l'incident et en mesurer l'étendue | alerte EDR, identification du patient zéro et des machines touchées |
| **Confinement** | arrêter la propagation | isoler les postes, désactiver les comptes compromis, couper les flux sortants |
| **Éradication** | supprimer la cause | retirer la persistance, corriger la faille d'entrée, réinitialiser les secrets |
| **Restauration** | revenir à la normale | remettre en service depuis des sauvegardes saines, sous surveillance renforcée |
| **Retour d'expérience** | ne pas revivre le même incident | chronologie, causes, délais, plan d'amélioration |

La **révision 3** (avril 2025) ne change pas cet enchaînement, mais le range dans les six fonctions du **NIST CSF 2.0** : *Gouverner*, *Identifier* et *Protéger* pour la préparation, *Détecter*, *Répondre* et *Restaurer* pour l'incident lui-même. Le message : la réponse à incident fait partie de la gestion du risque de l'organisation, ce n'est pas une activité isolée de l'équipe technique.

> [!WARNING]
> Le réflexe « j'éteins la machine » est presque toujours une erreur : il efface la mémoire vive (processus, connexions, parfois les clés de chiffrement) et prive l'investigation de ses meilleures preuves. On **isole du réseau**, on préserve les traces, puis on décide.

> [!NOTE]
> Les obligations de notification courent **en parallèle** du cycle : 72 heures pour une violation de données personnelles (RGPD), 24 heures pour l'alerte précoce d'une entité soumise à NIS 2. Le SOC doit savoir à qui transmettre l'information pour que ces délais soient tenus.

## Trier une alerte

Chaque alerte reçoit un **verdict**. Le vocabulaire est précis, et il conditionne la suite :

| Verdict | Signification | Exemple | Suite à donner |
|---|---|---|---|
| **Vrai positif malveillant** | la règle a vu juste, et c'est une attaque | macro qui lance PowerShell caché | escalade, réponse à incident |
| **Vrai positif bénin** | la règle a vu juste, mais l'activité est légitime | connexion depuis l'étranger d'un salarié en déplacement, MFA validé | clôture, exception documentée si récurrent |
| **Faux positif** | la règle s'est trompée | outil de sauvegarde pris pour une exfiltration | clôture et réglage de la règle |
| **Faux négatif** | une attaque réelle n'a déclenché aucune alerte | intrusion découverte par un tiers des semaines plus tard | nouvelle règle, revue de couverture |

Le faux négatif est le pire cas, et il est invisible par définition : on ne le découvre qu'après coup. C'est pour cela qu'on ne supprime jamais une règle bruyante sans vérifier ce qu'elle était la seule à couvrir.

### La démarche de triage

```mermaid
flowchart TB
    A["Nouvelle alerte"] --> B["Comprendre la règle<br/>que détecte-t-elle ?"]
    B --> C["Contexte<br/>utilisateur, poste, criticité"]
    C --> D["Enrichissement<br/>réputation, arbre de processus,<br/>activité similaire ailleurs"]
    D --> E{"Verdict"}
    E -->|"malveillant"| F["Ticket complet<br/>et escalade (playbook)"]
    E -->|"bénin ou<br/>faux positif"| G["Clôture argumentée<br/>et proposition de réglage"]
```

> [!EXAMPLE]
> Alerte : « Exécution de PowerShell encodé », poste `PC-COMPTA-07`, utilisateur `m.durand`. L'arbre de processus montre `outlook.exe → winword.exe → powershell.exe -nop -w hidden -enc …`. Le domaine contacté juste après a été enregistré il y a trois jours. Verdict : **vrai positif malveillant** (document piégé reçu par e-mail). Le N1 isole le poste si le playbook le prévoit, cherche le même e-mail dans les autres boîtes et escalade au N2.

## Prioriser

La sévérité affichée par l'outil ne suffit pas. La priorité réelle combine **ce qui s'est passé** et **ce qui est touché** :

| Sévérité de l'alerte / criticité de l'actif | Actif peu critique (VM de test) | Actif standard (poste utilisateur) | Actif critique (contrôleur de domaine, compte admin) |
|---|---|---|---|
| **Haute** (exécution confirmée) | P3 | P2 | **P1** |
| **Moyenne** (comportement suspect) | P4 | P3 | P2 |
| **Basse** (tentative bloquée) | P4 | P4 | P3 |

Une alerte « moyenne » sur un contrôleur de domaine passe donc devant une alerte « haute » sur une machine de test isolée. Et un scan de ports bloqué par le pare-feu externe, qui arrive des dizaines de fois par jour, reste au bas de la pile.

## Mesurer : SLA, MTTD, MTTR

```text
lundi 9 h          mercredi 9 h          mercredi 9 h 20        jeudi 9 h
début de           alerte levée          prise en charge        incident clos
l'intrusion        │                     │                      │
├──── 48 h ────────┤──── 20 min ─────────┤──── 23 h 40 ─────────┤
  délai de détection   délai de prise       délai de réponse
  (moyenne : MTTD)     en charge (MTTA)     (moyenne : MTTR)
```

| Indicateur | Ce qu'il mesure |
|---|---|
| **MTTD** (*Mean Time To Detect*) | délai moyen entre le début d'un incident et sa détection |
| **MTTA** (*Mean Time To Acknowledge*) | délai moyen avant qu'un analyste prenne l'alerte en charge |
| **MTTR** (*Mean Time To Respond* ou *Resolve*) | délai moyen de réponse ou de résolution ; vérifie toujours la définition utilisée |
| **SLA** | engagement contractuel, par exemple « prise en charge d'un P1 en moins de 15 minutes » |

> [!WARNING]
> Un indicateur devient vite un objectif à atteindre coûte que coûte. Un SOC jugé uniquement sur le nombre de tickets clos par heure finit par clore trop vite. Les bons tableaux de bord suivent aussi la qualité : taux de réouverture, faux positifs par règle, incidents découverts par un tiers.

## Playbooks et SOAR

Un **playbook** décrit, pour un type d'incident, les étapes à suivre et qui décide quoi. Il garantit que deux analystes traitent le même cas de la même façon, même à 3 h du matin.

```text
PLAYBOOK – E-mail de phishing signalé par un utilisateur
1. Récupérer le message original (avec ses en-têtes), jamais une capture d'écran.
2. Analyser expéditeur, SPF/DKIM/DMARC, liens et pièces jointes (sandbox).
3. Chercher les messages identiques dans toutes les boîtes.
4. Si malveillant : purger les messages, bloquer domaines et URL.
5. Quelqu'un a-t-il cliqué ou saisi son mot de passe ?
   → oui : réinitialiser le mot de passe, révoquer les sessions, escalader au N2.
6. Répondre à l'utilisateur qui a signalé, et clore le ticket.
```

Un **SOAR** (*Security Orchestration, Automation and Response*) automatise ces playbooks : il enrichit l'alerte (réputation, informations sur l'utilisateur), ouvre le ticket, purge les e-mails, isole un poste via l'EDR ou bloque un domaine au proxy. Le SIEM détecte ; le SOAR **agit**.

> [!TIP]
> Les actions réversibles et sans risque (enrichir, ouvrir un ticket) s'automatisent entièrement. Les actions qui peuvent bloquer l'activité (isoler un serveur de production, désactiver un compte de direction) gardent une **validation humaine**. Une automatisation mal réglée peut provoquer elle-même une panne.

## Rédiger un ticket d'incident

Un ticket doit permettre à n'importe quel collègue de reprendre l'affaire sans te poser de question.

```text
TITRE      [P2] Document piégé exécuté sur PC-COMPTA-07
DÉTECTION  14/10 10:42 UTC – règle EDR « PowerShell encodé lancé par Office »
CONTEXTE   m.durand (comptabilité), poste standard, pas de droits d'administration
ANALYSE    winword.exe → powershell.exe -enc (téléchargement depuis
           facture-portail[.]com, domaine créé le 11/10, inconnu de la CTI)
           Même e-mail reçu par 4 autres personnes, aucune autre exécution.
VERDICT    Vrai positif malveillant
ACTIONS    10:51 poste isolé via l'EDR ; 10:58 e-mails purgés ;
           11:02 domaine bloqué au proxy
SUITE      Escalade N2 : analyse de la charge téléchargée, recherche
           de persistance, réinitialisation du mot de passe de m.durand
```

Les règles : des **faits horodatés** (en UTC), les **indicateurs** relevés, un **verdict argumenté**, chaque **action** avec son heure, et la **suite** attendue. Pas de « RAS » ni de « vu, c'est bon » sans explication.

## À retenir

- Le **SOC** détecte et qualifie en continu ; le **CSIRT** (ou CERT) pilote la réponse aux incidents.
- **N1** trie et escalade, **N2** investigue et remédie, **N3** apporte l'expertise et améliore les détections.
- Cycle NIST : préparation, détection et analyse, confinement-éradication-restauration, retour d'expérience. La révision 3 l'aligne sur le CSF 2.0.
- Verdicts : vrai positif (malveillant ou bénin), faux positif, faux négatif. Le **faux négatif** est le plus dangereux.
- **Priorité = sévérité × criticité de l'actif**, pas la seule sévérité de l'outil.
- MTTD mesure le délai de détection, MTTR celui de réponse ; un SLA fixe des délais par priorité.
- Le **playbook** décrit, le **SOAR** automatise ; les actions risquées gardent une validation humaine.
- Un bon ticket se reprend sans poser de question : faits horodatés, verdict, actions, suite.
