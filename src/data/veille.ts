import type { VeilleCategory } from "@/lib/types";

export interface VeilleSource {
  id: string;
  name: string;
  url: string;
  site: string;
  category: VeilleCategory;
  lang: "fr" | "en";
  description: string;
  /** Domaines dont on accepte de télécharger les articles pour l'explication IA (liste blanche anti-SSRF). */
  hosts: string[];
}

/** Flux vérifiés en octobre 2026. Tous gratuits et sans compte. */
export const VEILLE_SOURCES: VeilleSource[] = [
  {
    id: "certfr-alerte",
    name: "CERT-FR · Alertes",
    url: "https://www.cert.ssi.gouv.fr/alerte/feed/",
    site: "https://www.cert.ssi.gouv.fr/",
    category: "alerte",
    lang: "fr",
    description: "Vulnérabilités critiques exploitées ou imminentes : à traiter en priorité.",
    hosts: ["www.cert.ssi.gouv.fr"],
  },
  {
    id: "certfr-avis",
    name: "CERT-FR · Avis",
    url: "https://www.cert.ssi.gouv.fr/avis/feed/",
    site: "https://www.cert.ssi.gouv.fr/",
    category: "vuln",
    lang: "fr",
    description: "Bulletins de vulnérabilités et correctifs publiés par les éditeurs.",
    hosts: ["www.cert.ssi.gouv.fr"],
  },
  {
    id: "certfr-actu",
    name: "CERT-FR · Actualités",
    url: "https://www.cert.ssi.gouv.fr/actualite/feed/",
    site: "https://www.cert.ssi.gouv.fr/",
    category: "actu",
    lang: "fr",
    description: "Bulletins d'actualité et synthèses de la menace de l'agence nationale.",
    hosts: ["www.cert.ssi.gouv.fr"],
  },
  {
    id: "cnil",
    name: "CNIL",
    url: "https://www.cnil.fr/fr/rss.xml",
    site: "https://www.cnil.fr/",
    category: "reglementaire",
    lang: "fr",
    description: "RGPD, sanctions et recommandations de l'autorité française de protection des données.",
    hosts: ["www.cnil.fr"],
  },
  {
    id: "zataz",
    name: "ZATAZ",
    url: "https://www.zataz.com/feed/",
    site: "https://www.zataz.com/",
    category: "actu",
    lang: "fr",
    description: "Actualité cyber française : fuites de données, cybercriminalité, enquêtes.",
    hosts: ["www.zataz.com"],
  },
  {
    id: "lmi",
    name: "Le Monde Informatique · Sécurité",
    url: "https://www.lemondeinformatique.fr/flux-rss/thematique/securite/rss.xml",
    site: "https://www.lemondeinformatique.fr/",
    category: "actu",
    lang: "fr",
    description: "Actualité sécurité côté entreprises et DSI.",
    hosts: ["www.lemondeinformatique.fr"],
  },
  {
    id: "welivesecurity",
    name: "WeLiveSecurity (ESET)",
    url: "https://www.welivesecurity.com/fr/rss/feed/",
    site: "https://www.welivesecurity.com/fr/",
    category: "recherche",
    lang: "fr",
    description: "Recherche sur les menaces et les campagnes de malwares, en français.",
    hosts: ["www.welivesecurity.com"],
  },
  {
    id: "thehackernews",
    name: "The Hacker News",
    url: "https://feeds.feedburner.com/TheHackersNews",
    site: "https://thehackernews.com/",
    category: "actu",
    lang: "en",
    description: "Actualité internationale : vulnérabilités, campagnes, outils.",
    hosts: ["thehackernews.com"],
  },
  {
    id: "bleeping",
    name: "BleepingComputer",
    url: "https://www.bleepingcomputer.com/feed/",
    site: "https://www.bleepingcomputer.com/",
    category: "actu",
    lang: "en",
    description: "Rançongiciels, fuites de données et incidents, souvent en premier.",
    hosts: ["www.bleepingcomputer.com"],
  },
  {
    id: "sans-isc",
    name: "SANS Internet Storm Center",
    url: "https://isc.sans.edu/rssfeed_full.xml",
    site: "https://isc.sans.edu/",
    category: "recherche",
    lang: "en",
    description: "Journaux techniques de handlers : analyses de trafic, de logs et de malwares. Excellent pour le SOC.",
    hosts: ["isc.sans.edu"],
  },
  {
    id: "krebs",
    name: "Krebs on Security",
    url: "https://krebsonsecurity.com/feed/",
    site: "https://krebsonsecurity.com/",
    category: "actu",
    lang: "en",
    description: "Enquêtes approfondies sur la cybercriminalité.",
    hosts: ["krebsonsecurity.com"],
  },
  {
    id: "project-zero",
    name: "Google Project Zero",
    url: "https://googleprojectzero.blogspot.com/feeds/posts/default",
    site: "https://googleprojectzero.blogspot.com/",
    category: "recherche",
    lang: "en",
    description: "Recherche de vulnérabilités de très haut niveau.",
    hosts: ["googleprojectzero.blogspot.com"],
  },
];

export const KEV_URL = "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json";

export const CATEGORY_LABEL: Record<VeilleCategory, string> = {
  alerte: "Alerte",
  vuln: "Vulnérabilité",
  actu: "Actualité",
  recherche: "Recherche",
  reglementaire: "Réglementaire",
};

/**
 * Règles qui relient une actualité aux modules concernés, appliquées au titre et au résumé.
 * C'est ce qui transforme la veille en exercice : chaque article renvoie à la théorie à revoir.
 */
export const MODULE_RULES: { moduleId: string; pattern: RegExp }[] = [
  { moduleId: "fd-reseau", pattern: /\b(bgp|routeur|router|vpn|pare-feu|firewall|ddos|fortigate|palo alto)\b/i },
  { moduleId: "fd-protocoles", pattern: /\b(tls|ssl|dns|smtp|http\/[23])\b/i },
  { moduleId: "fd-linux", pattern: /\b(linux|kernel|noyau|ubuntu|debian|red hat|sudo|openssh|glibc)\b/i },
  { moduleId: "fd-veille", pattern: /\b(cve-\d{4}-\d+|kev|cvss|epss)\b/i },
  { moduleId: "fd-windows-ad", pattern: /(active directory|kerberos|ntlm|windows server|contrôleur de domaine|domain controller|\bgpo\b)/i },
  { moduleId: "fd-crypto", pattern: /(cryptograph|chiffrement|encryption|post-quantique|post-quantum|certificat|certificate|\bpki\b|openssl)/i },
  { moduleId: "fd-web", pattern: /(injection sql|sql injection|\bxss\b|csrf|ssrf|wordpress|\bplugin\b|owasp|\bphp\b|apache|nginx|tomcat|web app)/i },
  { moduleId: "fd-iam", pattern: /(\bmfa\b|\b2fa\b|authentification|authentication|oauth|\bsso\b|okta|identit|passkey|mot de passe|password|credential)/i },
  { moduleId: "fd-menaces", pattern: /(zero-day|0-day|vulnérabilit|vulnerabilit|exploit|mitre att&ck)/i },
  { moduleId: "fd-python", pattern: /(python|pypi|\bnpm\b|package malveillant|malicious package)/i },
  { moduleId: "soc-phishing", pattern: /(phishing|hameçonnage|hameconnage|smishing|quishing|fraude au président|\bbec\b|usurpation)/i },
  { moduleId: "soc-logs", pattern: /(journalisation|logging|sysmon|event log|journaux)/i },
  { moduleId: "soc-siem", pattern: /(\bsiem\b|splunk|sentinel|elastic|sigma|règle de détection|detection rule)/i },
  { moduleId: "soc-reseau", pattern: /(command and control|\bc2\b|botnet|exfiltrat|trafic|traffic|suricata|zeek|pcap)/i },
  { moduleId: "soc-cti", pattern: /(\bapt\s?\d*\b|threat actor|acteur malveillant|groupe d'attaquants|lazarus|sandworm|turla|espionnage|espionage|state-sponsored|étatique)/i },
  { moduleId: "soc-edr", pattern: /(\bedr\b|endpoint|lolbin|persistance|persistence|living off the land|infostealer|stealer)/i },
  { moduleId: "soc-forensic", pattern: /(forensi|investigation|réponse à incident|incident response|post-mortem)/i },
  { moduleId: "soc-malware", pattern: /(malware|maliciel|ransomware|rançongiciel|trojan|cheval de troie|backdoor|porte dérobée|rootkit|wiper|loader|lockbit|akira|qilin)/i },
  { moduleId: "grc-reglementation", pattern: /(rgpd|gdpr|nis ?2|\bdora\b|cyber resilience act|ai act|cnil|sanction|amende|\bfine\b|directive|règlement)/i },
  { moduleId: "grc-gouvernance", pattern: /(\brssi\b|\bciso\b|gouvernance|governance|politique de sécurité)/i },
  { moduleId: "grc-iso27001", pattern: /(iso ?27001|iso ?27002|\bsmsi\b|\bisms\b)/i },
  { moduleId: "grc-risques", pattern: /(ebios|analyse de risque|risk assessment|gestion des risques|risk management)/i },
  { moduleId: "grc-audit", pattern: /(\baudit|pentest|test d'intrusion|bug bounty|\bpassi\b)/i },
  { moduleId: "grc-continuite", pattern: /(continuité|business continuity|sauvegarde|backup|gestion de crise|crisis|disaster recovery|panne|outage)/i },
  { moduleId: "grc-tiers", pattern: /(sous-traitant|prestataire|supply chain|chaîne d'approvisionnement|third-party|fournisseur)/i },
  { moduleId: "grc-donnees", pattern: /(effacement sécurisé|secure eras|(media|data) sanitization|destruction des données|data destruction|mise au rebut|durée de conservation|data retention|disques? revendus?|crypto-shredding)/i },
  { moduleId: "cl-bases", pattern: /(\bcloud\b|\bsaas\b|secnumcloud|souveraineté)/i },
  { moduleId: "cl-iam", pattern: /(\biam\b|entra|azure ad|access key|clé d'accès|access token|jeton d'accès)/i },
  { moduleId: "cl-reseau-donnees", pattern: /(bucket|\bs3\b|blob storage|fuite de données|data leak|data breach|base de données exposée|exposed database)/i },
  { moduleId: "cl-detection", pattern: /(cloudtrail|guardduty|defender for cloud)/i },
  { moduleId: "cl-conteneurs", pattern: /(docker|kubernetes|\bk8s\b|conteneur|container|helm)/i },
  { moduleId: "cl-posture", pattern: /(misconfigur|mauvaise configuration|terraform|\biac\b|cspm|cis benchmark)/i },
  { moduleId: "as-ssdlc", pattern: /(secure by design|sécurisé dès la conception|devsecops|\bssdlc\b|\bssdf\b|\bsamm\b)/i },
  { moduleId: "as-menaces", pattern: /(threat model|modélisation des menaces|\bstride\b)/i },
  { moduleId: "as-code", pattern: /(secure coding|codage sécurisé|code review|revue de code|\bcwe\b|memory safety|sûreté mémoire)/i },
  { moduleId: "as-tests", pattern: /(\bsast\b|\bdast\b|semgrep|codeql|sonarqube|dependabot|secret scanning)/i },
  { moduleId: "as-supply", pattern: /(dependency confusion|typosquat|github actions|ci\/cd|pipeline|\bsbom\b|\bslsa\b|xz utils|open source package|paquet open source)/i },
  { moduleId: "as-api", pattern: /(\bapi\b|graphql|\bjwt\b|\bbola\b|\bidor\b)/i },
];

export const VEILLE_METHOD: { title: string; text: string }[] = [
  {
    title: "15 minutes par jour, pas plus",
    text: "Commence toujours par les alertes CERT-FR et les nouvelles entrées du catalogue KEV : ce sont les vulnérabilités réellement exploitées. Ensuite seulement, l'actualité.",
  },
  {
    title: "Remonter à la source primaire",
    text: "Un article de presse résume souvent un bulletin d'éditeur, un avis CERT ou un rapport de chercheur. Va lire l'original avant de relayer une information.",
  },
  {
    title: "Une question à chaque article",
    text: "« Est-ce que ça me concerne, et que ferait mon équipe ? » Si tu ne sais pas répondre, ouvre le module lié : c'est le meilleur moyen d'ancrer la théorie.",
  },
  {
    title: "Restituer",
    text: "Une veille non partagée ne sert à rien. Rédige chaque semaine une note de 5 points : ce qui s'est passé, qui est concerné, quoi faire. C'est aussi une excellente preuve de compétence en entretien.",
  },
];
