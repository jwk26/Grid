// Task 277: the in-page half of the comparison tool. `captureInPage` runs inside a page through
// `page.evaluate`, so it must stay self-contained (no imports, no closures over this module).

// The fixed `data-*` slot vocabulary (DESIGN_TOKENS Visual Stage Contract, "Fixed data-* slots").
// Only these values pair automatically; anything else is left to the per-surface map.
export const SLOT_VALUES = {
  surface: ["pane", "dialog", "alert", "window", "menu", "toast", "balloon"],
  part: [
    "button", "field", "reason", "check", "radio", "seg", "row", "list", "more", "tag", "count", "due", "timer",
    "loading", "bar", "item", "popup", "head", "scroll", "title", "close", "zoom", "info", "drop", "well",
    "sidebar", "signal", "quitbar", "quickadd", "choice", "candidate", "spot", "backup", "band",
  ],
};

/**
 * spec: {
 *   stage: selector of a scaled stage or null,
 *   scope: selector the slot search is limited to, or null for the document,
 *   entries: [{ name, kind, selector, parent?, key, keyMap?, limit?, compareText?, text?, cell? }],
 *   slots: { surface: string[], part: string[] } | null,
 *   properties: string[],
 * }
 *   origin: selector whose top-left is (0, 0) for top-level entries, or null for the stage (or page),
 *     or "self": each top-level element is its own origin (a part compared with a catalog specimen,
 *     where the two pages place it differently; Task 281),
 * Returns { scale, elements, empty }: elements [{ name, key, text, box, cell, styles, clip }], where
 * `box` is in unscaled CSS px — relative to the parent entry's element for a child entry, otherwise
 * to `origin` — so a card in another cell or a window in another place does not move its children's
 * offsets (Task 277 stage B review 1, 2); `clip` is the on-screen rectangle for a crop; `empty` names
 * the entries that matched nothing on this side.
 */
export function captureInPage(spec) {
  const norm = (s) => (s ?? "").replace(/\s+/g, " ").trim();
  const stageEl = spec.stage ? document.querySelector(spec.stage) : null;
  const stageRect = stageEl ? stageEl.getBoundingClientRect() : { left: 0, top: 0 };
  // A scaled stage: getBoundingClientRect returns scaled values, offsetWidth the unscaled ones.
  const scale = stageEl && stageEl.offsetWidth ? stageEl.getBoundingClientRect().width / stageEl.offsetWidth : 1;

  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const cs = getComputedStyle(el);
    return cs.display !== "none" && cs.visibility !== "hidden" && (cs.opacity === "" || Number(cs.opacity) > 0);
  };
  const selfOrigin = spec.origin === "self";
  const originEl = spec.origin && !selfOrigin ? document.querySelector(spec.origin) : null;
  const originRect = originEl ? originEl.getBoundingClientRect() : stageRect;
  const boxOf = (el, relativeTo) => {
    const r = el.getBoundingClientRect();
    const o = relativeTo ? relativeTo.getBoundingClientRect() : originRect;
    return {
      x: (r.left - o.left) / scale,
      y: (r.top - o.top) / scale,
      width: r.width / scale,
      height: r.height / scale,
    };
  };
  const clipOf = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, width: r.width, height: r.height };
  };
  // fill and stroke mean something only on SVG elements.
  const SVG_ONLY = new Set(["fill", "stroke"]);
  const stylesOf = (el) => {
    const cs = getComputedStyle(el);
    const svg = el instanceof SVGElement;
    const out = {};
    for (const p of spec.properties) if (svg || !SVG_ONLY.has(p)) out[p] = cs.getPropertyValue(p);
    return out;
  };
  const keyOf = (el, key, index) => {
    if (key === "fixed") return "";
    if (key === "order") return String(index);
    if (key === "text") return norm(el.textContent);
    if (key.startsWith("text:")) return norm(el.querySelector(key.slice(5))?.textContent);
    if (key.startsWith("attr:")) return norm(el.getAttribute(key.slice(5)));
    return String(index);
  };
  const cellOf = (el, cell) => {
    if (!cell) return null;
    if (cell.closestAttr) {
      const holder = el.closest(`[${cell.closestAttr}]`);
      const parts = holder?.getAttribute(cell.closestAttr)?.split(",").map(Number);
      return parts && parts.length === 2 && parts.every(Number.isFinite) ? parts : null;
    }
    if (cell.grid) {
      const grid = document.querySelector(cell.grid);
      if (!grid) return null;
      // The first cell a card covers: its top-left edge plus half a cell (a centre would fall on the
      // line between the two cells of a two-cell card).
      const g = grid.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const cw = g.width / cell.cols;
      const ch = g.height / cell.rows;
      return [Math.floor((r.left - g.left + cw / 2) / cw), Math.floor((r.top - g.top + ch / 2) / ch)];
    }
    return null;
  };
  const record = (entry, el, key, parentEl) => ({
    name: entry.name,
    key,
    text: entry.compareText ? norm(el.textContent) : "",
    box: boxOf(el, parentEl ?? (selfOrigin ? el : undefined)),
    cell: cellOf(el, entry.cell),
    styles: stylesOf(el),
    clip: clipOf(el),
  });

  const elements = [];
  const empty = [];
  const taken = new Set(); // elements a map entry captured, so a slot does not report them again
  const byName = new Map(); // entry name -> [{ el, key, parentEl }]
  for (const entry of spec.entries) {
    const found = [];
    if (entry.parent) {
      for (const parent of byName.get(entry.parent) ?? []) {
        const inside = [...parent.el.querySelectorAll(entry.selector)].filter(visible);
        inside.forEach((el, i) =>
          found.push({ el, key: inside.length > 1 ? `${parent.key}#${entry.keyMap?.[i] ?? i}` : parent.key, parentEl: parent.el }),
        );
      }
    } else {
      const all = [...document.querySelectorAll(entry.selector)].filter(visible).slice(0, entry.limit ?? Infinity);
      all.forEach((el, i) => {
        const raw = keyOf(el, entry.key ?? "order", i);
        found.push({ el, key: entry.keyMap?.[raw] ?? raw });
      });
    }
    byName.set(entry.name, found);
    if (!found.length && !(entry.parent && !(byName.get(entry.parent) ?? []).length)) empty.push(entry.name);
    for (const { el, key, parentEl } of found) {
      taken.add(el);
      elements.push(record(entry, el, key, parentEl));
    }
  }

  if (spec.slots) {
    const root = spec.scope ? document.querySelector(spec.scope) : document;
    const signature = (el) => {
      const surface = el.getAttribute("data-surface");
      const part = el.getAttribute("data-part");
      const known = (surface && spec.slots.surface.includes(surface)) || (part && spec.slots.part.includes(part));
      if (!known) return null;
      return ["surface", "part", "kind", "variant", "tone"]
        .map((a) => [a, el.getAttribute(`data-${a}`)])
        .filter(([, v]) => v)
        .map(([a, v]) => `${a}=${v}`)
        .join(" ");
    };
    // Key a slot by its own short text (a button's label) when it has one, so two sides with a
    // different number of buttons still pair the same buttons; otherwise by order within its kind.
    const counts = new Map();
    for (const el of root ? root.querySelectorAll("[data-surface], [data-part]") : []) {
      if (taken.has(el) || !visible(el)) continue;
      const sig = signature(el);
      if (!sig) continue;
      const text = norm(el.textContent);
      const short = text && text.length <= 24 && el.children.length <= 2 ? text : null;
      const base = short ?? "#";
      const n = counts.get(`${sig}\u0000${base}`) ?? 0;
      counts.set(`${sig}\u0000${base}`, n + 1);
      const key = short ? (n ? `${short}#${n}` : short) : String(n);
      elements.push(record({ name: `slot ${sig}`, kind: "chrome", compareText: false }, el, key));
    }
  }
  return { scale, elements, empty };
}
