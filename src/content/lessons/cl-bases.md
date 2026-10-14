Le cloud, c'est louer à la demande des ressources informatiques (serveurs, stockage, bases de données, services d'IA) chez un fournisseur, au lieu de les acheter et de les exploiter soi-même. AWS, Microsoft Azure et Google Cloud dominent le marché mondial ; OVHcloud, Scaleway ou Outscale sont des acteurs européens. La sécurité y change de nature : le fournisseur protège ses centres de données mieux que la plupart des entreprises ne le feraient, mais **une case mal cochée** suffit à exposer des millions de données sur Internet.

> [!IMPORTANT]
> Dans le cloud, la plupart des incidents ne viennent pas d'une faille du fournisseur, mais d'une **mauvaise configuration** ou d'une **identité compromise** côté client. Savoir précisément ce qui reste à ta charge est donc le premier réflexe de sécurité.

## Ce qui caractérise le cloud

Le NIST (SP 800-145) retient cinq caractéristiques : **libre-service à la demande**, **accès par le réseau**, **mutualisation des ressources**, **élasticité rapide** et **service mesuré** (on paie ce qu'on consomme). Conséquence directe pour la sécurité : tout se pilote par **API**, en quelques secondes, depuis n'importe où. Un attaquant qui vole une clé d'accès dispose des mêmes pouvoirs.

## Les modèles de service : IaaS, PaaS, SaaS

| Modèle | Ce que tu loues | Exemples | Ce que tu gères encore |
|---|---|---|---|
| **IaaS** (*Infrastructure as a Service*) | machines virtuelles, réseau, stockage | Amazon EC2, Azure Virtual Machines | système d'exploitation, correctifs, applications, données, accès |
| **PaaS** (*Platform as a Service*) | une plateforme prête à exécuter ton code | Azure App Service, AWS Lambda, bases managées | code, configuration, données, accès |
| **SaaS** (*Software as a Service*) | une application complète | Microsoft 365, Salesforce, Google Workspace | données, comptes, droits, paramétrage |

On parle aussi de **CaaS** (conteneurs managés, comme Kubernetes chez un fournisseur) et de **FaaS** (*serverless* : des fonctions exécutées à la demande).

## Les modèles de déploiement

| Modèle | Principe |
|---|---|
| **Cloud public** | infrastructure mutualisée entre clients, chez un fournisseur |
| **Cloud privé** | infrastructure dédiée à une organisation, chez elle ou chez un hébergeur |
| **Cloud hybride** | combinaison d'un SI interne et d'un cloud public, reliés entre eux |
| **Multicloud** | plusieurs fournisseurs publics à la fois (souvent subi plus que choisi) |
| **Cloud communautaire** | partagé par des organisations aux besoins communs (administrations, santé) |

## Le modèle de responsabilité partagée

AWS le résume ainsi : le fournisseur assure la sécurité **du** cloud (*of the cloud*), le client la sécurité **dans** le cloud (*in the cloud*).

| Couche | IaaS | PaaS | SaaS |
|---|---|---|---|
| Données et classification | **client** | **client** | **client** |
| Identités, comptes et droits | **client** | **client** | **client** |
| Configuration des services | **client** | **client** | **client** (paramétrage) |
| Application | **client** | **client** | fournisseur |
| Système d'exploitation, correctifs | **client** | fournisseur | fournisseur |
| Réseau virtuel, pare-feu | **client** | partagé | fournisseur |
| Hyperviseur, matériel, centres de données | fournisseur | fournisseur | fournisseur |

> [!TIP]
> Trois choses restent **toujours** à ta charge, quel que soit le modèle : **tes données**, **tes identités** et **ta configuration**. Le fournisseur ne sait pas que ton bucket ne devait pas être public, ni que ton stagiaire n'avait pas besoin des droits d'administration.

## Régions et zones de disponibilité

| Notion | Définition | Enjeu de sécurité |
|---|---|---|
| **Région** | zone géographique (Paris, Francfort, Virginie…) | **localisation des données**, RGPD, latence |
| **Zone de disponibilité** (AZ) | un ou plusieurs centres de données indépendants d'une région | **disponibilité** : répartir sur plusieurs zones résiste à la panne d'un site |
| **Points de présence** | sites en périphérie (CDN, DNS) | performance, protection contre le DDoS |

Un service déployé dans une seule zone tombe avec elle. La continuité se construit avec plusieurs zones, et la reprise après un sinistre majeur avec une seconde région.

## Les risques propres au cloud

La Cloud Security Alliance place en tête de ses *Top Threats* la gestion des **identités et des accès**, les **API et interfaces** mal protégées et les **mauvaises configurations**.

| Risque | Exemple |
|---|---|
| **Mauvaise configuration** | stockage rendu public, base de données ouverte sur Internet, journalisation désactivée |
| **Identités** | compte administrateur sans MFA, clé d'accès oubliée dans un dépôt Git public |
| **Droits excessifs** | en 2019, chez Capital One, une faille SSRF a permis de récupérer les identifiants d'un rôle trop puissant, puis de lire plus de 100 millions de dossiers clients |
| **Manque de visibilité** | ressources créées hors de tout inventaire (*shadow IT*), comptes oubliés |
| **Coût comme symptôme** | une facture qui explose peut révéler du minage de cryptomonnaie sur un compte volé |

## Souveraineté et SecNumCloud

Un fournisseur soumis au droit américain peut être contraint de livrer des données à ses autorités, même stockées en Europe (**CLOUD Act** de 2018, **FISA** section 702). En 2020, l'arrêt **Schrems II** de la Cour de justice de l'UE a invalidé le *Privacy Shield* ; le *Data Privacy Framework* de 2023 l'a remplacé, mais la question reste sensible pour les données les plus critiques.

| Référentiel | Portée |
|---|---|
| **SecNumCloud** (ANSSI) | qualification française exigeante ; depuis la version 3.2, elle impose l'**immunité aux lois extra-européennes** |
| **HDS** | certification obligatoire en France pour héberger des données de santé |
| **C5** (BSI) | référentiel allemand de sécurité du cloud |
| **EUCS** | schéma européen de certification du cloud, en discussion |
| **FedRAMP** | autorisation des services cloud utilisés par l'administration fédérale américaine |

En France, la doctrine « cloud au centre » de l'État impose une offre qualifiée SecNumCloud pour les données sensibles des administrations. Des fournisseurs comme Outscale, OVHcloud ou Cloud Temple proposent des offres qualifiées.

> [!EXAMPLE]
> Premier geste sur tout nouveau compte cloud : protéger le compte racine (le *root* AWS ou l'administrateur global Azure) par un **MFA**, ne plus l'utiliser au quotidien, créer des comptes nominatifs avec des droits limités, et configurer une **alerte de budget**. Une alerte à 1 € sur un compte d'apprentissage repère très vite une clé volée qui lance des machines de minage.

## À retenir

- Cloud : libre-service, accès réseau, mutualisation, élasticité, paiement à l'usage ; tout se pilote par **API**.
- **IaaS**, **PaaS**, **SaaS** : plus on monte, plus le fournisseur prend en charge, mais **données**, **identités** et **configuration** restent toujours au client.
- Public, privé, hybride, multicloud, communautaire.
- **Régions** (localisation des données) et **zones de disponibilité** (résilience).
- Risques majeurs : **mauvaises configurations**, identités compromises, droits excessifs, manque de visibilité.
- Souveraineté : CLOUD Act, Schrems II ; **SecNumCloud** (immunité aux lois extra-européennes), HDS, C5, EUCS, FedRAMP.
