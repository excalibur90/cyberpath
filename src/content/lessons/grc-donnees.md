Supprimer un fichier, vider la corbeille, formater un disque : aucune de ces actions ne fait disparaître les données. Elles restent lisibles par un outil de récupération tant qu'elles n'ont pas été écrasées, et parfois même après. Or chaque semaine, une organisation revend des portables, renvoie un disque en garantie, rend des copieurs en fin de location ou supprime des serveurs dans le cloud. Ce module suit la donnée **de sa création à sa destruction**, et s'attarde sur la dernière étape, la plus souvent bâclée : **l'effacement sécurisé** (en anglais *media sanitization*).

> [!IMPORTANT]
> Une donnée qu'on n'a plus besoin ni le droit de garder est un risque sans contrepartie : elle peut fuiter, être chiffrée par un rançongiciel ou valoir une sanction. Le RGPD impose de **limiter la durée de conservation** (article 5) et l'ISO 27001 demande de **supprimer les informations** qui ne sont plus nécessaires (mesure 8.10).

## Le cycle de vie de la donnée

```mermaid
flowchart LR
    A["Créer<br/>collecter, classer"] --> B["Stocker<br/>chiffrer,<br/>contrôler l'accès"]
    B --> C["Utiliser<br/>moindre privilège"]
    C --> D["Partager<br/>DLP, contrats"]
    D --> E["Archiver<br/>durée de<br/>conservation"]
    E --> F["Détruire<br/>effacer, prouver"]
```

Ce découpage, repris par la Cloud Security Alliance, sert à placer chaque mesure au bon endroit :

| Étape | Question à se poser | Mesures typiques |
|---|---|---|
| **Créer** | a-t-on vraiment besoin de cette donnée ? quelle est sa sensibilité ? | minimisation, classification, marquage |
| **Stocker** | où est-elle, et qui peut y accéder ? | inventaire, chiffrement, contrôle d'accès |
| **Utiliser** | qui la manipule, et comment ? | moindre privilège, journalisation, masquage |
| **Partager** | vers qui sort-elle ? | prévention des fuites (DLP), chiffrement en transit, clauses contractuelles |
| **Archiver** | combien de temps, sous quelle forme ? | durées de conservation, archivage à accès restreint |
| **Détruire** | la destruction est-elle complète, et prouvée ? | effacement sécurisé, destruction physique, certificat |

## La classification et le marquage

On ne protège correctement que ce qu'on a classé. Une échelle à quatre niveaux suffit dans la plupart des entreprises :

| Niveau | Exemples | En fin de vie |
|---|---|---|
| **Public** | plaquette commerciale, offres d'emploi | aucune précaution particulière |
| **Interne** | annuaire, notes de service | effacement standard avant réemploi en interne |
| **Confidentiel** | contrats, données RH, fichier clients | effacement résistant à un laboratoire, vérifié et tracé |
| **Secret** | secrets industriels, données de santé, clés | effacement vérifié ou destruction physique, avec certificat |

Le **propriétaire de l'information**, un responsable métier, fixe le niveau : il connaît la valeur de la donnée. Le RSSI fournit l'échelle et les règles associées, les équipes techniques appliquent les protections. Le **marquage** (mention dans le document, métadonnée, étiquette de sensibilité) rend ce niveau visible aux personnes comme aux outils de DLP. Dans l'annexe A d'ISO 27001 : inventaire des actifs (5.9), classification (5.12), marquage (5.13).

> [!NOTE]
> Dans l'administration française, la mention **Diffusion Restreinte** protège des informations sensibles non classifiées. Les informations classifiées (Secret, Très Secret) relèvent de l'IGI 1300, avec des règles de destruction propres.

## Les durées de conservation

Chaque traitement a une durée de conservation, fixée par un texte ou justifiée par sa finalité. La CNIL distingue trois phases :

| Phase | Rôle | Accès |
|---|---|---|
| **Base active** | usage courant | les équipes habituelles |
| **Archivage intermédiaire** | obligation légale, contentieux possible | restreint à quelques personnes, données séparées |
| **Archivage définitif** | intérêt historique ou scientifique (rare) | très encadré |

Quelques durées couramment retenues en France : pièces comptables **10 ans**, CV d'un candidat non retenu **2 ans** après le dernier contact, images de vidéoprotection **1 mois** au plus, journaux de connexion **6 mois à 1 an**. À l'échéance, on **supprime** ou on **anonymise** de façon irréversible ; une simple pseudonymisation ne suffit pas, car la donnée reste personnelle.

> [!WARNING]
> Une donnée supprimée de la base reste dans les **sauvegardes**, les **exports** et les **environnements de test**. La durée de rétention des sauvegardes fait partie de la durée de conservation réelle, et une restauration ne doit pas faire réapparaître des données déjà effacées. La purge doit donc être **automatisée** et couvrir toutes les copies.

Le **droit à l'effacement** (article 17 du RGPD) suit la même logique : sauf exception (obligation légale de conservation, contentieux), on efface en production, dans les applications reliées et chez les sous-traitants, on informe les destinataires des données, et on répond sous un mois en gardant une trace de la demande.

## Supprimer n'est pas effacer

| Action | Ce qui se passe réellement | Récupérable ? |
|---|---|---|
| **Supprimer** un fichier, vider la corbeille | l'entrée de la table des fichiers (la MFT sous NTFS) est marquée libre ; les blocs restent intacts | oui, par un outil de récupération ou par *carving* |
| **Formatage rapide** | une nouvelle table de fichiers, vide, est écrite | oui |
| **Formatage complet** sous Windows | des zéros sont écrits sur tout le volume | non sur un disque dur ; pas garanti sur un SSD |
| **TRIM** sur un SSD | le contrôleur marque les blocs comme invalides et les efface plus tard | difficile, mais rien n'est garanti |

C'est exactement ce qu'exploite l'analyste dans le module [Forensique numérique](/parcours/soc/soc-forensic) : un fichier « supprimé » est souvent la meilleure preuve d'une investigation.

## NIST SP 800-88 : Clear, Purge, Destroy

La référence internationale est la publication **NIST SP 800-88**, *Guidelines for Media Sanitization*. Sa **révision 2** (septembre 2025) remplace celle de 2014. Elle garde les trois niveaux, insiste sur l'organisation d'un vrai **programme d'effacement**, et renvoie pour les techniques propres à chaque support à la norme **IEEE 2883** (seul l'effacement cryptographique reste détaillé dans le document).

| Niveau | Principe | Résiste à | Exemples | Support réutilisable ? |
|---|---|---|---|---|
| **Clear** | réécriture par les commandes ordinaires de lecture et d'écriture | outils de récupération courants | écraser tout le disque avec des zéros | oui |
| **Purge** | techniques qui empêchent la récupération même en laboratoire | laboratoire spécialisé | commande *Sanitize* du disque, effacement cryptographique, démagnétisation d'un disque dur | oui, sauf après démagnétisation |
| **Destroy** | rendre impossible la récupération **et** l'usage du support | tout, laboratoire compris | broyage, désintégration, incinération | non |

Le choix dépend de deux questions : **quelle est la sensibilité des données**, et **le support va-t-il quitter l'organisation** (revente, don, retour au loueur, réparation chez un tiers) ? Version simplifiée :

```mermaid
flowchart TD
    A["Support en fin d'usage"] --> B{"Données confidentielles<br/>ou plus ?"}
    B -->|non| C{"Le support quitte-t-il<br/>l'organisation ?"}
    C -->|non| D["Clear"]
    C -->|oui| E["Purge"]
    B -->|oui| F{"Réemploi prévu<br/>et Purge possible ?"}
    F -->|oui| E
    F -->|non| G["Destroy"]
    D --> H["Vérifier,<br/>puis enregistrer"]
    E --> H
    G --> H
```

La **vérification** fait partie de l'effacement : contrôler que l'outil a terminé sans erreur, relire tout ou partie du support pour s'assurer que les données ont disparu, puis consigner le résultat.

> [!TIP]
> Les méthodes à 3 passages (DoD 5220.22-M) ou à 35 passages (Gutmann) sont dépassées. Sur un disque dur moderne, **une seule passe** d'écrasement suffit pour le niveau Clear. Multiplier les passages ne règle en rien le problème des SSD.

## HDD, SSD et appareils mobiles

**Le disque dur (HDD)** enregistre sur des plateaux magnétiques. Un écrasement complet atteint les secteurs visibles, mais pas toujours les zones cachées (HPA, DCO) ni les secteurs réalloués après une panne. Pour le niveau Purge, on utilise la commande d'effacement du disque lui-même (ATA *Secure Erase* ou *Sanitize*), ou un démagnétiseur, qui rend le disque inutilisable.

**Le SSD et la mémoire flash** fonctionnent autrement. Le contrôleur répartit les écritures pour user les cellules de façon égale (*wear leveling*) et garde une réserve invisible au système (*over-provisioning*) : écraser le disque depuis Windows ou Linux n'atteint donc pas toutes les cellules. On passe par les commandes du contrôleur (ATA *Sanitize*, NVMe *Sanitize* ou *Format* avec effacement sécurisé) ou par l'effacement cryptographique, puis on **vérifie** : les implémentations varient selon les constructeurs. La démagnétisation est **sans effet** sur la flash.

| Support | Méthode adaptée pour Purge | Piège fréquent |
|---|---|---|
| **Disque dur** | commande *Secure Erase* ou *Sanitize* (`hdparm`), démagnétisation | oublier les secteurs réalloués et les zones cachées |
| **SSD SATA ou NVMe** | commande *Sanitize* (`hdparm`, `nvme-cli`, outil du constructeur), effacement cryptographique | se contenter d'un écrasement depuis le système |
| **Smartphone** | réinitialisation d'usine d'un appareil chiffré (iPhone, Android récent) | appareil ancien non chiffré, carte SD oubliée |
| **Clé USB, carte SD** | souvent aucune commande fiable : destruction pour les données sensibles | croire qu'un formatage suffit |
| **Copieur, imprimante multifonction** | effacement prévu par le constructeur, ou conservation du disque | rendre l'appareil loué avec ses documents numérisés |
| **Équipement réseau** | réinitialisation et effacement de la configuration | oublier les mots de passe et clés VPN stockés |

> [!EXAMPLE]
> Un « Effacer contenu et réglages » sur un iPhone prend quelques secondes : le téléphone détruit la clé qui chiffre toute sa mémoire. Les données sont toujours physiquement là, mais définitivement illisibles. C'est un effacement cryptographique.

## L'effacement cryptographique

Si toutes les données d'un support sont chiffrées avec une clé, **détruire toutes les copies de cette clé** les rend illisibles en quelques secondes. C'est la seule technique que la révision 2 du NIST SP 800-88 détaille encore. Elle est rapide, fonctionne sur les SSD et s'applique au cloud, où l'on n'a jamais accès aux disques.

Trois conditions pour qu'elle soit fiable :

1. le chiffrement était **actif dès le départ** : des données écrites avant son activation peuvent rester en clair ;
2. **toutes les copies de la clé** sont détruites : clé de récupération BitLocker conservée dans l'Active Directory ou Entra ID, séquestre, sauvegarde de clés ;
3. l'algorithme et la gestion des clés sont **robustes** (AES-256, clé stockée dans une puce sécurisée, un TPM ou un HSM).

Sur un disque autochiffrant (norme Opal), l'effacement cryptographique consiste à faire régénérer par le disque sa clé de chiffrement interne.

## Effacer dans le cloud et chez les tiers

Dans le cloud, le client n'a pas accès aux disques : c'est le **fournisseur** qui efface ou détruit les supports en fin de vie, et il le justifie dans ses certifications (ISO 27001, rapports SOC 2). Côté client, il reste deux responsabilités :

- **supprimer toutes les copies** : volumes, instantanés (*snapshots*), sauvegardes, réplicas dans d'autres régions, anciennes versions des objets d'un bucket versionné, journaux ;
- pratiquer le **crypto-shredding** : chiffrer avec des clés gérées par le client, puis **supprimer la clé** en fin de projet. Toutes les copies chiffrées avec elle deviennent illisibles, y compris celles qu'on aurait oubliées.

| Service | Suppression d'une clé |
|---|---|
| **AWS KMS** | suppression programmée, avec un délai d'attente de 7 à 30 jours pendant lequel on peut l'annuler |
| **Azure Key Vault** | suppression réversible (*soft delete*) de 7 à 90 jours ; la protection contre la purge interdit de l'effacer définitivement avant |

Ces délais protègent contre une suppression par erreur ou par un attaquant : une clé détruite trop vite, c'est une perte de données irréversible. Le module [Réseau, données et secrets](/parcours/cloud/cl-reseau-donnees) détaille le chiffrement par enveloppe.

Avec un **prestataire** (SaaS, infogérance, hébergeur), la fin de contrat se prépare dès la signature : **réversibilité**, restitution dans un format exploitable, puis **effacement prouvé** par une attestation, sauvegardes et sous-traitants compris. C'est la dernière étape du cycle de vie d'un tiers vu dans le module [Tiers, indicateurs et pilotage](/parcours/grc/grc-tiers).

## La destruction physique et la preuve

Pour les supports trop sensibles, défaillants ou impossibles à effacer de façon fiable, on détruit : **broyage**, **désintégration**, **incinération**. Percer un disque dur ne suffit pas pour des données sensibles : des fragments de plateau restent lisibles.

La norme **ISO/IEC 21964** (issue de la norme allemande DIN 66399) fixe **7 niveaux de sécurité** selon la taille des particules, et des classes de matériaux : P (papier), F (films), O (supports optiques), T (supports magnétiques), H (disques durs), E (électronique, dont les SSD). Une puce de mémoire flash est minuscule : un broyeur réglé pour des disques durs peut la laisser intacte. Il faut donc un niveau de classe E adapté.

La **chaîne de traçabilité** compte autant que la destruction : inventaire par numéro de série à l'enlèvement, contenants verrouillés, transport sécurisé, destruction sur site ou chez le prestataire, puis **certificat**.

| Le certificat d'effacement ou de destruction indique |
|---|
| le **numéro de série** et le type de chaque support |
| la **méthode** et le **niveau** appliqués (Clear, Purge, Destroy), l'outil et sa version |
| la **date**, le lieu et l'**opérateur** |
| le **résultat de la vérification** |
| la signature du prestataire, et du témoin s'il y en a un |

C'est cet enregistrement qu'un auditeur demandera, pas la procédure. Un simple « 412 disques détruits » ne permet pas de prouver ce qu'est devenu le disque d'un poste précis.

> [!EXAMPLE]
> Un hôpital rend 400 postes loués. Les disques contiennent des données de santé : niveau **Purge** vérifié (commande *Sanitize* des SSD ou effacement cryptographique), et **destruction** des disques sur lesquels l'effacement échoue, que le contrat de location autorise à conserver. Chaque poste a son certificat, rattaché à son numéro de série. Pour le secteur de la santé, l'Agence du numérique en santé publie un guide pratique dédié à la destruction des données.

## Le programme d'effacement

Un effacement fiable ne repose pas sur la bonne volonté d'un technicien, mais sur un programme :

- une **politique** : quel niveau pour quelle classification et quelle destination du support, qui décide, qui exécute ;
- un **inventaire** de tous les supports, y compris copieurs, téléphones, clés USB et équipements réseau ;
- un **stockage sécurisé** des supports en attente : un carton de disques dans un couloir est une fuite en préparation ;
- des **outils validés** et une **vérification** systématique ;
- des **enregistrements** conservés (certificats, journaux d'effacement) ;
- l'encadrement de la **maintenance** et des **prestataires** : effacer avant une réparation chez un tiers ou une fin de location, ou garder le disque lors d'un retour en garantie, comme le recommande la CNIL.

Dans l'annexe A d'ISO 27001, ce programme répond aux mesures **7.10** (supports de stockage, de l'acquisition à la mise au rebut), **7.14** (mise au rebut ou recyclage sécurisé du matériel) et **8.10** (suppression des informations). La notion est aussi au programme de **Security+** (gestion des actifs : effacement, destruction, certification, conservation) et du domaine 2 du **CISSP** (sécurité des actifs).

## À retenir

- Le cycle de vie de la donnée : **créer, stocker, utiliser, partager, archiver, détruire**. La destruction est l'étape la plus négligée.
- Le **propriétaire** fixe la classification ; elle détermine les protections et le niveau d'effacement en fin de vie.
- Une durée de conservation vaut pour **toutes les copies**, sauvegardes, exports et environnements de test compris.
- Supprimer ou formater rapidement ne détruit rien : seule la table des fichiers change.
- NIST SP 800-88 (révision 2, 2025) : **Clear** (outils courants), **Purge** (laboratoire, support réutilisable), **Destroy** (support détruit), toujours suivis d'une **vérification**.
- SSD : jamais le seul écrasement ; commande **Sanitize** ou **effacement cryptographique**. La démagnétisation n'agit que sur les supports magnétiques.
- Effacement cryptographique : détruire **toutes les copies de la clé** ; dans le cloud, c'est le **crypto-shredding** par suppression de la clé KMS ou Key Vault.
- Destruction : ISO/IEC 21964, particules assez fines pour les puces flash, chaîne de traçabilité et **certificat par numéro de série**.
