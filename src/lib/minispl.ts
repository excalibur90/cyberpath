/**
 * Mini-moteur de requêtes inspiré de SPL (Splunk), pour les labs : il s'exécute dans le navigateur,
 * sur un petit jeu de journaux fourni par le lab. Il couvre l'essentiel de ce qu'un analyste écrit
 * au quotidien : filtres, stats, where, table, sort, head, dedup, rename et top.
 */

export type Row = Record<string, string | number>;
export interface QueryResult {
  columns: string[];
  rows: Row[];
}
export interface Dataset {
  index: string;
  /** Ordre d'affichage des champs pour les événements bruts. */
  fields: string[];
  rows: Row[];
}

export class QueryError extends Error {}

const COMMANDS = ["search", "where", "stats", "table", "fields", "sort", "head", "dedup", "rename", "top"];

// ───────────── Découpage ─────────────

/** Coupe sur un séparateur, sauf entre guillemets. */
function splitOutsideQuotes(text: string, sep: string): string[] {
  const parts: string[] = [];
  let current = "";
  let quoted = false;
  for (const ch of text) {
    if (ch === '"') quoted = !quoted;
    if (ch === sep && !quoted) {
      parts.push(current);
      current = "";
    } else current += ch;
  }
  if (quoted) throw new QueryError("Guillemet non refermé.");
  parts.push(current);
  return parts;
}

/** Jetons : groupes entre guillemets, parenthèses, ou suites sans espace ; les opérateurs sont recollés à leurs opérandes. */
function tokenize(text: string): string[] {
  const glued = text.replace(/\s*(!=|>=|<=|=|>|<)\s*/g, "$1");
  return (glued.match(/[A-Za-z_]\w*\([^()\s]*\)[^\s()]*|[()]|[^\s()"]*"[^"]*"[^\s()]*|[^\s()]+/g) ?? []).filter(Boolean);
}

const unquote = (v: string) => (v.length >= 2 && v.startsWith('"') && v.endsWith('"') ? v.slice(1, -1) : v);

function field(row: Row, name: string): string | number | undefined {
  if (name in row) return row[name];
  const key = Object.keys(row).find((k) => k.toLowerCase() === name.toLowerCase());
  return key === undefined ? undefined : row[key];
}

// ───────────── Conditions ─────────────

type Cond = (row: Row) => boolean;

function wildcard(pattern: string): RegExp {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp(`^${escaped}$`, "i");
}

function compare(op: string, actual: string | number | undefined, expected: string): boolean {
  if (actual === undefined) return op === "!=";
  const a = Number(actual);
  const b = Number(expected);
  const numeric = expected !== "" && !Number.isNaN(b) && String(actual).trim() !== "" && !Number.isNaN(a);
  switch (op) {
    case "=":
      return numeric ? a === b : wildcard(expected).test(String(actual));
    case "!=":
      return numeric ? a !== b : !wildcard(expected).test(String(actual));
    case ">":
    case "<":
    case ">=":
    case "<=": {
      if (!numeric) throw new QueryError(`Comparaison « ${op} » sur une valeur non numérique : ${expected}`);
      return op === ">" ? a > b : op === "<" ? a < b : op === ">=" ? a >= b : a <= b;
    }
  }
  return false;
}

function atom(token: string): Cond {
  const m = token.match(/^([A-Za-z_][\w.()]*)(!=|>=|<=|=|>|<)(.*)$/);
  if (m) {
    const [, name, op, raw] = m;
    const value = unquote(raw);
    return (row) => compare(op, field(row, name), value);
  }
  // Mot seul : recherche dans tous les champs (insensible à la casse, * accepté).
  const re = wildcard(`*${unquote(token)}*`);
  return (row) => Object.values(row).some((v) => re.test(String(v)));
}

/** Expression : conditions reliées par AND (implicite), OR, NOT et parenthèses. */
function parseExpression(tokens: string[]): Cond {
  let pos = 0;
  const peek = () => tokens[pos];
  const isOp = (t: string | undefined, op: string) => t?.toUpperCase() === op;

  function primary(): Cond {
    const t = tokens[pos++];
    if (t === undefined) throw new QueryError("Expression incomplète.");
    if (isOp(t, "NOT")) {
      const inner = primary();
      return (row) => !inner(row);
    }
    if (t === "(") {
      const inner = or();
      if (tokens[pos++] !== ")") throw new QueryError("Parenthèse non refermée.");
      return inner;
    }
    if (t === ")") throw new QueryError("Parenthèse fermante inattendue.");
    return atom(t);
  }
  function and(): Cond {
    const parts = [primary()];
    while (pos < tokens.length && peek() !== ")" && !isOp(peek(), "OR")) {
      if (isOp(peek(), "AND")) pos++;
      parts.push(primary());
    }
    return (row) => parts.every((p) => p(row));
  }
  function or(): Cond {
    const parts = [and()];
    while (isOp(peek(), "OR")) {
      pos++;
      parts.push(and());
    }
    return (row) => parts.some((p) => p(row));
  }

  if (!tokens.length) return () => true;
  const cond = or();
  if (pos < tokens.length) throw new QueryError(`Élément inattendu : ${tokens[pos]}`);
  return cond;
}

// ───────────── Commandes ─────────────

const list = (args: string) =>
  args
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);

function stats(args: string, input: QueryResult): QueryResult {
  const m = args.match(/^(.*?)(?:\s+by\s+(.+))?$/i)!;
  const by = m[2] ? list(m[2]) : [];
  const aggs = splitOutsideQuotes(m[1], ",")
    .flatMap((part) => part.trim().split(/\s+(?=(?:count|dc|sum|avg|min|max|values)\b)/i))
    .map((a) => a.trim())
    .filter(Boolean)
    .map((spec) => {
      const am = spec.match(/^(count|dc|distinct_count|sum|avg|min|max|values)(?:\(([^)]*)\))?(?:\s+as\s+(\S+))?$/i);
      if (!am) throw new QueryError(`Fonction de stats inconnue : ${spec} (disponibles : count, dc, sum, avg, min, max, values).`);
      const fn = am[1].toLowerCase() === "distinct_count" ? "dc" : am[1].toLowerCase();
      if (fn !== "count" && !am[2]) throw new QueryError(`${fn}() attend un champ, par exemple ${fn}(user).`);
      return { fn, arg: am[2]?.trim(), name: am[3] ?? (am[2] ? `${fn}(${am[2].trim()})` : fn) };
    });
  if (!aggs.length) throw new QueryError("stats attend au moins une fonction, par exemple : stats count by src_ip");

  const groups = new Map<string, Row[]>();
  for (const row of input.rows) {
    const values = by.map((f) => field(row, f));
    if (values.some((v) => v === undefined)) continue; // comme SPL : un événement sans le champ est ignoré
    const key = JSON.stringify(values);
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  if (!by.length && !groups.size) groups.set("[]", []);

  const rows = [...groups.entries()].map(([key, rowsOf]) => {
    const out: Row = {};
    (JSON.parse(key) as (string | number)[]).forEach((v, i) => (out[by[i]] = v));
    for (const a of aggs) {
      const vals = a.arg ? rowsOf.map((r) => field(r, a.arg!)).filter((v) => v !== undefined) : [];
      const nums = vals.map(Number).filter((n) => !Number.isNaN(n));
      out[a.name] =
        a.fn === "count"
          ? a.arg
            ? vals.length
            : rowsOf.length
          : a.fn === "dc"
            ? new Set(vals.map(String)).size
            : a.fn === "sum"
              ? nums.reduce((s, n) => s + n, 0)
              : a.fn === "avg"
                ? Math.round((nums.reduce((s, n) => s + n, 0) / Math.max(nums.length, 1)) * 100) / 100
                : a.fn === "min"
                  ? Math.min(...nums)
                  : a.fn === "max"
                    ? Math.max(...nums)
                    : [...new Set(vals.map(String))].sort().join(" · ");
    }
    return out;
  });
  return { columns: [...by, ...aggs.map((a) => a.name)], rows };
}

function sort(args: string, input: QueryResult): QueryResult {
  const specs = args
    .replace(/^\d+\s+/, "")
    .replace(/([+-])\s+/g, "$1")
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((s) => ({ desc: s.startsWith("-"), name: s.replace(/^[+-]/, "") }));
  if (!specs.length) throw new QueryError("sort attend un champ, par exemple : sort -count");
  const rows = [...input.rows].sort((a, b) => {
    for (const { desc, name } of specs) {
      const x = field(a, name);
      const y = field(b, name);
      const nx = Number(x);
      const ny = Number(y);
      const cmp = !Number.isNaN(nx) && !Number.isNaN(ny) ? nx - ny : String(x ?? "").localeCompare(String(y ?? ""));
      if (cmp) return desc ? -cmp : cmp;
    }
    return 0;
  });
  return { ...input, rows };
}

function run(command: string, args: string, input: QueryResult): QueryResult {
  switch (command) {
    case "search":
    case "where": {
      const cond = parseExpression(tokenize(args));
      return { ...input, rows: input.rows.filter(cond) };
    }
    case "stats":
      return stats(args, input);
    case "table":
    case "fields": {
      const cols = list(args);
      if (!cols.length) throw new QueryError(`${command} attend une liste de champs.`);
      return { columns: cols, rows: input.rows.map((r) => Object.fromEntries(cols.map((c) => [c, field(r, c) ?? ""]))) };
    }
    case "sort":
      return sort(args, input);
    case "head": {
      const n = args.trim() ? Number(args.trim()) : 10;
      if (!Number.isInteger(n) || n < 0) throw new QueryError("head attend un nombre, par exemple : head 5");
      return { ...input, rows: input.rows.slice(0, n) };
    }
    case "dedup": {
      const cols = list(args);
      const seen = new Set<string>();
      return {
        ...input,
        rows: input.rows.filter((r) => {
          const key = JSON.stringify(cols.map((c) => field(r, c)));
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        }),
      };
    }
    case "rename": {
      const pairs = args.split(",").map((p) => p.trim().match(/^(\S+)\s+as\s+(\S+)$/i));
      if (pairs.some((p) => !p)) throw new QueryError("rename s'écrit : rename ancien AS nouveau");
      const map = new Map(pairs.map((p) => [p![1].toLowerCase(), p![2]]));
      const ren = (c: string) => map.get(c.toLowerCase()) ?? c;
      return {
        columns: input.columns.map(ren),
        rows: input.rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [ren(k), v]))),
      };
    }
    case "top": {
      const limit = Number(args.match(/limit=(\d+)/i)?.[1] ?? 10);
      const target = list(args.replace(/limit=\d+/i, ""));
      if (!target.length) throw new QueryError("top attend un champ, par exemple : top src_ip");
      const counted = stats(`count by ${target.join(", ")}`, input);
      return { ...sort("-count", counted), rows: sort("-count", counted).rows.slice(0, limit) };
    }
  }
  throw new QueryError(`Commande « ${command} » non prise en charge dans ce lab (disponibles : ${COMMANDS.join(", ")}).`);
}

/** Exécute une requête sur le jeu de données du lab. */
export function runQuery(query: string, data: Dataset): QueryResult {
  const segments = splitOutsideQuotes(query.trim(), "|").map((s) => s.trim());
  if (!segments[0]) throw new QueryError("Commence par une recherche, par exemple : index=" + data.index + " EventCode=4625");

  // Premier segment : la recherche. index=… doit désigner le jeu de données du lab.
  const tokens = tokenize(segments[0]).filter((t) => {
    const m = t.match(/^index=(.+)$/i);
    if (!m) return true;
    if (!wildcard(unquote(m[1])).test(data.index)) throw new QueryError(`Index inconnu : ${m[1]} (index disponible : ${data.index}).`);
    return false;
  });
  let result: QueryResult = { columns: data.fields, rows: data.rows.filter(parseExpression(tokens)) };

  for (const segment of segments.slice(1)) {
    if (!segment) throw new QueryError("Commande vide après un « | ».");
    const [, command, args = ""] = segment.match(/^(\S+)\s*([\s\S]*)$/)!;
    result = run(command.toLowerCase(), args, result);
  }
  return result;
}

/** Vrai si la colonne attendue contient exactement les valeurs attendues (sans tenir compte de l'ordre ni des doublons). */
export function matchesExpected(result: QueryResult, check: { column: string; values: (string | number)[] }): boolean {
  const column = result.columns.find((c) => c.toLowerCase() === check.column.toLowerCase());
  if (!column) return false;
  const got = new Set(result.rows.map((r) => String(r[column]).toLowerCase()));
  const want = new Set(check.values.map((v) => String(v).toLowerCase()));
  return got.size === want.size && [...want].every((v) => got.has(v));
}
