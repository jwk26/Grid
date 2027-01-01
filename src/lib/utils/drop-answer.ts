import { GRID_COLS, GRID_ROWS } from "@/lib/constants";
import type { GridDropData } from "@/lib/grid-dnd";
import type { Cell } from "@/lib/utils/grid-roving";
import type { Bit, Node } from "@/types";

// What a drop does with a card, in one place (SPEC Grid cards, Moving a card): the signals, the spoken words
// and the drop itself ask here, so what shows is what the drop does.

/** The level below which there are no projects. */
const DEEPEST_LEVEL = 2;

export type DropFacts = {
  /** Every Node of the account, those in Trash and in the Archive too: the server counts them for the depth. */
  nodes: readonly Node[];
  /** The Bits that are in neither. */
  bits: readonly Bit[];
};

export type DropCard = { id: string; type: "node" | "bit" };

/** A project, or Home, which has neither an id nor a title. */
export type DropPlace = { id: string | null; title: string | null };

/** `full`: no empty cell. `itself`: the project is or lies inside the card. `deep`: the project is on the deepest level.
 * `tall`: with the projects inside it, the card would reach below that level. */
export type DropRefusal = "full" | "itself" | "deep" | "tall";

export type DropAnswer =
  /** Nothing takes it: no target, one that has gone, a task over Home. */
  | { kind: "none" }
  | { kind: "origin"; cell: Cell }
  | { kind: "move"; cell: Cell }
  /** A task stands there. */
  | { kind: "taken"; cell: Cell; by: { id: string; title: string } }
  /** `cell`: the project's place on the card's own Grid; `null` for a segment of the path. */
  | { kind: "into"; into: DropPlace; cell: Cell | null }
  /** It becomes a Favorite at this place, and stays in its cell. */
  | { kind: "favorite"; place: number }
  | { kind: "refused"; reason: DropRefusal; into: DropPlace; cell: Cell | null };

const NONE: DropAnswer = { kind: "none" };

const isLive = ({ deletedAt, archivedAt }: Node | Bit) => deletedAt === null && archivedAt === null;

const cellOf = ({ x, y }: Cell): Cell => ({ x, y });

/** What stands on a Grid. The built-in Nodes of Home are hidden and hold no cell. */
function itemsOn(parentId: string | null, { nodes, bits }: DropFacts) {
  return {
    nodes: nodes.filter((node) => node.parentId === parentId && isLive(node) && !node.hiddenFromGrid),
    bits: bits.filter((bit) => bit.parentId === parentId && isLive(bit)),
  };
}

function isFull(parentId: string | null, facts: DropFacts): boolean {
  const { nodes, bits } = itemsOn(parentId, facts);
  return new Set([...nodes, ...bits].map(({ x, y }) => `${x},${y}`)).size >= GRID_COLS * GRID_ROWS;
}

/** From a Node up to Home, by the links: after an optimistic move the stored levels inside it are old. */
function chainOf(id: string | null, nodes: readonly Node[]): string[] {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const chain: string[] = [];
  for (let node = id === null ? undefined : byId.get(id); node && !chain.includes(node.id); node = byId.get(node.parentId ?? "")) {
    chain.push(node.id);
  }
  return chain;
}

/** How many levels of projects are inside a Node. */
function levelsInside(id: string, nodes: readonly Node[]): number {
  let level = 0;
  const seen = new Set([id]);
  for (let inside = [id]; ; level += 1) {
    const parents = new Set(inside);
    inside = nodes.filter((node) => node.parentId !== null && parents.has(node.parentId) && !seen.has(node.id)).map((node) => node.id);
    if (inside.length === 0) return level;
    for (const next of inside) seen.add(next);
  }
}

function refusalOf(card: DropCard, targetId: string | null, facts: DropFacts): DropRefusal | null {
  if (card.type === "node") {
    const chain = chainOf(targetId, facts.nodes);
    if (chain.includes(card.id)) return "itself";
    if (chain.length > DEEPEST_LEVEL) return "deep";
    if (chain.length + levelsInside(card.id, facts.nodes) > DEEPEST_LEVEL) return "tall";
  }
  return isFull(targetId, facts) ? "full" : null;
}

function answerInto(card: DropCard, home: string | null, targetId: string | null, facts: DropFacts): DropAnswer {
  const target = targetId === null ? null : facts.nodes.find(({ id }) => id === targetId);
  // A task never stands on Home, and what the card is in already takes nothing.
  if (target === undefined || (target === null && card.type === "bit") || targetId === home) return NONE;
  if (target && (!isLive(target) || target.systemRole !== null)) return NONE;
  const into: DropPlace = { id: targetId, title: target?.title ?? null };
  const cell = target && target.parentId === home ? cellOf(target) : null;
  const reason = refusalOf(card, targetId, facts);
  return reason ? { kind: "refused", reason, into, cell } : { kind: "into", into, cell };
}

/** What a drop of `card` on `target` does, `target` being what the drag found under it (`gridCollisionDetection`). */
export function dropAnswer(card: DropCard, target: GridDropData | undefined, facts: DropFacts): DropAnswer {
  const items: ReadonlyArray<Node | Bit> = card.type === "node" ? facts.nodes : facts.bits;
  const item = items.find(({ id }) => id === card.id);
  if (!target || !item || !isLive(item) || ("systemRole" in item && item.systemRole !== null)) return NONE;
  const home = item.parentId;

  if (target.kind === "grid-favorite-drop") {
    return "favoriteOrder" in item && item.favoriteOrder === null ? { kind: "favorite", place: target.place } : NONE;
  }
  if (target.kind !== "grid-cell") return answerInto(card, home, target.targetNodeId, facts);

  if (target.parentId !== home) return NONE;
  const cell = cellOf(target);
  if (item.x === cell.x && item.y === cell.y) return { kind: "origin", cell };
  const { nodes, bits } = itemsOn(home, facts);
  const isThere = ({ x, y }: Cell) => x === cell.x && y === cell.y;
  const project = nodes.find(isThere);
  if (project) return answerInto(card, home, project.id, facts);
  const task = bits.find(isThere);
  return task ? { kind: "taken", cell, by: { id: task.id, title: task.title } } : { kind: "move", cell };
}
