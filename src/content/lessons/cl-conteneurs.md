Les conteneurs ont changé la façon de livrer les applications : on empaquette le code et ses dépendances dans une **image**, qu'on exécute à l'identique partout. **Kubernetes** orchestre ensuite des milliers de conteneurs sur un parc de machines. C'est puissant, mais chaque couche ajoute ses risques : une image pleine de vulnérabilités, un conteneur trop privilégié qui donne accès à la machine hôte, un compte de service qui peut tout faire dans le cluster, ou une dépendance piégée en amont.

> [!IMPORTANT]
> Un conteneur **n'est pas une machine virtuelle** : tous les conteneurs d'une machine partagent le **même noyau**. L'isolation repose sur des réglages (namespaces, cgroups, capacités Linux) qu'une mauvaise configuration peut annuler. Sécuriser les conteneurs, c'est sécuriser l'**image**, l'**exécution**, le **cluster** et la **chaîne d'approvisionnement**.

## Conteneur ou machine virtuelle

| | Machine virtuelle | Conteneur |
|---|---|---|
| Isolation | hyperviseur, noyau propre à chaque VM | **noyau partagé**, isolé par les namespaces et les cgroups du noyau Linux |
| Démarrage | minutes | secondes |
| Taille | gigaoctets | mégaoctets |
| Risque principal | faille de l'hyperviseur (rare) | **évasion** vers l'hôte par mauvaise configuration ou faille du noyau |

## Images, couches et registres

Une image est construite à partir d'un **Dockerfile**, couche par couche. Chaque instruction ajoute une couche, et **une couche garde tout ce qui y a été écrit**, même si une instruction suivante le supprime.

```dockerfile
# Étape de construction : outils de compilation, jamais livrés en production
FROM golang:1.23 AS build
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -o /app ./cmd/api

# Image finale : minimale, sans shell ni gestionnaire de paquets
FROM gcr.io/distroless/static-debian12
COPY --from=build /app /app
USER 65532:65532
ENTRYPOINT ["/app"]
```

| Bonne pratique | Pourquoi |
|---|---|
| **Image de base minimale** (distroless, Alpine, images « durcies ») | moins de paquets, donc moins de vulnérabilités et d'outils pour un attaquant |
| **Construction en plusieurs étapes** | les compilateurs et le code source ne partent pas en production |
| **Utilisateur non root** (`USER`) | un attaquant qui prend la main sur l'application n'est pas root dans le conteneur |
| **Version figée par empreinte** (`image@sha256:…`) | une étiquette comme `latest` peut changer sans prévenir |
| **Aucun secret dans l'image** | il resterait lisible dans les couches, même supprimé ensuite |
| **Registre privé** (ECR, ACR, Artifact Registry, Harbor) | contrôle d'accès, analyse automatique, images signées seulement |

## Analyser les vulnérabilités des images

Des outils comme **Trivy** ou Grype comparent les paquets de l'image aux bases de vulnérabilités (CVE) :

```text
$ trivy image --severity HIGH,CRITICAL boutique-api:1.4
boutique-api:1.4 (debian 11.6)
Total: 23 (HIGH: 19, CRITICAL: 4)

Library   Vulnerability    Severity   Installed           Fixed
openssl   CVE-2023-0286    HIGH       1.1.1n-0+deb11u3    1.1.1n-0+deb11u4
zlib1g    CVE-2022-37434   CRITICAL   1:1.2.11.dfsg-2     1:1.2.11.dfsg-2+deb11u2
...
```

Pour prioriser : d'abord les vulnérabilités **critiques qui ont un correctif**, dans les images **exposées** ou **exécutées en production**. Souvent, changer d'image de base fait disparaître la majorité des résultats d'un coup. L'analyse se fait dans la **chaîne CI/CD** (bloquer une image critique avant le registre), dans le **registre**, et en continu sur ce qui tourne, car de nouvelles CVE apparaissent chaque jour.

## Kubernetes : l'essentiel pour la sécurité

| Composant | Rôle | Enjeu |
|---|---|---|
| **API server** | point d'entrée de toutes les actions sur le cluster | authentification, RBAC, journaux d'audit |
| **etcd** | base qui stocke tout l'état du cluster, **secrets compris** | les Secrets Kubernetes sont seulement encodés en base64 : activer le **chiffrement au repos** |
| **kubelet** | agent de chaque nœud, qui lance les pods | ne jamais l'exposer sans authentification |
| **Pod** | un ou plusieurs conteneurs déployés ensemble | réglages de sécurité (`securityContext`) |
| **ServiceAccount** | identité d'un pod auprès de l'API | jeton monté par défaut dans le pod |

Sur un service managé (**EKS**, **AKS**, **GKE**), le fournisseur gère le plan de contrôle ; le client reste responsable de ses nœuds, de ses charges de travail, de son RBAC et de sa configuration réseau.

## Le RBAC Kubernetes

| Objet | Portée | Contenu |
|---|---|---|
| **Role** | un namespace | des verbes (`get`, `list`, `create`, `delete`…) sur des ressources |
| **ClusterRole** | tout le cluster | idem, plus les ressources globales (nœuds, namespaces) |
| **RoleBinding** | un namespace | attribue un Role (ou un ClusterRole) à un utilisateur, un groupe ou un ServiceAccount |
| **ClusterRoleBinding** | tout le cluster | attribue un ClusterRole partout |

Droits particulièrement sensibles, à repérer en revue : `*` sur `*` ; `get` ou `list` sur les **secrets** ; `create` sur les **pods** (on peut lancer un pod privilégié) ; les verbes `escalate`, `bind` et `impersonate` ; tout lien vers `cluster-admin`. Et on désactive le montage automatique du jeton (`automountServiceAccountToken: false`) pour les pods qui n'appellent pas l'API.

## Les Pod Security Standards

Trois niveaux, appliqués par namespace grâce au contrôleur **Pod Security Admission** (qui remplace les *PodSecurityPolicy*, supprimées en version 1.25) :

| Niveau | Contenu |
|---|---|
| **Privileged** | aucune restriction : réservé aux composants système |
| **Baseline** | bloque les configurations dangereuses connues : conteneur privilégié, partage des namespaces de l'hôte, montages `hostPath` |
| **Restricted** | en plus : utilisateur non root obligatoire, capacités supprimées, élévation de privilèges interdite, profil seccomp |

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: boutique
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/warn: restricted
```

Dans chaque pod, le `securityContext` attendu ressemble à : `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `capabilities: { drop: ["ALL"] }`, `seccompProfile: { type: RuntimeDefault }`.

## Les Network Policies

Par défaut, **tous les pods d'un cluster peuvent se parler**, quel que soit leur namespace. Une Network Policy restreint ces flux ; elle n'est appliquée que si le plugin réseau la prend en charge (Calico, Cilium, et la plupart des offres managées).

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: refuser-tout
  namespace: boutique
spec:
  podSelector: {}
  policyTypes: ["Ingress", "Egress"]
```

Cette politique « tout refuser » s'applique à tous les pods du namespace ; on ajoute ensuite des politiques qui autorisent seulement les flux nécessaires (le frontal vers l'API, l'API vers la base, la résolution DNS).

## Les conteneurs privilégiés et l'évasion

Certains réglages donnent au conteneur un accès direct à l'hôte. Un attaquant qui compromet l'application en profite pour **sortir du conteneur** et prendre la main sur le nœud, puis souvent sur le cluster :

| Réglage | Risque |
|---|---|
| `privileged: true` | accès à tous les périphériques de l'hôte : montage de son disque, chargement de modules noyau |
| `hostPID`, `hostNetwork`, `hostIPC` | le conteneur voit les processus ou le réseau de l'hôte |
| `hostPath` vers `/` ou `/etc` | lecture et écriture des fichiers de l'hôte |
| Montage de `/var/run/docker.sock` | contrôle complet du moteur de conteneurs, donc de l'hôte |
| Capacité `CAP_SYS_ADMIN` | une grande partie des pouvoirs de root sur le noyau |

Ces réglages sont justement ceux que bloquent les niveaux **Baseline** et **Restricted**. À l'exécution, des outils comme **Falco** détectent les comportements anormaux : un shell lancé dans un conteneur de production, une écriture dans `/etc`, une connexion vers un pool de minage.

## La chaîne d'approvisionnement : SBOM et signature

| Mesure | Rôle |
|---|---|
| **SBOM** (*Software Bill of Materials*) | inventaire des composants d'une image ou d'une application, aux formats **SPDX** ou **CycloneDX**, généré par exemple avec Syft ou Trivy ; il permet de savoir en quelques minutes si l'on est touché par une nouvelle CVE |
| **Signature d'images** | **Sigstore** et son outil **cosign** signent les images, y compris sans clé à gérer (signature liée à une identité OIDC et inscrite dans le journal public Rekor) |
| **Provenance** | le cadre **SLSA** décrit comment prouver qu'un artefact a été construit par la chaîne attendue, à partir du code attendu |
| **Contrôle d'admission** | **Kyverno** ou **OPA Gatekeeper** refusent au déploiement les images non signées, venant d'un registre non autorisé, ou les pods non conformes |

> [!EXAMPLE]
> Une revue de manifeste trouve un « outil de diagnostic » avec `privileged: true`, `hostPID: true` et un montage `hostPath: /`. Ce pod, s'il est compromis, donne le contrôle du nœud. Correction : supprimer ces réglages, appliquer le niveau **Restricted** au namespace, et si l'outil a vraiment besoin d'accès système, le limiter à un namespace dédié, à des capacités précises et à des personnes habilitées.

## À retenir

- Un conteneur partage le **noyau** de l'hôte : l'isolation dépend de la configuration.
- Images : base **minimale**, constructions en plusieurs étapes, **non root**, empreinte figée, **aucun secret** dans les couches, registre privé.
- Analyse avec **Trivy** dans la CI, le registre et en continu ; prioriser les critiques corrigeables et exposées.
- Kubernetes : **etcd** à chiffrer, **RBAC** (Role, ClusterRole, RoleBinding, ClusterRoleBinding) ; méfiance pour `secrets`, `create pods`, `escalate`, `bind`, `impersonate`, `cluster-admin`.
- **Pod Security Standards** : Privileged, **Baseline**, **Restricted**, appliqués par namespace.
- **Network Policies** : tout est ouvert par défaut ; commencer par « tout refuser ».
- Évasion : `privileged`, `hostPID`, `hostPath`, `docker.sock`, `CAP_SYS_ADMIN` ; détection avec **Falco**.
- Supply chain : **SBOM** (SPDX, CycloneDX), signature **Sigstore/cosign**, **SLSA**, contrôle d'admission.
