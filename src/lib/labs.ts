import { type Dataset, matchesExpected, runQuery } from "./minispl";
import type { Lab, LabTask } from "./types";

export type LabAnswer = string | number | number[];

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/^["'«\s]+|["'»\s.]+$/g, "")
    .replace(/\s+/g, " ");

/** Corrige une réponse sans IA : texte normalisé, nombre avec tolérance, choix simple ou multiple, requête exécutée sur les journaux du lab. */
export function checkAnswer(task: LabTask, value: LabAnswer, dataset?: Dataset): boolean {
  switch (task.type) {
    case "query": {
      if (typeof value !== "string" || !dataset || !task.check) return false;
      try {
        return matchesExpected(runQuery(value, dataset), task.check);
      } catch {
        return false;
      }
    }
    case "text":
      return typeof value === "string" && task.answers.some((a) => normalize(String(a)) === normalize(value));
    case "number": {
      const n = typeof value === "number" ? value : Number(String(value).replace(",", ".").replace(/\s/g, ""));
      return Number.isFinite(n) && Math.abs(n - Number(task.answers[0])) <= (task.tolerance ?? 0);
    }
    case "choice":
      return value === Number(task.answers[0]);
    case "multi": {
      if (!Array.isArray(value)) return false;
      const expected = task.answers.map(Number).sort();
      const given = [...value].sort();
      return expected.length === given.length && expected.every((v, i) => v === given[i]);
    }
  }
}

// ───────────── Exercice de sous-réseaux généré ─────────────

const toIp = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join(".");

/** Génère une série de sous-réseaux. `rand` est injecté pour pouvoir l'appeler dans un gestionnaire d'événement. */
export function generateSubnetLab(base: Lab, rand: () => number): Lab {
  const pick = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));
  const ranges = [
    () => (10 << 24) | (pick(0, 255) << 16) | (pick(0, 255) << 8) | pick(1, 254),
    () => (172 << 24) | (pick(16, 31) << 16) | (pick(0, 255) << 8) | pick(1, 254),
    () => (192 << 24) | (168 << 16) | (pick(0, 255) << 8) | pick(1, 254),
  ];
  const ip = ranges[pick(0, 2)]() >>> 0;
  const prefix = pick(20, 29);
  const mask = (0xffffffff << (32 - prefix)) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const hosts = 2 ** (32 - prefix) - 2;
  const inside = rand() < 0.5;
  const other = inside ? (network + pick(1, hosts)) >>> 0 : (broadcast + pick(1, 300)) >>> 0;

  const tasks: LabTask[] = [
    {
      id: "mask",
      prompt: `Quel est le masque de sous-réseau d'un /${prefix} (notation décimale pointée) ?`,
      type: "text",
      answers: [toIp(mask)],
      placeholder: "ex. 255.255.255.0",
      hints: [`/${prefix} = ${prefix} bits à 1, puis ${32 - prefix} bits à 0.`],
      explanation: `/${prefix} donne ${toIp(mask)}.`,
    },
    {
      id: "network",
      prompt: `Quelle est l'adresse du réseau de ${toIp(ip)}/${prefix} ?`,
      type: "text",
      answers: [toIp(network)],
      placeholder: "ex. 192.168.1.0",
      hints: ["Applique un ET logique entre l'adresse et le masque.", `Taille d'un bloc : ${2 ** (32 - prefix)} adresses.`],
      explanation: `${toIp(ip)} ET ${toIp(mask)} = ${toIp(network)}.`,
    },
    {
      id: "broadcast",
      prompt: "Quelle est l'adresse de broadcast ?",
      type: "text",
      answers: [toIp(broadcast)],
      hints: ["C'est la dernière adresse du bloc : tous les bits d'hôte à 1."],
      explanation: `Adresse réseau + ${2 ** (32 - prefix) - 1} = ${toIp(broadcast)}.`,
    },
    {
      id: "hosts",
      prompt: "Combien d'adresses d'hôtes sont utilisables ?",
      type: "number",
      answers: [hosts],
      hints: [`2^${32 - prefix} adresses, moins l'adresse réseau et le broadcast.`],
      explanation: `2^${32 - prefix} − 2 = ${hosts}.`,
    },
    {
      id: "same",
      prompt: `${toIp(other)} est-il dans le même sous-réseau ?`,
      type: "choice",
      options: ["Oui", "Non"],
      answers: [inside ? 0 : 1],
      hints: [`Le sous-réseau va de ${toIp(network)} à ${toIp(broadcast)}.`],
      explanation: inside
        ? `Oui : ${toIp(other)} est entre ${toIp(network)} et ${toIp(broadcast)}.`
        : `Non : ${toIp(other)} est après le broadcast ${toIp(broadcast)}, donc dans un autre sous-réseau.`,
    },
  ];
  return {
    ...base,
    artifact: { title: "Énoncé", content: `Adresse : ${toIp(ip)}/${prefix}` },
    tasks,
  };
}
