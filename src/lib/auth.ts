import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Protection facultative par mot de passe, pour l'accès depuis le téléphone.
 * Activée seulement si APP_PASSWORD est défini dans .env.local. En local pur, rien ne change.
 */
export const AUTH_COOKIE = "cyberpath_session";
export const SESSION_DAYS = 30;

export const authEnabled = () => Boolean(process.env.APP_PASSWORD);

/** Chemin de retour accepté uniquement s'il reste dans l'application (pas de redirection ouverte). */
export const safeNext = (v: string | null) => (v && v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\") ? v : "/");

/** Jeton de session dérivé du mot de passe : changer le mot de passe déconnecte tous les appareils. */
function sessionToken() {
  return createHmac("sha256", process.env.APP_PASSWORD ?? "").update("cyberpath-session-v1").digest("base64url");
}

function safeEqual(a: string, b: string) {
  // Comparaison à temps constant, sur des empreintes de même longueur.
  const ha = createHmac("sha256", "cmp").update(a).digest();
  const hb = createHmac("sha256", "cmp").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export const checkPassword = (input: string) => authEnabled() && safeEqual(input, process.env.APP_PASSWORD ?? "");

export const validSession = (token: string | undefined) => Boolean(token) && authEnabled() && safeEqual(token!, sessionToken());

export function sessionCookie(secure: boolean) {
  return [
    `${AUTH_COOKIE}=${sessionToken()}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_DAYS * 86_400}`,
    secure ? "Secure" : "",
  ]
    .filter(Boolean)
    .join("; ");
}

// Limite simple contre les essais en rafale : 10 échecs par quart d'heure.
const failures: number[] = [];
const WINDOW = 15 * 60_000;

export function tooManyFailures(now = Date.now()) {
  while (failures.length && failures[0] < now - WINDOW) failures.shift();
  return failures.length >= 10;
}

export function recordFailure(now = Date.now()) {
  failures.push(now);
}
