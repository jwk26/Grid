import { describe, expect, it } from "vitest";
import { PROJECT_COLORS } from "@/lib/constants/color-palette";
import { projectColorNumber } from "@/lib/utils/project-color";
import { baseEntities } from "@/lib/db/boundary-cases";
import { blockOf, changesOf, editForm, followItem, followStart, holdsChanges, pageGridOf, projectPlaceOf, startForm, switchKind, titleState, valuesOf, type ItemForm } from "./item-form";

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
    expect(valuesOf(both)).toEqual({ kind: "bit", title: "우유", priority: "high", deadline: DAY, deadlineAllDay: true });
    expect(valuesOf({ ...both, kind: "node" })).toEqual({
      kind: "node", title: "우유", icon: "Sprout", color: "c1", deadline: DAY, deadlineAllDay: true,
    });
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

describe("an edit", () => {
  const bit = { kind: "bit" as const, ...baseEntities.bit, id: "b", title: "우유", parentId: "work", priority: "mid" as const, deadline: DAY, deadlineAllDay: true };
  const node = { kind: "node" as const, ...baseEntities.node, id: "n", title: "여행", parentId: "work", icon: "OldIcon", color: "hsl(1, 2%, 3%)", deadline: null, deadlineAllDay: false };
  const taskStart = editForm(bit);
  const projectStart = editForm(node);

  it("sends nothing while nothing differs from its opening, a field changed back included", () => {
    expect(changesOf(taskStart, taskStart, bit)).toEqual({});
    expect(changesOf({ ...taskStart, title: " 우유 " }, taskStart, bit)).toEqual({});
    expect(changesOf(projectStart, projectStart, node)).toEqual({});
  });
  it("sends each changed field alone, the date with its all-day", () => {
    const task = (next: Partial<ItemForm>) => changesOf({ ...taskStart, ...next }, taskStart, bit);
    expect(task({ title: "두유 " })).toEqual({ title: "두유" });
    expect(task({ priority: null })).toEqual({ priority: null });
    expect(task({ deadlineAllDay: false })).toEqual({ deadline: DAY, deadlineAllDay: false });
    expect(task({ deadline: null, deadlineAllDay: false })).toEqual({ deadline: null, deadlineAllDay: false });
    expect(task({ parentId: "trip", isParentChosen: true })).toEqual({ parentId: "trip" });
    const project = (next: Partial<ItemForm>) => changesOf({ ...projectStart, ...next }, projectStart, node);
    expect(project({ icon: "Sprout" })).toEqual({ icon: "Sprout" });
    expect(project({ color: "c4" })).toEqual({ color: "c4" });
  });
  it("compares an icon and a colour as they show, so one chosen and taken back is no change", () => {
    const project = { ...node, color: "hsl(199, 45%, 59%)" };
    const start = editForm(project);
    const near = PROJECT_COLORS[projectColorNumber(project.color) - 1];
    expect(near).not.toBe(project.color);
    expect(changesOf({ ...start, color: near, icon: "Folder" }, start, project)).toEqual({});
  });
  it("counts an emptied title and a parent that went away as changes", () => {
    expect(changesOf({ ...taskStart, title: " " }, taskStart, bit)).toEqual({ title: "" });
    expect(changesOf({ ...taskStart, parentId: null, isParentChosen: true }, taskStart, bit)).toEqual({ parentId: null });
  });
  it("does not write back what another tab changed, nor send what the item has already", () => {
    const elsewhere = { ...bit, title: "콩물", priority: "high" as const };
    expect(changesOf({ ...taskStart, priority: "high" }, taskStart, elsewhere)).toEqual({});
    expect(changesOf({ ...taskStart, priority: "low" }, taskStart, elsewhere)).toEqual({ priority: "low" });
  });
  it("sends the date of a project on Home, and its clearing", () => {
    const home = { ...node, parentId: null };
    expect(changesOf({ ...projectStart, deadline: DAY, deadlineAllDay: true }, projectStart, home)).toEqual({ deadline: DAY, deadlineAllDay: true });
    const dated = { ...home, deadline: DAY, deadlineAllDay: true };
    const start = editForm(dated);
    expect(changesOf({ ...start, deadline: null, deadlineAllDay: false }, start, dated)).toEqual({ deadline: null, deadlineAllDay: false });
  });
  it("follows the item to another project until one is chosen here", () => {
    const moved = { ...bit, parentId: "trip" };
    expect(followItem(taskStart, moved).parentId).toBe("trip");
    expect(changesOf(followItem(taskStart, moved), taskStart, moved)).toEqual({});
    expect(followItem({ ...taskStart, parentId: "work", isParentChosen: true }, moved).parentId).toBe("work");
  });
  it("takes back into its opening only what a write that was not made had shown", () => {
    const shown = { ...bit, title: "두유", priority: "high" as const };
    const start = editForm(shown);
    expect(followStart(start, shown, { ...bit, priority: "high" })).toEqual({ ...start, title: "우유" });
    // A higher version is a change that was made, here or in another tab.
    expect(followStart(start, shown, { ...bit, version: bit.version + 1 })).toBe(start);
  });
  it("knows when the item holds what was sent", () => {
    expect(holdsChanges(bit, { title: "두유", parentId: "trip" })).toBe(false);
    expect(holdsChanges({ ...bit, title: "두유", parentId: "trip" }, { title: "두유", parentId: "trip" })).toBe(true);
  });
});
