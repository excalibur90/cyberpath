import type { ExamDef } from "@/lib/types";

/**
 * Examens blancs : format et domaines inspirés des programmes officiels (répartition indicative),
 * avec des questions tirées des modules CyberPath correspondants. Ce ne sont pas les questions réelles.
 */
export const exams: ExamDef[] = [
  {
    certId: "security-plus",
    officialQuestions: 90,
    officialMinutes: 90,
    passPercent: 80,
    domains: [
      { name: "Concepts généraux de sécurité", weight: 12, modules: ["fd-menaces", "fd-crypto", "fd-iam"] },
      { name: "Menaces, vulnérabilités et mesures", weight: 22, modules: ["fd-web", "soc-phishing", "soc-malware", "fd-veille"] },
      { name: "Architecture de sécurité", weight: 18, modules: ["fd-reseau", "fd-protocoles", "cl-bases", "cl-reseau-donnees"] },
      { name: "Opérations de sécurité", weight: 28, modules: ["soc-logs", "soc-siem", "soc-role", "soc-edr", "fd-windows-ad", "fd-linux", "grc-donnees"] },
      { name: "Gestion et supervision du programme", weight: 20, modules: ["grc-gouvernance", "grc-risques", "grc-reglementation", "grc-audit", "grc-tiers"] },
    ],
  },
  {
    certId: "isc2-cc",
    officialQuestions: 100,
    officialMinutes: 120,
    passPercent: 70,
    domains: [
      { name: "Principes de sécurité", weight: 26, modules: ["grc-gouvernance", "fd-menaces", "grc-risques"] },
      { name: "Continuité et réponse à incident", weight: 10, modules: ["grc-continuite", "soc-role"] },
      { name: "Contrôles d'accès", weight: 22, modules: ["fd-iam", "cl-iam", "fd-windows-ad"] },
      { name: "Sécurité des réseaux", weight: 24, modules: ["fd-reseau", "fd-protocoles", "soc-reseau"] },
      { name: "Opérations de sécurité", weight: 18, modules: ["fd-crypto", "soc-logs", "grc-tiers", "grc-donnees"] },
    ],
  },
  {
    certId: "cysa-plus",
    officialQuestions: 85,
    officialMinutes: 165,
    passPercent: 80,
    domains: [
      { name: "Opérations de sécurité", weight: 33, modules: ["soc-logs", "soc-siem", "soc-edr", "soc-cti", "soc-reseau"] },
      { name: "Gestion des vulnérabilités", weight: 30, modules: ["fd-menaces", "fd-veille", "fd-web", "cl-posture"] },
      { name: "Réponse aux incidents", weight: 20, modules: ["soc-role", "soc-forensic", "soc-malware"] },
      { name: "Reporting et communication", weight: 17, modules: ["grc-tiers", "soc-phishing"] },
    ],
  },
  {
    certId: "sc-200",
    officialQuestions: 50,
    officialMinutes: 100,
    passPercent: 70,
    domains: [
      { name: "Gérer un environnement d'opérations de sécurité", weight: 25, modules: ["soc-role", "soc-logs"] },
      { name: "Configurer protections et détections", weight: 30, modules: ["soc-siem", "cl-detection"] },
      { name: "Gérer la réponse aux incidents", weight: 30, modules: ["soc-edr", "soc-forensic", "soc-phishing"] },
      { name: "Chasser les menaces", weight: 15, modules: ["soc-cti", "soc-reseau"] },
    ],
  },
  {
    certId: "iso27001-li",
    officialQuestions: 60,
    officialMinutes: 150,
    passPercent: 70,
    domains: [
      { name: "Principes et exigences du SMSI", weight: 35, modules: ["grc-iso27001", "grc-gouvernance"] },
      { name: "Appréciation et traitement des risques", weight: 25, modules: ["grc-risques"] },
      { name: "Mesures de sécurité et continuité", weight: 20, modules: ["grc-continuite", "grc-tiers", "grc-donnees"] },
      { name: "Surveillance, audit et amélioration", weight: 20, modules: ["grc-audit", "grc-reglementation"] },
    ],
  },
  {
    certId: "ebios-rm",
    officialQuestions: 40,
    officialMinutes: 90,
    passPercent: 70,
    domains: [
      { name: "Méthode EBIOS RM et ateliers", weight: 50, modules: ["grc-risques"] },
      { name: "Gouvernance et cadre", weight: 30, modules: ["grc-gouvernance", "grc-reglementation"] },
      { name: "Écosystème et mesures", weight: 20, modules: ["grc-tiers", "grc-continuite"] },
    ],
  },
  {
    certId: "cissp",
    officialQuestions: 125,
    officialMinutes: 180,
    passPercent: 70,
    domains: [
      { name: "Sécurité et gestion des risques", weight: 16, modules: ["grc-gouvernance", "grc-risques", "grc-reglementation"] },
      { name: "Sécurité des actifs", weight: 10, modules: ["grc-donnees", "cl-reseau-donnees", "grc-tiers"] },
      { name: "Architecture et ingénierie", weight: 13, modules: ["fd-crypto", "cl-bases", "fd-menaces"] },
      { name: "Sécurité des réseaux", weight: 13, modules: ["fd-reseau", "fd-protocoles"] },
      { name: "Gestion des identités et des accès", weight: 13, modules: ["fd-iam", "fd-windows-ad", "cl-iam"] },
      { name: "Évaluation et tests", weight: 12, modules: ["grc-audit", "fd-veille"] },
      { name: "Opérations de sécurité", weight: 13, modules: ["soc-role", "soc-forensic", "grc-continuite"] },
      { name: "Sécurité du développement", weight: 10, modules: ["fd-web", "fd-python"] },
    ],
  },
  {
    certId: "sc-900",
    officialQuestions: 45,
    officialMinutes: 45,
    passPercent: 70,
    domains: [
      { name: "Concepts de sécurité, conformité et identité", weight: 15, modules: ["cl-bases", "fd-menaces"] },
      { name: "Solutions d'identité (Entra ID)", weight: 30, modules: ["fd-iam", "cl-iam"] },
      { name: "Solutions de sécurité", weight: 35, modules: ["cl-detection", "cl-posture"] },
      { name: "Solutions de conformité", weight: 20, modules: ["grc-reglementation"] },
    ],
  },
  {
    certId: "aws-security",
    officialQuestions: 65,
    officialMinutes: 170,
    passPercent: 75,
    domains: [
      { name: "Détection des menaces et réponse", weight: 14, modules: ["cl-detection"] },
      { name: "Journalisation et surveillance", weight: 18, modules: ["cl-detection", "soc-logs"] },
      { name: "Sécurité de l'infrastructure", weight: 20, modules: ["cl-reseau-donnees", "cl-conteneurs"] },
      { name: "Gestion des identités et des accès", weight: 16, modules: ["cl-iam"] },
      { name: "Protection des données", weight: 18, modules: ["cl-reseau-donnees", "fd-crypto"] },
      { name: "Gouvernance et conformité", weight: 14, modules: ["cl-posture", "cl-bases"] },
    ],
  },
  {
    certId: "ccsk",
    officialQuestions: 60,
    officialMinutes: 120,
    passPercent: 80,
    domains: [
      { name: "Concepts et architecture du cloud", weight: 20, modules: ["cl-bases"] },
      { name: "Gouvernance, risques et conformité", weight: 25, modules: ["grc-risques", "grc-reglementation", "cl-posture"] },
      { name: "Identités et données", weight: 25, modules: ["cl-iam", "cl-reseau-donnees", "grc-donnees"] },
      { name: "Sécurité des charges et opérations", weight: 30, modules: ["cl-conteneurs", "cl-detection"] },
    ],
  },
  {
    certId: "csslp",
    officialQuestions: 125,
    officialMinutes: 180,
    passPercent: 70,
    domains: [
      { name: "Concepts du logiciel sécurisé", weight: 10, modules: ["as-ssdlc", "fd-crypto", "fd-iam"] },
      { name: "Gestion du cycle de vie sécurisé", weight: 14, modules: ["as-ssdlc", "grc-gouvernance"] },
      { name: "Exigences de sécurité", weight: 14, modules: ["as-ssdlc", "grc-reglementation"] },
      { name: "Architecture et conception", weight: 15, modules: ["as-menaces", "as-api"] },
      { name: "Implémentation sécurisée", weight: 14, modules: ["as-code", "fd-web"] },
      { name: "Tests de sécurité", weight: 14, modules: ["as-tests"] },
      { name: "Déploiement, exploitation et maintenance", weight: 11, modules: ["as-supply", "cl-conteneurs", "fd-veille"] },
      { name: "Chaîne d'approvisionnement logicielle", weight: 8, modules: ["as-supply", "grc-tiers"] },
    ],
  },
];

export const getExam = (certId: string) => exams.find((e) => e.certId === certId);
