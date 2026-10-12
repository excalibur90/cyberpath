import { authEnabled, safeNext } from "@/lib/auth";

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Écran de connexion minimal, servi sans le reste de l'application. */
export function GET(req: Request) {
  const url = new URL(req.url);
  if (!authEnabled()) return new Response(null, { status: 307, headers: { Location: "/" } });
  const next = safeNext(url.searchParams.get("suite"));
  const error = url.searchParams.has("erreur");
  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="CyberPath">
<link rel="apple-touch-icon" href="/apple-icon">
<link rel="manifest" href="/manifest.webmanifest">
<title>Connexion · CyberPath</title>
<style>
  :root { --bg:#fff; --text:#18181b; --muted:#71717a; --border:#e4e4e7; --accent:#0f766e; --danger:#b91c1c; }
  @media (prefers-color-scheme: dark) { :root { --bg:#0a0a0a; --text:#fafafa; --muted:#a1a1aa; --border:#27272a; --accent:#2dd4bf; --danger:#f87171; } }
  * { box-sizing: border-box; }
  body { margin:0; min-height:100dvh; display:grid; place-items:center; padding:24px; background:var(--bg); color:var(--text);
         font: 15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; }
  main { width:100%; max-width:340px; }
  h1 { font-size:22px; margin:16px 0 4px; letter-spacing:-.01em; }
  p { color:var(--muted); margin:0 0 24px; font-size:14px; }
  input { width:100%; font:inherit; font-size:16px; padding:12px 14px; border:1px solid var(--border); border-radius:12px; background:transparent; color:inherit; }
  input:focus { outline:none; border-color:var(--accent); }
  button { width:100%; margin-top:12px; font:inherit; font-weight:600; padding:12px; border:0; border-radius:12px; background:var(--accent); color:var(--bg); cursor:pointer; }
  .err { color:var(--danger); font-size:13px; margin:10px 0 0; }
</style>
</head>
<body>
<main>
  <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 4 5.5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10v-6l-8-3Z" fill="var(--accent)"/><path d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke="var(--bg)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
  <h1>CyberPath</h1>
  <p>Entre le mot de passe défini dans <code>.env.local</code>.</p>
  <form method="post" action="/api/auth">
    <input type="hidden" name="suite" value="${escape(next)}">
    <input type="password" name="password" autocomplete="current-password" placeholder="Mot de passe" required autofocus>
    ${error ? '<p class="err">Mot de passe incorrect, ou trop de tentatives. Réessaie dans quelques minutes.</p>' : ""}
    <button type="submit">Se connecter</button>
  </form>
</main>
</body>
</html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
