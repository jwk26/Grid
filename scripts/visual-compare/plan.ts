// Task 277: the pure planning half of the comparison tool (arguments, widths, addresses, folding).
import type { SceneReport } from "./compare.ts";

export type Args = { _: string[] } & Record<string, string | string[]>;
export type Viewport = { width: number; height: number };
export type MapEntryRef = { name: string; kind: string; parent?: string };

const DEFAULT_WIDTHS = ["1920x960", "1024x768"];
// The board draws a Grid-type row at 1920, 1280 and 1024; a row without widths only at 1920.
const DEFAULT_BOARD_WIDTHS = [1920, 1280, 1024];

export function parseArgs(argv: string[]): Args {
  const out: Args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) out[arg.slice(2)] = "true";
      else {
        out[arg.slice(2)] = next;
        i++;
      }
    } else out._.push(arg);
  }
  return out;
}

export function parseWidth(value: string): Viewport {
  const m = /^(\d+)x(\d+)$/.exec(value);
  if (!m) throw new Error(`width must be WIDTHxHEIGHT, not ${value}`);
  return { width: Number(m[1]), height: Number(m[2]) };
}

export function sceneWidths(scene: { widths?: string[] }, only?: string): string[] {
  if (only) return [only];
  return scene.widths ?? DEFAULT_WIDTHS;
}

/**
 * The board takes its width from the address (`/w1280`, `/w1024`), not from the window: at another
 * window size it shrinks its 1920 picture. A row drawn only at 1920 stays at 1920×960, and the
 * comparison is marked "board at 1920" (user, 2026-12-18, Task 277 Q2).
 */
export function buildBoardUrl(
  base: string,
  route: string,
  width: string,
  boardWidths: number[] = DEFAULT_BOARD_WIDTHS,
): { url: string; viewport: Viewport; at1920: boolean } {
  const viewport = parseWidth(width);
  const root = `${base.replace(/\/$/, "")}/${route.replace(/^\//, "")}`;
  if (viewport.width === 1920) return { url: root, viewport, at1920: false };
  if (boardWidths.includes(viewport.width)) return { url: `${root}/w${viewport.width}`, viewport, at1920: false };
  return { url: root, viewport: { width: 1920, height: 960 }, at1920: true };
}

/** `{<title path>}` placeholders take the fixture's ids (board-data.js `ids`). */
export function expandMainPath(template: string, ids: Record<string, string>): string {
  return template.replace(/\{([^}]+)\}/g, (_, key: string) => {
    const id = ids[key];
    if (!id) throw new Error(`the fixture returned no id for "${key}"`);
    return id;
  });
}

/**
 * A child entry (a card's title, icon, date …) of a card found on one side only repeats that one
 * difference; drop those rows and keep the card's own row.
 */
export function foldChildren(report: SceneReport, entries: MapEntryRef[]): SceneReport {
  const parentOf = new Map(entries.filter((e) => e.parent).map((e) => [e.name, e.parent as string]));
  const oneSided = new Set<string>();
  for (const d of report.data) if (d.reason.startsWith("only-")) oneSided.add(`${d.name}\u0000${d.key}`);
  for (const u of report.unpaired) oneSided.add(`${u.name}\u0000${u.key}`);
  const dropped = (name: string, key: string) => {
    const parent = parentOf.get(name);
    if (!parent) return false;
    const base = key.split("#")[0];
    return oneSided.has(`${parent}\u0000${base}`);
  };
  const data = report.data.filter((d) => !dropped(d.name, d.key));
  const copy = report.copy.filter((d) => !dropped(d.name, d.key));
  const unpaired = report.unpaired.filter((u) => !dropped(u.name, u.key));
  return {
    ...report,
    data,
    copy,
    unpaired,
    counts: { ...report.counts, data: data.length, copy: copy.length, unpaired: unpaired.length },
  };
}

const LOCAL_HOSTS = ["localhost", "127.0.0.1"];

/** The tool talks only to a local dev server and local Supabase. */
export function isLocalUrl(url: string): boolean {
  try {
    return LOCAL_HOSTS.includes(new URL(url).hostname);
  } catch {
    return false;
  }
}
