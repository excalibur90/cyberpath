import { type NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE, authEnabled, validSession } from "@/lib/auth";

/** Si APP_PASSWORD est défini, toute l'application demande d'abord le mot de passe. */
export function proxy(req: NextRequest) {
  if (!authEnabled()) return NextResponse.next();
  const { pathname, search } = req.nextUrl;
  if (pathname === "/connexion" || pathname === "/api/auth") return NextResponse.next();
  if (validSession(req.cookies.get(AUTH_COOKIE)?.value)) return NextResponse.next();

  if (pathname.startsWith("/api/")) return Response.json({ error: "Connexion requise" }, { status: 401 });
  // L'adresse est reconstruite à partir de l'hôte réellement visité : derrière Tailscale Serve,
  // le serveur ne voit que 127.0.0.1, mais le navigateur doit revenir sur l'adresse en .ts.net.
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? req.nextUrl.host;
  const proto = req.headers.get("x-forwarded-proto") ?? req.nextUrl.protocol.replace(":", "");
  const target = new URL(`/connexion?suite=${encodeURIComponent(pathname + search)}`, `${proto}://${host}`);
  return NextResponse.redirect(target, 307);
}

export const config = {
  // Les fichiers internes de Next.js et les icônes restent accessibles (écran de connexion, icône de l'écran d'accueil).
  matcher: ["/((?!_next/|favicon.ico|icon|apple-icon|manifest.webmanifest).*)"],
};
