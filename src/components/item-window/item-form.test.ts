import { describe, expect, it } from "vitest";
import { blockOf, pageGridOf, projectPlaceOf, startForm, switchKind, titleState, valuesOf, type ItemForm } from "./item-form";

const DAY = new Date(2026, 11, 28).getTime();
const form = (change: Partial<ItemForm> = {}): ItemForm => ({ ...startForm({ kind: "bit", title: "우유", color: "c1" }), ...change });
const open = { isTitleSet: true, isTooLong: false, parentId: "work", isFull: false, isDeepest: false };

describe("the title", () => {
  it("is counted trimmed, from 80 % of its kind's limit", () => {
    expect(titleState("bit", "  우유  ")).toMatchObject({ title: "우유", length: 2, limit: 200, over: 0, isCounted: false });
    expect(titleState("bit", "가".repeat(159)).isCounted).toBe(false);
    expect(titleState("bit", ` ${"가".repeat(160)} `).isCounted).toBe(true);
    expect(titleState("node", "가".repeat(80)).isCounted).toBe(true);
    expect(titleState("bit", "가".repeat(208)).over).toBe(8);
    expect(titleState("node", "가".repeat(101)).over).toBe(1);
  });
  it("takes no line break", () => {
    expect(titleState("bit", "하나\r\n둘\n\n셋").title).toBe("하나 둘 셋");
  });
});

describe("what blocks 만들기", () => {
  it("names one reason, the title's first", () => {
    expect(blockOf("bit", open)).toBeNull();
    expect(blockOf("bit", { ...open, isTitleSet: false, isFull: true })).toBe("empty");
    expect(blockOf("bit", { ...open, isTooLong: true })).toBe("too-long");
    expect(blockOf("bit", { ...open, parentId: null })).toBe("no-parent");
    expect(blockOf("bit", { ...open, isFull: true })).toBe("full");
    expect(blockOf("node", { ...open, isDeepest: true })).toBe("deepest");
    expect(blockOf("node", { ...open, parentId: null })).toBeNull();
  });
});

describe("the kinds", () => {
  it("keep what belongs to each while the title and the deadline stay", () => {
    const task = form({ priority: "high", deadline: DAY, deadlineAllDay: true });
    const project = { ...switchKind(task, "node"), icon: "Sprout", color: "c4" };
    expect(project).toMatchObject({ kind: "node", title: "우유", deadline: DAY, deadlineAllDay: true });
    expect(switchKind(project, "bit")).toMatchObject({ kind: "bit", priority: "high", icon: "Sprout", color: "c4" });
  });
  it("send only what belongs to the kind", () => {
    const both = form({ priority: "high", icon: "Sprout", deadline: DAY, deadlineAllDay: true });
    expect(valuesOf(both, "work")).toEqual({ kind: "bit", title: "우유", priority: "high", deadline: DAY, deadlineAllDay: true });
    expect(valuesOf({ ...both, kind: "node" }, "work")).toEqual({
      kind: "node", title: "우유", icon: "Sprout", color: "c1", deadline: DAY, deadlineAllDay: true,
    });
  });
  it("send no deadline for a project on Home, which has no field for it", () => {
    const kept = form({ kind: "node", deadline: DAY, deadlineAllDay: true });
    expect(valuesOf(kept, null)).toMatchObject({ deadline: null, deadlineAllDay: false });
  });
});

describe("where a project goes", () => {
  it("is said whenever that is not the Grid behind the window", () => {
    for (const path of ["/calendar/weekly", "/calendar/monthly", "/trash", "/grid/inbox-id", "/grid/archive-id"]) {
      expect(projectPlaceOf("node", null, path)).toEqual({ at: "home" });
    }
    expect(projectPlaceOf("node", null, "/")).toBeNull();
    expect(projectPlaceOf("node", "work", "/grid/work")).toBeNull();
    expect(projectPlaceOf("node", "work", "/")).toEqual({ at: "grid", id: "work" });
    expect(projectPlaceOf("node", "work", "/grid/other")).toEqual({ at: "grid", id: "work" });
  });
  it("goes with the kind", () => {
    expect(projectPlaceOf("bit", null, "/trash")).toBeNull();
  });
  it("reads the Grid from the path alone", () => {
    expect([pageGridOf("/"), pageGridOf("/grid/a"), pageGridOf("/trash")]).toEqual([null, "a", undefined]);
  });
});
