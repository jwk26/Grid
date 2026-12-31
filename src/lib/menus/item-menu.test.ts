import { describe, expect, it } from "vitest";
import { menuRows, type MenuSubject } from "./item-menu";

/** The rows as SPEC writes them: `─` before a separated row, the reason after a dimmed one. */
const drawn = (subject: MenuSubject) =>
  menuRows(subject)
    .map(({ action, separated, dim }) => `${separated ? "─ " : ""}${action}${dim ? ` (${dim})` : ""}`)
    .join(" · ");

const bit = { kind: "bit", complete: false, title: "Report", parentLevel: 0 } as const;

describe("menuRows", () => {
  it.each<[string, MenuSubject, string]>([
    ["a Node", { kind: "node", builtIn: false, isFavorite: false }, "open · edit · favorite · ─ archive · trash"],
    ["a Favorite", { kind: "node", builtIn: false, isFavorite: true }, "open · edit · unfavorite · ─ archive · trash"],
    ["a built-in Node", { kind: "node", builtIn: true }, "open"],
    ["an active Bit", bit, "open · edit · complete · promote · ─ trash"],
    ["a complete Bit", { ...bit, complete: true }, "open · edit · reopen · promote · ─ trash"],
    ["a Bit in its task window", { ...bit, inWindow: true }, "promote · ─ trash"],
    ["an empty cell on Home", { kind: "cell", parentLevel: null }, "new-node"],
    ["an empty cell in a level 0 Node", { kind: "cell", parentLevel: 0 }, "new-node · new-bit"],
    ["an empty cell in a level 1 Node", { kind: "cell", parentLevel: 1 }, "new-node · new-bit"],
    ["an empty cell in a level 2 Node", { kind: "cell", parentLevel: 2 }, "new-bit"],
    ["a trashed item", { kind: "trashed" }, "restore · ─ delete"],
  ])("%s", (_, subject, rows) => {
    expect(drawn(subject)).toBe(rows);
  });

  const promote = (over: { title?: string; parentLevel?: number }) =>
    menuRows({ ...bit, ...over }).find(({ action }) => action === "promote");

  it("dims Promote for a title over 100 characters, and not at 100", () => {
    expect(promote({ title: "a".repeat(100) })).toEqual({ action: "promote" });
    expect(promote({ title: "a".repeat(101) })?.dim).toBe("title-too-long");
  });

  it("dims Promote in a level 2 Node, and not in a level 1 one", () => {
    expect(promote({ parentLevel: 1 })).toEqual({ action: "promote" });
    expect(promote({ parentLevel: 2 })?.dim).toBe("deepest");
  });

  it("gives the depth when both reasons hold", () => {
    expect(promote({ title: "a".repeat(101), parentLevel: 2 })?.dim).toBe("deepest");
  });
});
