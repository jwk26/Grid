import { describe, expect, it } from "vitest";
import type { SceneReport } from "./compare.ts";
import { buildBoardUrl, expandMainPath, foldChildren, parseArgs, parseWidth, sceneWidths } from "./plan.ts";

describe("parseArgs", () => {
  it("splits positionals and --key value pairs, and treats a bare flag as true", () => {
    expect(parseArgs(["screen", "--map", "grid", "--width", "1920x960", "--dry"])).toEqual({
      _: ["screen"],
      map: "grid",
      width: "1920x960",
      dry: "true",
    });
    expect(parseArgs(["--a", "--b", "x"])).toEqual({ _: [], a: "true", b: "x" });
  });
});

describe("parseWidth", () => {
  it("reads WIDTHxHEIGHT", () => {
    expect(parseWidth("1024x768")).toEqual({ width: 1024, height: 768 });
  });
  it("refuses anything else", () => {
    expect(() => parseWidth("1024")).toThrow(/WIDTHxHEIGHT/);
    expect(() => parseWidth("ax768")).toThrow(/WIDTHxHEIGHT/);
  });
});

describe("sceneWidths", () => {
  it("defaults to the two checked widths", () => {
    expect(sceneWidths({})).toEqual(["1920x960", "1024x768"]);
  });
  it("uses the scene's list, or the one width asked for", () => {
    expect(sceneWidths({ widths: ["1440x900"] })).toEqual(["1440x900"]);
    expect(sceneWidths({ widths: ["1440x900"] }, "1024x768")).toEqual(["1024x768"]);
  });
});

describe("buildBoardUrl", () => {
  const base = "http://127.0.0.1:5300";
  it("draws 1920 with the route as it is", () => {
    expect(buildBoardUrl(base, "#/grid/default/home", "1920x960")).toEqual({
      url: "http://127.0.0.1:5300/#/grid/default/home",
      viewport: { width: 1920, height: 960 },
      at1920: false,
    });
  });
  it("takes a narrower width from the address when the board has that picture", () => {
    expect(buildBoardUrl(base, "#/grid/default/home", "1024x768")).toEqual({
      url: "http://127.0.0.1:5300/#/grid/default/home/w1024",
      viewport: { width: 1024, height: 768 },
      at1920: false,
    });
  });
  it("keeps the board at 1920 for a row drawn only at 1920 (user, 2026-12-18, Task 277 Q2)", () => {
    expect(buildBoardUrl(base, "#/task/default/open", "1024x768", [1920])).toEqual({
      url: "http://127.0.0.1:5300/#/task/default/open",
      viewport: { width: 1920, height: 960 },
      at1920: true,
    });
  });
});

describe("expandMainPath", () => {
  const ids = { "사이트 개편": "n1", "사이트 개편 › 홈페이지 문구 쓰기": "b31" };
  it("puts the fixture's ids into the path", () => {
    expect(expandMainPath("/grid/{사이트 개편}?bit={사이트 개편 › 홈페이지 문구 쓰기}", ids)).toBe("/grid/n1?bit=b31");
    expect(expandMainPath("/", ids)).toBe("/");
  });
  it("names a path the fixture did not return", () => {
    expect(() => expandMainPath("/grid/{없는 프로젝트}", ids)).toThrow(/없는 프로젝트/);
  });
});

describe("foldChildren", () => {
  const counts = (data: number, unpaired: number, copy = 0) => ({
    colour: 0, size: 0, spacing: 0, border: 0, radius: 0, shadow: 0, type: 0, data, copy, unpaired,
  });
  const report: SceneReport = {
    appearance: [],
    data: [
      { name: "card", key: "Inbox", reason: "only-main", board: "", main: "" },
      { name: "card", key: "B", reason: "cell", board: "1,1", main: "2,2" },
    ],
    copy: [{ name: "card-due", key: "B", board: "D-3", main: "Dec 20" }],
    unpaired: [
      { side: "main", name: "card-title", key: "Inbox" },
      { side: "main", name: "card-icon", key: "Inbox#1" },
      { side: "board", name: "card-progress", key: "B" },
      { side: "main", name: "sidebar-button", key: "Backup" },
    ],
    counts: counts(2, 4, 1),
    pairs: 3,
  };
  const entries = [
    { name: "card", kind: "item" },
    { name: "card-title", kind: "chrome", parent: "card" },
    { name: "card-icon", kind: "chrome", parent: "card" },
    { name: "card-progress", kind: "chrome", parent: "card" },
    { name: "card-due", kind: "chrome", parent: "card" },
    { name: "sidebar-button", kind: "chrome" },
  ];

  it("drops the children of a card found on one side only, and keeps the rest", () => {
    const folded = foldChildren(report, entries);
    expect(folded.unpaired).toEqual([
      { side: "board", name: "card-progress", key: "B" },
      { side: "main", name: "sidebar-button", key: "Backup" },
    ]);
    expect(folded.data).toEqual(report.data);
    expect(folded.copy).toEqual(report.copy);
    expect(folded.counts).toEqual(counts(2, 2, 1));
  });

  it("does not change its input", () => {
    const before = JSON.stringify(report);
    foldChildren(report, entries);
    expect(JSON.stringify(report)).toBe(before);
  });
});

describe("isLocalUrl", () => {
  it("accepts only localhost and 127.0.0.1", async () => {
    const { isLocalUrl } = await import("./plan.ts");
    expect(isLocalUrl("http://localhost:3057")).toBe(true);
    expect(isLocalUrl("http://127.0.0.1:54321")).toBe(true);
    expect(isLocalUrl("https://grid.example.com")).toBe(false);
    expect(isLocalUrl("https://abc.supabase.co")).toBe(false);
    expect(isLocalUrl("not a url")).toBe(false);
  });
});
