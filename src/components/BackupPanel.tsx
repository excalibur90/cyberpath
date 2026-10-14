"use client";

import { useCallback, useEffect, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { btn } from "@/components/ui";
import type { BackupStatus } from "@/lib/types";

const field = "w-full rounded-md border border-border bg-bg px-3 py-2 font-mono text-xs text-text outline-none focus:border-text";
const when = (iso: string) =>
  new Date(iso).toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** Sauvegardes automatiques de la progression : état, dossier de copie, sauvegarde immédiate et restauration. */
export function BackupPanel() {
  const { settings, saveSettings, notify } = useProgress();
  const [status, setStatus] = useState<BackupStatus | null>(null);
  const [folder, setFolder] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    fetch("/api/backups")
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => {});
  }, []);
  useEffect(load, [load]);

  async function post(body: object) {
    setBusy(true);
    try {
      const res = await fetch("/api/backups", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStatus(data);
      return true;
    } catch (err) {
      notify(err instanceof Error && err.message ? err.message : "Opération impossible", "error");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function saveFolder() {
    if (!settings || folder === null) return;
    const ok = await saveSettings({ ...settings, backupDir: folder.trim() });
    if (!ok) return notify("Ce dossier n'existe pas sur ce PC, ou le chemin n'est pas complet.", "error");
    notify(folder.trim() ? "Dossier de copie enregistré" : "Copie externe désactivée", "info");
    setFolder(null);
    if (await post({ action: "now" })) load();
  }

  async function restore(name: string, date: string) {
    if (!confirm(`Remplacer ta progression actuelle par celle du ${when(date)} ? L'état actuel sera d'abord mis de côté dans une copie de sécurité.`)) return;
    if (await post({ action: "restore", name })) {
      notify("Sauvegarde restaurée, rechargement…", "info");
      setTimeout(() => location.reload(), 800);
    }
  }

  const last = status?.items[0];
  const value = folder ?? settings?.backupDir ?? "";

  return (
    <section className="border-t border-border pt-8">
      <p className="text-sm font-medium">Sauvegardes automatiques</p>
      <p className="mt-1 max-w-2xl text-sm text-muted">
        Une copie de ta progression chaque jour (les 30 derniers jours sont conservés), et une copie de sécurité avant toute action qui la
        ferait baisser : réinitialisation, import ou restauration.
      </p>

      <p className="mt-4 flex items-center gap-2 text-sm">
        <span className={`size-1.5 shrink-0 rounded-full ${last ? "bg-success" : "bg-warning"}`} />
        {status === null
          ? "Chargement…"
          : last
            ? `Dernière sauvegarde : ${when(last.date)} · ${status.items.length} copie(s)`
            : "Aucune sauvegarde pour l'instant."}
      </p>
      {status && <p className="mt-1 break-all font-mono text-xs text-muted">{status.localDir}</p>}

      <label className="mt-6 block text-sm">
        Copier aussi vers un autre dossier
        <span className="mt-0.5 block text-xs text-muted">
          Un dossier synchronisé (OneDrive…) ou une clé USB : ta progression survit alors à une panne du disque.
        </span>
      </label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          value={value}
          onChange={(e) => setFolder(e.target.value)}
          placeholder="C:\Users\toi\OneDrive"
          spellCheck={false}
          className={field}
          aria-label="Dossier de copie des sauvegardes"
        />
        {folder !== null && folder.trim() !== (settings?.backupDir ?? "") && (
          <button onClick={saveFolder} disabled={busy} className={`${btn.secondary} shrink-0`}>Enregistrer</button>
        )}
      </div>
      {status?.externalDir && (
        <p className={`mt-2 break-all text-xs ${status.externalReachable ? "text-success" : "text-warning"}`}>
          {status.externalReachable
            ? `Copie active dans ${status.externalDir}`
            : `Dossier injoignable (${status.externalDir}) : seules les copies locales sont faites.`}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <button onClick={() => post({ action: "now" })} disabled={busy} className={btn.secondary}>Sauvegarder maintenant</button>
      </div>

      {status && status.items.length > 0 && (
        <details className="group mt-6">
          <summary className="cursor-pointer list-none text-sm text-muted hover:text-text">
            <span className="inline-block transition-transform group-open:rotate-90" aria-hidden>›</span> Restaurer une sauvegarde
          </summary>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {status.items.slice(0, 12).map((b) => (
              <li key={b.name} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5 text-sm">
                <span>
                  {when(b.date)}
                  <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${b.kind === "sécurité" ? "bg-warning-soft text-warning" : "bg-surface-2 text-muted"}`}>
                    {b.kind === "sécurité" ? "avant " + b.name.split("-avant-")[1].replace(".json", "") : "du jour"}
                  </span>
                </span>
                <button onClick={() => restore(b.name, b.date)} disabled={busy} className={btn.ghost}>Restaurer</button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
