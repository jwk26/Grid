import { describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import {
  accountFromRow,
  accountToRow,
  bitCreateToRow,
  bitFromRow,
  bitPatchToRow,
  bitToRow,
  chunkCreateToRow,
  chunkFromRow,
  chunkPatchToRow,
  chunkToRow,
  nodeCreateToRow,
  nodeFromRow,
  nodePatchToRow,
  nodeToRow,
  scratchBreakdownFromRow,
  scratchBreakdownToRow,
  stagedCandidateFromRow,
  stagedCandidateToRow,
} from "@/lib/db/row-mapping";
import type { Bit, Chunk, Node, ScratchBreakdown, StagedCandidate } from "@/lib/db/schema";

const USER_ID = "00000000-0000-4000-8000-0000000000aa";

const snake = (key: string) => key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

describe("row mapping", () => {
  const cases = [
    ["node", baseEntities.node as Node, nodeToRow, nodeFromRow],
    ["bit", baseEntities.bit as Bit, bitToRow, bitFromRow],
    ["chunk", baseEntities.chunk as Chunk, chunkToRow, chunkFromRow],
    [
      "scratchBreakdown",
      baseEntities.scratchBreakdown as ScratchBreakdown,
      scratchBreakdownToRow,
      scratchBreakdownFromRow,
    ],
    [
      "stagedCandidate",
      baseEntities.stagedCandidate as StagedCandidate,
      stagedCandidateToRow,
      stagedCandidateFromRow,
    ],
  ] as const;

  it.each(cases)("%s round-trips and uses the snake_case column names", (_name, entity, toRow, fromRow) => {
    const row = (toRow as (e: typeof entity, userId: string) => Record<string, unknown>)(entity, USER_ID);
    expect(Object.keys(row).sort()).toEqual(
      [...Object.keys(entity).map(snake), "user_id"].sort(),
    );
    expect(row.user_id).toBe(USER_ID);
    expect((fromRow as (r: never) => unknown)(row as never)).toEqual(entity);
  });

  it("round-trips an account", () => {
    const account = {
      userId: USER_ID,
      createdAt: 1,
      lastVisitAt: 2,
      seededAt: null,
      deletionRequestedAt: null,
    };
    const row = accountToRow(account);
    expect(Object.keys(row).sort()).toEqual(Object.keys(account).map(snake).sort());
    expect(accountFromRow(row)).toEqual(account);
  });

  describe("favorite_order", () => {
    it("maps a Favorite place and null in both directions, the Undo row included", () => {
      for (const favoriteOrder of [0, 3, null]) {
        const node: Node = { ...baseEntities.node, favoriteOrder };
        const row = nodeToRow(node, USER_ID);
        expect(row.favorite_order).toBe(favoriteOrder);
        expect(nodeFromRow(row)).toEqual(node);
      }
    });
  });

  describe("nodePatchToRow", () => {
    it("maps every update_node key to its column and keeps null", () => {
      expect(
        nodePatchToRow({
          title: "T",
          color: "hsl(1, 2%, 3%)",
          icon: "i",
          deadline: null,
          deadlineAllDay: true,
          parentId: null,
          x: 1,
          y: 2,
          hiddenFromGrid: false,
          pastDeadlineDismissed: true,
        }),
      ).toEqual({
        title: "T",
        color: "hsl(1, 2%, 3%)",
        icon: "i",
        deadline: null,
        deadline_all_day: true,
        parent_id: null,
        x: 1,
        y: 2,
        hidden_from_grid: false,
        past_deadline_dismissed: true,
      });
    });

    it("never emits favorite_order: only set_favorite() gives a place, and Trash and Archive clear it", () => {
      expect(nodePatchToRow({ x: 1, favoriteOrder: 2 } as never)).toEqual({ x: 1 });
      expect(nodeCreateToRow({ ...baseEntities.node, favoriteOrder: 2 } as never)).not.toHaveProperty("favorite_order");
    });

    it("skips undefined keys and never emits level or a server-owned column", () => {
      const patch = {
        x: 4,
        title: undefined,
        level: 2,
        id: "x",
        version: 9,
        mtime: 1,
        systemRole: "inbox",
        deletedAt: 1,
      } as never;
      expect(nodePatchToRow(patch)).toEqual({ x: 4 });
    });
  });
});

describe("write value converters (Task 227)", () => {
  it("a Node create drops the server-owned level and keeps null", () => {
    const row = nodeCreateToRow({
      title: "N", color: "hsl(1, 2%, 3%)", icon: "Folder", x: 1, y: 2,
      deadline: null, deadlineAllDay: false, parentId: null, level: 0,
    } as never);
    expect(row).toEqual({
      title: "N", color: "hsl(1, 2%, 3%)", icon: "Folder", x: 1, y: 2,
      deadline: null, deadline_all_day: false, parent_id: null,
    });
  });

  it("a Bit create carries no status or version", () => {
    const row = bitCreateToRow({
      title: "B", icon: "Box", parentId: "p", x: 0, y: 0, description: "", deadline: null, deadlineAllDay: false,
      priority: null, status: "complete", version: 9,
    } as never);
    expect(Object.keys(row).sort()).toEqual(
      ["deadline", "deadline_all_day", "description", "icon", "parent_id", "priority", "title", "x", "y"],
    );
  });

  it("a Bit patch leaves undefined keys out and drops id, version and lifecycle", () => {
    const row = bitPatchToRow({ title: "T", deadline: null, version: 3, deletedAt: 1, id: "x" } as never);
    expect(row).toEqual({ title: "T", deadline: null });
  });

  it("a Chunk patch never carries order or the parent", () => {
    const row = chunkPatchToRow({ time: 5, timeAllDay: true, order: 2, parentId: "p" } as never);
    expect(row).toEqual({ time: 5, time_all_day: true });
  });

  it("a Chunk create carries order and the parent", () => {
    expect(
      chunkCreateToRow({ title: "C", parentId: "b", order: 3, description: "", time: null, timeAllDay: false }),
    ).toEqual({ title: "C", parent_id: "b", order: 3, description: "", time: null, time_all_day: false });
  });
});
