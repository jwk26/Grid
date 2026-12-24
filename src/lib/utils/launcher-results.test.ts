import { describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { createTargetFor } from "@/lib/utils/create-target";
import type { Bit, Node } from "@/types";
import {
  firstSelection,
  launcherSections,
  launcherTargets,
  markMatches,
  moveSelection,
  recentItems,
  rowPath,
  type LauncherInput,
  type LauncherItem,
  type LauncherKind,
} from "./launcher-results";

const node = (id: string, more: Partial<Node> = {}): Node => ({
  ...baseEntities.node, id, title: id, parentId: null, level: 0, systemRole: null, mtime: 0, ...more,
});
const bit = (id: string, more: Partial<Bit> = {}): Bit => ({ ...baseEntities.bit, id, title: id, parentId: "home", mtime: 0, ...more });
const item = (kind: LauncherKind, title: string, more: Partial<LauncherItem> = {}): LauncherItem => ({
  kind, id: title, title, path: [], parentId: null, mtime: 0, ...more,
});

const onHome = launcherTargets({ target: createTargetFor(null, { status: "missing", node: null })!, isAvailable: true, isFull: false });
const inGrid = (more: Partial<Node> = {}, state = { isAvailable: true, isFull: false }) =>
  launcherTargets({ target: createTargetFor("n", { status: "found", node: node("n", { title: "Site", ...more }) })!, ...state });

const input = (more: Partial<LauncherInput> = {}): LauncherInput => ({
  text: "",
  actionNames: { idea: "아이디어 추가", node: "프로젝트 추가", bit: "할 일 추가" },
  titleLimits: { idea: 200, node: 100, bit: 200 },
  targets: onHome,
  results: [],
  recent: [],
  expanded: new Set(),
  ...more,
});
const keys = (more: Partial<LauncherInput>) => launcherSections(input(more)).map(({ key, rows }) => [key, rows.map((row) => row.key)]);

describe("the empty input", () => {
  it("lists the three actions, then what was edited last, with the first action selected", () => {
    const more = { recent: [item("bit", "a")] };
    expect(keys(more)).toEqual([["actions", ["action:idea", "action:node", "action:bit"]], ["recent", ["bit:a"]]]);
    expect(firstSelection(launcherSections(input(more)))).toBe("action:idea");
  });

  it("reads spaces as nothing typed, and leaves out an empty group", () => {
    expect(keys({ text: "  " })).toEqual([["actions", ["action:idea", "action:node", "action:bit"]]]);
  });
});

describe("typing", () => {
  const add = ["add", ["add:idea", "add:node", "add:bit"]];

  it("puts titles that hold the text as it was typed first, then those that do with their spaces aside", () => {
    const at = (title: string, mtime: number) => item("bit", title, { mtime });
    const results = [at("휴가 지원", 9), at("가 지", 8), at("구운 가지", 2), at("가지", 1)];
    const tasks = (text: string) => keys({ text, results }).find(([key]) => key === "bit")?.[1];
    expect(tasks("가지")).toEqual(["bit:가지", "bit:구운 가지", "bit:가 지", "bit:휴가 지원"]);
    expect(tasks("가 지")).toEqual(["bit:가 지", "bit:휴가 지원", "bit:가지", "bit:구운 가지"]);
  });

  it("finds an action with the spaces of its name left out or put in", () => {
    const actions = (text: string) => keys({ text }).find(([key]) => key === "actions")?.[1];
    for (const text of ["할일", "할 일", "할일추가", "일추"]) expect(actions(text)).toEqual(["action:bit"]);
    expect(actions("프로젝 트")).toEqual(["action:node"]);
    expect(actions("일할")).toBeUndefined();
  });

  it("groups actions, projects, tasks, steps and ideas, and always ends with the add rows", () => {
    const results = [item("idea", "추i"), item("chunk", "추c"), item("bit", "추b"), item("node", "추n")];
    expect(keys({ text: "추", results })).toEqual([
      ["actions", ["action:idea", "action:node", "action:bit"]],
      ["node", ["node:추n"]], ["bit", ["bit:추b"]], ["chunk", ["chunk:추c"]], ["idea", ["idea:추i"]], add,
    ]);
  });

  it("selects the first result, otherwise the first action that matches, otherwise the first add row", () => {
    const first = (more: Partial<LauncherInput>) => firstSelection(launcherSections(input(more)));
    expect(first({ text: "추가", results: [item("bit", "추가")] })).toBe("bit:추가");
    expect(first({ text: "프로" })).toBe("action:node");
    expect(first({ text: "없는 것" })).toBe("add:idea");
    expect(first({ text: "긴".repeat(201) })).toBeNull();
  });

  it("puts the titles that start with the text first, then the latest edited", () => {
    const results = [item("bit", "책 정리", { mtime: 9 }), item("bit", "정리 1", { mtime: 1 }), item("bit", "정리 2", { mtime: 2 }), item("bit", "옷 정리", { mtime: 10 })];
    expect(keys({ text: "정리", results })[0]).toEqual(["bit", ["bit:정리 2", "bit:정리 1", "bit:옷 정리", "bit:책 정리"]]);
  });

  it("orders the steps of one task by their place, and equals by id", () => {
    const results = [item("chunk", "b", { order: 2 }), item("chunk", "ba", { order: 0 }), item("chunk", "bc", { order: 1 }), item("chunk", "bb", { order: 1 })];
    expect(keys({ text: "B", results })[0]).toEqual(["chunk", ["chunk:ba", "chunk:bb", "chunk:bc", "chunk:b"]]);
  });

  it("shows 5 of a group and the rest in place", () => {
    const results = Array.from({ length: 7 }, (_, i) => item("node", `p${i}`));
    const rows = launcherSections(input({ text: "p", results }))[0].rows;
    expect(rows).toHaveLength(6);
    expect(rows[5]).toEqual({ type: "more", key: "more:node", kind: "node", count: 2 });
    expect(launcherSections(input({ text: "p", results, expanded: new Set(["node"]) }))[0].rows).toHaveLength(7);
    expect(launcherSections(input({ text: "p", results: results.slice(0, 5) }))[0].rows).toHaveLength(5);
  });

  it("dims an add row over its kind's limit and never cuts the title", () => {
    const add = (text: string) => launcherSections(input({ text })).at(-1)!.rows.map((row) => (row.type === "add" ? [row.title.length, row.dim] : null));
    expect(add(` ${"가".repeat(100)} `)).toEqual([[100, null], [100, null], [100, null]]);
    expect(add("가".repeat(101))).toEqual([[101, null], [101, "title-too-long"], [101, null]]);
    expect(add("가".repeat(201)).map((row) => row?.[1])).toEqual(Array(3).fill("title-too-long"));
  });
});

describe("the selection", () => {
  it("goes over the rows, around the ends, and passes a dimmed one", () => {
    const sections = launcherSections(input({ targets: inGrid({ level: 2 }), recent: [item("bit", "a")] }));
    expect(moveSelection(sections, "action:idea", 1)).toBe("action:bit");
    expect(moveSelection(sections, "action:bit", -1)).toBe("action:idea");
    expect(moveSelection(sections, "bit:a", 1)).toBe("action:idea");
    expect(moveSelection(sections, "action:idea", -1)).toBe("bit:a");
    expect(moveSelection(sections, null, 1)).toBe("action:idea");
    expect(moveSelection([], null, 1)).toBeNull();
  });
});

describe("where a new item goes", () => {
  it("Home and the pages outside a Grid: a project to Home, a task asks", () => {
    const outside = createTargetFor("inbox", { status: "found", node: node("inbox", { systemRole: "inbox" }) })!;
    for (const targets of [onHome, launcherTargets({ target: outside, isAvailable: true, isFull: false })]) {
      expect(targets.node).toEqual({ parentId: null, level: 0, place: { at: "home" }, dim: null });
      expect(targets.bit).toMatchObject({ place: { at: "ask" }, dim: null });
    }
  });

  it("a full Home dims the project only", () => {
    const targets = launcherTargets({ target: createTargetFor(null, { status: "missing", node: null })!, isAvailable: true, isFull: true });
    expect([targets.node.dim, targets.bit.dim]).toEqual(["full", null]);
  });

  it("a project's Grid takes both, and a level 2 one no project", () => {
    expect(inGrid({ level: 1 }).node).toEqual({ parentId: "n", level: 2, place: { at: "grid", title: "Site" }, dim: null });
    expect(inGrid({ level: 1 }).bit).toMatchObject({ parentId: "n", dim: null });
    expect(inGrid({ level: 2 })).toMatchObject({ node: { dim: "deepest" }, bit: { dim: null } });
    expect(inGrid({ level: 2 }, { isAvailable: true, isFull: true })).toMatchObject({ node: { dim: "deepest" }, bit: { dim: "full" } });
  });

  it("an unavailable Grid takes nothing", () => {
    expect(inGrid({ level: 2 }, { isAvailable: false, isFull: true })).toMatchObject({ node: { dim: "unavailable" }, bit: { dim: "unavailable" } });
  });
});

describe("recently edited", () => {
  it("takes projects, tasks and ideas by their last edit, the first 5, no built-in one", () => {
    const nodes = [node("inbox", { systemRole: "inbox", mtime: 99 }), node("home", { mtime: 5 }), node("sub", { parentId: "home", level: 1, mtime: 1 })];
    const bits = [bit("t", { mtime: 6 }), bit("i", { parentId: "inbox", mtime: 7 }), bit("deep", { parentId: "sub", mtime: 2 }), bit("old", { mtime: 0 })];
    const recent = recentItems(nodes, bits);
    expect(recent.map(({ kind, id }) => `${kind}:${id}`)).toEqual(["idea:i", "bit:t", "node:home", "bit:deep", "node:sub"]);
    expect(recent.map(({ path }) => path)).toEqual([[], ["home"], [], ["home", "sub"], ["home"]]);
  });

  it("puts the item inside before what it touched, then goes by id", () => {
    const nodes = [node("home"), node("sub", { parentId: "home", level: 1 })];
    const recent = recentItems(nodes, [bit("b", { parentId: "sub" }), bit("a", { parentId: "sub" })]);
    expect(recent.map(({ id }) => id)).toEqual(["a", "b", "sub", "home"]);
  });
});

describe("a row's text", () => {
  it("names the place without the item, cut to the last two from four levels on", () => {
    expect(rowPath(item("node", "a"))).toEqual({ at: "home" });
    expect(rowPath(item("idea", "a"))).toEqual({ at: "ideas" });
    expect(rowPath(item("bit", "a", { path: ["1", "2", "3"] }))).toEqual({ at: "path", titles: ["1", "2", "3"], isCut: false });
    expect(rowPath(item("chunk", "a", { path: ["1", "2", "3", "4"] }))).toEqual({ at: "path", titles: ["3", "4"], isCut: true });
  });

  it("marks every match, whatever its case", () => {
    expect(markMatches("Tea, tea", "tea")).toEqual([
      { text: "Tea", isMatch: true }, { text: ", ", isMatch: false }, { text: "tea", isMatch: true },
    ]);
    for (const query of ["", " "]) expect(markMatches("정리", query)).toEqual([{ text: "정리", isMatch: false }]);
    // With the spaces left out or put in.
    const marked = [{ text: "할 일", isMatch: true }, { text: " 추가", isMatch: false }];
    for (const query of ["할일", "할 일"]) expect(markMatches("할 일 추가", query)).toEqual(marked);
    expect(markMatches("İstanbul s", "s")).toEqual([{ text: "İstanbul s", isMatch: false }]);
  });
});
