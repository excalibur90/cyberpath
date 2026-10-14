"use client";

import { AudioLines, Headphones, Pause, Play, SkipBack, SkipForward, X } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { btn } from "@/components/ui";
import { local } from "@/lib/client";

/*
 * Écoute de la leçon avec la synthèse vocale du navigateur ou du téléphone :
 * gratuite, hors ligne, sans clé API. Le texte est lu bloc par bloc (titre, paragraphe,
 * élément de liste, ligne de tableau) ; le bloc en cours est surligné et suivi à l'écran.
 */

interface Segment {
  el: HTMLElement;
  /** Morceaux courts : certains navigateurs coupent les énoncés trop longs. */
  parts: string[];
  section: string;
  words: number;
}

const RATES = [0.8, 1, 1.2, 1.4, 1.6, 1.8];
const MAX_CHUNK = 220;
const WORDS_PER_MIN = 150;
const CONTAINERS = /^(UL|OL|P|PRE|DIV|ASIDE|BLOCKQUOTE|FIGURE|TABLE)$/;

/** Rend le texte écrit prononçable : symboles, liens et flèches n'ont pas de sens à l'oral. */
function speakable(text: string) {
  return text
    .replace(/https?:\/\/\S+/g, "lien")
    .replace(/[↗↘]/g, "")
    .replace(/\s*[→⇒]\s*/g, ", puis ")
    .replace(/\s*←\s*/g, ", depuis ")
    .replace(/≈\s*/g, "environ ")
    .replace(/≥/g, " supérieur ou égal à ")
    .replace(/≤/g, " inférieur ou égal à ")
    .replace(/\s+[—–]\s+/g, ", ")
    .replace(/[*_#`|>]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function chunk(text: string): string[] {
  const pieces = text
    .split(/(?<=[.!?;:])\s+/)
    .flatMap((s) => (s.length <= MAX_CHUNK ? [s] : s.split(/(?<=,)\s+/)))
    .flatMap((s) => {
      if (s.length <= MAX_CHUNK) return [s];
      const out: string[] = [];
      for (const w of s.split(" ")) {
        if (out.length && out[out.length - 1].length + w.length < MAX_CHUNK) out[out.length - 1] += ` ${w}`;
        else out.push(w);
      }
      return out;
    });
  const out: string[] = [];
  for (const p of pieces) {
    if (out.length && out[out.length - 1].length + p.length < MAX_CHUNK) out[out.length - 1] += ` ${p}`;
    else out.push(p);
  }
  return out.filter(Boolean);
}

/**
 * Texte d'un élément tel qu'il s'écrit (textContent, pas innerText qui applique les majuscules du CSS).
 * Le code un peu long (JSON, commandes) ne se lit pas à voix haute : on renvoie à l'écran.
 */
function textOf(node: Node): string {
  if (node instanceof HTMLElement && node.tagName === "CODE") {
    const t = node.textContent ?? "";
    return t.length > 15 && /[{}[\]"=;()<>\/|$]/.test(t) ? " (voir à l'écran) " : t;
  }
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
  return [...node.childNodes].map(textOf).join("");
}

/** Découpe la leçon affichée en blocs à lire, dans l'ordre de la page. */
function collect(root: HTMLElement): Segment[] {
  const segs: Segment[] = [];
  let section = "";
  const add = (el: HTMLElement, raw: string) => {
    const text = speakable(raw);
    if (text) segs.push({ el, parts: chunk(text), section, words: text.split(" ").length });
  };
  const visit = (el: HTMLElement) => {
    const tag = el.tagName;
    if (/^H[2-4]$/.test(tag)) {
      if (tag === "H2") section = textOf(el).trim();
      return add(el, `${textOf(el).trim()}.`);
    }
    if (tag === "P") return add(el, el.classList.contains("callout-title") ? `${textOf(el)} :` : textOf(el));
    if (tag === "PRE") return add(el, "Un exemple de code est affiché à l'écran.");
    if (tag === "FIGURE") return add(el, "Un schéma illustre ce passage à l'écran.");
    if (tag === "HR") return;
    if (tag === "TABLE") {
      const labels = [...el.querySelectorAll("thead th")].map((th) => textOf(th).trim());
      el.querySelectorAll("tbody tr").forEach((tr, i) => {
        const cells = [...tr.querySelectorAll("td")].map((td, j) => (labels[j] ? `${labels[j]} : ${textOf(td)}` : textOf(td)));
        add(tr as HTMLElement, `${i === 0 ? "Tableau. " : ""}${cells.join(". ")}.`);
      });
      return;
    }
    if (tag === "LI") {
      // Le texte propre de l'élément, puis ses sous-listes ou paragraphes éventuels.
      const own = [...el.childNodes]
        .filter((n) => !(n instanceof HTMLElement && CONTAINERS.test(n.tagName)))
        .map(textOf)
        .join("");
      if (own.trim()) add(el, own);
      for (const c of el.children) if (CONTAINERS.test(c.tagName)) visit(c as HTMLElement);
      return;
    }
    if (el.children.length) for (const c of el.children) visit(c as HTMLElement);
    else if (textOf(el).trim()) add(el, textOf(el));
  };
  visit(root);
  return segs;
}

/** Les voix « naturelles » ou « améliorées » passent devant les voix robotiques. */
function frenchVoices() {
  const score = (v: SpeechSynthesisVoice) =>
    (/natural|neural|online|premium|enhanced|amélioré/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 2 : 0) + (v.lang === "fr-FR" ? 1 : 0);
  return speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith("fr"))
    .sort((a, b) => score(b) - score(a));
}

type State = "idle" | "playing" | "paused" | "done";

export function LessonAudio({ root, onFinished }: { root: RefObject<HTMLDivElement | null>; onFinished: () => void }) {
  const [supported, setSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState("");
  const [rate, setRate] = useState(1);
  const [state, setState] = useState<State>("idle");
  const [pos, setPos] = useState({ seg: 0, total: 0, section: "", minutesLeft: 0 });

  const segs = useRef<Segment[]>([]);
  const cursor = useRef({ seg: 0, part: 0 });
  // Chaque lecture a un numéro : les rappels d'un énoncé annulé sont ignorés.
  const run = useRef(0);
  const opts = useRef<{ voice?: SpeechSynthesisVoice; rate: number }>({ rate: 1 });
  const current = useRef<HTMLElement | null>(null);
  const lastUserScroll = useRef(0);
  const finished = useRef(onFinished);
  const stateRef = useRef<State>("idle");

  useEffect(() => {
    finished.current = onFinished;
  }, [onFinished]);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const savedRate = local.get("audio:rate", 1);
    const savedVoice = local.get("audio:voice", "");
    const load = () => {
      const list = frenchVoices();
      const voice = list.find((v) => v.voiceURI === savedVoice) ?? list[0];
      opts.current = { voice, rate: savedRate };
      setVoices(list);
      setVoiceURI(voice?.voiceURI ?? "");
      setRate(savedRate);
      setSupported(true);
    };
    load();
    speechSynthesis.addEventListener("voiceschanged", load);
    // L'utilisateur fait défiler lui-même : on cesse quelques secondes de suivre la lecture.
    const userScroll = () => (lastUserScroll.current = Date.now());
    window.addEventListener("wheel", userScroll, { passive: true });
    window.addEventListener("touchmove", userScroll, { passive: true });
    const lecture = run;
    return () => {
      speechSynthesis.removeEventListener("voiceschanged", load);
      window.removeEventListener("wheel", userScroll);
      window.removeEventListener("touchmove", userScroll);
      // Les rappels d'un énoncé en cours ne doivent plus rien lancer après la fermeture de la page.
      lecture.current++;
      speechSynthesis.cancel();
      current.current?.classList.remove("tts-current");
    };
  }, []);

  function setPlayState(s: State) {
    stateRef.current = s;
    setState(s);
  }

  function mark(index: number) {
    const s = segs.current[index];
    current.current?.classList.remove("tts-current");
    current.current = s?.el ?? null;
    if (!s) return;
    s.el.classList.add("tts-current");
    const words = segs.current.slice(index).reduce((n, x) => n + x.words, 0);
    setPos({ seg: index, total: segs.current.length, section: s.section, minutesLeft: Math.ceil(words / (WORDS_PER_MIN * opts.current.rate)) });
    const r = s.el.getBoundingClientRect();
    if (Date.now() - lastUserScroll.current > 5000 && (r.top < 80 || r.bottom > window.innerHeight - 180))
      s.el.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function speak() {
    const { seg, part } = cursor.current;
    const s = segs.current[seg];
    if (!s) {
      run.current++;
      current.current?.classList.remove("tts-current");
      setPlayState("done");
      finished.current();
      return;
    }
    if (part === 0) mark(seg);
    const id = ++run.current;
    const u = new SpeechSynthesisUtterance(s.parts[part]);
    u.lang = opts.current.voice?.lang ?? "fr-FR";
    if (opts.current.voice) u.voice = opts.current.voice;
    u.rate = opts.current.rate;
    const next = () => {
      if (id !== run.current) return;
      cursor.current = part + 1 < s.parts.length ? { seg, part: part + 1 } : { seg: seg + 1, part: 0 };
      speak();
    };
    u.onend = next;
    u.onerror = (e) => {
      if (e.error !== "interrupted" && e.error !== "canceled") next();
    };
    speechSynthesis.speak(u);
  }

  /** Relance la lecture au bloc courant (après un saut, un changement de vitesse ou de voix). */
  function restart() {
    run.current++;
    speechSynthesis.cancel();
    if (stateRef.current === "playing") speak();
    else mark(cursor.current.seg);
  }

  function play() {
    if (!root.current) return;
    if (stateRef.current === "idle" || stateRef.current === "done" || !segs.current.length) {
      segs.current = collect(root.current.querySelector(".md") ?? root.current);
      cursor.current = { seg: 0, part: 0 };
    }
    if (!segs.current.length) return;
    run.current++;
    speechSynthesis.cancel();
    setPlayState("playing");
    speak();
  }

  function pause() {
    run.current++;
    speechSynthesis.cancel();
    // On reprendra au début du morceau interrompu.
    setPlayState("paused");
  }

  function stop() {
    run.current++;
    speechSynthesis.cancel();
    current.current?.classList.remove("tts-current");
    current.current = null;
    setPlayState("idle");
  }

  function jump(delta: number) {
    cursor.current = { seg: Math.max(0, Math.min(segs.current.length - 1, cursor.current.seg + delta)), part: 0 };
    lastUserScroll.current = 0;
    restart();
  }

  function changeRate() {
    const r = RATES[(RATES.indexOf(opts.current.rate) + 1) % RATES.length] ?? 1;
    opts.current.rate = r;
    setRate(r);
    local.set("audio:rate", r);
    cursor.current.part = 0;
    restart();
  }

  function changeVoice(uri: string) {
    opts.current.voice = voices.find((v) => v.voiceURI === uri);
    setVoiceURI(uri);
    local.set("audio:voice", uri);
    cursor.current.part = 0;
    restart();
  }

  // Pendant l'écoute : toucher un paragraphe y fait sauter la lecture.
  // Quitter l'étape « Découvrir » (leçon masquée) met en pause.
  const active = state === "playing" || state === "paused";
  useEffect(() => {
    const el = root.current;
    if (!active || !el) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("a, button") || window.getSelection()?.toString().trim()) return;
      const index = segs.current.findLastIndex((s) => s.el.contains(target));
      if (index < 0) return;
      cursor.current = { seg: index, part: 0 };
      lastUserScroll.current = 0;
      run.current++;
      speechSynthesis.cancel();
      if (stateRef.current === "playing") speak();
      else mark(index);
    };
    el.addEventListener("click", onClick);
    const section = el.closest("section");
    const visibility = new MutationObserver(() => {
      if (section?.hidden && stateRef.current === "playing") {
        run.current++;
        speechSynthesis.cancel();
        setPlayState("paused");
      }
    });
    if (section) visibility.observe(section, { attributes: true, attributeFilter: ["hidden"] });
    return () => {
      el.removeEventListener("click", onClick);
      visibility.disconnect();
    };
    // speak et mark ne lisent que des références : pas besoin de réabonner à chaque rendu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, root]);

  if (!supported) return null;

  const rateLabel = `${String(rate).replace(".", ",")}×`;
  const progress = pos.total ? ((pos.seg + (state === "done" ? 1 : 0)) / pos.total) * 100 : 0;

  return (
    <>
      {!active && (
        <button onClick={play} className={btn.secondary}>
          <Headphones size={15} /> {state === "done" ? "Réécouter la leçon" : "Écouter la leçon"}
        </button>
      )}

      {active && (
        <div className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 px-3 md:bottom-5 md:left-56 md:px-12" role="region" aria-label="Lecture audio de la leçon">
          <div className="animate-fade mx-auto max-w-xl overflow-hidden rounded-2xl border border-border bg-bg/95 shadow-lg backdrop-blur">
            <div className="h-0.5 bg-surface-2">
              <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${progress}%` }} />
            </div>
            <div className="flex items-center gap-1 px-2 py-2 sm:gap-2 sm:px-3">
              <button onClick={() => jump(-1)} className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:text-text" aria-label="Bloc précédent">
                <SkipBack size={18} />
              </button>
              <button
                onClick={state === "playing" ? pause : play}
                className="grid size-10 shrink-0 place-items-center rounded-full bg-text text-bg transition-opacity hover:opacity-85"
                aria-label={state === "playing" ? "Pause" : "Reprendre la lecture"}
              >
                {state === "playing" ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="translate-x-px" />}
              </button>
              <button onClick={() => jump(1)} className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:text-text" aria-label="Bloc suivant">
                <SkipForward size={18} />
              </button>
              <div className="min-w-0 flex-1 px-1.5 leading-tight">
                <p className="truncate text-xs font-medium">{pos.section || "Introduction"}</p>
                <p className="mt-0.5 text-[11px] tabular-nums text-muted">
                  {state === "paused" ? "En pause · " : ""}≈ {pos.minutesLeft} min restantes
                </p>
              </div>
              <button onClick={changeRate} className="h-8 shrink-0 rounded-md px-1.5 text-xs font-semibold tabular-nums text-muted hover:text-text" aria-label={`Vitesse ${rateLabel}, changer`}>
                {rateLabel}
              </button>
              {voices.length > 1 && (
                // Sélecteur natif invisible posé sur l'icône : sur iPhone, il ouvre la roue de choix habituelle.
                <label className="relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-muted hover:text-text" title="Choisir la voix">
                  <AudioLines size={17} />
                  <select value={voiceURI} onChange={(e) => changeVoice(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Voix">
                    {voices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <button onClick={stop} className="grid size-8 shrink-0 place-items-center rounded-md text-muted hover:text-text" aria-label="Arrêter l'écoute">
                <X size={17} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
