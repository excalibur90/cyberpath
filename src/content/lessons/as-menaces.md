Certaines failles ne se trouvent pas dans le code mais dans la **conception** : une fonction d'administration exposée sur Internet, un service qui fait confiance à n'importe quelle requête interne, un mot de passe de réinitialisation envoyé en clair. Aucun outil d'analyse de code ne les voit, parce que le code fait exactement ce qu'on lui a demandé. La **modélisation des menaces** les fait apparaître sur un schéma, quand les corriger ne coûte encore presque rien.

> [!IMPORTANT]
> Modéliser les menaces, c'est répondre en équipe à **quatre questions** (Adam Shostack, *Threat Modeling Manifesto*) :
> 1. Sur quoi travaillons-nous ?
> 2. Qu'est-ce qui peut mal tourner ?
> 3. Qu'allons-nous faire pour y remédier ?
> 4. Avons-nous fait du bon travail ?

## 1. Sur quoi travaillons-nous : le diagramme de flux de données

Le **diagramme de flux de données** (DFD) représente le système avec cinq éléments simples :

| Élément | Représente | Exemple |
|---|---|---|
| **Entité externe** | ce qui est hors de ton contrôle | un utilisateur, un partenaire, un service tiers |
| **Processus** | du code qui traite des données | l'API, le service de paiement |
| **Stockage** | des données au repos | la base de données, un bucket, un cache |
| **Flux** | des données qui circulent | une requête HTTPS, un message dans une file |
| **Frontière de confiance** | un changement de niveau de confiance | Internet ↔ application, application ↔ base, ton SI ↔ un fournisseur |

```mermaid
flowchart LR
    U(["Patient<br/>(navigateur)"]) -- "HTTPS : identifiants,<br/>demande de rendez-vous" --> API["API<br/>rendez-vous"]
    API -- "SQL" --> DB[("Base<br/>patients et<br/>rendez-vous")]
    API -- "API REST" --> SMS(["Prestataire<br/>SMS"])
    ADM(["Secrétariat"]) -- "HTTPS" --> BO["Back-office"]
    BO --> DB
    subgraph TB1["Frontière : Internet → SI"]
    API
    BO
    end
```

Les **frontières de confiance** sont l'endroit où se concentrent les menaces : chaque donnée qui les franchit doit être authentifiée, autorisée et validée.

## 2. Qu'est-ce qui peut mal tourner : STRIDE

**STRIDE** (Microsoft) donne six familles de menaces, chacune opposée à une propriété de sécurité :

| Menace | Propriété violée | Exemple sur l'application de rendez-vous | Contre-mesures typiques |
|---|---|---|---|
| **S**poofing (usurpation) | authentification | se connecter avec le compte d'un autre patient | MFA, gestion de session robuste, limitation des tentatives |
| **T**ampering (altération) | intégrité | modifier le rendez-vous d'un autre patient | contrôle d'accès par objet, signatures, validation |
| **R**epudiation (répudiation) | non-répudiation | un secrétariat nie avoir annulé un rendez-vous | journalisation horodatée et protégée |
| **I**nformation disclosure (divulgation) | confidentialité | lire les données de santé d'un autre patient, messages d'erreur trop bavards | autorisation, chiffrement, erreurs génériques |
| **D**enial of service (déni de service) | disponibilité | saturer l'envoi de SMS, coûteux, par des réservations en boucle | quotas, limitation de débit, captcha sur les actions coûteuses |
| **E**levation of privilege (élévation) | autorisation | un patient accède au back-office | séparation des interfaces, contrôle des rôles côté serveur |

On applique STRIDE **élément par élément** du schéma, en insistant sur les flux qui traversent une frontière. Certaines menaces concernent surtout certains éléments : un stockage subit surtout altération, divulgation et déni de service ; une entité externe, surtout l'usurpation.

Autres approches utiles : les **arbres d'attaque** (le but de l'attaquant à la racine, les moyens d'y arriver en branches), les **cas d'abus** écrits comme des user stories, **LINDDUN** pour les menaces sur la vie privée, et les techniques **MITRE ATT&CK** pour relier la conception aux attaques réellement observées.

## 3. Qu'allons-nous faire : traiter les menaces

Chaque menace retenue reçoit une décision, comme dans une analyse de risques :

| Décision | Exemple |
|---|---|
| **Réduire** | ajouter un contrôle d'accès par objet sur l'API |
| **Éliminer** | supprimer la fonction d'export massif, inutile |
| **Transférer** | confier les paiements à un prestataire certifié PCI DSS |
| **Accepter** | risque résiduel faible, accepté et documenté par le responsable du produit |

Pour prioriser, on estime la **vraisemblance** et l'**impact** de chaque menace (ou on s'appuie sur la grille de risques de l'entreprise), puis chaque contre-mesure devient une **tâche** dans le backlog, avec un critère d'acceptation testable.

> [!TIP]
> La modélisation des menaces se relie naturellement à la GRC : les menaces deviennent des **risques**, les contre-mesures des **mesures** (ISO 27001, annexe A 8.25 à 8.28 pour le développement), et le document produit une **preuve** de sécurité dès la conception.

## 4. Avons-nous fait du bon travail : valider

- toutes les frontières de confiance ont-elles été examinées ?
- chaque menace a-t-elle une décision et un responsable ?
- les contre-mesures sont-elles **testées** (tests automatisés, revue, test d'intrusion ciblé) ?
- le modèle est-il **mis à jour** quand l'architecture change (nouvelle API, nouveau fournisseur) ?

## Organiser la démarche

| Bonne pratique | Pourquoi |
|---|---|
| Atelier court (1 à 2 h) avec développeurs, architecte, produit et sécurité | chacun voit des menaces différentes |
| Commencer par les fonctionnalités **sensibles** ou les **changements d'architecture** | on ne peut pas tout modéliser |
| Outils légers : tableau blanc, **OWASP Threat Dragon**, Microsoft Threat Modeling Tool, *threat modeling as code* | l'outil ne doit pas freiner la discussion |
| Garder le modèle avec le code (dans le dépôt) | il vit et évolue avec l'application |

> [!EXAMPLE]
> Atelier sur l'application de rendez-vous : le flux vers le prestataire SMS traverse une frontière de confiance. STRIDE fait ressortir deux menaces : divulgation (le SMS contient le motif médical du rendez-vous) et déni de service par la facture (réservations automatisées qui déclenchent des milliers de SMS payants). Décisions : retirer le motif du SMS, ajouter un quota par compte et une limitation de débit. Deux tâches entrent dans le prochain sprint, chacune avec son test.

## À retenir

- Les **quatre questions** : sur quoi travaille-t-on, qu'est-ce qui peut mal tourner, que fait-on, a-t-on bien travaillé ?
- **DFD** : entités externes, processus, stockages, flux et **frontières de confiance**.
- **STRIDE** : usurpation, altération, répudiation, divulgation, déni de service, élévation de privilèges.
- Compléments : **arbres d'attaque**, **cas d'abus**, LINDDUN (vie privée), ATT&CK.
- Traiter : réduire, éliminer, transférer, accepter ; chaque contre-mesure devient une tâche **testable**.
- Un modèle **vivant**, mis à jour à chaque changement d'architecture.
