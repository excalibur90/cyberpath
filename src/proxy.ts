import { type NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE, authEnabled, validSession } from "@/lib/auth";

/** Si APP_PASSWORD est défini, toute l'application demande d'abord le mot de passe. */
export function proxy(req: NextRequest) {
  if (!authEnabled()) return NextResponse.next();
  const { pathname, search } = req.nextUrl;
  if (pathname === "/connexion" || pathname === "/api/auth") return NextResponse.next();
  if (validSession(req.cookies.get(AUTH_COOKIE)?.value)) return NextResponse.next();

  if (pathname.startsWith("/api/")) return Response.json({ error: "Connexion requise" }, { status: 401 });
  // Redirection relative : elle reste correcte derrière un proxy (Tailscale) qui réécrit l'hôte.
  return new Response(null, { status: 307, headers: { Location: `/connexion?suite=${encodeURIComponent(pathname + search)}` } });
}

export const config = {
  // Les fichiers statiques et les icônes restent accessibles (écran de connexion, icône de l'écran d'accueil).
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|manifest.webmanifest).*)"],
};
