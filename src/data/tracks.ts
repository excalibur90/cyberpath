import type { Module, Track } from "@/lib/types";

const fondamentaux: Track = {
  id: "fondamentaux",
  title: "Fondamentaux",
  tagline: "Le socle sans lequel rien ne tient",
  description:
    "Réseaux, systèmes, cryptographie, web et identité. Que tu sois en licence, en master ou en reconversion, et même si tu as l'impression de ne pas « vraiment » maîtriser tes cours, c'est ici qu'il faut commencer : chaque module reprend les notions depuis la base jusqu'au niveau attendu en entreprise.",
  jobs: ["Tous les métiers de la cybersécurité"],
  modules: [
    {
      id: "fd-reseau",
      title: "Réseaux : modèles, adressage et routage",
      level: "debutant",
      hours: 8,
      summary: "Comprendre comment les données circulent, du câble jusqu'à l'application.",
      objectives: [
        "Expliquer les couches OSI et TCP/IP et situer chaque protocole",
        "Calculer un sous-réseau (CIDR, masque, plage d'hôtes, broadcast)",
        "Décrire le rôle d'un switch, d'un routeur, d'une passerelle et d'un NAT",
        "Comprendre le fonctionnement de TCP (handshake, ports, états) et d'UDP",
      ],
      concepts: [
        "Modèle OSI vs TCP/IP",
        "Adressage IPv4/IPv6 et CIDR",
        "ARP et adresses MAC",
        "Routage et table de routage",
        "TCP 3-way handshake, flags",
        "NAT et PAT",
        "VLAN",
      ],
      practice:
        "Installe Wireshark, capture ta propre navigation et retrouve un handshake TCP complet, une requête DNS et une requête ARP. Calcule 10 sous-réseaux à la main puis vérifie avec un calculateur.",
      resources: [
        { label: "Professor Messer – Network+ (vidéos gratuites)", url: "https://www.professormesser.com/network-plus/n10-009/n10-009-video/n10-009-training-course/", kind: "video", free: true },
        { label: "Cisco Networking Academy", url: "https://www.netacad.com/", kind: "cours", free: true },
        { label: "Documentation Wireshark", url: "https://www.wireshark.org/docs/", kind: "doc", free: true },
      ],
    },
    {
      id: "fd-protocoles",
      title: "Protocoles essentiels : DNS, DHCP, HTTP et TLS",
      level: "debutant",
      hours: 6,
      summary: "Les protocoles que tu croiseras dans chaque incident et chaque audit.",
      objectives: [
        "Décrire une résolution DNS complète (récursive, itérative, types d'enregistrements)",
        "Lire une requête et une réponse HTTP (méthodes, codes, en-têtes)",
        "Expliquer un handshake TLS 1.3 et le rôle des certificats",
        "Repérer ces protocoles dans une capture réseau",
      ],
      concepts: [
        "DNS : A, AAAA, MX, TXT, CNAME, NS",
        "DHCP DORA",
        "HTTP : méthodes, codes de statut, en-têtes, cookies",
        "TLS 1.3 et SNI",
        "SMTP, SPF, DKIM, DMARC",
      ],
      practice:
        "Utilise dig ou nslookup pour interroger les enregistrements MX et TXT d'un domaine, puis analyse le SPF et le DMARC trouvés. Utilise curl -v sur un site HTTPS et commente chaque ligne de sortie.",
      resources: [
        { label: "MDN – Aperçu du protocole HTTP", url: "https://developer.mozilla.org/fr/docs/Web/HTTP/Overview", kind: "doc", free: true },
        { label: "The Illustrated TLS 1.3 Connection", url: "https://tls13.xargs.org/", kind: "doc", free: true },
        { label: "Cloudflare Learning – DNS", url: "https://www.cloudflare.com/fr-fr/learning/dns/what-is-dns/", kind: "doc", free: true },
      ],
    },
    {
      id: "fd-linux",
      title: "Linux pour la sécurité",
      level: "debutant",
      hours: 10,
      summary: "Être à l'aise en ligne de commande : indispensable en SOC, en cloud comme en audit.",
      objectives: [
        "Naviguer et manipuler des fichiers en ligne de commande",
        "Comprendre et modifier les permissions (rwx, SUID, propriétaires)",
        "Gérer processus, services (systemd) et utilisateurs",
        "Lire et filtrer des journaux avec grep, awk, journalctl",
      ],
      concepts: [
        "Arborescence FHS",
        "Permissions et SUID/SGID",
        "Utilisateurs, groupes, sudo",
        "Processus et signaux",
        "systemd et journald",
        "/var/log, auth.log",
        "Pipes et redirections",
      ],
      practice:
        "Termine les niveaux 0 à 15 de Bandit (OverTheWire). Dans une VM, analyse /var/log/auth.log pour lister les tentatives de connexion SSH échouées par adresse IP en une seule ligne de commande.",
      resources: [
        { label: "OverTheWire – Bandit", url: "https://overthewire.org/wargames/bandit/", kind: "lab", free: true },
        { label: "Linux Journey", url: "https://linuxjourney.com/", kind: "cours", free: true },
      ],
    },
    {
      id: "fd-veille",
      title: "Faire sa veille cyber",
      level: "debutant",
      hours: 3,
      summary: "Une compétence attendue dans tous les entretiens : se tenir à jour efficacement, sans se noyer.",
      objectives: [
        "Identifier les sources fiables (CERT-FR, ANSSI, CISA KEV, éditeurs, chercheurs) et leur rôle",
        "Distinguer alerte, avis de sécurité, actualité et article de recherche",
        "Prioriser une vulnérabilité avec le CVSS, l'EPSS et le catalogue KEV",
        "Mettre en place une routine de veille de 15 minutes par jour et la restituer à une équipe",
      ],
      concepts: [
        "Sources primaires vs secondaires",
        "CERT-FR : alertes et avis",
        "Catalogue KEV de la CISA",
        "CVSS et EPSS",
        "Flux RSS et agrégateurs",
        "Routine de veille",
        "Restitution et note de veille",
      ],
      practice:
        "Pendant une semaine, utilise la page Veille de CyberPath 15 minutes par jour. Choisis chaque jour un article, explique-le en 3 phrases, puis rédige en fin de semaine une note de veille d'une page pour une équipe SOC.",
      resources: [
        { label: "CERT-FR – alertes et avis", url: "https://www.cert.ssi.gouv.fr/", kind: "doc", free: true },
        { label: "CISA – Known Exploited Vulnerabilities", url: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog", kind: "doc", free: true },
        { label: "FIRST – EPSS", url: "https://www.first.org/epss/", kind: "doc", free: true },
      ],
    },
    {
      id: "fd-windows-ad",
      title: "Windows et Active Directory",
      level: "intermediaire",
      hours: 10,
      summary: "Plus de 90 % des entreprises tournent sur un Active Directory : c'est la cible principale des attaquants.",
      objectives: [
        "Expliquer comptes locaux, comptes de domaine, groupes et GPO",
        "Décrire l'authentification Kerberos et NTLM",
        "Connaître les journaux d'événements de sécurité clés",
        "Identifier les mauvaises configurations AD les plus courantes",
      ],
      concepts: [
        "Contrôleur de domaine, forêt, OU",
        "GPO",
        "Kerberos : TGT, TGS, KDC",
        "NTLM et pass-the-hash",
        "Event IDs 4624, 4625, 4688, 4720, 4769",
        "Comptes à privilèges et tiering",
      ],
      practice:
        "Monte un petit lab (un contrôleur de domaine Windows Server d'évaluation + un poste client). Crée des utilisateurs, une GPO, puis retrouve les événements 4624 et 4625 dans l'observateur d'événements.",
      resources: [
        { label: "Microsoft Learn – Active Directory Domain Services", url: "https://learn.microsoft.com/fr-fr/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview", kind: "doc", free: true },
        { label: "ANSSI – Points de contrôle Active Directory", url: "https://www.cert.ssi.gouv.fr/uploads/ad_checklist.html", kind: "doc", free: true },
      ],
    },
    {
      id: "fd-crypto",
      title: "Cryptographie appliquée",
      level: "intermediaire",
      hours: 8,
      summary: "Comprendre ce que la crypto garantit réellement, et surtout ce qu'elle ne garantit pas.",
      objectives: [
        "Distinguer chiffrement symétrique, asymétrique et hachage",
        "Expliquer signature numérique, certificat X.509 et PKI",
        "Choisir des algorithmes adaptés (AES-GCM, RSA, ECDSA, SHA-256, Argon2)",
        "Reconnaître les erreurs classiques (ECB, IV réutilisé, MD5, mot de passe non salé)",
      ],
      concepts: [
        "Confidentialité, intégrité, authenticité",
        "AES et modes (ECB, CBC, GCM)",
        "RSA, Diffie-Hellman, courbes elliptiques",
        "Fonctions de hachage et HMAC",
        "Stockage des mots de passe (sel, bcrypt, Argon2)",
        "PKI, chaîne de certification, révocation",
      ],
      practice:
        "Avec OpenSSL : génère une paire de clés RSA, signe un fichier, vérifie la signature, puis crée un certificat auto-signé et inspecte-le. Fais les premiers défis de CryptoHack.",
      resources: [
        { label: "CryptoHack", url: "https://cryptohack.org/", kind: "lab", free: true },
        { label: "ANSSI – Guide de sélection d'algorithmes cryptographiques", url: "https://cyber.gouv.fr/publications/mecanismes-cryptographiques", kind: "doc", free: true },
      ],
    },
    {
      id: "fd-web",
      title: "Sécurité des applications web",
      level: "intermediaire",
      hours: 10,
      summary: "Les vulnérabilités web restent la première porte d'entrée : il faut savoir les reconnaître et les corriger.",
      objectives: [
        "Expliquer les catégories de l'OWASP Top 10",
        "Comprendre la cause racine d'une injection SQL, d'un XSS et d'un CSRF",
        "Proposer la bonne correction (requêtes préparées, encodage, jetons, en-têtes)",
        "Lire une alerte de WAF et décider s'il s'agit d'un faux positif",
      ],
      concepts: [
        "OWASP Top 10",
        "Injection SQL",
        "XSS réfléchi, stocké, DOM",
        "CSRF et SameSite",
        "SSRF",
        "Contrôle d'accès défaillant (IDOR)",
        "En-têtes de sécurité (CSP, HSTS)",
      ],
      practice:
        "Fais les labs « Apprentice » SQL injection et XSS de la PortSwigger Web Security Academy. Pour chacun, écris la correction côté code.",
      resources: [
        { label: "PortSwigger Web Security Academy", url: "https://portswigger.net/web-security", kind: "lab", free: true },
        { label: "OWASP Top 10", url: "https://owasp.org/Top10/", kind: "doc", free: true },
        { label: "Root-Me (challenges web)", url: "https://www.root-me.org/", kind: "lab", free: true },
      ],
    },
    {
      id: "fd-iam",
      title: "Identité et authentification",
      level: "intermediaire",
      hours: 6,
      summary: "L'identité est devenue le nouveau périmètre : MFA, SSO et fédération sont partout.",
      objectives: [
        "Distinguer authentification, autorisation et comptabilité (AAA)",
        "Expliquer OAuth 2.0, OpenID Connect et SAML",
        "Comparer les types de MFA et leur résistance au phishing",
        "Appliquer le moindre privilège et la gestion des comptes à privilèges",
      ],
      concepts: [
        "AAA",
        "MFA, FIDO2 et passkeys",
        "OAuth 2.0 (flows, scopes, tokens)",
        "OpenID Connect et JWT",
        "SAML",
        "RBAC vs ABAC",
        "PAM (gestion des accès à privilèges)",
      ],
      practice:
        "Décode un JWT sur jwt.io (avec un jeton de test) et explique chaque champ. Dessine le flux OAuth « authorization code + PKCE » de bout en bout.",
      resources: [
        { label: "OAuth 2.0 simplifié (oauth.net)", url: "https://oauth.net/2/", kind: "doc", free: true },
        { label: "OWASP Authentication Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html", kind: "doc", free: true },
      ],
    },
    {
      id: "fd-menaces",
      title: "Menaces, vulnérabilités et cadres de référence",
      level: "intermediaire",
      hours: 6,
      summary: "Le vocabulaire commun à tous les métiers : risques, vulnérabilités, tactiques des attaquants.",
      objectives: [
        "Définir menace, vulnérabilité, risque et impact sans les confondre",
        "Utiliser les CVE, le CVSS et le catalogue KEV pour prioriser",
        "Lire une technique MITRE ATT&CK et la relier à une détection",
        "Appliquer défense en profondeur, moindre privilège et Zero Trust",
      ],
      concepts: [
        "Triade CIA (DIC)",
        "Menace, vulnérabilité, risque",
        "CVE, CVSS, EPSS, KEV",
        "Cyber Kill Chain",
        "MITRE ATT&CK",
        "Défense en profondeur",
        "Zero Trust",
      ],
      practice:
        "Choisis une CVE récente du catalogue KEV de la CISA : analyse son score CVSS, la technique ATT&CK associée et la mesure de mitigation.",
      resources: [
        { label: "MITRE ATT&CK", url: "https://attack.mitre.org/", kind: "doc", free: true },
        { label: "CISA Known Exploited Vulnerabilities", url: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog", kind: "doc", free: true },
        { label: "CERT-FR", url: "https://www.cert.ssi.gouv.fr/", kind: "doc", free: true },
      ],
    },
    {
      id: "fd-python",
      title: "Scripting Python pour la sécurité",
      level: "avance",
      hours: 10,
      summary: "Automatiser l'analyse de logs, l'appel d'API et les tâches répétitives.",
      objectives: [
        "Lire et parser des fichiers de logs, CSV et JSON",
        "Utiliser les expressions régulières pour extraire des indicateurs (IP, domaines, hashes)",
        "Appeler une API REST (par exemple VirusTotal ou AbuseIPDB) avec requests",
        "Écrire un petit outil en ligne de commande propre (argparse)",
      ],
      concepts: [
        "Structures de données Python",
        "Fichiers, CSV, JSON",
        "Expressions régulières",
        "requests et API REST",
        "argparse",
        "Gestion des secrets (variables d'environnement)",
      ],
      practice:
        "Écris un script qui lit un fichier auth.log, extrait les IP ayant plus de 5 échecs SSH et produit un rapport JSON trié.",
      resources: [
        { label: "Documentation Python (FR)", url: "https://docs.python.org/fr/3/tutorial/", kind: "doc", free: true },
        { label: "Automate the Boring Stuff with Python", url: "https://automatetheboringstuff.com/", kind: "cours", free: true },
      ],
    },
  ],
  certPath: [
    {
      title: "Ta cible : Security+",
      note: "La référence internationale du socle, citée dans plus de 70 000 offres par an aux États-Unis. ISC2 CC et SecNumacadémie ne sont que des alternatives à petit budget.",
      certIds: ["security-plus", "isc2-cc", "secnumacademie"],
    },
    {
      title: "Option réseau",
      note: "Seulement si tu vises un poste orienté réseau ou industriel : CCNA, la plus reconnue au monde, ou Network+.",
      certIds: ["ccna", "network-plus"],
    },
    {
      title: "Vers l'écosystème ISC2",
      note: "Un pas vers le CISSP ; un diplôme en informatique peut compter comme année d'expérience.",
      certIds: ["sscp"],
    },
  ],
};

const soc: Track = {
  id: "soc",
  title: "Défensif / SOC",
  tagline: "Détecter, analyser, répondre",
  description:
    "Devenir analyste SOC, puis spécialiste en réponse à incident ou en threat hunting. Ce parcours est très orienté pratique : journaux, SIEM, réseau, endpoint et forensique.",
  jobs: ["Analyste SOC N1/N2/N3", "Incident responder (CSIRT/CERT)", "Threat hunter", "Analyste forensique"],
  prerequisite: "fondamentaux",
  modules: [
    {
      id: "soc-role",
      title: "Le SOC et le cycle de réponse à incident",
      level: "debutant",
      hours: 5,
      summary: "Comprendre l'organisation d'un SOC et le déroulé d'un incident, de l'alerte à la clôture.",
      objectives: [
        "Décrire les rôles N1, N2, N3 et les interactions avec le CSIRT",
        "Expliquer le cycle de réponse à incident (NIST SP 800-61r3, aligné sur le CSF 2.0)",
        "Trier une alerte : vrai positif, faux positif, bénin",
        "Rédiger un ticket d'incident clair et exploitable",
      ],
      concepts: [
        "SOC, CSIRT, CERT",
        "Niveaux N1/N2/N3",
        "NIST SP 800-61r3",
        "Triage et priorisation",
        "Vrai/faux positif et faux négatif",
        "SLA, MTTD, MTTR",
        "Playbooks et SOAR",
      ],
      practice:
        "Sur LetsDefend ou TryHackMe (SOC Level 1), traite 5 alertes du début à la fin et rédige pour chacune un ticket structuré (contexte, analyse, verdict, actions).",
      resources: [
        { label: "NIST SP 800-61r3", url: "https://csrc.nist.gov/pubs/sp/800/61/r3/final", kind: "doc", free: true },
        { label: "LetsDefend", url: "https://letsdefend.io/", kind: "lab", free: false },
        { label: "TryHackMe", url: "https://tryhackme.com/", kind: "lab", free: false },
      ],
    },
    {
      id: "soc-logs",
      title: "Journaux et télémétrie",
      level: "debutant",
      hours: 8,
      summary: "Savoir quelles traces laissent les attaques, et où les trouver.",
      objectives: [
        "Identifier les journaux Windows de sécurité utiles et leurs Event IDs",
        "Configurer et lire Sysmon",
        "Lire des journaux Linux, proxy, pare-feu et DNS",
        "Savoir quelles sources de logs collecter en priorité",
      ],
      concepts: [
        "Event IDs Windows (4624, 4625, 4688, 4697, 4720, 1102)",
        "Sysmon (IDs 1, 3, 11, 13, 22)",
        "Syslog",
        "Journaux proxy, DNS, pare-feu",
        "Normalisation et horodatage (UTC)",
        "Politique d'audit Windows",
      ],
      practice:
        "Installe Sysmon avec une configuration communautaire sur une VM Windows, lance quelques commandes PowerShell et retrouve-les dans les événements Sysmon ID 1.",
      resources: [
        { label: "Microsoft – Sysmon", url: "https://learn.microsoft.com/fr-fr/sysinternals/downloads/sysmon", kind: "doc", free: true },
        { label: "Configuration Sysmon (SwiftOnSecurity)", url: "https://github.com/SwiftOnSecurity/sysmon-config", kind: "doc", free: true },
        { label: "ANSSI – Guide de journalisation Windows en environnement AD (à chercher dans les publications)", url: "https://cyber.gouv.fr/publications", kind: "doc", free: true },
      ],
    },
    {
      id: "soc-phishing",
      title: "Analyse de phishing et d'e-mails",
      level: "debutant",
      hours: 5,
      summary: "Le phishing reste le vecteur d'attaque numéro un : c'est une tâche quotidienne en SOC.",
      objectives: [
        "Analyser les en-têtes d'un e-mail (Received, Return-Path, Authentication-Results)",
        "Vérifier SPF, DKIM et DMARC",
        "Analyser URL et pièces jointes en sécurité (sandbox, réputation)",
        "Définir les actions de réponse (purge, blocage, sensibilisation)",
      ],
      concepts: [
        "En-têtes SMTP",
        "SPF, DKIM, DMARC",
        "Typosquatting",
        "Analyse d'URL et redirections",
        "Pièces jointes malveillantes (macros, LNK, ISO)",
        "Sandboxes",
      ],
      practice:
        "Sur Blue Team Labs Online, fais un challenge de phishing gratuit et documente toutes les étapes de ton analyse.",
      resources: [
        { label: "Blue Team Labs Online", url: "https://blueteamlabs.online/", kind: "lab", free: true },
        { label: "PhishTool (analyse d'e-mails)", url: "https://www.phishtool.com/", kind: "lab", free: true },
      ],
    },
    {
      id: "soc-siem",
      title: "SIEM et ingénierie de détection",
      level: "intermediaire",
      hours: 12,
      summary: "Chercher dans des millions d'événements et écrire des règles qui détectent sans noyer l'équipe.",
      objectives: [
        "Écrire des requêtes SPL (Splunk) et KQL (Sentinel/Elastic)",
        "Construire une règle de corrélation et l'ajuster pour réduire les faux positifs",
        "Écrire une règle Sigma et la convertir vers un SIEM",
        "Relier une détection à une technique MITRE ATT&CK",
      ],
      concepts: [
        "Architecture SIEM (collecte, parsing, indexation)",
        "SPL",
        "KQL",
        "Règles Sigma",
        "Corrélation et seuils",
        "Tuning et faux positifs",
        "Detection-as-code",
      ],
      practice:
        "Utilise les données « Boss of the SOC » de Splunk ou un lab Sentinel gratuit : écris 3 détections (bruteforce, création de compte admin, PowerShell encodé) et documente leurs faux positifs.",
      resources: [
        { label: "Splunk – formations gratuites", url: "https://www.splunk.com/en_us/training/free-courses/overview.html", kind: "cours", free: true },
        { label: "Microsoft Learn – parcours SC-200", url: "https://learn.microsoft.com/fr-fr/credentials/certifications/security-operations-analyst/", kind: "cours", free: true },
        { label: "Sigma (règles de détection)", url: "https://github.com/SigmaHQ/sigma", kind: "doc", free: true },
      ],
    },
    {
      id: "soc-reseau",
      title: "Analyse du trafic réseau",
      level: "intermediaire",
      hours: 8,
      summary: "Repérer un scan, une exfiltration ou un beacon de C2 dans une capture.",
      objectives: [
        "Analyser une capture pcap avec Wireshark (filtres, flux, export d'objets)",
        "Comprendre ce que produisent Zeek et Suricata",
        "Identifier un beaconing C2 et un tunnel DNS",
        "Extraire des indicateurs de compromission d'une capture",
      ],
      concepts: [
        "Filtres d'affichage Wireshark",
        "Reconstitution de flux TCP",
        "IDS/IPS (Suricata, règles)",
        "Zeek (conn.log, dns.log, http.log)",
        "Beaconing et JA3/JA4",
        "Exfiltration et tunnel DNS",
      ],
      practice:
        "Télécharge un exercice de malware-traffic-analysis.net (dans une VM isolée) et réponds aux questions en t'appuyant uniquement sur Wireshark.",
      resources: [
        { label: "Malware-Traffic-Analysis.net", url: "https://www.malware-traffic-analysis.net/", kind: "lab", free: true },
        { label: "Documentation Suricata", url: "https://docs.suricata.io/", kind: "doc", free: true },
        { label: "Documentation Zeek", url: "https://docs.zeek.org/", kind: "doc", free: true },
      ],
    },
    {
      id: "soc-cti",
      title: "Threat intelligence et MITRE ATT&CK",
      level: "intermediaire",
      hours: 6,
      summary: "Passer des indicateurs isolés aux comportements des attaquants.",
      objectives: [
        "Distinguer IOC et TTP, et appliquer la pyramide de la douleur",
        "Utiliser ATT&CK pour cartographier un incident",
        "Exploiter des sources CTI (CERT-FR, MISP, OpenCTI)",
        "Rédiger une fiche de renseignement exploitable",
      ],
      concepts: [
        "IOC vs TTP",
        "Pyramide de la douleur",
        "Matrice ATT&CK et ATT&CK Navigator",
        "Diamond Model",
        "MISP et OpenCTI",
        "TLP (Traffic Light Protocol)",
      ],
      practice:
        "Prends un rapport du CERT-FR sur un groupe d'attaquants, extrais les TTP et cartographie-les dans ATT&CK Navigator.",
      resources: [
        { label: "ATT&CK Navigator", url: "https://mitre-attack.github.io/attack-navigator/", kind: "lab", free: true },
        { label: "MISP Project", url: "https://www.misp-project.org/", kind: "doc", free: true },
        { label: "OpenCTI", url: "https://filigran.io/solutions/open-cti/", kind: "doc", free: true },
      ],
    },
    {
      id: "soc-edr",
      title: "Détection sur les postes et threat hunting",
      level: "avance",
      hours: 10,
      summary: "Comprendre ce que voit un EDR et chasser proactivement les attaquants.",
      objectives: [
        "Analyser un arbre de processus suspect",
        "Repérer les mécanismes de persistance courants",
        "Reconnaître l'abus de binaires légitimes (LOLBins)",
        "Mener une chasse guidée par une hypothèse",
      ],
      concepts: [
        "Arbre de processus et relations parent/enfant",
        "Persistance (Run keys, tâches planifiées, services, WMI)",
        "LOLBins (LOLBAS)",
        "Injection de processus",
        "Dump de LSASS et vol d'identifiants",
        "Hunting par hypothèse",
      ],
      practice:
        "Sur CyberDefenders, fais un challenge « Endpoint Forensics » et rédige l'hypothèse de chasse qui aurait permis de détecter l'attaque plus tôt.",
      resources: [
        { label: "LOLBAS Project", url: "https://lolbas-project.github.io/", kind: "doc", free: true },
        { label: "CyberDefenders", url: "https://cyberdefenders.org/", kind: "lab", free: true },
      ],
    },
    {
      id: "soc-forensic",
      title: "Forensique numérique",
      level: "avance",
      hours: 12,
      summary: "Reconstituer ce qui s'est passé, avec des preuves recevables.",
      objectives: [
        "Appliquer l'ordre de volatilité et la chaîne de conservation des preuves",
        "Analyser un dump mémoire avec Volatility 3",
        "Exploiter les artefacts Windows (Prefetch, Amcache, ShimCache, MFT, registre)",
        "Construire une chronologie (timeline) d'incident",
      ],
      concepts: [
        "Ordre de volatilité",
        "Chaîne de conservation (chain of custody)",
        "Acquisition disque et mémoire, hash",
        "Volatility 3",
        "Artefacts Windows",
        "Super-timeline (plaso)",
      ],
      practice:
        "Sur CyberDefenders, fais un challenge d'analyse mémoire avec Volatility 3 et produis une chronologie de l'attaque.",
      resources: [
        { label: "Volatility Foundation", url: "https://volatilityfoundation.org/", kind: "doc", free: true },
        { label: "Outils d'Eric Zimmerman", url: "https://ericzimmerman.github.io/", kind: "doc", free: true },
      ],
    },
    {
      id: "soc-malware",
      title: "Analyse de malware de base",
      level: "avance",
      hours: 10,
      summary: "Comprendre ce que fait un échantillon pour en extraire des détections.",
      objectives: [
        "Monter un environnement d'analyse isolé et sûr",
        "Mener une analyse statique (chaînes, imports, entropie, hash)",
        "Mener une analyse dynamique (procmon, trafic réseau, sandbox)",
        "Écrire une règle YARA",
      ],
      concepts: [
        "Lab isolé (VM, snapshots, réseau host-only)",
        "Format PE",
        "Analyse statique vs dynamique",
        "Packers et obfuscation",
        "Règles YARA",
        "Sandboxes (ANY.RUN, Triage)",
      ],
      practice:
        "Dans une VM isolée (REMnux ou FLARE-VM), analyse un échantillon pédagogique fourni par un challenge CyberDefenders, puis écris une règle YARA qui le détecte.",
      resources: [
        { label: "Documentation YARA", url: "https://yara.readthedocs.io/", kind: "doc", free: true },
        { label: "REMnux", url: "https://remnux.org/", kind: "lab", free: true },
      ],
    },
  ],
  certPath: [
    {
      title: "Ta cible : BTL1",
      note: "La preuve pratique la plus connue des recruteurs SOC. SAL1 si tu veux une progression plus guidée avant.",
      certIds: ["btl1", "thm-sal1"],
    },
    {
      title: "Compétence SIEM",
      note: "Choisis selon le SIEM le plus cité dans les offres qui t'intéressent.",
      certIds: ["sc-200", "splunk-user"],
    },
    {
      title: "Se démarquer",
      note: "Une seule, selon ton budget : CCD ou CDSA pour la pratique, OSDA pour la marque OffSec, CySA+ si un employeur la demande.",
      certIds: ["ccd", "htb-cdsa", "osda", "cysa-plus"],
    },
    {
      title: "Spécialisation N2 et N3",
      note: "GIAC selon ta spécialité, souvent financées par l'employeur (999 $ l'examen seul). BTL2 prolonge BTL1.",
      certIds: ["gcih", "gcfa", "gcia", "btl2", "grem"],
    },
  ],
};

const grc: Track = {
  id: "grc",
  title: "GRC – Gouvernance, risques, conformité",
  tagline: "Piloter la sécurité et la conformité",
  description:
    "ISO 27001, EBIOS Risk Manager, RGPD, NIS2, DORA, audit et continuité. Le parcours vers les métiers de consultant GRC, d'auditeur et, à terme, de RSSI, avec une forte orientation vers le marché français.",
  jobs: ["Consultant GRC", "Auditeur sécurité", "Risk manager", "RSSI / adjoint RSSI", "Chargé de conformité"],
  prerequisite: "fondamentaux",
  modules: [
    {
      id: "grc-gouvernance",
      title: "Fondamentaux de la gouvernance",
      level: "debutant",
      hours: 5,
      summary: "Qui décide de quoi, et comment la sécurité s'organise dans une entreprise.",
      objectives: [
        "Distinguer gouvernance, management et opérations",
        "Décrire les rôles RSSI, DPO, DSI, comité de direction et propriétaires de risques",
        "Structurer une PSSI et ses documents d'application",
        "Faire la différence entre loi, réglementation, norme et bonne pratique",
      ],
      concepts: [
        "Gouvernance vs management",
        "RSSI, DPO, propriétaire de risque",
        "PSSI et politiques thématiques",
        "Pyramide documentaire",
        "Lois, normes et référentiels",
        "Appétence au risque",
      ],
      practice:
        "Rédige le sommaire d'une PSSI pour une PME fictive de 200 personnes, puis une politique de mots de passe d'une page conforme aux recommandations ANSSI.",
      resources: [
        { label: "ANSSI – Guide d'hygiène informatique", url: "https://cyber.gouv.fr/publications/guide-dhygiene-informatique", kind: "doc", free: true },
        { label: "ANSSI – Publications", url: "https://cyber.gouv.fr/publications", kind: "doc", free: true },
      ],
    },
    {
      id: "grc-reglementation",
      title: "Cadre réglementaire français et européen",
      level: "debutant",
      hours: 8,
      summary: "RGPD, NIS2, DORA, CRA, AI Act : savoir qui est concerné et ce qui est exigé.",
      objectives: [
        "Expliquer les principes et obligations clés du RGPD (registre, AIPD, notification sous 72 h)",
        "Décrire le périmètre de NIS2 (entités essentielles et importantes) et sa transposition en France",
        "Résumer DORA pour le secteur financier",
        "Situer le Cyber Resilience Act et l'AI Act",
      ],
      concepts: [
        "RGPD : bases légales, droits, AIPD",
        "Notification de violation (72 h)",
        "NIS2 : entités essentielles/importantes",
        "DORA",
        "Cyber Resilience Act",
        "AI Act",
        "LPM et OIV",
        "HDS et SecNumCloud",
      ],
      practice:
        "Pour trois organisations fictives (un hôpital, une fintech, un éditeur de logiciel), détermine quelles réglementations s'appliquent et justifie ta réponse.",
      resources: [
        { label: "CNIL – Le RGPD", url: "https://www.cnil.fr/fr/reglement-europeen-protection-donnees", kind: "doc", free: true },
        { label: "ANSSI – MonEspaceNIS2", url: "https://monespacenis2.cyber.gouv.fr/", kind: "doc", free: true },
      ],
    },
    {
      id: "grc-iso27001",
      title: "ISO/IEC 27001:2022 et le SMSI",
      level: "intermediaire",
      hours: 12,
      summary: "La norme de référence : construire et faire vivre un système de management de la sécurité.",
      objectives: [
        "Expliquer la structure de la norme (clauses 4 à 10) et le cycle PDCA",
        "Définir un périmètre de SMSI et ses parties intéressées",
        "Connaître les 93 mesures de l'annexe A (4 thèmes) et le rôle de l'ISO 27002",
        "Rédiger une déclaration d'applicabilité (DdA / SoA)",
      ],
      concepts: [
        "SMSI et PDCA",
        "Clauses 4 à 10",
        "Annexe A : 93 mesures en 4 thèmes",
        "ISO 27002:2022",
        "Déclaration d'applicabilité",
        "Indicateurs et revue de direction",
        "Amélioration continue et non-conformités",
      ],
      practice:
        "Pour une PME fictive, définis le périmètre du SMSI, puis rédige une déclaration d'applicabilité partielle (20 mesures) avec justification d'inclusion ou d'exclusion.",
      resources: [
        { label: "ISO – Présentation de l'ISO/IEC 27001", url: "https://www.iso.org/fr/standard/27001", kind: "doc", free: true },
        { label: "PECB – ressources ISO 27001", url: "https://pecb.com/fr/education-and-certification-for-individuals/iso-iec-27001", kind: "doc", free: true },
      ],
    },
    {
      id: "grc-risques",
      title: "Analyse de risques : ISO 27005 et EBIOS RM",
      level: "intermediaire",
      hours: 12,
      summary: "Identifier, évaluer et traiter les risques avec les méthodes utilisées en France.",
      objectives: [
        "Appliquer le processus d'ISO 27005 (identification, analyse, évaluation, traitement)",
        "Dérouler les 5 ateliers d'EBIOS Risk Manager",
        "Construire scénarios stratégiques et opérationnels",
        "Choisir une option de traitement et suivre le risque résiduel",
      ],
      concepts: [
        "ISO 27005",
        "Vraisemblance et gravité",
        "EBIOS RM : 5 ateliers",
        "Valeurs métier et biens supports",
        "Sources de risque et objectifs visés",
        "Écosystème et parties prenantes",
        "Traitement : réduire, transférer, éviter, accepter",
      ],
      practice:
        "Mène les ateliers 1 et 2 d'EBIOS RM pour une clinique fictive : valeurs métier, événements redoutés, couples source de risque / objectif visé.",
      resources: [
        { label: "ANSSI – La méthode EBIOS Risk Manager", url: "https://cyber.gouv.fr/la-methode-ebios-risk-manager", kind: "doc", free: true },
        { label: "Club EBIOS", url: "https://club-ebios.org/", kind: "doc", free: true },
      ],
    },
    {
      id: "grc-audit",
      title: "Audit et contrôle",
      level: "intermediaire",
      hours: 8,
      summary: "Vérifier qu'un dispositif de sécurité existe, fonctionne et est efficace.",
      objectives: [
        "Planifier un audit selon l'ISO 19011 (programme, plan, échantillonnage)",
        "Collecter des preuves d'audit (entretiens, documents, observations, tests)",
        "Formuler des constats : conformité, non-conformité majeure ou mineure, observation",
        "Distinguer audit organisationnel et audit technique (PASSI)",
      ],
      concepts: [
        "ISO 19011",
        "Audit interne vs audit de certification",
        "Preuves et échantillonnage",
        "Non-conformité majeure/mineure",
        "Rapport d'audit",
        "Qualification PASSI",
      ],
      practice:
        "À partir de la politique de mots de passe rédigée dans le module Gouvernance, prépare une grille d'audit de 10 points de contrôle et les preuves attendues pour chacun.",
      resources: [
        { label: "ANSSI – Prestataires d'audit qualifiés (PASSI)", url: "https://cyber.gouv.fr/produits-services-qualifies", kind: "doc", free: true },
      ],
    },
    {
      id: "grc-continuite",
      title: "Continuité d'activité et gestion de crise",
      level: "avance",
      hours: 8,
      summary: "Préparer l'entreprise à survivre à une cyberattaque majeure.",
      objectives: [
        "Réaliser un bilan d'impact sur l'activité (BIA)",
        "Définir RTO, RPO, DMIA et PDMA",
        "Distinguer PCA, PRA et PCI",
        "Organiser un exercice de crise cyber",
      ],
      concepts: [
        "BIA",
        "RTO, RPO, PDMA",
        "PCA, PRA, PCI",
        "ISO 22301",
        "Cellule de crise",
        "Sauvegardes 3-2-1 et hors ligne",
        "Exercices de crise",
      ],
      practice:
        "Rédige le scénario d'un exercice de crise ransomware d'une demi-journée, avec les injects et les décisions attendues.",
      resources: [
        { label: "ANSSI – Organiser un exercice de gestion de crise cyber", url: "https://cyber.gouv.fr/publications/organiser-un-exercice-de-gestion-de-crise-cyber", kind: "doc", free: true },
        { label: "ANSSI – Publications sur la gestion de crise", url: "https://cyber.gouv.fr/publications", kind: "doc", free: true },
      ],
    },
    {
      id: "grc-donnees",
      title: "Cycle de vie et effacement des données",
      level: "intermediaire",
      hours: 6,
      summary: "Classer, ne garder que le nécessaire, puis effacer de façon irréversible et le prouver.",
      objectives: [
        "Placer les mesures de sécurité à chaque étape du cycle de vie de la donnée",
        "Fixer des niveaux de classification et des durées de conservation",
        "Choisir entre Clear, Purge et Destroy selon le NIST SP 800-88",
        "Effacer correctement un disque dur, un SSD, un smartphone et des données dans le cloud",
        "Encadrer une destruction par un prestataire et en conserver la preuve",
      ],
      concepts: [
        "Cycle de vie de la donnée",
        "Classification et marquage",
        "Durées de conservation",
        "Supprimer n'est pas effacer",
        "NIST SP 800-88 : Clear, Purge, Destroy",
        "HDD, SSD et appareils mobiles",
        "Effacement cryptographique",
        "Destruction physique et certificat",
      ],
      practice:
        "Rédige la procédure de fin de vie du parc d'une PME (80 portables à SSD, 2 serveurs, 3 copieurs loués, des données sur AWS) : niveau d'effacement par support, outils, vérification, preuves conservées et clauses à prévoir avec le prestataire.",
      resources: [
        { label: "NIST SP 800-88 Rev. 2 – Guidelines for Media Sanitization", url: "https://csrc.nist.gov/pubs/sp/800/88/r2/final", kind: "doc", free: true },
        { label: "CNIL – Encadrer la maintenance et la destruction des données", url: "https://www.cnil.fr/fr/securite-encadrer-la-maintenance-et-la-destruction-des-donnees", kind: "doc", free: true },
      ],
    },
    {
      id: "grc-tiers",
      title: "Tiers, indicateurs et pilotage",
      level: "avance",
      hours: 6,
      summary: "Gérer le risque fournisseur et rendre compte à la direction.",
      objectives: [
        "Évaluer et suivre le risque lié aux fournisseurs et sous-traitants",
        "Intégrer des clauses de sécurité dans les contrats (PAS)",
        "Construire des indicateurs (KPI, KRI) pertinents",
        "Présenter un tableau de bord sécurité à un comité de direction",
      ],
      concepts: [
        "Risque tiers et supply chain",
        "Plan d'assurance sécurité (PAS)",
        "Questionnaires de sécurité",
        "KPI vs KRI",
        "Tableau de bord sécurité",
        "Reporting à la direction",
      ],
      practice:
        "Construis un tableau de bord de 8 indicateurs pour un comité de direction et rédige la note d'une page qui l'accompagne.",
      resources: [
        { label: "ANSSI – Guide « Maîtriser les risques de l'infogérance » (à chercher dans les publications)", url: "https://cyber.gouv.fr/publications", kind: "doc", free: true },
      ],
    },
  ],
  certPath: [
    {
      title: "Ta cible : ISO 27001 Lead Implementer",
      note: "Reconnue dans tous les pays qui appliquent la norme. Lead Auditor si tu vises l'audit. Certifie quand un financement est possible (stage, alternance, CPF, OPCO).",
      certIds: ["iso27001-li", "iso27001-la"],
    },
    {
      title: "Risques et continuité",
      note: "EBIOS RM pour la France (secteur public, défense, NIS 2), ISO 27005 pour l'international, ISO 22301 pour la résilience (DORA).",
      certIds: ["ebios-rm", "iso27005", "iso22301-li"],
    },
    {
      title: "Une spécialité qui différencie",
      note: "Protection des données (CIPP/E) ou gouvernance de l'IA (ISO 42001), selon le secteur visé.",
      certIds: ["cipp-e", "iso42001-li"],
    },
    {
      title: "Objectif de carrière (3 à 5 ans)",
      note: "CISA pour l'audit, CRISC pour le risque, CISM et CISSP pour piloter. L'examen se passe avant d'avoir toute l'expérience.",
      certIds: ["cisa", "crisc", "cism", "cissp"],
    },
  ],
};

const cloud: Track = {
  id: "cloud",
  title: "Sécurité du cloud",
  tagline: "Sécuriser AWS, Azure et Kubernetes",
  description:
    "Responsabilité partagée, IAM, réseau, chiffrement, journalisation et conteneurs. Ce parcours relie la technique (SOC, ingénierie) à la conformité (GRC).",
  jobs: ["Ingénieur sécurité cloud", "Analyste SOC cloud", "Consultant sécurité cloud", "DevSecOps"],
  prerequisite: "fondamentaux",
  modules: [
    {
      id: "cl-bases",
      title: "Fondamentaux du cloud et responsabilité partagée",
      level: "debutant",
      hours: 5,
      summary: "Comprendre ce que le fournisseur sécurise, et ce qui reste à ta charge.",
      objectives: [
        "Distinguer IaaS, PaaS, SaaS et les modèles de déploiement",
        "Appliquer le modèle de responsabilité partagée",
        "Identifier les risques propres au cloud (mauvaise configuration, identités, API)",
        "Connaître SecNumCloud et les enjeux de souveraineté",
      ],
      concepts: [
        "IaaS, PaaS, SaaS",
        "Cloud public, privé, hybride",
        "Responsabilité partagée",
        "Régions et zones de disponibilité",
        "Mauvaises configurations",
        "SecNumCloud",
      ],
      practice:
        "Crée un compte gratuit AWS ou Azure, active immédiatement le MFA sur le compte racine et configure une alerte de budget à 1 €.",
      resources: [
        { label: "AWS Skill Builder (cours gratuits)", url: "https://skillbuilder.aws/", kind: "cours", free: true },
        { label: "Microsoft Learn – SC-900", url: "https://learn.microsoft.com/fr-fr/credentials/certifications/security-compliance-and-identity-fundamentals/", kind: "cours", free: true },
        { label: "ANSSI – SecNumCloud", url: "https://cyber.gouv.fr/secnumcloud-pour-les-fournisseurs-de-services-cloud", kind: "doc", free: true },
      ],
    },
    {
      id: "cl-iam",
      title: "Identités et accès dans le cloud",
      level: "intermediaire",
      hours: 10,
      summary: "Dans le cloud, l'identité est le périmètre : la majorité des compromissions passent par l'IAM.",
      objectives: [
        "Lire et écrire une politique IAM AWS (Effect, Action, Resource, Condition)",
        "Expliquer Entra ID, les rôles RBAC Azure et l'accès conditionnel",
        "Appliquer le moindre privilège et supprimer les clés d'accès longues",
        "Détecter une élévation de privilèges IAM",
      ],
      concepts: [
        "Politiques IAM AWS",
        "Rôles et AssumeRole",
        "Entra ID et RBAC Azure",
        "Accès conditionnel",
        "Identités de charge de travail (workload identity)",
        "Clés d'accès et secrets",
        "Élévation de privilèges IAM",
      ],
      practice:
        "Fais les niveaux de flaws.cloud, puis écris une politique IAM qui autorise uniquement la lecture d'un bucket S3 précis depuis une adresse IP donnée.",
      resources: [
        { label: "flaws.cloud", url: "http://flaws.cloud/", kind: "lab", free: true },
        { label: "AWS – Bonnes pratiques IAM", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html", kind: "doc", free: true },
      ],
    },
    {
      id: "cl-reseau-donnees",
      title: "Réseau, données et secrets",
      level: "intermediaire",
      hours: 8,
      summary: "Cloisonner, chiffrer et protéger les données et les secrets.",
      objectives: [
        "Concevoir un VPC/VNet segmenté (sous-réseaux publics et privés)",
        "Utiliser security groups et NACL (ou NSG) correctement",
        "Chiffrer au repos et en transit avec KMS / Key Vault",
        "Gérer les secrets sans les écrire dans le code",
      ],
      concepts: [
        "VPC/VNet et sous-réseaux",
        "Security groups vs NACL",
        "Endpoints privés",
        "KMS, Key Vault, enveloppe de chiffrement",
        "Gestion des secrets",
        "Buckets publics et fuites de données",
      ],
      practice:
        "Déploie une architecture à deux niveaux (un serveur public, une base privée) et vérifie que la base est inaccessible depuis Internet.",
      resources: [
        { label: "AWS Well-Architected – pilier Sécurité", url: "https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/welcome.html", kind: "doc", free: true },
        { label: "flaws2.cloud", url: "http://flaws2.cloud/", kind: "lab", free: true },
      ],
    },
    {
      id: "cl-detection",
      title: "Journalisation et détection dans le cloud",
      level: "intermediaire",
      hours: 8,
      summary: "Voir ce qui se passe dans un compte cloud et réagir à une compromission.",
      objectives: [
        "Exploiter CloudTrail, les journaux d'activité Azure et les journaux Entra ID",
        "Comprendre GuardDuty, Defender for Cloud et Sentinel",
        "Détecter les scénarios classiques (clé volée, désactivation des logs, minage)",
        "Dérouler une réponse à incident cloud",
      ],
      concepts: [
        "CloudTrail",
        "Journaux d'activité et de connexion Azure/Entra",
        "GuardDuty",
        "Microsoft Defender for Cloud",
        "Microsoft Sentinel",
        "Réponse à incident cloud",
      ],
      practice:
        "Active CloudTrail dans un compte de test, crée puis supprime une clé d'accès, et retrouve ces deux événements dans les journaux.",
      resources: [
        { label: "AWS – Guide de réponse à incident", url: "https://docs.aws.amazon.com/security-ir/latest/userguide/introduction.html", kind: "doc", free: true },
        { label: "Microsoft Learn – Sentinel", url: "https://learn.microsoft.com/fr-fr/azure/sentinel/overview", kind: "doc", free: true },
      ],
    },
    {
      id: "cl-conteneurs",
      title: "Conteneurs et Kubernetes",
      level: "avance",
      hours: 10,
      summary: "Sécuriser images, clusters et chaîne d'approvisionnement logicielle.",
      objectives: [
        "Construire une image de conteneur minimale et l'analyser (Trivy)",
        "Comprendre le RBAC Kubernetes, les Pod Security Standards et les Network Policies",
        "Identifier les risques d'un conteneur privilégié",
        "Sécuriser la supply chain (signature d'images, SBOM)",
      ],
      concepts: [
        "Images, couches, registres",
        "Analyse de vulnérabilités d'images",
        "RBAC Kubernetes",
        "Pod Security Standards",
        "Network Policies",
        "Conteneurs privilégiés et évasion",
        "SBOM et signature (Sigstore)",
      ],
      practice:
        "Analyse une image publique avec Trivy, corrige le Dockerfile pour réduire les vulnérabilités, puis applique une Network Policy « deny all » dans un cluster local (kind ou minikube).",
      resources: [
        { label: "Kubernetes – Sécurité", url: "https://kubernetes.io/docs/concepts/security/", kind: "doc", free: true },
        { label: "Trivy", url: "https://trivy.dev/", kind: "doc", free: true },
      ],
    },
    {
      id: "cl-posture",
      title: "Posture, conformité et Infrastructure as Code",
      level: "avance",
      hours: 8,
      summary: "Mesurer et corriger la posture de sécurité à grande échelle.",
      objectives: [
        "Expliquer le CSPM et l'utiliser pour prioriser les corrections",
        "Appliquer les CIS Benchmarks cloud",
        "Analyser de l'Infrastructure as Code (Terraform) avant déploiement",
        "Relier les contrôles cloud à un référentiel (CSA CCM, ISO 27017)",
      ],
      concepts: [
        "CSPM et CNAPP",
        "CIS Benchmarks",
        "Terraform et IaC",
        "Analyse d'IaC (Checkov)",
        "Policy as code",
        "CSA Cloud Controls Matrix",
        "ISO 27017 et 27018",
      ],
      practice:
        "Lance Checkov sur un dépôt Terraform volontairement vulnérable, corrige 5 problèmes et explique pour chacun le risque évité.",
      resources: [
        { label: "CIS Benchmarks", url: "https://www.cisecurity.org/cis-benchmarks", kind: "doc", free: true },
        { label: "Checkov", url: "https://www.checkov.io/", kind: "doc", free: true },
        { label: "CSA – Cloud Controls Matrix", url: "https://cloudsecurityalliance.org/research/cloud-controls-matrix", kind: "doc", free: true },
      ],
    },
  ],
  certPath: [
    {
      title: "Découverte (facultatif)",
      note: "Une seule, selon le cloud visé.",
      certIds: ["sc-900", "aws-ccp"],
    },
    {
      title: "Ta cible : AWS Security Specialty",
      note: "AWS est le premier cloud mondial. SC-500 si les entreprises visées sont sur Azure, Google Cloud Security Engineer pour la tech et la data.",
      certIds: ["aws-security", "sc-500", "gcp-pcse"],
    },
    {
      title: "Conteneurs",
      note: "La sécurité Kubernetes, entièrement pratique (après la CKA).",
      certIds: ["cks"],
    },
    {
      title: "Pont GRC ↔ cloud",
      note: "Indépendante des fournisseurs, n'expire pas.",
      certIds: ["ccsk"],
    },
    {
      title: "Objectif de carrière",
      note: "Demande de l'expérience.",
      certIds: ["ccsp"],
    },
  ],
};

const appsec: Track = {
  id: "appsec",
  title: "Sécurité applicative et DevSecOps",
  tagline: "Construire des logiciels sûrs dès la conception",
  description:
    "Intégrer la sécurité au développement : exigences, modélisation des menaces, code sûr, tests automatisés, chaîne d'approvisionnement logicielle et API. Une spécialité défensive, complémentaire du cloud et de la GRC.",
  jobs: ["Ingénieur sécurité applicative (AppSec)", "Ingénieur DevSecOps", "Security champion", "Consultant sécurité du développement"],
  prerequisite: "fondamentaux",
  optional: true,
  modules: [
    {
      id: "as-ssdlc",
      title: "Le cycle de développement sécurisé",
      level: "debutant",
      hours: 6,
      summary: "Faire de la sécurité une étape de chaque sprint, pas un audit en fin de projet.",
      objectives: [
        "Intégrer la sécurité à chaque phase du développement (shift left)",
        "Évaluer et structurer une démarche avec OWASP SAMM et le NIST SSDF",
        "Définir des exigences de sécurité vérifiables avec l'OWASP ASVS",
        "Animer un réseau de security champions",
      ],
      concepts: [
        "Shift left et SSDLC",
        "OWASP SAMM",
        "NIST SSDF",
        "OWASP ASVS",
        "Security champions",
        "Critères de sécurité d'une user story",
      ],
      practice:
        "Évalue la maturité d'un projet que tu connais avec le questionnaire OWASP SAMM, puis choisis 10 exigences ASVS de niveau 1 pour une application web et transforme-les en critères d'acceptation.",
      resources: [
        { label: "OWASP SAMM", url: "https://owaspsamm.org/", kind: "doc", free: true },
        { label: "OWASP ASVS", url: "https://owasp.org/www-project-application-security-verification-standard/", kind: "doc", free: true },
        { label: "NIST SSDF (SP 800-218)", url: "https://csrc.nist.gov/projects/ssdf", kind: "doc", free: true },
      ],
    },
    {
      id: "as-menaces",
      title: "Modélisation des menaces",
      level: "intermediaire",
      hours: 6,
      summary: "Trouver les failles de conception sur un schéma, avant d'écrire la première ligne de code.",
      objectives: [
        "Dessiner un diagramme de flux de données avec ses frontières de confiance",
        "Identifier les menaces avec STRIDE",
        "Prioriser les menaces et choisir les contre-mesures",
        "Intégrer la modélisation aux revues de conception",
      ],
      concepts: [
        "Les quatre questions",
        "Diagramme de flux de données",
        "Frontières de confiance",
        "STRIDE",
        "Arbres d'attaque et cas d'abus",
        "Traitement des menaces",
      ],
      practice:
        "Modélise une application de prise de rendez-vous en ligne avec OWASP Threat Dragon : diagramme de flux, frontières de confiance, dix menaces STRIDE et leurs contre-mesures.",
      resources: [
        { label: "OWASP Threat Dragon", url: "https://www.threatdragon.com/", kind: "lab", free: true },
        { label: "Threat Modeling Manifesto", url: "https://www.threatmodelingmanifesto.org/", kind: "doc", free: true },
        { label: "OWASP – Threat Modeling Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html", kind: "doc", free: true },
      ],
    },
    {
      id: "as-code",
      title: "Code sûr et revue de code",
      level: "intermediaire",
      hours: 8,
      summary: "Reconnaître une faiblesse dans le code et savoir la corriger à la racine.",
      objectives: [
        "Reconnaître les faiblesses courantes du CWE Top 25 dans du code",
        "Appliquer les principes de codage sûr : validation, encodage, requêtes paramétrées",
        "Gérer correctement mots de passe, sessions et cryptographie dans le code",
        "Mener une revue de code orientée sécurité et rédiger ses constats",
      ],
      concepts: [
        "CWE Top 25",
        "Validation des entrées et encodage des sorties",
        "Requêtes paramétrées",
        "Mots de passe et sessions",
        "Cryptographie dans le code",
        "Erreurs et journalisation",
        "Revue de code sécurité",
      ],
      practice:
        "Fais la revue de sécurité d'un petit projet open source : cinq constats rédigés avec la ligne de code, la faiblesse CWE, le risque et la correction proposée.",
      resources: [
        { label: "OWASP Cheat Sheet Series", url: "https://cheatsheetseries.owasp.org/", kind: "doc", free: true },
        { label: "MITRE – CWE Top 25", url: "https://cwe.mitre.org/top25/", kind: "doc", free: true },
        { label: "OWASP – Secure Coding Practices", url: "https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/", kind: "doc", free: true },
      ],
    },
    {
      id: "as-tests",
      title: "Tests de sécurité automatisés",
      level: "intermediaire",
      hours: 8,
      summary: "Outiller la chaîne de développement sans noyer les équipes sous les alertes.",
      objectives: [
        "Distinguer SAST, DAST, SCA et la détection de secrets",
        "Intégrer ces outils dans une chaîne CI sans bloquer les équipes",
        "Trier les résultats et traiter les faux positifs",
        "Prioriser les vulnérabilités avec CVSS, EPSS et le catalogue KEV",
      ],
      concepts: [
        "SAST",
        "DAST",
        "SCA et dépendances",
        "Détection de secrets",
        "Intégration en CI/CD",
        "Triage et faux positifs",
        "CVSS, EPSS, KEV",
      ],
      practice:
        "Ajoute Semgrep, une analyse des dépendances et gitleaks à la CI d'un dépôt personnel ; trie les résultats et documente un faux positif.",
      resources: [
        { label: "Semgrep – documentation", url: "https://semgrep.dev/docs/", kind: "doc", free: true },
        { label: "ZAP", url: "https://www.zaproxy.org/", kind: "lab", free: true },
        { label: "FIRST – EPSS", url: "https://www.first.org/epss/", kind: "doc", free: true },
      ],
    },
    {
      id: "as-supply",
      title: "Chaîne d'approvisionnement et CI/CD",
      level: "avance",
      hours: 8,
      summary: "Protéger ce qui fabrique le logiciel : dépendances, pipelines et artefacts.",
      objectives: [
        "Expliquer les attaques sur les dépendances et les pipelines",
        "Durcir une chaîne CI/CD : permissions, secrets, actions épinglées",
        "Produire SBOM, signatures et provenance (SLSA)",
        "Organiser la mise à jour des dépendances",
      ],
      concepts: [
        "Attaques sur les dépendances",
        "Sécurité des pipelines CI/CD",
        "Secrets en CI/CD",
        "SBOM et VEX",
        "SLSA et provenance",
        "Mises à jour des dépendances",
      ],
      practice:
        "Durcis un workflow GitHub Actions : permissions minimales, actions épinglées par empreinte, fédération OIDC au lieu de secrets, et génération d'un SBOM. Mesure le résultat avec OpenSSF Scorecard.",
      resources: [
        { label: "SLSA", url: "https://slsa.dev/", kind: "doc", free: true },
        { label: "OpenSSF Scorecard", url: "https://scorecard.dev/", kind: "lab", free: true },
        { label: "OWASP Top 10 CI/CD Security Risks", url: "https://owasp.org/www-project-top-10-ci-cd-security-risks/", kind: "doc", free: true },
      ],
    },
    {
      id: "as-api",
      title: "Sécurité des API",
      level: "avance",
      hours: 8,
      summary: "Les API exposent directement les données : autorisation, jetons et inventaire.",
      objectives: [
        "Expliquer les risques de l'OWASP API Security Top 10",
        "Vérifier l'autorisation au niveau de chaque objet et de chaque propriété",
        "Mettre en œuvre OAuth 2.0 et OpenID Connect sans les pièges courants des JWT",
        "Protéger et inventorier les API : passerelle, quotas, validation de schéma",
      ],
      concepts: [
        "OWASP API Security Top 10",
        "BOLA et autorisation",
        "OAuth 2.0 et OpenID Connect",
        "JWT",
        "Limitation de débit",
        "Passerelle et validation de schéma",
        "Inventaire des API",
      ],
      practice:
        "Écris la spécification OpenAPI d'une petite API, active la validation de schéma et une vérification d'autorisation par objet, puis écris un test automatisé qui prouve qu'un utilisateur ne peut pas lire les données d'un autre.",
      resources: [
        { label: "OWASP API Security Top 10", url: "https://owasp.org/API-Security/", kind: "doc", free: true },
        { label: "RFC 9700 – Bonnes pratiques de sécurité OAuth 2.0", url: "https://datatracker.ietf.org/doc/html/rfc9700", kind: "doc", free: true },
        { label: "OWASP – REST Security Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html", kind: "doc", free: true },
      ],
    },
  ],
  certPath: [
    {
      title: "Premier pas outillé",
      note: "Peu chère et centrée sur des outils que beaucoup d'équipes utilisent déjà : analyse de code, secrets, dépendances.",
      certIds: ["gh-500"],
    },
    {
      title: "Ta cible : CSSLP",
      note: "La référence internationale du développement sécurisé. Passe l'examen tôt pour obtenir le statut Associate of ISC2, en attendant l'expérience requise.",
      certIds: ["csslp"],
    },
    {
      title: "Une preuve pratique",
      note: "Examens sur machine, appréciés des équipes techniques DevSecOps.",
      certIds: ["cdp", "cks"],
    },
    {
      title: "Objectif de carrière",
      note: "Souvent financée par l'employeur, avec la formation SANS associée.",
      certIds: ["gweb"],
    },
  ],
};

export const tracks: Track[] = [fondamentaux, soc, grc, cloud, appsec];

/** Parcours du tronc principal : plan, test de positionnement et totaux. Les spécialités complémentaires n'y entrent que si elles sont l'objectif choisi. */
export const coreTracks: Track[] = tracks.filter((t) => !t.optional);

export function getTrack(id: string): Track | undefined {
  return tracks.find((t) => t.id === id);
}

export function findModule(moduleId: string): { track: Track; module: Module } | undefined {
  for (const track of tracks) {
    const found = track.modules.find((m) => m.id === moduleId);
    if (found) return { track, module: found };
  }
  return undefined;
}

export const allModules = tracks.flatMap((t) => t.modules.map((m) => ({ track: t, module: m })));
