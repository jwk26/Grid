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

/** The board's items that a guest can have: `VARIANTS` of board-data.js. */
export const VARIANTS = ["rest", "long", "sep-child", "parent-arch", "days"];
/** What local Supabase allows in an hour (`supabase/config.toml`). */
const MAX_GUESTS = 30;
export type Guest = { variant: string | null };
type Planned = { label: string; scene: { variant?: string; ownGuest?: boolean } };

/**
 * The guests that a run needs and which one each job opens (`guestOf`, by the job's place): one for the plain
 * demo, one for each variant of the board's items, and one of its own, at each width, for a scene that writes.
 */
export function planGuests(jobs: readonly Planned[]): { guests: Guest[]; guestOf: number[] } {
  const keys: string[] = [];
  const guests: Guest[] = [];
  const guestOf = jobs.map(({ label, scene: { variant = null, ownGuest = false } }) => {
    if (variant !== null && !VARIANTS.includes(variant)) throw new Error(`${label}: no variant "${variant}" (${VARIANTS.join(", ")})`);
    if (typeof ownGuest !== "boolean") throw new Error(`${label}: \`ownGuest\` is true or false`);
    const key = JSON.stringify([variant, ownGuest ? label : null]);
    if (!keys.includes(key)) {
      keys.push(key);
      guests.push({ variant });
    }
    return keys.indexOf(key);
  });
  if (guests.length > MAX_GUESTS) throw new Error(`${guests.length} guests in one run; local Supabase allows ${MAX_GUESTS} an hour. Name fewer scenes`);
  return { guests, guestOf };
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
  // One-sided keys per entry name. A child's key is its parent's key, or that key + "#<n>" when the
  // parent holds several; a title may itself contain "#", so match the whole parent key.
  const oneSided = new Map<string, string[]>();
  const add = (name: string, key: string) => oneSided.set(name, [...(oneSided.get(name) ?? []), key]);
  for (const d of report.data) if (d.reason.startsWith("only-")) add(d.name, d.key);
  for (const u of report.unpaired) add(u.name, u.key);
  const dropped = (name: string, key: string) => {
    const parent = parentOf.get(name);
    if (!parent) return false;
    return (oneSided.get(parent) ?? []).some((pk) => key === pk || (key.startsWith(`${pk}#`) && /^\d+$/.test(key.slice(pk.length + 1))));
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

/**
 * The board draws the demo world as if the seed moment were local midnight of its day (a task due
 * in 20 hours reads 8:00 PM). Running main's browser in the fixed-offset zone where the guest's seed
 * moment falls in the hour after midnight keeps every sub-day deadline on the same side of a day
 * line as the board, whatever the hour of the run (Task 277 finish review 1). Etc/GMT signs are
 * inverted: Etc/GMT-10 is UTC+10.
 */
export function timezoneForMidnight(seedTimeMs: number): { timezoneId: string; offsetHours: number } {
  const hour = new Date(seedTimeMs).getUTCHours();
  const offsetHours = hour === 0 ? 0 : hour <= 12 ? -hour : 24 - hour;
  const timezoneId = offsetHours === 0 ? "Etc/GMT" : `Etc/GMT${offsetHours > 0 ? "-" : "+"}${Math.abs(offsetHours)}`;
  return { timezoneId, offsetHours };
}

/**
 * The day `days` after the moment, as `yyyy-mm-dd`, read in the run's time zone: a step names a day by
 * its distance from today, so that it holds at a month's and a year's end (Task 309).
 */
export function isoDayAt(nowMs: number, timeZone: string, days: number): string {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(nowMs);
  const part = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return new Date(Date.UTC(part("year"), part("month") - 1, part("day") + days)).toISOString().slice(0, 10);
}

/** How many months a picker that shows `shownIso`'s month must turn to show `targetIso`'s; below 0 is back. */
export function monthsBetween(shownIso: string, targetIso: string): number {
  const months = (iso: string) => Number(iso.slice(0, 4)) * 12 + Number(iso.slice(5, 7));
  return months(targetIso) - months(shownIso);
}

const STEP_ACTIONS = ["click", "hover", "rightClick", "focus", "fill", "press", "waitFor", "wait", "day", "drag"] as const;
export type StepAction = (typeof STEP_ACTIONS)[number];

/** The one action of a step; none, two or an unknown word would be skipped without a sign. */
export function stepAction(step: Record<string, unknown>): StepAction {
  const words = Object.keys(step).filter((word) => !(word === "value" && "fill" in step) && !(word === "by" && "drag" in step));
  const action = STEP_ACTIONS.find((known) => known === words[0]);
  if (words.length !== 1 || !action) throw new Error("a step has exactly one action that this tool knows");
  return action;
}

type Placed = { id: string; parent_id: string | null; x: number; y: number; deleted_at: unknown; archived_at: unknown };

/** A snapshot with an item in every empty cell of one Grid (`null`: Home, with projects): copies of one that is there. */
export function fillSnapshot<Snapshot extends { nodes: Placed[]; bits: Placed[] }>(snapshot: Snapshot, gridId: string | null): Snapshot {
  const isThere = (row: Placed) => row.parent_id === gridId && !row.deleted_at && !row.archived_at && (row as { hidden_from_grid?: boolean }).hidden_from_grid !== true;
  const taken = new Set([...snapshot.nodes, ...snapshot.bits].filter(isThere).map(({ x, y }) => `${x},${y}`));
  const list = gridId === null ? "nodes" : "bits";
  const model = snapshot[list].find((row) => (gridId === null ? isThere(row) : !row.deleted_at && !row.archived_at));
  if (!model) throw new Error("no item to copy");
  const added: Placed[] = [];
  for (let y = 0; y < 9; y += 1) {
    for (let x = 0; x < 18; x += 1) {
      if (!taken.has(`${x},${y}`)) added.push({ ...model, id: crypto.randomUUID(), parent_id: gridId, x, y });
    }
  }
  return { ...snapshot, [list]: [...snapshot[list], ...added] };
}
