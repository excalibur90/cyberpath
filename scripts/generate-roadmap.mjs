// Génère ROADMAP.md à partir des données de l'application (parcours, modules, labs, certifications).
// Usage : npm run docs:roadmap            (écrit le fichier)
//         npm run docs:roadmap -- --check (échoue si le fichier n'est pas à jour, utilisé par la CI)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const jiti = createJiti(import.meta.url, { alias: { "@": path.join(root, "src") } });
const load = (file) => jiti.import(path.join(root, "src", "data", file));

const { tracks } = await load("tracks.ts");
const { labs } = await load("labs.ts");
const { exams } = await load("exams.ts");
const { certifications, flagships, PRICES_CHECKED_ON } = await load("certifications.ts");
const { staticQuestions } = await load("questions.ts");
const { staticOpen, staticCards } = await load("extras.ts");

const LEVEL = { debutant: "Débutant", intermediaire: "Intermédiaire", avance: "Avancé" };
const KIND = { cours: "cours", lab: "lab", doc: "doc", video: "vidéo" };
const cert = (id) => certifications.find((c) => c.id === id);
const lessonPath = (id) => `src/content/lessons/${id}.md`;
const hasLesson = (id) => fs.existsSync(path.join(root, lessonPath(id)));
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
/** Ancre GitHub d'un titre : minuscules, sans ponctuation, espaces remplacés par des tirets. */
const anchor = (title) =>
  title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s/g, "-");
const certLabel = (id, withPrice = true) => {
  const c = cert(id);
  if (!c) return id;
  return withPrice ? `[${c.name}](${c.url}) – ${c.priceDisplay}` : `[${c.name}](${c.url})`;
};

const core = tracks.filter((t) => !t.optional);
const allModules = tracks.flatMap((t) => t.modules);
const stats = {
  modules: allModules.length,
  hours: sum(allModules.map((m) => m.hours)),
  coreHours: sum(core.flatMap((t) => t.modules).map((m) => m.hours)),
  lessons: allModules.filter((m) => hasLesson(m.id)).length,
  // Les questions du test de positionnement (« s-d-… ») font aussi partie des banques des modules.
  qcm: staticQuestions.length,
  open: sum(Object.values(staticOpen).map((o) => o.length)),
  cards: sum(Object.values(staticCards).map((c) => c.length)),
};

const out = [];
const w = (s = "") => out.push(s);

w("<!-- Fichier généré par `npm run docs:roadmap` à partir de src/data : ne pas modifier à la main. -->");
w();
w("# Feuille de route CyberPath");
w();
w(
  `De zéro jusqu'au niveau attendu en entreprise : ${tracks.length} parcours, ${stats.modules} modules, environ ${stats.hours} heures de travail. ` +
    `Chaque module renvoie vers sa leçon complète, lisible directement sur GitHub, sans rien installer.`,
);
w();
w("> [!TIP]");
w("> **Comment utiliser cette page.** Commence toujours par les **Fondamentaux**, puis choisis **une** spécialité selon le métier visé.");
w("> Pour chaque module : lis la leçon, vérifie que tu sais faire chaque objectif, fais l'exercice pratique, puis passe au suivant.");
w("> Pour suivre ta progression, fais un *fork* du dépôt et coche les objectifs dans ta copie, ou installe l'application (quiz, révision espacée, labs corrigés).");
w();
w("## Vue d'ensemble");
w();
w("```mermaid");
w("flowchart LR");
const fd = tracks.find((t) => t.id === "fondamentaux");
const hoursOf = (t) => sum(t.modules.map((m) => m.hours));
w(`    FD["${fd.title}<br/>${fd.modules.length} modules · ${hoursOf(fd)} h"]`);
for (const t of tracks.filter((x) => x.id !== fd.id)) {
  w(`    ${t.id}["${t.title.replace(/"/g, "'")}<br/>${t.modules.length} modules · ${hoursOf(t)} h"]`);
  w(`    FD ${t.optional ? "-.->" : "-->"} ${t.id}`);
}
w("```");
w();
w("| Parcours | Modules | Durée | Métiers visés | Certification cible |");
w("|---|---|---|---|---|");
for (const t of tracks) {
  const f = flagships.find((x) => x.trackId === t.id);
  w(
    `| [${t.title}](#${anchor(t.title)})${t.optional ? " *(spécialité complémentaire)*" : ""} | ${t.modules.length} | ${hoursOf(t)} h | ${t.jobs.join(", ")} | ${f ? certLabel(f.certId, false) : "–"} |`,
  );
}
w();
w(
  `Les prix des certifications ont été relevés en ${PRICES_CHECKED_ON} : vérifie-les toujours sur le site officiel avant d'acheter.`,
);
w();
const specs = tracks.filter((t) => t.id !== fd.id).map((t) => hoursOf(fd) + hoursOf(t));
const months = (hours) => Math.round(hours / 5 / 4.33);
w("## Par où commencer selon ta situation");
w();
w("| Ta situation | Conseil |");
w("|---|---|");
w(
  "| **Licence, BUT, BTS** | Suis les Fondamentaux dans l'ordre, sans en sauter : ils couvrent ce que les cours survolent souvent (réseau, Linux, Windows et Active Directory). Vise Security+ ou ISC2 CC en fin de parcours, puis choisis une spécialité pour ton stage. |",
);
w(
  "| **Master, école d'ingénieur** | Passe le test de positionnement de l'application (ou parcours les objectifs ci-dessous) : valide rapidement ce que tu sais déjà et concentre-toi sur ta spécialité et ses labs. |",
);
w(
  "| **Reconversion, autodidacte** | Compte 5 à 8 heures par semaine. Les Fondamentaux d'abord, puis le parcours SOC, le plus accessible pour un premier poste. |",
);
w(
  "| **Déjà en poste (dev, admin, technicien)** | Survole les Fondamentaux pour combler les trous, puis va directement à la spécialité proche de ton métier : AppSec pour un développeur, Cloud ou SOC pour un administrateur. |",
);
w();
w(
  `Durée totale : environ ${hoursOf(fd)} h pour les Fondamentaux, puis ${core
    .filter((t) => t.id !== fd.id)
    .map((t) => `${hoursOf(t)} h (${t.title})`)
    .join(", ")} ou ${tracks
    .filter((t) => t.optional)
    .map((t) => `${hoursOf(t)} h (${t.title})`)
    .join(", ")}. À 5 heures par semaine, les Fondamentaux et une spécialité prennent ${months(Math.min(...specs))} à ${months(Math.max(...specs))} mois.`,
);
w();

for (const t of tracks) {
  w(`## ${t.title}`);
  w();
  w(`*${t.tagline}.* ${t.description}`);
  w();
  w(`**Métiers :** ${t.jobs.join(", ")}.`);
  if (t.prerequisite) w(`**Prérequis :** ${tracks.find((x) => x.id === t.prerequisite)?.title ?? t.prerequisite}.`);
  w();
  w("| # | Module | Niveau | Durée | Lab dans l'application |");
  w("|---|---|---|---|---|");
  t.modules.forEach((m, i) => {
    const ml = labs.filter((l) => l.moduleId === m.id);
    const title = hasLesson(m.id) ? `[${m.title}](${lessonPath(m.id)})` : m.title;
    w(`| ${i + 1} | ${title} | ${LEVEL[m.level]} | ${m.hours} h | ${ml.map((l) => l.title).join(" ; ") || "–"} |`);
  });
  w();
  for (const m of t.modules) {
    w("<details>");
    w(`<summary><strong>${m.title}</strong> · ${LEVEL[m.level]} · ${m.hours} h</summary>`);
    w();
    w(m.summary);
    w();
    if (hasLesson(m.id)) w(`📖 **Leçon :** [${lessonPath(m.id)}](${lessonPath(m.id)})`);
    w();
    w("**Objectifs : à la fin, tu sais…**");
    w();
    for (const o of m.objectives) w(`- [ ] ${o}`);
    w();
    w(`**Notions clés :** ${m.concepts.join(" · ")}`);
    w();
    w(`**Exercice pratique :** ${m.practice}`);
    w();
    if (m.resources.length) {
      w("**Ressources :**");
      w();
      for (const r of m.resources) w(`- [${r.label}](${r.url}) · ${KIND[r.kind] ?? r.kind}${r.free ? ", gratuit" : ""}`);
      w();
    }
    w("</details>");
    w();
  }
  if (t.certPath.length) {
    w(`### Certifications conseillées · ${t.title}`);
    w();
    t.certPath.forEach((step, i) => {
      w(`${i + 1}. **${step.title}** : ${step.certIds.map((id) => certLabel(id)).join(" · ")}  `);
      w(`   ${step.note}`);
    });
    w();
  }
}

w("## Labs interactifs");
w();
w(
  `${labs.length} exercices sur des données réalistes (journaux, en-têtes, politiques, code), corrigés automatiquement dans l'application. Toutes les données sont fictives.`,
);
w();
w("| Lab | Parcours | Niveau | Durée |");
w("|---|---|---|---|");
// Dans l'ordre des parcours et des modules, plutôt que dans l'ordre de rédaction.
const order = allModules.map((m) => m.id);
for (const l of [...labs].sort((a, b) => order.indexOf(a.moduleId) - order.indexOf(b.moduleId))) {
  const t = tracks.find((x) => x.modules.some((m) => m.id === l.moduleId));
  w(`| ${l.title} | ${t?.title ?? "–"} | ${LEVEL[l.level]} | ${l.minutes} min |`);
}
w();
w("## Examens blancs");
w();
w("Chronométrés, avec des domaines pondérés comme l'examen officiel et un score par domaine :");
w();
w(exams.map((e) => cert(e.certId)?.name ?? e.certId).join(" · "));
w();
w("## En chiffres");
w();
w("| Leçons | QCM | Questions ouvertes | Cartes de révision | Labs | Examens blancs | Certifications analysées |");
w("|---|---|---|---|---|---|---|");
w(`| ${stats.lessons} | ${stats.qcm} | ${stats.open} | ${stats.cards} | ${labs.length} | ${exams.length} | ${certifications.length} |`);
w();
w("---");
w();
w(
  "Une erreur, une notion manquante, une ressource à ajouter ? Ouvre une [issue](https://github.com/excalibur90/cyberpath/issues/new/choose) ou lis le [guide de contribution](CONTRIBUTING.md). " +
    "Ce contenu est sous licence [CC BY-NC-SA 4.0](LICENSE-CONTENT.md).",
);

const text = out.join("\n") + "\n";
const target = path.join(root, "ROADMAP.md");
if (process.argv.includes("--check")) {
  const current = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : "";
  if (current !== text) {
    console.error("ROADMAP.md n'est pas à jour : lance « npm run docs:roadmap » et commite le résultat.");
    process.exit(1);
  }
  console.log("ROADMAP.md est à jour.");
} else {
  fs.writeFileSync(target, text);
  console.log(`ROADMAP.md écrit : ${tracks.length} parcours, ${stats.modules} modules, ${stats.hours} h.`);
}
