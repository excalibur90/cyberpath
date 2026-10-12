Dans la grande majorité des entreprises, l'**Active Directory** (AD) décide qui peut se connecter à quoi : postes, serveurs, partages, messagerie, VPN. C'est pour ça que les attaquants le visent en priorité : **qui contrôle l'AD contrôle l'entreprise**. Presque tous les rançongiciels suivent le même scénario : un poste compromis, puis une progression vers les droits d'administrateur du domaine, puis le déploiement sur tout le parc.

> [!IMPORTANT]
> Retiens ce scénario, il structure toute la leçon : **compromission d'un poste → vol d'identifiants → déplacement latéral → administrateur du domaine → contrôle total**. Chaque notion ci-dessous est soit une étape de ce chemin, soit un moyen de le couper.

## Domaine, forêt, OU et contrôleur de domaine

| Élément | Définition | Analogie |
|---|---|---|
| **Domaine** | ensemble d'objets (comptes, ordinateurs, groupes) qui partagent une base et des règles | un bâtiment |
| **Contrôleur de domaine** (DC) | serveur qui héberge la base AD (`NTDS.dit`) et authentifie les utilisateurs | l'accueil et le registre des badges |
| **Forêt** | un ou plusieurs domaines qui se font confiance ; c'est la vraie **frontière de sécurité** | le campus |
| **Unité d'organisation** (OU) | dossier qui range les objets, pour leur appliquer des GPO ou déléguer l'administration | un étage |
| **Groupe** | ensemble de comptes auxquels on donne des droits | une équipe |

```mermaid
flowchart TB
    F["Forêt entreprise.local"] --> D1["Domaine entreprise.local"]
    F --> D2["Domaine filiale.entreprise.local"]
    D1 --> DC["Contrôleurs de domaine<br/>(NTDS.dit)"]
    D1 --> O1["OU Utilisateurs"]
    D1 --> O2["OU Postes"]
    D1 --> O3["OU Serveurs"]
    O1 --> G["Groupes : RH, Compta…"]
```

Les groupes les plus sensibles : **Admins du domaine** (*Domain Admins*), **Administrateurs de l'entreprise** (*Enterprise Admins*), **Administrateurs** du DC, et quelques groupes « opérateurs » (sauvegarde, comptes) qui donnent des chemins détournés vers les mêmes droits.

> [!WARNING]
> Le fichier `NTDS.dit` contient les empreintes des mots de passe de **tous** les comptes du domaine. Un attaquant qui le récupère (ou qui utilise la technique **DCSync** pour se faire répliquer les empreintes) peut se faire passer pour n'importe qui. Un contrôleur de domaine se protège comme le coffre-fort de l'entreprise.

## GPO : configurer des milliers de postes d'un coup

Une **stratégie de groupe** (GPO, *Group Policy Object*) applique des paramètres à tous les ordinateurs ou utilisateurs d'une OU : politique de mots de passe, pare-feu, verrouillage d'écran, scripts de démarrage, déploiement de logiciels, désactivation des macros Office.

Les GPO s'appliquent dans l'ordre **L-S-D-OU** : Local, Site, Domaine, puis OU (de la plus haute à la plus basse). En cas de conflit, **la dernière appliquée l'emporte**, donc l'OU la plus proche de l'objet.

```powershell
gpresult /r          # GPO appliquées au poste et à l'utilisateur
gpupdate /force      # forcer l'application immédiate
```

La GPO est un formidable outil de défense, et donc aussi d'attaque : un attaquant qui obtient le droit de **modifier une GPO** liée à l'OU des postes peut déployer un rançongiciel sur tout le parc en quelques minutes. C'est d'ailleurs une méthode de déploiement très utilisée.

## Kerberos : l'authentification par tickets

Kerberos est le protocole d'authentification par défaut de l'AD. Son idée centrale : **le mot de passe ne circule jamais sur le réseau**. L'utilisateur prouve son identité une fois et reçoit des **tickets**, comme des bracelets à l'entrée d'un festival.

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant KDC as KDC (sur le DC)
    participant S as Serveur de fichiers
    U->>KDC: 1. AS-REQ : je suis alice (preuve chiffrée avec son mot de passe)
    KDC-->>U: 2. AS-REP : voici ton TGT (chiffré avec la clé du compte krbtgt)
    U->>KDC: 3. TGS-REQ : avec mon TGT, je veux accéder à CIFS/fichiers
    KDC-->>U: 4. TGS-REP : voici un ticket de service (chiffré avec la clé du service)
    U->>S: 5. AP-REQ : je présente le ticket de service
    S-->>U: Accès accordé
```

| Élément | Rôle |
|---|---|
| **KDC** (*Key Distribution Center*) | service sur chaque DC qui délivre les tickets |
| **TGT** (*Ticket Granting Ticket*) | prouve que tu es authentifié ; sert à demander d'autres tickets (validité de 10 h par défaut) |
| **TGS / ticket de service** | donne accès à **un** service précis (partage, SQL, web) |
| **krbtgt** | compte dont la clé chiffre tous les TGT du domaine |
| **SPN** (*Service Principal Name*) | identifiant d'un service (`MSSQLSvc/sql01:1433`) relié à un compte |

### Les attaques Kerberos à connaître

| Attaque | Principe | Défense |
|---|---|---|
| **Kerberoasting** | n'importe quel utilisateur demande un ticket de service ; il est chiffré avec le mot de passe du compte de service, que l'attaquant casse hors ligne | mots de passe longs pour les comptes de service, comptes gMSA, chiffrement AES |
| **AS-REP roasting** | les comptes sans pré-authentification livrent une réponse cassable hors ligne | activer la pré-authentification partout |
| **Golden ticket** | avec la clé de **krbtgt**, l'attaquant fabrique des TGT pour n'importe qui | protéger les DC ; réinitialiser **deux fois** le mot de passe de krbtgt après une compromission |
| **Pass-the-ticket** | réutiliser un ticket volé en mémoire | limiter les sessions privilégiées sur les postes |

## NTLM et pass-the-hash

**NTLM** est l'ancien protocole, encore actif pour la compatibilité (accès par adresse IP, anciens systèmes). Il fonctionne par **défi-réponse** : le serveur envoie un nombre aléatoire, le client le chiffre avec l'**empreinte NT** de son mot de passe.

Sa faiblesse fondamentale : **l'empreinte suffit**. L'attaquant n'a pas besoin du mot de passe en clair : avec l'empreinte récupérée en mémoire d'un poste (avec un outil comme Mimikatz qui lit le processus **LSASS**), il s'authentifie directement. C'est le **pass-the-hash**.

```mermaid
flowchart LR
    A["Poste compromis"] -->|"lecture de la mémoire LSASS"| B["Empreinte NT de<br/>l'admin du support"]
    B -->|"pass-the-hash"| C["Serveur 1"]
    B -->|"même mot de passe<br/>admin local partout"| D["Serveur 2, 3, 4…"]
    C -->|"un admin du domaine<br/>s'y est connecté"| E["Empreinte d'un<br/>Admin du domaine"]
    E --> F["Contrôleur de domaine"]
    style F stroke:#dc2626,stroke-width:2px
```

Les défenses :

- **LAPS** : un mot de passe administrateur local **différent et renouvelé** sur chaque machine, pour casser la réutilisation ;
- **Credential Guard** : isole LSASS pour empêcher la lecture des empreintes ;
- le groupe **Protected Users** et la désactivation progressive de NTLM ;
- surtout, **ne jamais se connecter avec un compte d'administrateur du domaine sur un poste ordinaire** (voir le tiering ci-dessous).

## Les journaux d'événements à connaître par cœur

Les événements de sécurité Windows sont dans l'observateur d'événements (journal **Security**). Ceux-ci reviennent dans toutes les règles de détection et tous les entretiens SOC :

| ID | Événement | Ce qu'on y cherche |
|---|---|---|
| **4624** | ouverture de session réussie | le **type de logon** : 2 interactif, 3 réseau, 10 RDP ; l'IP source |
| **4625** | échec d'ouverture de session | rafale sur un compte = force brute ; un ou deux échecs sur beaucoup de comptes = *password spraying* |
| **4688** | création de processus | ligne de commande (si activée) : `powershell -enc`, `rundll32`, outils d'attaque |
| **4720** | création d'un compte utilisateur | compte créé hors du processus normal, la nuit |
| **4728 / 4732** | ajout à un groupe de sécurité global / local | ajout aux Admins du domaine |
| **4769** | demande de ticket de service Kerberos | beaucoup de demandes avec chiffrement RC4 = **Kerberoasting** |
| **4672** | privilèges spéciaux attribués à la session | connexion d'un compte administrateur |
| **1102** | journal de sécurité effacé | un attaquant qui efface ses traces |

> [!EXAMPLE]
> Séquence typique d'une compromission : plusieurs **4625** puis un **4624** de type 3 depuis la même IP, un **4688** lançant `powershell.exe -enc …`, un **4720** créant `svc_backup2`, puis un **4728/4732** l'ajoutant aux administrateurs. Le lab [Création d'un compte administrateur suspect](/labs/lab-windows-events) te fait reconstituer ce genre de chronologie.

> [!TIP]
> Installe **Sysmon** (gratuit, Microsoft) sur un poste de test : il ajoute des événements beaucoup plus riches (création de processus avec empreinte, connexions réseau, chargement de pilotes). C'est la source préférée des équipes de détection.

## Comptes à privilèges et modèle en tiers

Le problème du pass-the-hash vient d'une mauvaise habitude : un administrateur du domaine qui se connecte sur un poste de travail **laisse ses identifiants en mémoire** sur ce poste. Si le poste est compromis, le domaine l'est aussi.

Le **modèle en tiers** (*tiering*) sépare les comptes et les machines en niveaux étanches :

| Tier | Contient | Administré par |
|---|---|---|
| **Tier 0** | contrôleurs de domaine, AD, PKI, outils qui les gèrent | comptes T0, uniquement depuis des postes T0 |
| **Tier 1** | serveurs et applications | comptes T1 |
| **Tier 2** | postes de travail des utilisateurs | comptes T2 (support) |

**Règle d'or : un compte d'un tier ne se connecte jamais sur une machine d'un tier inférieur.** Un administrateur a donc plusieurs comptes : `alice` pour ses mails, `adm-t2-alice` pour le support, `adm-t0-alice` uniquement depuis un poste d'administration dédié (PAW, *Privileged Access Workstation*).

```mermaid
flowchart TB
    T0["Tier 0 : DC, AD, PKI"]
    T1["Tier 1 : serveurs"]
    T2["Tier 2 : postes de travail"]
    T0 -.->|"administre"| T1
    T1 -.->|"administre"| T2
    T2 -->|"interdit : un compte T0<br/>ne se connecte jamais ici"| X(("✕"))
```

> [!NOTE]
> Pour auditer un AD, deux outils gratuits sont incontournables : **PingCastle**, qui note la sécurité du domaine et liste les mauvaises configurations, et **BloodHound**, qui dessine les chemins d'attaque jusqu'aux Admins du domaine. Les attaquants utilisent BloodHound ; les défenseurs ont tout intérêt à le lancer avant eux.

## À retenir

- La **forêt** est la frontière de sécurité ; le **contrôleur de domaine** et `NTDS.dit` sont le coffre-fort.
- Les **GPO** configurent tout le parc, ordre L-S-D-OU ; modifier une GPO, c'est pouvoir déployer n'importe quoi.
- **Kerberos** : TGT puis tickets de service, délivrés par le KDC. Le compte **krbtgt** signe tout : sa clé permet le golden ticket.
- **Kerberoasting** : tickets de service cassés hors ligne ; d'où des mots de passe très longs pour les comptes de service.
- **NTLM** : l'empreinte suffit à s'authentifier (**pass-the-hash**). Parades : LAPS, Credential Guard, tiering.
- Événements clés : **4624, 4625, 4688, 4720, 4728/4732, 4769, 1102**.
- **Tiering** : jamais de compte d'administration du domaine sur un poste ordinaire.
