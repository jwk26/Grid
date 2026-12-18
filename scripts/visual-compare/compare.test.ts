import { describe, expect, it } from "vitest";
import {
  PROPERTIES,
  STYLE_PROPERTIES,
  compareScene,
  diffPair,
  formatCounts,
  normalizeColor,
  normalizeValue,
  pairCaptured,
  sameValue,
  type Captured,
  type Entry,
} from "./compare.ts";

function cap(over: Partial<Captured> = {}): Captured {
  return {
    name: "card",
    key: "0",
    text: "",
    box: { x: 0, y: 0, width: 100, height: 50 },
    cell: null,
    styles: {},
    ...over,
  };
}

const chrome: Entry = { name: "card", kind: "chrome" };
const item: Entry = { name: "card", kind: "item" };

describe("PROPERTIES", () => {
  it("excludes box-derived properties from STYLE_PROPERTIES", () => {
    expect(STYLE_PROPERTIES).not.toContain("width");
    expect(STYLE_PROPERTIES).not.toContain("offset-x");
    expect(STYLE_PROPERTIES).toContain("color");
    expect(STYLE_PROPERTIES).toContain("text-align");
    expect(PROPERTIES.size).toEqual(["width", "height"]);
  });
});

describe("normalizeColor", () => {
  it("handles each syntax", () => {
    expect(normalizeColor("rgb(1, 2, 3)")).toBe("rgba(1, 2, 3, 1)");
    expect(normalizeColor("rgba(1, 2, 3, 0.5)")).toBe("rgba(1, 2, 3, 0.5)");
    expect(normalizeColor("rgb(1 2 3 / 50%)")).toBe("rgba(1, 2, 3, 0.5)");
    expect(normalizeColor("rgba(1, 2, 3, 0.33333)")).toBe("rgba(1, 2, 3, 0.333)");
    expect(normalizeColor("color(srgb 0.5 0.25 1)")).toBe("rgba(128, 64, 255, 1)");
    expect(normalizeColor("color(srgb 0.5 0.25 1 / 0.4)")).toBe("rgba(128, 64, 255, 0.4)");
    expect(normalizeColor("transparent")).toBe("rgba(0, 0, 0, 0)");
  });
  it("returns other values trimmed", () => {
    expect(normalizeColor("  currentcolor ")).toBe("currentcolor");
  });
});

describe("normalizeValue", () => {
  it("normalizes colours inside shadows", () => {
    expect(normalizeValue("box-shadow", "rgb(0, 0, 0)   0px 1px 2px 0px, rgba(0, 0, 0, 0.10) 0px 2px 4px")).toBe(
      "rgba(0, 0, 0, 1) 0px 1px 2px 0px, rgba(0, 0, 0, 0.1) 0px 2px 4px",
    );
    expect(normalizeValue("text-shadow", "color(srgb 1 0 0 / 0.5) 1px 1px")).toBe("rgba(255, 0, 0, 0.5) 1px 1px");
  });
  it("normalizes font-family", () => {
    expect(normalizeValue("font-family", `"Inter" ,  'Noto Sans KR',sans-serif`)).toBe(
      "inter, noto sans kr, sans-serif",
    );
  });
  it("collapses whitespace otherwise", () => {
    expect(normalizeValue("padding-top", "  4px   8px ")).toBe("4px 8px");
  });
});

describe("sameValue", () => {
  it("applies the px tolerance", () => {
    expect(sameValue("padding-top", "12px", "12.4px")).toBe(true);
    expect(sameValue("padding-top", "12px", "12.6px")).toBe(false);
    expect(sameValue("gap", "4px 8px", "4.3px 8.4px")).toBe(true);
    expect(sameValue("gap", "4px 8px", "4px 8.7px")).toBe(false);
    expect(sameValue("gap", "4px 8px", "4px")).toBe(false);
    expect(sameValue("gap", "0px", "0px")).toBe(true);
  });
  it("compares normal and plain strings", () => {
    expect(sameValue("line-height", "normal", "normal")).toBe(true);
    expect(sameValue("line-height", "normal", "20px")).toBe(false);
    expect(sameValue("text-align", "left", "left")).toBe(true);
    expect(sameValue("text-align", "left", "center")).toBe(false);
  });
  it("treats near colours as equal", () => {
    expect(sameValue("color", "rgb(10, 10, 10)", "rgb(11, 9, 10)")).toBe(true);
    expect(sameValue("color", "rgb(10, 10, 10)", "rgb(12, 10, 10)")).toBe(false);
    expect(sameValue("color", "rgba(10, 10, 10, 0.5)", "rgba(10, 10, 10, 0.51)")).toBe(true);
    expect(sameValue("color", "rgba(10, 10, 10, 0.5)", "rgba(10, 10, 10, 0.52)")).toBe(false);
    expect(sameValue("background-color", "transparent", "rgba(0, 0, 0, 0)")).toBe(true);
  });
});

describe("diffPair", () => {
  it("orders by category and skips missing styles", () => {
    const board = cap({
      box: { x: 0, y: 0, width: 100, height: 50 },
      styles: { "font-size": "14px", color: "rgb(0, 0, 0)", "padding-top": "4px", "border-top-width": "1px" },
    });
    const main = cap({
      box: { x: 0, y: 0, width: 110.04, height: 50 },
      styles: { "font-size": "16px", color: "rgb(255, 0, 0)", "padding-top": "8px" },
    });
    const diffs = diffPair(chrome, board, main);
    expect(diffs.map((d) => [d.category, d.property])).toEqual([
      ["colour", "color"],
      ["size", "width"],
      ["spacing", "padding-top"],
      ["type", "font-size"],
    ]);
    expect(diffs[0]).toEqual({
      name: "card",
      key: "0",
      category: "colour",
      property: "color",
      board: "rgba(0, 0, 0, 1)",
      main: "rgba(255, 0, 0, 1)",
    });
    expect(diffs[1].board).toBe("100px");
    expect(diffs[1].main).toBe("110px");
  });
  it("skips a border side and the outline that neither side draws", () => {
    const none = { width: "0px", style: "none", color: "rgb(0, 0, 0)" };
    const side = (w: string, st: string, c: string, o: Record<string, string> = {}) => ({
      "border-top-width": w, "border-top-style": st, "border-top-color": c,
      "outline-width": "0px", "outline-style": "none", "outline-color": c, ...o,
    });
    const quiet = diffPair(
      chrome,
      cap({ styles: side(none.width, none.style, "rgb(0, 0, 0)") }),
      cap({ styles: side("0px", "solid", "rgb(255, 0, 0)") }),
    );
    expect(quiet).toEqual([]);
    const drawn = diffPair(
      chrome,
      cap({ styles: side("1px", "solid", "rgb(0, 0, 0)") }),
      cap({ styles: side("0px", "none", "rgb(255, 0, 0)") }),
    ).map((d) => d.property);
    expect(drawn).toEqual(["border-top-color", "border-top-width", "border-top-style"]);
    const outline = diffPair(
      chrome,
      cap({ styles: side("0px", "none", "rgb(0, 0, 0)", { "outline-width": "2px", "outline-style": "solid" }) }),
      cap({ styles: side("0px", "none", "rgb(255, 0, 0)") }),
    ).map((d) => d.property);
    expect(outline).toEqual(["outline-color", "outline-width", "outline-style"]);
  });

  it("compares offsets only for chrome", () => {
    const board = cap({ box: { x: 0, y: 0, width: 10, height: 10 } });
    const main = cap({ box: { x: 5, y: 7, width: 10, height: 10 } });
    expect(diffPair(chrome, board, main).map((d) => d.property)).toEqual(["offset-x", "offset-y"]);
    expect(diffPair(item, board, main)).toEqual([]);
  });
});

describe("pairCaptured", () => {
  it("pairs by key, duplicates in order, with leftovers", () => {
    const b = [
      cap({ key: "a", text: "b1" }),
      cap({ key: "a", text: "b2" }),
      cap({ key: "a", text: "b3" }),
      cap({ key: "x", text: "bx" }),
    ];
    const m = [cap({ key: "a", text: "m1" }), cap({ key: "a", text: "m2" }), cap({ key: "y", text: "my" })];
    const r = pairCaptured(b, m);
    expect(r.pairs.map(([p, q]) => [p.text, q.text])).toEqual([
      ["b1", "m1"],
      ["b2", "m2"],
    ]);
    expect(r.onlyBoard.map((c) => c.text)).toEqual(["b3", "bx"]);
    expect(r.onlyMain.map((c) => c.text)).toEqual(["my"]);
  });
  it("orders names board-first, then main-only names", () => {
    const b = [cap({ name: "z" }), cap({ name: "a" })];
    const m = [cap({ name: "q" }), cap({ name: "a" }), cap({ name: "z" })];
    const r = pairCaptured(b, m);
    expect(r.pairs.map(([p]) => p.name)).toEqual(["z", "a"]);
    expect(r.onlyMain.map((c) => c.name)).toEqual(["q"]);
  });
});

describe("compareScene", () => {
  it("classifies unpaired and text differences by kind", () => {
    const entries: Entry[] = [
      { name: "sidebar", kind: "chrome" },
      { name: "row", kind: "item" },
    ];
    const board = [
      cap({ name: "sidebar", key: "s", text: "Menu" }),
      cap({ name: "sidebar", key: "only", text: "B" }),
      cap({ name: "row", key: "r1", text: "one" }),
      cap({ name: "row", key: "r2", text: "two" }),
      cap({ name: "ignored", key: "i" }),
    ];
    const main = [
      cap({ name: "sidebar", key: "s", text: "메뉴" }),
      cap({ name: "row", key: "r1", text: "uno" }),
      cap({ name: "row", key: "r3", text: "three" }),
      cap({ name: "ignored", key: "j" }),
    ];
    const r = compareScene(entries, board, main);
    expect(r.pairs).toBe(2);
    expect(r.copy).toEqual([{ name: "sidebar", key: "s", board: "Menu", main: "메뉴" }]);
    expect(r.unpaired).toEqual([{ side: "board", name: "sidebar", key: "only" }]);
    expect(r.data).toEqual([
      { name: "row", key: "r1", reason: "text", board: "one", main: "uno" },
      { name: "row", key: "r2", reason: "only-board", board: "two", main: "" },
      { name: "row", key: "r3", reason: "only-main", board: "", main: "three" },
    ]);
    expect(r.counts.data).toBe(3);
    expect(r.counts.copy).toBe(1);
    expect(r.counts.unpaired).toBe(1);
  });

  it("reports cell differences only for items", () => {
    const b = [cap({ cell: [1, 2] })];
    const m = [cap({ cell: [3, 4] })];
    expect(compareScene([item], b, m).data).toEqual([
      { name: "card", key: "0", reason: "cell", board: "1,2", main: "3,4" },
    ]);
    expect(compareScene([chrome], b, m).data).toEqual([]);
    expect(compareScene([item], [cap({ cell: null })], m).data).toEqual([]);
  });

  it("counts every category", () => {
    const b = [cap({ styles: { color: "rgb(0, 0, 0)", "font-size": "10px", "font-weight": "400" } })];
    const m = [cap({ styles: { color: "rgb(9, 9, 9)", "font-size": "12px", "font-weight": "700" } })];
    const r = compareScene([item], b, m);
    expect(r.counts).toEqual({
      colour: 1,
      size: 0,
      spacing: 0,
      border: 0,
      radius: 0,
      shadow: 0,
      type: 2,
      data: 0,
      copy: 0,
      unpaired: 0,
    });
    expect(r.appearance).toHaveLength(3);
  });

  it("is deterministic", () => {
    const entries: Entry[] = [item, { name: "bar", kind: "chrome" }];
    const board = [
      cap({ key: "a", text: "1", styles: { color: "rgb(0, 0, 0)" } }),
      cap({ key: "b", text: "2" }),
      cap({ name: "bar", key: "x" }),
    ];
    const main = [
      cap({ key: "a", text: "1", styles: { color: "rgb(5, 5, 5)" } }),
      cap({ key: "b", text: "3" }),
      cap({ name: "bar", key: "x", box: { x: 4, y: 0, width: 100, height: 50 } }),
    ];
    const first = compareScene(entries, board, main);
    expect(compareScene(entries, board, main)).toEqual(first);
    expect(compareScene(entries, board, [...main].reverse())).toEqual(first);
  });
});

describe("formatCounts", () => {
  it("formats one line", () => {
    expect(
      formatCounts({
        colour: 3,
        size: 0,
        spacing: 2,
        border: 0,
        radius: 1,
        shadow: 0,
        type: 4,
        data: 5,
        copy: 2,
        unpaired: 1,
      }),
    ).toBe("colour 3 · size 0 · spacing 2 · border 0 · radius 1 · shadow 0 · type 4 · data 5 · copy 2 · unpaired 1");
  });
});

describe("stage B review fixes", () => {
  it("reads oklab and oklch colours (Tailwind v4 opacity modifiers)", () => {
    expect(normalizeColor("oklab(0.627955 0.224863 0.125846)")).toBe("rgba(255, 0, 0, 1)");
    expect(normalizeColor("oklab(1 0 0 / 0.4)")).toBe("rgba(255, 255, 255, 0.4)");
    expect(normalizeColor("oklch(0 0 0)")).toBe("rgba(0, 0, 0, 1)");
    expect(normalizeColor("oklch(0.627955 0.257683 29.2339)")).toBe("rgba(255, 0, 0, 1)");
    expect(sameValue("color", "oklab(0.627955 0.224863 0.125846)", "rgb(255, 0, 0)")).toBe(true);
    expect(normalizeValue("box-shadow", "oklab(1 0 0 / 0.5) 0px 1px 2px 0px")).toBe("rgba(255, 255, 255, 0.5) 0px 1px 2px 0px");
  });

  it("treats equal spellings as equal", () => {
    expect(sameValue("text-align", "start", "left")).toBe(true);
    expect(sameValue("letter-spacing", "normal", "0px")).toBe(true);
    expect(sameValue("box-shadow", "rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px", "none")).toBe(true);
    expect(sameValue("box-shadow", "rgba(0, 0, 0, 0.1) 0px 1px 2px 0px", "none")).toBe(false);
  });

  it("compares a percentage radius as px of the element's own size", () => {
    const b = cap({ box: { x: 0, y: 0, width: 40, height: 40 }, styles: { "border-top-left-radius": "50%" } });
    const m = cap({ box: { x: 0, y: 0, width: 40, height: 40 }, styles: { "border-top-left-radius": "20px" } });
    expect(diffPair(chrome, b, m)).toEqual([]);
    const m2 = cap({ box: { x: 0, y: 0, width: 40, height: 40 }, styles: { "border-top-left-radius": "10px" } });
    expect(diffPair(chrome, b, m2)).toEqual([
      { name: "card", key: "0", category: "radius", property: "border-top-left-radius", board: "20px", main: "10px" },
    ]);
  });

  it("files a chrome entry's text as data when the entry says its text is data", () => {
    const dates: Entry = { name: "card", kind: "chrome", text: "data" };
    const r = compareScene([dates], [cap({ text: "D-3" })], [cap({ text: "Dec 20" })]);
    expect(r.copy).toEqual([]);
    expect(r.data).toEqual([{ name: "card", key: "0", reason: "text", board: "D-3", main: "Dec 20" }]);
  });
});
