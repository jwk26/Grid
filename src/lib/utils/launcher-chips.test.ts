import { describe, expect, it } from "vitest";
import { chipSections } from "./launcher-chips";
import { firstSelection, isDim, type LauncherTarget } from "./launcher-results";

const target = (more: Partial<LauncherTarget> = {}): LauncherTarget => ({ parentId: "n", level: 1, place: { at: "grid", title: "Site" }, dim: null, ...more });
const rows = (more: Partial<Parameters<typeof chipSections>[0]> = {}) => chipSections({ kind: "bit", text: "", target: target(), titleLimit: 5, ...more })[0].rows;

describe("the rows behind a chip", () => {
  it("shows what Enter makes, trimmed, and the way to more options", () => {
    expect(rows({ text: " abc " })).toEqual([
      { type: "preview", key: "preview", kind: "bit", title: "abc", target: target(), dim: null },
      { type: "options", key: "options", kind: "bit", target: target(), dim: null },
    ]);
    expect(rows().map(({ type }) => type)).toEqual(["preview", "options"]);
  });

  it("has no more options for an idea", () => {
    expect(rows({ kind: "idea", target: null }).map(({ type }) => type)).toEqual(["preview"]);
  });

  it.each([
    ["too long a title", { text: "abcdef" }, "title-too-long"],
    ["a Grid that filled up", { text: "a", target: target({ dim: "full" }) }, "full"],
  ] as const)("dims both rows for %s, and selects neither", (_name, more, reason) => {
    expect(rows(more).every(isDim)).toBe(true);
    expect(rows(more)[0]).toMatchObject({ dim: reason });
    expect(firstSelection(chipSections({ kind: "bit", target: target(), titleLimit: 5, ...more }))).toBeNull();
  });
});
