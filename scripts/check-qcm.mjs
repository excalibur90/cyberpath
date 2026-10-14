// Vérifie que la bonne réponse des QCM (banque fixe, test de positionnement, labs) ne se repère pas à sa longueur.
// Usage : npm run check:qcm
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const jiti = createJiti(import.meta.url, { alias: { "@": path.join(root, "src") } });
const load = (file) => jiti.import(path.join(root, "src", "data", file));

const { staticQuestions } = await load("questions.ts");
const { diagnosticQuestions } = await load("diagnostic.ts");
const { labs } = await load("labs.ts");
const { findModule } = await load("tracks.ts");

const items = [
  ...diagnosticQuestions.map((q) => ({ id: q.id, track: q.track, options: q.options, answer: q.answer })),
  // Les questions « s-d-… » sont celles du test de positionnement, déjà comptées.
  ...staticQuestions
    .filter((q) => !q.id.startsWith("s-d-"))
    .map((q) => ({ id: q.id, track: findModule(q.moduleId)?.track.id, options: q.options, answer: q.answer })),
  ...labs.flatMap((l) =>
    l.tasks
      .filter((t) => t.type === "choice" && t.options.length > 2)
      .map((t) => ({ id: `${l.id}/${t.id}`, track: findModule(l.moduleId)?.track.id, options: t.options, answer: Number(t.answers[0]) })),
  ),
];

const problems = [];
const ranks = [0, 0, 0, 0];
let longest = 0;
/** Par parcours : un taux global correct peut masquer un parcours où la plus longue est souvent la bonne. */
const perTrack = {};
for (const q of items) {
  const lengths = q.options.map((o) => o.length);
  const right = lengths[q.answer];
  const others = lengths.filter((_, i) => i !== q.answer);
  const max = Math.max(...others);
  const min = Math.min(...others);
  if (new Set(q.options).size !== q.options.length) problems.push(`${q.id} : options en double`);
  if (right > max) longest++;
  const t = (perTrack[q.track ?? "?"] ??= { n: 0, longest: 0 });
  t.n++;
  if (right > max) t.longest++;
  ranks[Math.min(3, others.filter((l) => l > right).length)]++;
  if (right > max * 1.2 && right - max > 8) problems.push(`${q.id} : bonne réponse trop longue (${right} caractères, ${max} au plus pour les autres)`);
  if (right < min * 0.6 && min - right > 12) problems.push(`${q.id} : bonne réponse trop courte (${right} caractères, ${min} au moins pour les autres)`);
}

const share = Math.round((longest / items.length) * 100);
console.log(`${items.length} QCM vérifiés. Bonne réponse strictement la plus longue : ${share} % (25 % au hasard).`);
console.log(`Rang de la bonne réponse par longueur (la plus longue → la plus courte) : ${ranks.join(" / ")}`);
if (share > 35) problems.push(`la bonne réponse est trop souvent la plus longue (${share} %, 35 % au plus)`);
const detail = [];
for (const [track, t] of Object.entries(perTrack)) {
  const pct = Math.round((t.longest / t.n) * 100);
  detail.push(`${track} ${pct} %`);
  if (t.n >= 20 && pct > 32) problems.push(`parcours ${track} : la bonne réponse est la plus longue dans ${pct} % des QCM (32 % au plus)`);
}
console.log(`Par parcours : ${detail.join(", ")}`);
if (problems.length) {
  console.error(`\n${problems.length} problème(s) :\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("Aucun indice de longueur flagrant.");
