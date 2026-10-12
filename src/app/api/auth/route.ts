import { rejectCrossOrigin } from "@/lib/api";
import { checkPassword, recordFailure, safeNext, sessionCookie, tooManyFailures } from "@/lib/auth";

/** Connexion par formulaire : pose le cookie de session puis revient à la page demandée. */
export async function POST(req: Request) {
  const denied = rejectCrossOrigin(req);
  if (denied) return denied;
  const form = await req.formData().catch(() => null);
  const password = String(form?.get("password") ?? "");
  const next = safeNext(String(form?.get("suite") ?? "/"));

  if (tooManyFailures() || !checkPassword(password)) {
    recordFailure();
    // Petit délai pour ralentir les essais automatiques.
    await new Promise((r) => setTimeout(r, 600));
    return new Response(null, { status: 303, headers: { Location: `/connexion?erreur=1&suite=${encodeURIComponent(next)}` } });
  }

  const secure = req.headers.get("x-forwarded-proto") === "https" || (req.headers.get("origin") ?? "").startsWith("https:");
  return new Response(null, { status: 303, headers: { Location: next, "Set-Cookie": sessionCookie(secure) } });
}
