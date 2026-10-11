"use client";

import { useEffect, useRef, useState } from "react";
import { Markdown } from "@/components/Markdown";
import { useProgress } from "@/components/ProgressProvider";
import { btn } from "@/components/ui";
import { local, streamPost } from "@/lib/client";
import { XP } from "@/lib/learning";
import { costHint } from "@/lib/pricing";
import type { ChatMessage } from "@/lib/types";

export type TutorMode = "explain" | "socratic" | "exercise" | "simulation" | "free";

const MODES: { id: TutorMode; label: string; hint: string }[] = [
  { id: "explain", label: "Explique-moi", hint: "Explication adaptée à ton niveau, puis une question pour vérifier que c'est compris." },
  { id: "socratic", label: "Socratique", hint: "Le tuteur te fait trouver la réponse par une suite de questions. Plus lent, mais tu retiens mieux." },
  { id: "exercise", label: "Exercice", hint: "Un cas réaliste (log, capture, configuration) à résoudre, corrigé et noté sur 10." },
  { id: "simulation", label: "Simulation", hint: "Tu joues ton futur métier : un incident ou une mission évolue selon tes décisions, avec débrief noté." },
  { id: "free", label: "Libre", hint: "Pose n'importe quelle question sur le module." },
];

/** Nombre maximal de messages renvoyés à l'IA : borne la taille (et le coût) de chaque requête. */
const HISTORY_LIMIT = 12;

/** Relances en un clic : les demandes les plus fréquentes sans rien taper. */
const FOLLOW_UPS = [
  { label: "Plus simple", prompt: "Réexplique plus simplement : une analogie d'abord, puis la version technique exacte." },
  { label: "Un exemple concret", prompt: "Donne-moi un exemple concret tiré du terrain (commande, extrait de log ou cas d'entreprise)." },
  { label: "Vérifie que j'ai compris", prompt: "Pose-moi une question pour vérifier que j'ai compris, sans donner la réponse." },
  { label: "Résume en 3 points", prompt: "Résume l'essentiel en 3 points à retenir." },
];

function trimHistory(history: ChatMessage[]) {
  const recent = history.slice(-HISTORY_LIMIT);
  // L'API exige que la conversation commence par un message de l'utilisateur.
  while (recent.length && recent[0].role !== "user") recent.shift();
  return recent;
}

type Props = {
  suggestions?: string[];
  /** Question envoyée depuis l'extérieur (ex. texte surligné dans la leçon). */
  injected?: { id: number; text: string; mode?: TutorMode };
} & ({ kind: "tutor"; moduleId: string } | { kind: "advisor" });

export function ChatPanel(props: Props) {
  const { settings, award, updateModule } = useProgress();
  const storageKey = props.kind === "tutor" ? `chat:${props.moduleId}` : "chat:advisor";
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [mode, setMode] = useState<TutorMode>("explain");
  const [input, setInput] = useState("");
  const [pending, setPending] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [lastInjected, setLastInjected] = useState<number | undefined>(undefined);
  const abort = useRef<AbortController | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);

  // Une question injectée remplit la zone de saisie (sans l'envoyer : l'élève peut la reformuler).
  if (props.injected && props.injected.id !== lastInjected) {
    setLastInjected(props.injected.id);
    setInput(props.injected.text);
    if (props.injected.mode) setMode(props.injected.mode);
  }

  useEffect(() => {
    if (props.injected) textarea.current?.focus();
  }, [props.injected]);

  useEffect(() => {
    // Lecture du stockage navigateur après le montage : il n'existe pas côté serveur.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMessages(local.get<ChatMessage[]>(storageKey, []));
  }, [storageKey]);

  useEffect(() => {
    // On fait défiler uniquement la zone de conversation, jamais la page entière.
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, pending]);

  async function send(text: string, sendMode = mode) {
    const content = text.trim();
    if (!content || busy) return;
    const history: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(history);
    setInput("");
    setBusy(true);
    setError("");
    setPending("");
    abort.current = new AbortController();
    try {
      const body =
        props.kind === "tutor"
          ? { kind: "tutor", moduleId: props.moduleId, mode: sendMode, messages: trimHistory(history) }
          : { kind: "advisor", messages: trimHistory(history) };
      const answer = await streamPost("/api/ai/chat", body, setPending, abort.current.signal);
      const next: ChatMessage[] = [...history, { role: "assistant", content: answer }];
      setMessages(next);
      local.set(storageKey, next);
      award(XP.tutorMessage, "question posée");
      if (props.kind === "tutor") updateModule(props.moduleId, (m) => ({ ...m, tutorTurns: (m.tutorTurns ?? 0) + 1 }));
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError((e as Error).message);
      setMessages(history.slice(0, -1));
      setInput(content);
    } finally {
      setPending("");
      setBusy(false);
    }
  }

  function reset() {
    abort.current?.abort();
    setMessages([]);
    local.remove(storageKey);
  }

  function startSimulation() {
    setMode("simulation");
    send("Lance une simulation réaliste liée à ce module. Je suis prêt.", "simulation");
  }

  const hint = costHint(settings?.provider, settings?.preset, props.kind === "tutor" ? "tutor" : "advisor");

  return (
    <div className="flex flex-col gap-4">
      {props.kind === "tutor" && (
        <div>
          <div className="flex flex-wrap gap-x-5 gap-y-2" role="radiogroup" aria-label="Mode du tuteur">
            {MODES.map((m) => (
              <button
                key={m.id}
                role="radio"
                aria-checked={mode === m.id}
                onClick={() => setMode(m.id)}
                className={`text-sm transition-colors ${mode === m.id ? "font-medium text-text" : "text-muted hover:text-text"}`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">{MODES.find((m) => m.id === mode)?.hint}</p>
        </div>
      )}

      <div ref={scroller} className="flex max-h-[60vh] min-h-40 flex-col gap-5 overflow-y-auto py-2">
        {messages.length === 0 && !pending && (
          <div className="text-sm text-muted">
            <p>Le tuteur connaît ton niveau sur ce module et s&apos;y adapte. Commence par une question ou une suggestion :</p>
            <div className="mt-3 flex flex-col items-start gap-2">
              {props.kind === "tutor" && (
                <button onClick={startSimulation} className="text-left text-text underline decoration-border underline-offset-4 hover:decoration-text">
                  Lancer une simulation de mission
                </button>
              )}
              {(props.suggestions ?? []).map((s) => (
                <button key={s} onClick={() => send(s)} className="text-left text-text underline decoration-border underline-offset-4 hover:decoration-text">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <Bubble key={i} message={m} />
        ))}
        {pending && <Bubble message={{ role: "assistant", content: pending }} />}
        {busy && !pending && <p className="text-sm text-muted">Le tuteur réfléchit…</p>}
      </div>

      {props.kind === "tutor" && !busy && messages.at(-1)?.role === "assistant" && (
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs">
          {FOLLOW_UPS.map((f) => (
            <button key={f.label} onClick={() => send(f.prompt)} className="text-muted hover:text-text">
              {f.label}
            </button>
          ))}
        </div>
      )}

      {error && <p className="text-sm text-danger">{error}</p>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <textarea
          ref={textarea}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          rows={2}
          placeholder="Ta question ou ta réponse… (Entrée pour envoyer, Maj+Entrée pour aller à la ligne)"
          className="min-w-0 flex-1 resize-y rounded-md border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-text"
        />
        <div className="flex gap-2 sm:flex-col">
          {busy ? (
            <button type="button" onClick={() => abort.current?.abort()} className={btn.secondary}>
              Arrêter
            </button>
          ) : (
            <button type="submit" className={btn.primary} disabled={!input.trim()} title={hint ? `Coût estimé par message : ${hint}` : undefined}>
              Envoyer
            </button>
          )}
          <button type="button" onClick={reset} className={btn.ghost} disabled={busy || messages.length === 0}>
            Effacer
          </button>
        </div>
      </form>
      {hint && <p className="-mt-2 text-right text-xs text-muted">Coût estimé par message : {hint}</p>}
    </div>
  );
}

function Bubble({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return <div className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-lg bg-surface-2 px-3.5 py-2 text-sm">{message.content}</div>;
  }
  return (
    <div className="max-w-full text-sm">
      <Markdown>{message.content}</Markdown>
    </div>
  );
}
