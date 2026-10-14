La sécurité n'est pas seulement une affaire de pare-feu et d'antivirus. Quelqu'un doit décider **ce qu'il faut protéger en priorité**, **quel niveau de risque est acceptable**, **qui est responsable de quoi** et **avec quel budget**. C'est la gouvernance. Sans elle, une équipe sécurité, même excellente, travaille au hasard : elle corrige ce qu'elle voit, pas ce qui compte pour l'organisation. Ce module pose le vocabulaire et l'organisation que tu retrouveras dans tout le parcours GRC.

> [!IMPORTANT]
> La gouvernance répond à trois questions : **qui décide** (la direction, pas l'équipe technique), **selon quelles règles** (politiques, appétence au risque) et **comment on vérifie** (indicateurs, audit). La sécurité y est traitée comme un risque d'entreprise, au même titre que le risque financier ou juridique.

## Gouvernance, management, opérations

| Niveau | Question | Qui | Exemple |
|---|---|---|---|
| **Gouvernance** | que voulons-nous, quel risque acceptons-nous ? | conseil d'administration, direction générale | « aucune donnée de santé ne doit sortir de l'UE » |
| **Management** | comment atteindre ces objectifs ? | RSSI, DSI, comités | plan de sécurité sur trois ans, budget, politiques |
| **Opérations** | qui fait quoi, au quotidien ? | équipes techniques, SOC, prestataires | correctifs, supervision, gestion des accès |

Les référentiels internationaux font la même distinction. **COBIT 2019** (ISACA) sépare la gouvernance (évaluer, orienter, surveiller) du management (planifier, construire, exécuter, surveiller). **ISO/IEC 27014** décrit la gouvernance de la sécurité de l'information. Et le **NIST Cybersecurity Framework 2.0** (2024) a ajouté une sixième fonction, **Govern**, au-dessus des cinq autres (Identify, Protect, Detect, Respond, Recover).

```mermaid
flowchart TB
    A["Gouvernance<br/>direction générale, conseil<br/>objectifs, appétence au risque"] -->|"oriente"| B["Management<br/>RSSI, DSI, comités<br/>politiques, plan, budget"]
    B -->|"pilote"| C["Opérations<br/>équipes, SOC, prestataires"]
    C -->|"indicateurs"| B
    B -->|"reporting"| A
```

## Les rôles clés

| Rôle | Mission | Point d'attention |
|---|---|---|
| **Direction générale** | fixe les objectifs, l'appétence au risque, valide la politique et le budget | elle reste **responsable en dernier ressort** ; NIS 2 engage explicitement sa responsabilité |
| **RSSI** (*CISO*) | propose la stratégie, pilote le programme de sécurité, conseille la direction | son rattachement (direction générale plutôt que DSI) garantit son indépendance |
| **DSI** (*CIO*) | fait fonctionner le système d'information | peut être en tension avec la sécurité (disponibilité, coûts, délais) |
| **DPO** | veille à la conformité au RGPD | obligatoire pour les organismes publics et certains traitements à grande échelle ; doit être indépendant |
| **Propriétaire de risque** | responsable métier d'un risque : il décide de son traitement et accepte le risque résiduel | c'est souvent un directeur métier, pas le RSSI |
| **Propriétaire d'actif** | responsable d'une application ou d'une information | il fixe le besoin de sécurité (DIC) de son actif |

> [!WARNING]
> Erreur classique : faire du RSSI le propriétaire de tous les risques. Le RSSI **éclaire** la décision ; c'est le métier qui en supporte les conséquences qui **décide** et **accepte** le risque résiduel. Un risque accepté par le RSSI à la place du directeur commercial n'a aucune légitimité.

### Les trois lignes

Le modèle des **trois lignes** (*Institute of Internal Auditors*, 2020), très utilisé dans la banque et l'assurance, répartit les responsabilités :

| Ligne | Rôle | Exemples |
|---|---|---|
| 1re | **gérer** les risques au quotidien | équipes métier et IT, SOC |
| 2e | **encadrer et contrôler** | RSSI, gestion des risques, conformité |
| 3e | **auditer de façon indépendante** | audit interne, rattaché au conseil |

## La PSSI et la pyramide documentaire

La **politique de sécurité des systèmes d'information** (PSSI) est le document de référence : elle fixe les objectifs, les principes et l'organisation de la sécurité, et elle est **signée par la direction**. En anglais, *information security policy* (clause 5.2 d'ISO 27001).

```mermaid
flowchart TB
    A["PSSI<br/>pourquoi et quoi · signée par la direction"] --> B["Politiques thématiques<br/>accès, mots de passe, sauvegarde,<br/>télétravail, fournisseurs…"]
    B --> C["Procédures<br/>comment, qui, quand"]
    C --> D["Modes opératoires<br/>instructions détaillées"]
    D --> E["Enregistrements<br/>preuves : tickets, journaux, comptes rendus"]
```

| Niveau | Contenu | Durée de vie | Approuvé par |
|---|---|---|---|
| **PSSI** | objectifs, principes, rôles, périmètre | plusieurs années | direction générale |
| **Politiques thématiques** | règles sur un sujet (« un mot de passe d'au moins 12 caractères ») | 1 à 3 ans | RSSI, comité sécurité |
| **Procédures** | enchaînement des actions (« création d'un compte ») | revue annuelle | responsables de processus |
| **Modes opératoires** | instructions pas à pas | au fil des changements | équipes |
| **Enregistrements** | preuves que les règles sont appliquées | conservés selon les obligations | — |

> [!TIP]
> Une politique doit être **courte, applicable et vérifiable**. « Les mots de passe doivent être robustes » ne se contrôle pas ; « 12 caractères minimum, MFA obligatoire pour l'accès à distance » se contrôle. Si une règle ne peut pas être auditée, elle ne sera pas appliquée.

## Lois, normes, référentiels

| Type | Caractère | Exemples |
|---|---|---|
| **Règlement européen** | obligatoire, directement applicable dans tous les États | RGPD, DORA, AI Act, Cyber Resilience Act |
| **Directive européenne** | obligatoire après **transposition** en droit national | NIS 2 |
| **Loi nationale** | obligatoire | en France : LPM (opérateurs d'importance vitale) |
| **Norme** | **volontaire**, sauf si un contrat ou une loi l'impose | ISO/IEC 27001, ISO 22301 |
| **Référentiel, guide** | bonne pratique, sans obligation | guide d'hygiène de l'ANSSI (42 mesures), NIST CSF 2.0, CIS Controls v8.1 (18 contrôles) |

Un même sujet se retrouve souvent à plusieurs niveaux : la loi fixe l'obligation (« des mesures appropriées »), la norme ou le référentiel dit **comment** y répondre. C'est pour cela que les entreprises soumises à NIS 2 s'appuient sur ISO 27001 pour structurer leur conformité.

## L'appétence au risque

L'**appétence au risque** (*risk appetite*) est la quantité de risque qu'une organisation accepte de prendre pour atteindre ses objectifs. C'est une **décision de la direction**, qui se traduit en seuils concrets :

| Notion | Définition | Exemple |
|---|---|---|
| **Appétence** | le niveau de risque recherché ou accepté | « nous acceptons des risques modérés pour lancer vite de nouveaux services en ligne » |
| **Tolérance** | l'écart acceptable autour de cette cible | « une indisponibilité du site de plus de 4 h par mois est inacceptable » |
| **Capacité** | le risque maximal que l'organisation peut absorber sans disparaître | perte financière, perte de licence, atteinte à la vie humaine |

> [!EXAMPLE]
> Une start-up et une banque n'ont pas la même appétence. La start-up accepte qu'un nouveau service sorte avec quelques faiblesses mineures pour gagner des clients ; la banque, soumise à DORA et au contrôle de son régulateur, n'accepte presque aucun risque sur ses paiements. Même faille, décisions différentes : c'est l'appétence qui tranche, pas l'équipe technique.

## À retenir

- **Gouvernance** (objectifs, appétence), **management** (stratégie, politiques, budget), **opérations** (exécution).
- Repères internationaux : **COBIT 2019**, **ISO/IEC 27014**, fonction **Govern** du NIST CSF 2.0.
- La **direction** reste responsable ; le **RSSI** conseille et pilote ; le **propriétaire de risque** (souvent un métier) décide et accepte le risque résiduel ; le **DPO** veille au RGPD.
- **Trois lignes** : gérer, encadrer et contrôler, auditer.
- Pyramide documentaire : **PSSI**, politiques thématiques, procédures, modes opératoires, enregistrements (preuves).
- **Règlement** (directement applicable), **directive** (à transposer), **norme** (volontaire), **référentiel** (bonne pratique).
- **Appétence**, tolérance et capacité : des seuils fixés par la direction, qui guident chaque décision de traitement.
