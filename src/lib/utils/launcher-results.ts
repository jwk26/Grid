import type { CreateDialogRequest } from "@/stores/quick-capture-store";
import type { CreateTarget } from "@/lib/utils/create-target";
import { comparable } from "@/lib/utils/text-match";
import type { Bit, Node } from "@/types";

// What the launcher lists (SPEC §Launcher), pure: the groups in their order, the first selection, the
// recently edited items, a row's path, and where a new item goes with the reason a row is dimmed.
// Order inside a group and the recently edited query: SCHEMA Key Queries.

export const GROUP_LIMIT = 5;
const RECENT_LIMIT = 5;
/** From this many levels on a path is cut to its last two. */
const LONG_PATH = 4;

export type LauncherKind = "node" | "bit" | "chunk" | "idea";
export type CreateKind = "idea" | "node" | "bit";

export type LauncherItem = {
  kind: LauncherKind;
  id: string;
  title: string;
  /** Titles from Home down, without the item: a step's ends with its task, an idea's is empty. */
  path: readonly string[];
  /** The Node whose Grid holds it, or for a step its task's; `null` on Home. */
  parentId: string | null;
  /** A step's task. */
  bitId?: string;
  /** A project's look. */
  icon?: string;
  color?: string;
  mtime: number;
  /** A step's place in its task. */
  order?: number;
};

export const GROUPS: readonly LauncherKind[] = ["node", "bit", "chunk", "idea"];

const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

export function sortResults<Item extends LauncherItem>(items: readonly Item[], query: string): Item[] {
  const sought = comparable(query);
  // As typed before spaces aside, and in both a title that starts with the text before one that holds it.
  const rank = ({ title }: Item) => {
    const lower = title.toLowerCase();
    if (lower.includes(query)) return lower.startsWith(query) ? 0 : 1;
    return comparable(title).startsWith(sought) ? 2 : 3;
  };
  return items.toSorted(
    (a, b) => rank(a) - rank(b) || b.mtime - a.mtime || (a.order ?? 0) - (b.order ?? 0) || byId(a, b),
  );
}

type RecentNode = Pick<Node, "id" | "title" | "parentId" | "level" | "systemRole" | "icon" | "color" | "mtime">;
type RecentBit = Pick<Bit, "id" | "title" | "parentId" | "mtime">;

/** The most recently edited projects, tasks and ideas of the active ones given. */
export function recentItems(nodes: readonly RecentNode[], bits: readonly RecentBit[], limit = RECENT_LIMIT): LauncherItem[] {
  const nodesById = new Map(nodes.map((node) => [node.id, node]));
  const pathTo = (id: string | null): string[] => {
    const path: string[] = [];
    for (let at = id === null ? undefined : nodesById.get(id); at !== undefined && path.length <= nodes.length; ) {
      path.unshift(at.title);
      at = at.parentId === null ? undefined : nodesById.get(at.parentId);
    }
    return path;
  };
  // An edit touches the Node or Bit around it at the same moment: the item inside comes first.
  const found: { depth: number; item: LauncherItem }[] = [];
  for (const { id, title, parentId, level, systemRole, icon, color, mtime } of nodes) {
    if (systemRole !== null) continue;
    found.push({ depth: level, item: { kind: "node", id, title, path: pathTo(parentId), parentId, icon, color, mtime } });
  }
  for (const { id, title, parentId, mtime } of bits) {
    const parent = nodesById.get(parentId);
    const isIdea = parent?.systemRole === "inbox";
    found.push({
      depth: (parent?.level ?? 0) + 1,
      item: { kind: isIdea ? "idea" : "bit", id, title, path: isIdea ? [] : pathTo(parentId), parentId, mtime },
    });
  }
  return found
    .toSorted((a, b) => b.item.mtime - a.item.mtime || b.depth - a.depth || byId(a.item, b.item))
    .slice(0, limit)
    .map(({ item }) => item);
}

export type RowPath = { at: "home" } | { at: "ideas" } | { at: "path"; titles: readonly string[]; isCut: boolean };

/** What a row says about where its item is. */
export function rowPath({ kind, path }: Pick<LauncherItem, "kind" | "path">): RowPath {
  if (kind === "idea") return { at: "ideas" };
  if (path.length === 0) return { at: "home" };
  const isCut = path.length >= LONG_PATH;
  return { at: "path", titles: isCut ? path.slice(-2) : path, isCut };
}

/** The title in pieces, the letters that match the query apart, spaces aside. */
export function markMatches(title: string, query: string): { text: string; isMatch: boolean }[] {
  const lower = title.toLowerCase();
  // A letter that changes its length in lower case would shift every mark.
  const sought = comparable(query);
  if (sought === "" || lower.length !== title.length) return [{ text: title, isMatch: false }];
  // Where each letter that is compared stands in the title.
  const places = Array.from({ length: title.length }, (_, at) => at).filter((at) => !/\s/.test(title[at]));
  const compared = places.map((at) => lower[at]).join("");
  const pieces: { text: string; isMatch: boolean }[] = [];
  let from = 0;
  for (let at = compared.indexOf(sought); at !== -1; at = compared.indexOf(sought, at + sought.length)) {
    const start = places[at];
    if (start > from) pieces.push({ text: title.slice(from, start), isMatch: false });
    from = places[at + sought.length - 1] + 1;
    pieces.push({ text: title.slice(start, from), isMatch: true });
  }
  if (from < title.length) pieces.push({ text: title.slice(from), isMatch: false });
  return pieces;
}

// ── Where a new item goes ──

export type LauncherPlace = { at: "home" } | { at: "grid"; title: string } | { at: "ask" };
export type DimReason = "deepest" | "unavailable" | "full" | "title-too-long";

export type LauncherTarget = {
  /** `null`: Home for a project; for a task, a parent is still to be chosen. */
  parentId: string | null;
  level: number;
  place: LauncherPlace;
  dim: DimReason | null;
};
export type LauncherTargets = { node: LauncherTarget; bit: LauncherTarget };

/** The deepest level a project can have. */
const DEEPEST_LEVEL = 2;

/** The table "Where a new item goes"; `isFull` is about the Grid that `target` names, Home included. */
export function launcherTargets({
  target,
  isAvailable,
  isFull,
}: {
  target: CreateTarget;
  isAvailable: boolean;
  isFull: boolean;
}): LauncherTargets {
  const { parentId, parentNode, level, requireParent } = target;
  const place: LauncherPlace = parentNode === null ? { at: "home" } : { at: "grid", title: parentNode.title };
  const dim: DimReason | null = !isAvailable ? "unavailable" : isFull ? "full" : null;
  return {
    node: { parentId, level, place, dim: isAvailable && level > DEEPEST_LEVEL ? "deepest" : dim },
    bit: requireParent && isAvailable ? { parentId: null, level, place: { at: "ask" }, dim: null } : { parentId, level, place, dim },
  };
}

/** What asks for the create window from the page: with its Grid, and for a task `into` when a project was chosen for it. */
export function createRequest(targets: LauncherTargets, kind: "node" | "bit", { title, into }: { title?: string; into?: string } = {}): CreateDialogRequest {
  const grid = { id: targets.node.parentId, level: targets.node.level };
  return kind === "node" ? { kind, grid, title } : { kind, grid, parentId: into ?? targets.bit.parentId, title };
}

// ── Rows ──

export type LauncherRow =
  | { type: "action"; key: string; kind: CreateKind; target: LauncherTarget | null; dim: DimReason | null }
  | { type: "add"; key: string; kind: CreateKind; title: string; target: LauncherTarget | null; dim: DimReason | null }
  /** What `Enter` makes behind a chip; `title` can be empty. */
  | { type: "preview"; key: string; kind: CreateKind; title: string; target: LauncherTarget | null; dim: DimReason | null }
  /** The way to the create window. */
  | { type: "options"; key: string; kind: CreateKind; target: LauncherTarget | null; dim: DimReason | null }
  | { type: "item"; key: string; item: LauncherItem }
  | { type: "more"; key: string; kind: LauncherKind; count: number };

export type LauncherSection = { key: "actions" | "recent" | LauncherKind | "add" | "chip"; rows: LauncherRow[] };

const CREATE_KINDS: readonly CreateKind[] = ["idea", "node", "bit"];

export type LauncherInput = {
  /** As typed. */
  text: string;
  /** The names of the actions, in the language shown. */
  actionNames: Readonly<Record<CreateKind, string>>;
  titleLimits: Readonly<Record<CreateKind, number>>;
  targets: LauncherTargets;
  /** Found for `text`. */
  results: readonly LauncherItem[];
  recent: readonly LauncherItem[];
  /** The groups shown whole. */
  expanded: ReadonlySet<LauncherKind>;
};

export const toQuery = (text: string): string => text.trim().toLowerCase();

export function launcherSections({
  text,
  actionNames,
  titleLimits,
  targets,
  results,
  recent,
  expanded,
}: LauncherInput): LauncherSection[] {
  const query = toQuery(text);
  const targetOf = (kind: CreateKind) => (kind === "idea" ? null : targets[kind]);
  const itemRow = (item: LauncherItem): LauncherRow => ({ type: "item", key: `${item.kind}:${item.id}`, item });

  const actions = CREATE_KINDS.filter((kind) => comparable(actionNames[kind]).includes(comparable(query))).map((kind): LauncherRow => {
    const target = targetOf(kind);
    return { type: "action", key: `action:${kind}`, kind, target, dim: target?.dim ?? null };
  });
  const sections: LauncherSection[] = [{ key: "actions", rows: actions }];

  if (query === "") {
    sections.push({ key: "recent", rows: recent.map(itemRow) });
    return sections.filter(({ rows }) => rows.length > 0);
  }

  for (const kind of GROUPS) {
    const found = sortResults(results.filter((item) => item.kind === kind), query);
    const shown = expanded.has(kind) ? found : found.slice(0, GROUP_LIMIT);
    const rows = shown.map(itemRow);
    if (shown.length < found.length) rows.push({ type: "more", key: `more:${kind}`, kind, count: found.length - shown.length });
    sections.push({ key: kind, rows });
  }

  const title = text.trim();
  sections.push({
    key: "add",
    rows: CREATE_KINDS.map((kind) => {
      const target = targetOf(kind);
      const dim = target?.dim ?? (title.length > titleLimits[kind] ? "title-too-long" : null);
      return { type: "add", key: `add:${kind}`, kind, title, target, dim };
    }),
  });
  return sections.filter(({ rows }) => rows.length > 0);
}

export const isDim = (row: LauncherRow): boolean => "dim" in row && row.dim !== null;

/** The row selected at first: the first result, otherwise the first action, otherwise the first add row. */
export function firstSelection(sections: readonly LauncherSection[]): string | null {
  const isTyping = sections.some(({ key }) => key === "add");
  const rows = sections.flatMap((section) => section.rows).filter((row) => !isDim(row));
  const result = isTyping ? rows.find(({ type }) => type === "item") : undefined;
  return (result ?? rows[0])?.key ?? null;
}

/** The next row up or down that is not dimmed, around the ends. */
export function moveSelection(sections: readonly LauncherSection[], from: string | null, by: 1 | -1): string | null {
  return stepKey(sections.flatMap((section) => section.rows).filter((row) => !isDim(row)).map(({ key }) => key), from, by);
}

/** The next key up or down, around the ends. */
export function stepKey(keys: readonly string[], from: string | null, by: 1 | -1): string | null {
  if (keys.length === 0) return null;
  const at = from === null ? -1 : keys.indexOf(from);
  if (at === -1) return by === 1 ? keys[0] : keys[keys.length - 1];
  return keys[(at + by + keys.length) % keys.length];
}
