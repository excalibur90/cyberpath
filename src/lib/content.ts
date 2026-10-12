import "server-only";
import { promises as fs } from "fs";
import path from "path";

const LESSONS = path.join(process.cwd(), "src", "content", "lessons");

/** Leçon rédigée à l'avance (Markdown du dépôt). L'identifiant est validé contre le catalogue par l'appelant. */
export async function getStaticLesson(moduleId: string): Promise<string | null> {
  try {
    return await fs.readFile(path.join(LESSONS, `${moduleId}.md`), "utf8");
  } catch {
    return null;
  }
}
