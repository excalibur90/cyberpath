import { checkProvider, claude, describeError, track } from "@/lib/ai/provider";
import { rejectCrossOrigin } from "@/lib/api";
import { getSettings } from "@/lib/store";

/** Vérification gratuite : la clé ou le modèle local est-il configuré ? */
export async function GET() {
  const settings = await getSettings();
  return Response.json({ provider: settings.provider, ...(await checkProvider(settings)) });
}

/** Test réel : un appel minimal au modèle le moins cher (environ 0,0001 $). */
export async function POST(req: Request) {
  const denied = rejectCrossOrigin(req);
  if (denied) return denied;
  const settings = await getSettings();
  const config = await checkProvider(settings);
  if (!config.ok || settings.provider !== "claude") return Response.json({ provider: settings.provider, ...config });

  const started = Date.now();
  try {
    const model = "claude-haiku-5-5";
    const res = await claude().messages.create({
      model,
      max_tokens: 16,
      messages: [{ role: "user", content: "Réponds uniquement : OK" }],
    });
    await track("test", { requested: model, served: res.model }, res.usage);
    const seconds = ((Date.now() - started) / 1000).toFixed(1).replace(".", ",");
    return Response.json({ provider: "claude", ok: true, message: `Connexion à Claude réussie : réponse en ${seconds} s.` });
  } catch (err) {
    return Response.json({ provider: "claude", ok: false, message: describeError(err, settings) });
  }
}
