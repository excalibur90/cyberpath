import Link from "next/link";
import { memo, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Mermaid } from "@/components/Mermaid";
import { ResponsiveTable } from "@/components/ResponsiveTable";

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const textOf = (node: ReactNode): string =>
  typeof node === "string" || typeof node === "number"
    ? String(node)
    : Array.isArray(node)
      ? node.map(textOf).join("")
      : node && typeof node === "object" && "props" in node
        ? textOf((node as { props: { children?: ReactNode } }).props.children)
        : "";

const CALLOUTS: Record<string, { label: string; className: string }> = {
  NOTE: { label: "À savoir", className: "callout-note" },
  TIP: { label: "Astuce", className: "callout-tip" },
  IMPORTANT: { label: "À retenir", className: "callout-important" },
  WARNING: { label: "Attention", className: "callout-warning" },
  EXAMPLE: { label: "Exemple", className: "callout-example" },
};

interface MdNode {
  type: string;
  value?: string;
  children?: MdNode[];
  data?: { hProperties?: Record<string, string> };
}

/**
 * Encadrés façon GitHub : « > [!TIP] » devient un bloc coloré.
 * Petit plugin remark écrit à la main : il marque le blockquote et retire le marqueur.
 */
function remarkCallouts() {
  return (tree: MdNode) => {
    const walk = (node: MdNode) => {
      if (node.type === "blockquote") {
        const first = node.children?.[0]?.children?.[0];
        const m = first?.type === "text" ? first.value?.match(/^\[!(\w+)\]\s*/) : null;
        if (m && CALLOUTS[m[1].toUpperCase()] && first) {
          first.value = first.value!.slice(m[0].length);
          node.data = { hProperties: { "data-callout": m[1].toUpperCase() } };
        }
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const hastText = (node: HastNode): string => (node.type === "text" ? (node.value ?? "") : (node.children ?? []).map(hastText).join(""));

/**
 * Recopie le titre de colonne sur chaque cellule (« data-label »),
 * pour que le tableau puisse s'afficher en cartes sur téléphone.
 */
function rehypeTableLabels() {
  return (tree: HastNode) => {
    const find = (node: HastNode, tag: string): HastNode[] =>
      (node.children ?? []).flatMap((c) => (c.tagName === tag ? [c] : c.type === "element" && c.tagName !== "table" ? find(c, tag) : []));
    const walk = (node: HastNode) => {
      if (node.tagName === "table") {
        const head = find(node, "thead")[0];
        const labels = head ? find(find(head, "tr")[0] ?? head, "th").map((th) => hastText(th).trim()) : [];
        for (const body of find(node, "tbody"))
          for (const tr of find(body, "tr"))
            find(tr, "td").forEach((td, i) => {
              if (labels[i]) td.properties = { ...td.properties, dataLabel: labels[i] };
            });
        return;
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

/*
 * Défini une seule fois, hors du rendu : recréer ces composants à chaque rendu ferait
 * démonter puis remonter les schémas et les tableaux (ils clignotaient au défilement).
 */
const REMARK_PLUGINS = [remarkGfm, remarkCallouts];
const REHYPE_PLUGINS = [rehypeTableLabels];
const COMPONENTS: Components = {
  table: ({ children }) => <ResponsiveTable>{children}</ResponsiveTable>,
  // Contenu enveloppé : en cartes, la cellule est une grille « libellé | valeur » à deux cases seulement.
  td: ({ children, style, ...props }) => (
    <td style={style} data-label={(props as { "data-label"?: string })["data-label"]}>
      <span>{children}</span>
    </td>
  ),
  a: ({ href, children }) =>
    // Les liens internes (vers un module) restent dans l'application.
    href?.startsWith("/") ? (
      <Link href={href}>{children}</Link>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
  h2: ({ children }) => <h2 id={slugify(textOf(children))}>{children}</h2>,
  h3: ({ children }) => <h3 id={slugify(textOf(children))}>{children}</h3>,
  blockquote: ({ children, ...props }) => {
    const type = (props as { "data-callout"?: string })["data-callout"];
    const callout = type ? CALLOUTS[type] : undefined;
    if (!callout) return <blockquote>{children}</blockquote>;
    return (
      <aside className={`callout ${callout.className}`}>
        <p className="callout-title">{callout.label}</p>
        {children}
      </aside>
    );
  },
  code: ({ className, children }) => {
    const lang = /language-(\w+)/.exec(className ?? "")?.[1];
    if (lang === "mermaid") return <Mermaid code={textOf(children).trim()} />;
    return <code className={className}>{children}</code>;
  },
  pre: ({ children }) => {
    // Un schéma Mermaid ne doit pas être enveloppé dans un bloc de code.
    const child = Array.isArray(children) ? children[0] : children;
    const cls = (child as { props?: { className?: string } })?.props?.className ?? "";
    if (cls.includes("language-mermaid")) return <>{children}</>;
    return <pre>{children}</pre>;
  },
};

export const Markdown = memo(function Markdown({ children }: { children: string }) {
  return (
    <div className="md">
      <ReactMarkdown remarkPlugins={REMARK_PLUGINS} rehypePlugins={REHYPE_PLUGINS} components={COMPONENTS}>
        {children}
      </ReactMarkdown>
    </div>
  );
});

/** Titres de niveau 2 d'un document Markdown, pour la table des matières. */
export function headings(md: string) {
  return md
    .split("\n")
    .filter((l) => /^##\s/.test(l))
    .map((l) => {
      const text = l.replace(/^##\s+/, "").replace(/[*_`]/g, "").trim();
      return { text, id: slugify(text) };
    });
}
