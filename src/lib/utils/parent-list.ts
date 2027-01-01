import { findCreateCell } from "@/lib/utils/create-placement";
import { selectableParentIds } from "@/lib/utils/create-target";
import { comparable } from "@/lib/utils/text-match";
import { recentItems, sortResults, toQuery, type LauncherItem } from "@/lib/utils/launcher-results";
import type { Bit, Node } from "@/types";

// The parent list (SPEC §Launcher, Parent list), pure: the projects a new item may go into, by level, by
// text, and the last edited. `selectableParentIds` alone says which they are.

const RECENT_PARENTS = 3;

export type ParentProject = LauncherItem & { isFull: boolean; holdsProjects: boolean };

export type Parents = {
  /** Of any kind, those left out included. */
  hasProjects: boolean;
  byId: ReadonlyMap<string, ParentProject>;
  /** The last edited first. */
  edited: readonly ParentProject[];
  /** Level by level in the reading order of the Grid. */
  placed: readonly ParentProject[];
};

/**
 * `ownId`: the project of a task that is edited, which holds it already and so is never full for it.
 * `isForFavorites`: the projects that can become Favorites (SPEC §Favorites): without those that are, and none is full.
 */
export function readParents(nodes: readonly Node[], bits: readonly Bit[], ownId: string | null = null, isForFavorites = false): Parents {
  const ids = selectableParentIds(nodes);
  const all = nodes.filter(({ id }) => ids.has(id));
  const selectable = isForFavorites ? all.filter(({ favoriteOrder }) => favoriteOrder === null) : all;
  const choices = new Set(selectable.map(({ id }) => id));
  const holders = new Set(selectable.map(({ parentId }) => parentId));
  const occupied = new Map<string | null, Set<string>>();
  for (const { parentId, x, y } of [...nodes, ...bits]) {
    const cells = occupied.get(parentId) ?? new Set();
    occupied.set(parentId, cells.add(`${x},${y}`));
  }
  // From all of them: a path names a project that is left out too.
  const edited = recentItems(all, [], Infinity).filter(({ id }) => choices.has(id)).map((item): ParentProject => ({
    ...item,
    isFull: !isForFavorites && item.id !== ownId && findCreateCell(occupied.get(item.id) ?? new Set(), "bit") === null,
    holdsProjects: holders.has(item.id),
  }));
  const byId = new Map(edited.map((project) => [project.id, project]));
  const placed = selectable
    .toSorted((a, b) => a.y - b.y || a.x - b.x || (a.id < b.id ? -1 : 1))
    .flatMap(({ id }) => byId.get(id) ?? []);
  return { hasProjects: ids.size > 0, byId, edited, placed };
}

export type ParentRow = { key: string; project: ParentProject; /** Where it is; its group says so already in 둘러보기. */ hasPath: boolean };
export type ParentSection = { key: "recent" | "browse" | "found"; rows: ParentRow[] };

/** `place`: the project gone into, or `null` for the first level. A text finds at every level from anywhere. */
export function parentSections({ edited, placed }: Parents, place: string | null, text: string): ParentSection[] {
  const query = toQuery(text);
  // A project can stand in two groups, so the group is in the key.
  const section = (key: ParentSection["key"], projects: readonly ParentProject[]): ParentSection => ({
    key,
    rows: projects.map((project) => ({ key: `${key}:${project.id}`, project, hasPath: key !== "browse" })),
  });
  const sections =
    query !== ""
      ? [section("found", sortResults(edited.filter(({ title }) => comparable(title).includes(comparable(query))), query))]
      : [
          ...(place === null ? [section("recent", edited.slice(0, RECENT_PARENTS))] : []),
          section("browse", placed.filter(({ parentId }) => parentId === place)),
        ];
  return sections.filter(({ rows }) => rows.length > 0);
}

/** A project gone into, with the text and the selection of the list that was left. */
export type TrailStep = { id: string; text: string; key: string | null };

/** The trail without the projects that are not there any more: its end is the nearest list still there. */
export function livingTrail({ byId }: Parents, trail: readonly TrailStep[]): readonly TrailStep[] {
  const living = trail.filter(({ id }) => byId.has(id));
  return living.length === trail.length ? trail : living;
}
