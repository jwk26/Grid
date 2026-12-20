// Pure comparison of computed styles captured from the board and the app.

export type Box = { x: number; y: number; width: number; height: number };
export type Captured = {
  name: string;
  key: string;
  text: string;
  box: Box;
  cell: [number, number] | null;
  styles: Record<string, string>;
};
export type EntryKind = "chrome" | "item";
// `text: "data"` files a chrome entry's text difference as data (a date, a count) rather than copy.
export type Entry = { name: string; kind: EntryKind; text?: "data" | "copy" };
export type Category = "colour" | "size" | "spacing" | "border" | "radius" | "shadow" | "type";
export type AppearanceDiff = {
  name: string;
  key: string;
  category: Category;
  property: string;
  board: string;
  main: string;
};
export type DataDiff = {
  name: string;
  key: string;
  reason: "only-board" | "only-main" | "cell" | "text";
  board: string;
  main: string;
};
export type CopyDiff = { name: string; key: string; board: string; main: string };
export type Unpaired = { side: "board" | "main"; name: string; key: string };
export type SceneReport = {
  appearance: AppearanceDiff[];
  data: DataDiff[];
  copy: CopyDiff[];
  unpaired: Unpaired[];
  counts: Record<Category, number> & { data: number; copy: number; unpaired: number };
  pairs: number;
};

export const PROPERTIES: Record<Category, string[]> = {
  colour: [
    "color",
    "background-color",
    "border-top-color",
    "border-right-color",
    "border-bottom-color",
    "border-left-color",
    "outline-color",
    "fill",
    "stroke",
  ],
  size: ["width", "height"],
  spacing: [
    "padding-top",
    "padding-right",
    "padding-bottom",
    "padding-left",
    "margin-top",
    "margin-right",
    "margin-bottom",
    "margin-left",
    "gap",
    "row-gap",
    "column-gap",
    "offset-x",
    "offset-y",
  ],
  border: [
    "border-top-width",
    "border-right-width",
    "border-bottom-width",
    "border-left-width",
    "border-top-style",
    "border-right-style",
    "border-bottom-style",
    "border-left-style",
    "outline-width",
    "outline-style",
  ],
  radius: [
    "border-top-left-radius",
    "border-top-right-radius",
    "border-bottom-right-radius",
    "border-bottom-left-radius",
  ],
  shadow: ["box-shadow", "text-shadow"],
  type: [
    "font-family",
    "font-size",
    "font-weight",
    "font-style",
    "line-height",
    "letter-spacing",
    "text-transform",
    "text-align",
  ],
};

const CATEGORIES: Category[] = ["colour", "size", "spacing", "border", "radius", "shadow", "type"];
const BOX_PROPERTIES = ["width", "height", "offset-x", "offset-y"];

export const STYLE_PROPERTIES: string[] = CATEGORIES.flatMap((c) => PROPERTIES[c]).filter(
  (p) => !BOX_PROPERTIES.includes(p),
);

type Rgba = [number, number, number, number];

// One colour function: rgb()/rgba(), color(srgb …), oklab(), oklch() (Tailwind v4 opacity
// modifiers compute to oklab). Other spaces (lab, lch …) stay as text.
const COLOR_RE = /(?:rgba?|oklab|oklch)\([^)]*\)|color\(\s*srgb\s+[^)]*\)/g;

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

function parseAlpha(token: string | undefined): number {
  if (token === undefined) return 1;
  const n = token.endsWith("%") ? parseFloat(token) / 100 : parseFloat(token);
  return clamp(n, 0, 1);
}

const toByte = (c: number) => clamp(Math.round(c * 255), 0, 255);

// OKLab to sRGB (Björn Ottosson's matrices), then the sRGB transfer curve.
function oklabToRgb(L: number, a: number, b: number): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const gamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.sign(c) * Math.abs(c) ** (1 / 2.4) - 0.055);
  return [toByte(gamma(lin[0])), toByte(gamma(lin[1])), toByte(gamma(lin[2]))];
}

// Parse one colour function (its whole text) into channels.
function parseColorFunction(text: string): Rgba | null {
  const m = /^(rgba?|oklab|oklch|color)\(\s*(?:srgb\s+)?([^)]*)\)$/.exec(text.trim());
  if (!m) return null;
  const fn = m[1];
  if (fn === "color" && !/^color\(\s*srgb\s/.test(text.trim())) return null;
  const tokens = m[2].split(/[\s,/]+/).filter(Boolean);
  if (tokens.length < 3) return null;
  const num = (t: string, percentOf = 1) => (t.endsWith("%") ? (parseFloat(t) / 100) * percentOf : parseFloat(t));
  let chan: [number, number, number];
  if (fn === "oklab" || fn === "oklch") {
    const L = num(tokens[0]);
    let a: number;
    let b: number;
    if (fn === "oklab") {
      a = num(tokens[1], 0.4);
      b = num(tokens[2], 0.4);
    } else {
      const c = num(tokens[1], 0.4);
      const h = tokens[2] === "none" ? 0 : (parseFloat(tokens[2]) * Math.PI) / 180;
      a = c * Math.cos(h);
      b = c * Math.sin(h);
    }
    chan = oklabToRgb(L, a, b);
  } else if (fn === "color") {
    chan = [toByte(num(tokens[0])), toByte(num(tokens[1])), toByte(num(tokens[2]))];
  } else {
    chan = [0, 1, 2].map((i) => clamp(Math.round(num(tokens[i], 255)), 0, 255)) as [number, number, number];
  }
  if (chan.some((c) => Number.isNaN(c))) return null;
  const alpha = parseAlpha(tokens[3]);
  if (Number.isNaN(alpha)) return null;
  return [chan[0], chan[1], chan[2], alpha];
}

function formatRgba([r, g, b, a]: Rgba): string {
  return `rgba(${r}, ${g}, ${b}, ${Number(a.toFixed(3))})`;
}

function parseColor(value: string): Rgba | null {
  const v = value.trim();
  if (v === "transparent") return [0, 0, 0, 0];
  return parseColorFunction(v);
}

export function normalizeColor(value: string): string {
  const c = parseColor(value);
  return c ? formatRgba(c) : value.trim();
}

function collapse(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function normalizeValue(property: string, value: string): string {
  if (PROPERTIES.colour.includes(property)) return normalizeColor(value);
  if (property === "box-shadow" || property === "text-shadow") {
    const replaced = collapse(
      value.replace(COLOR_RE, (full) => {
        const c = parseColorFunction(full);
        return c ? formatRgba(c) : full;
      }),
    );
    // Layers that are all transparent draw nothing: the same as none.
    const layers = replaced.split(/,\s*(?![^()]*\))/);
    if (replaced !== "none" && layers.every((l) => l.startsWith("rgba(") && /, 0\) /.test(l))) return "none";
    return replaced;
  }
  if (property === "text-align") {
    const v = collapse(value);
    return v === "start" ? "left" : v === "end" ? "right" : v;
  }
  if (property === "letter-spacing" && collapse(value) === "normal") return "0px";
  if (property === "font-family") {
    return collapse(value.toLowerCase().replace(/["']/g, "").replace(/\s*,\s*/g, ", "));
  }
  return collapse(value);
}

const PX_ONLY_RE = /^-?(?:\d+\.?\d*|\.\d+)px(?: -?(?:\d+\.?\d*|\.\d+)px)*$/;

export function sameValue(property: string, a: string, b: string, tolerancePx = 0.5): boolean {
  const na = normalizeValue(property, a);
  const nb = normalizeValue(property, b);
  if (na === nb) return true;
  if (PROPERTIES.colour.includes(property)) {
    const ca = parseColor(na);
    const cb = parseColor(nb);
    if (!ca || !cb) return false;
    return (
      Math.abs(ca[0] - cb[0]) <= 1 &&
      Math.abs(ca[1] - cb[1]) <= 1 &&
      Math.abs(ca[2] - cb[2]) <= 1 &&
      Math.abs(ca[3] - cb[3]) <= 0.01 + 1e-9
    );
  }
  if (PX_ONLY_RE.test(na) && PX_ONLY_RE.test(nb)) {
    const ta = na.split(" ");
    const tb = nb.split(" ");
    if (ta.length !== tb.length) return false;
    return ta.every((t, i) => Math.abs(parseFloat(t) - parseFloat(tb[i])) <= tolerancePx + 1e-9);
  }
  return false;
}

// A border side or an outline that a side does not draw: zero width, or style none or hidden.
function drawn(styles: Record<string, string>, width: string, style: string): boolean {
  const w = parseFloat(styles[width] ?? "0");
  const st = (styles[style] ?? "none").trim();
  return w > 0 && st !== "none" && st !== "hidden";
}

const LINE_GROUPS: [string, string, string][] = [
  ["border-top-width", "border-top-style", "border-top-color"],
  ["border-right-width", "border-right-style", "border-right-color"],
  ["border-bottom-width", "border-bottom-style", "border-bottom-color"],
  ["border-left-width", "border-left-style", "border-left-color"],
  ["outline-width", "outline-style", "outline-color"],
];

/** Width, style and colour of a border side or the outline that neither side draws say nothing. */
function undrawnLines(board: Captured, main: Captured): Set<string> {
  const skip = new Set<string>();
  for (const [w, st, c] of LINE_GROUPS) {
    if (!drawn(board.styles, w, st) && !drawn(main.styles, w, st)) {
      skip.add(w);
      skip.add(st);
      skip.add(c);
    }
  }
  return skip;
}

function percentToPx(value: string, size: number): string {
  const m = /^(-?\d*\.?\d+)%$/.exec(value.trim());
  return m ? px((parseFloat(m[1]) / 100) * size) : value;
}

function px(n: number): string {
  return `${Number(n.toFixed(1))}px`;
}

export function diffPair(entry: Entry, board: Captured, main: Captured, tolerancePx = 0.5): AppearanceDiff[] {
  const out: AppearanceDiff[] = [];
  const skip = undrawnLines(board, main);
  for (const category of CATEGORIES) {
    for (const property of PROPERTIES[category]) {
      if (skip.has(property)) continue;
      let b: string;
      let m: string;
      if (property === "width" || property === "height") {
        b = px(board.box[property]);
        m = px(main.box[property]);
      } else if (property === "offset-x" || property === "offset-y") {
        if (entry.kind !== "chrome") continue;
        const axis = property === "offset-x" ? "x" : "y";
        b = px(board.box[axis]);
        m = px(main.box[axis]);
      } else {
        const bv = board.styles[property];
        const mv = main.styles[property];
        if (bv === undefined || mv === undefined) continue;
        // A percentage radius is a share of the element's own width.
        const radius = category === "radius";
        b = radius ? percentToPx(bv, board.box.width) : bv;
        m = radius ? percentToPx(mv, main.box.width) : mv;
      }
      if (!sameValue(property, b, m, tolerancePx)) {
        out.push({
          name: board.name,
          key: board.key,
          category,
          property,
          board: normalizeValue(property, b),
          main: normalizeValue(property, m),
        });
      }
    }
  }
  return out;
}

function groupByNameKey(list: Captured[]): Map<string, Map<string, Captured[]>> {
  const names = new Map<string, Map<string, Captured[]>>();
  for (const c of list) {
    let keys = names.get(c.name);
    if (!keys) names.set(c.name, (keys = new Map()));
    let arr = keys.get(c.key);
    if (!arr) keys.set(c.key, (arr = []));
    arr.push(c);
  }
  return names;
}

export function pairCaptured(
  board: Captured[],
  main: Captured[],
): { pairs: [Captured, Captured][]; onlyBoard: Captured[]; onlyMain: Captured[] } {
  const gb = groupByNameKey(board);
  const gm = groupByNameKey(main);
  const pairs: [Captured, Captured][] = [];
  const onlyBoard: Captured[] = [];
  const onlyMain: Captured[] = [];
  const names = [...gb.keys(), ...[...gm.keys()].filter((n) => !gb.has(n))];
  for (const name of names) {
    const kb = gb.get(name) ?? new Map<string, Captured[]>();
    const km = gm.get(name) ?? new Map<string, Captured[]>();
    const keys = [...kb.keys(), ...[...km.keys()].filter((k) => !kb.has(k))];
    for (const key of keys) {
      const lb = kb.get(key) ?? [];
      const lm = km.get(key) ?? [];
      const n = Math.min(lb.length, lm.length);
      for (let i = 0; i < n; i++) pairs.push([lb[i], lm[i]]);
      onlyBoard.push(...lb.slice(n));
      onlyMain.push(...lm.slice(n));
    }
  }
  return { pairs, onlyBoard, onlyMain };
}

export function compareScene(
  entries: Entry[],
  board: Captured[],
  main: Captured[],
  tolerancePx = 0.5,
): SceneReport {
  const kinds = new Map(entries.map((e) => [e.name, e]));
  const known = (c: Captured) => kinds.has(c.name);
  const { pairs, onlyBoard, onlyMain } = pairCaptured(board.filter(known), main.filter(known));

  const appearance: AppearanceDiff[] = [];
  const data: DataDiff[] = [];
  const copy: CopyDiff[] = [];
  const unpaired: Unpaired[] = [];

  for (const [b, m] of pairs) {
    const entry = kinds.get(b.name)!;
    appearance.push(...diffPair(entry, b, m, tolerancePx));
    if (entry.kind === "item" && b.cell && m.cell && (b.cell[0] !== m.cell[0] || b.cell[1] !== m.cell[1])) {
      data.push({
        name: b.name,
        key: b.key,
        reason: "cell",
        board: `${b.cell[0]},${b.cell[1]}`,
        main: `${m.cell[0]},${m.cell[1]}`,
      });
    }
    if (b.text !== m.text) {
      if (entry.kind === "item" || entry.text === "data") {
        data.push({ name: b.name, key: b.key, reason: "text", board: b.text, main: m.text });
      } else {
        copy.push({ name: b.name, key: b.key, board: b.text, main: m.text });
      }
    }
  }

  const leftovers: [Captured[], "board" | "main"][] = [
    [onlyBoard, "board"],
    [onlyMain, "main"],
  ];
  for (const [list, side] of leftovers) {
    for (const c of list) {
      if (kinds.get(c.name)!.kind === "item") {
        data.push({
          name: c.name,
          key: c.key,
          reason: side === "board" ? "only-board" : "only-main",
          board: side === "board" ? c.text : "",
          main: side === "main" ? c.text : "",
        });
      } else {
        unpaired.push({ side, name: c.name, key: c.key });
      }
    }
  }

  const counts = {
    colour: 0,
    size: 0,
    spacing: 0,
    border: 0,
    radius: 0,
    shadow: 0,
    type: 0,
    data: data.length,
    copy: copy.length,
    unpaired: unpaired.length,
  };
  for (const d of appearance) counts[d.category]++;

  return { appearance, data, copy, unpaired, counts, pairs: pairs.length };
}

export function formatCounts(counts: SceneReport["counts"]): string {
  return [...CATEGORIES, "data", "copy", "unpaired"]
    .map((k) => `${k} ${counts[k as keyof SceneReport["counts"]]}`)
    .join(" · ");
}
