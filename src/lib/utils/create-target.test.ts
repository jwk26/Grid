import { describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { Node } from "@/types";
import { createTargetFor, isSelectableParent, selectableParentIds } from "@/lib/utils/create-target";

function node(id: string, overrides: Partial<Node> = {}): Node {
  return { ...baseEntities.node, id, title: id, ...overrides };
}

const inbox = node("inbox", { systemRole: "inbox" });
const archive = node("archive", { systemRole: "archive_view" });
const work = node("work");
const workChild = node("work-child", { parentId: "work", level: 1 });
const workGrandchild = node("work-grandchild", { parentId: "work-child", level: 2 });

describe("selectableParentIds", () => {
  it("keeps live ordinary Nodes of levels 0 to 2", () => {
    const ids = selectableParentIds([work, workChild, workGrandchild]);
    expect([...ids].sort()).toEqual(["work", "work-child", "work-grandchild"]);
  });

  it("leaves out the Inbox and the Archive", () => {
    const ids = selectableParentIds([inbox, archive, work]);
    expect([...ids]).toEqual(["work"]);
  });

  it("leaves out a trashed or archived Node and every Node below it", () => {
    const trashed = node("trashed", { deletedAt: 5 });
    const underTrashed = node("under-trashed", { parentId: "trashed", level: 1 });
    const archived = node("archived", { archivedAt: 5 });
    const underArchived = node("under-archived", { parentId: "archived", level: 1 });
    const deeper = node("deeper", { parentId: "under-archived", level: 2 });
    const ids = selectableParentIds([trashed, underTrashed, archived, underArchived, deeper, work]);
    expect([...ids]).toEqual(["work"]);
  });

  it("leaves out a Node below a system Node", () => {
    const underInbox = node("under-inbox", { parentId: "inbox", level: 1 });
    expect([...selectableParentIds([inbox, underInbox])]).toEqual([]);
  });

  it("leaves out a Node whose parent is absent from the list", () => {
    const orphan = node("orphan", { parentId: "gone", level: 1 });
    expect([...selectableParentIds([orphan])]).toEqual([]);
  });

  it("leaves out a Node above level 2", () => {
    const tooDeep = node("too-deep", { parentId: "work-grandchild", level: 3 });
    const ids = selectableParentIds([work, workChild, workGrandchild, tooDeep]);
    expect(ids.has("too-deep")).toBe(false);
  });

  it("does not depend on the order of the list (children before parents)", () => {
    const trashed = node("trashed", { deletedAt: 5 });
    const underTrashed = node("under-trashed", { parentId: "trashed", level: 1 });
    const ids = selectableParentIds([workGrandchild, underTrashed, workChild, trashed, work]);
    expect([...ids].sort()).toEqual(["work", "work-child", "work-grandchild"]);
  });

  it("answers for one id", () => {
    const nodes = [inbox, work, workChild];
    expect(isSelectableParent(nodes, "work-child")).toBe(true);
    expect(isSelectableParent(nodes, "inbox")).toBe(false);
    expect(isSelectableParent(nodes, "missing")).toBe(false);
    expect(isSelectableParent(nodes, null)).toBe(false);
  });
});

describe("createTargetFor", () => {
  const outside = { parentId: null, parentNode: null, level: 0, requireParent: true };

  it("targets Home at L0", () => {
    expect(createTargetFor(null, { status: "missing", node: null })).toEqual(outside);
    expect(createTargetFor(null, { status: "pending", node: null })).toEqual(outside);
  });

  it("targets Home on the Inbox page and the Archive page", () => {
    expect(createTargetFor("inbox", { status: "found", node: inbox })).toEqual(outside);
    expect(createTargetFor("archive", { status: "found", node: archive })).toEqual(outside);
  });

  it("targets the routed Node one level down on an ordinary Grid", () => {
    expect(createTargetFor("work", { status: "found", node: work })).toEqual({
      parentId: "work",
      parentNode: work,
      level: 1,
      requireParent: false,
    });
    expect(createTargetFor("work-child", { status: "found", node: workChild })).toEqual({
      parentId: "work-child",
      parentNode: workChild,
      level: 2,
      requireParent: false,
    });
  });

  it("has no target while the routed Node is pending or missing", () => {
    expect(createTargetFor("work", { status: "pending", node: null })).toBeNull();
    expect(createTargetFor("work", { status: "missing", node: null })).toBeNull();
  });
});
