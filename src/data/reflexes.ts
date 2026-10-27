/**
 * Réflexes professionnels par module : ce qu'une équipe sécurité fait concrètement quand l'actualité
 * touche ce sujet. Affichés automatiquement sous chaque article de veille, sans IA.
 */
export const MODULE_REFLEX: Record<string, string[]> = {
  "fd-reseau": ["Vérifier si l'équipement ou le service cité est exposé sur Internet chez toi.", "Restreindre les flux au strict nécessaire (pare-feu, segmentation)."],
  "fd-protocoles": ["Contrôler la configuration du protocole concerné (versions TLS, enregistrements DNS, SPF/DMARC).", "Surveiller les anomalies dans les journaux DNS et proxy."],
  "fd-linux": ["Inventorier les serveurs Linux concernés et appliquer le correctif de la distribution.", "Vérifier les comptes, clés SSH et droits sudo inattendus."],
  "fd-veille": ["Remonter à la source primaire (bulletin de l'éditeur, avis CERT-FR).", "Croiser CVSS, EPSS et présence dans le catalogue KEV pour prioriser."],
  "fd-windows-ad": ["Surveiller les événements d'authentification (4624, 4625, 4769) et les comptes à privilèges.", "Appliquer le correctif sur les contrôleurs de domaine en priorité."],
  "fd-crypto": ["Inventorier les certificats, bibliothèques et algorithmes concernés.", "Renouveler les clés ou certificats exposés, désactiver les algorithmes faibles."],
  "fd-web": ["Mettre à jour l'application ou le plugin concerné, puis contrôler les journaux d'accès.", "Ajouter une règle de WAF temporaire si le correctif tarde."],
  "fd-iam": ["Vérifier le MFA (résistant au phishing si possible) sur les comptes exposés.", "Révoquer les sessions et jetons suspects, réinitialiser les identifiants compromis."],
  "fd-menaces": ["Évaluer : menace réelle, système exposé, impact. Puis prioriser.", "Cartographier la technique dans MITRE ATT&CK pour vérifier ta couverture de détection."],
  "fd-python": ["Vérifier les dépendances du projet (paquet malveillant ou vulnérable).", "Épingler les versions et activer l'analyse des dépendances."],
  "soc-role": ["Ouvrir un ticket, qualifier, escalader selon le playbook.", "Informer les équipes concernées et tracer chaque action."],
  "soc-logs": ["Vérifier que les journaux nécessaires à la détection sont bien collectés.", "Rechercher les événements cités sur les 30 derniers jours."],
  "soc-phishing": ["Rechercher et purger les e-mails similaires dans les boîtes.", "Bloquer les domaines et URL, prévenir les utilisateurs ciblés."],
  "soc-siem": ["Écrire ou adapter une règle de détection (Sigma, KQL, SPL) pour cette menace.", "Lancer une recherche rétroactive dans le SIEM."],
  "soc-reseau": ["Rechercher les indicateurs réseau (IP, domaines, JA3) dans les journaux proxy et DNS.", "Bloquer les infrastructures malveillantes connues."],
  "soc-cti": ["Intégrer les indicateurs et TTP dans ta plateforme de CTI (MISP, OpenCTI).", "Partager avec ta communauté selon le marquage TLP."],
  "soc-edr": ["Chasser les comportements décrits (processus, persistance) avec l'EDR.", "Isoler les postes suspects avant investigation."],
  "soc-forensic": ["Préserver les preuves (mémoire d'abord, puis disque) avant toute remédiation.", "Construire la chronologie de l'incident."],
  "soc-malware": ["Bloquer les hash et règles YARA publiés, analyser les échantillons en lab isolé.", "Vérifier la présence des indicateurs sur ton parc."],
  "grc-reglementation": ["Identifier si ton organisation est concernée et les délais applicables.", "Mettre à jour le registre de conformité et prévenir le DPO ou le RSSI."],
  "grc-gouvernance": ["Présenter l'impact potentiel à la direction et décider du traitement.", "Mettre à jour les politiques si nécessaire."],
  "grc-iso27001": ["Vérifier quelles mesures de l'annexe A sont concernées.", "Tracer l'événement dans le SMSI (amélioration continue)."],
  "grc-risques": ["Réévaluer les scénarios de risque concernés (vraisemblance, gravité).", "Adapter le plan de traitement des risques."],
  "grc-audit": ["Ajouter le point au programme d'audit ou de test d'intrusion.", "Vérifier les preuves de mise en œuvre des mesures."],
  "grc-continuite": ["Vérifier que les sauvegardes sont hors ligne et que leur restauration est testée.", "Réviser le PCA/PRA et la fiche réflexe de crise."],
  "grc-tiers": ["Interroger les prestataires concernés sur leur exposition.", "Vérifier les clauses de sécurité et le PAS des contrats."],
  "grc-donnees": ["Vérifier que les supports sortis du parc ont été effacés ou détruits, avec un certificat.", "Contrôler les durées de conservation et purger les données échues, sauvegardes comprises."],
  "cl-bases": ["Vérifier si le service cloud cité est utilisé et dans quelle configuration.", "Relire le modèle de responsabilité partagée pour savoir qui doit agir."],
  "cl-iam": ["Auditer les rôles et clés d'accès, supprimer les clés longues durées.", "Rechercher dans les journaux les usages anormaux des identités."],
  "cl-reseau-donnees": ["Vérifier qu'aucun stockage n'est public et que le chiffrement est actif.", "Contrôler les secrets exposés et les faire tourner."],
  "cl-detection": ["Vérifier que CloudTrail ou les journaux d'activité sont actifs partout.", "Créer une alerte sur les actions décrites."],
  "cl-conteneurs": ["Analyser les images concernées et mettre à jour les bases.", "Vérifier le RBAC et les pods privilégiés du cluster."],
  "cl-posture": ["Lancer un contrôle CSPM sur la mauvaise configuration citée.", "Corriger dans le code d'infrastructure (IaC) pour éviter la récidive."],
};

export const CATEGORY_WHY: Record<string, string> = {
  alerte: "Alerte CERT-FR : une menace critique ou une exploitation en cours, à traiter en priorité.",
  vuln: "Avis de sécurité : une vulnérabilité corrigée par l'éditeur, à planifier selon ton exposition.",
  actu: "Actualité : utile pour comprendre les tendances et illustrer tes modules.",
  recherche: "Recherche : une analyse technique approfondie, idéale pour progresser.",
  reglementaire: "Réglementaire : une évolution de conformité qui peut créer des obligations.",
};
