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

describe("timezoneForMidnight (finish review 1)", () => {
  it("picks the Etc/GMT zone in which the seed moment falls in the hour after local midnight", async () => {
    const { timezoneForMidnight } = await import("./plan.ts");
    const at = (iso: string) => Date.parse(iso);
    // 14:56 UTC → UTC+9 makes it 23:56; UTC+10 makes it 00:56 → offset +10 → Etc/GMT-10.
    expect(timezoneForMidnight(at("2026-12-18T14:56:00Z"))).toEqual({ timezoneId: "Etc/GMT-10", offsetHours: 10 });
    expect(timezoneForMidnight(at("2026-12-18T00:30:00Z"))).toEqual({ timezoneId: "Etc/GMT", offsetHours: 0 });
    expect(timezoneForMidnight(at("2026-12-18T05:10:00Z"))).toEqual({ timezoneId: "Etc/GMT+5", offsetHours: -5 });
    expect(timezoneForMidnight(at("2026-12-18T13:00:00Z"))).toEqual({ timezoneId: "Etc/GMT-11", offsetHours: 11 });
    expect(timezoneForMidnight(at("2026-12-18T12:00:00Z"))).toEqual({ timezoneId: "Etc/GMT+12", offsetHours: -12 });
  });
});

describe("foldChildren with # in a title (finish review 7)", () => {
  it("folds the children of a one-sided card whose title holds #", async () => {
    const { foldChildren } = await import("./plan.ts");
    const z = { colour: 0, size: 0, spacing: 0, border: 0, radius: 0, shadow: 0, type: 0 };
    const folded = foldChildren(
      {
        appearance: [],
        data: [{ name: "card", key: "Issue #4", reason: "only-board", board: "", main: "" }],
        copy: [],
        unpaired: [
          { side: "board", name: "card-title", key: "Issue #4" },
          { side: "board", name: "card-icon", key: "Issue #4#1" },
          { side: "board", name: "card-title", key: "Issue" },
        ],
        counts: { ...z, data: 1, copy: 0, unpaired: 3 },
        pairs: 0,
      },
      [
        { name: "card", kind: "item" },
        { name: "card-title", kind: "chrome", parent: "card" },
        { name: "card-icon", kind: "chrome", parent: "card" },
      ],
    );
    expect(folded.unpaired).toEqual([{ side: "board", name: "card-title", key: "Issue" }]);
  });
});

describe("a step's day (Task 309)", () => {
  const at = (iso: string) => Date.parse(iso);
  it("counts from today over a month's and a year's end", async () => {
    const { isoDayAt } = await import("./plan.ts");
    expect(isoDayAt(at("2026-12-30T00:30:00Z"), "Etc/GMT", 1)).toBe("2026-12-31");
    expect(isoDayAt(at("2026-12-30T00:30:00Z"), "Etc/GMT", 17)).toBe("2027-01-16");
    expect(isoDayAt(at("2026-12-31T00:30:00Z"), "Etc/GMT", 1)).toBe("2027-01-01");
    expect(isoDayAt(at("2027-01-02T00:30:00Z"), "Etc/GMT", 1)).toBe("2027-01-03");
    expect(isoDayAt(at("2027-01-02T00:30:00Z"), "Etc/GMT", 0)).toBe("2027-01-02");
    expect(isoDayAt(at("2028-02-28T00:30:00Z"), "Etc/GMT", 1)).toBe("2028-02-29");
  });
  it("reads today in the run's zone, not in the machine's", async () => {
    const { isoDayAt } = await import("./plan.ts");
    expect(isoDayAt(at("2026-12-31T14:30:00Z"), "Etc/GMT-10", 1)).toBe("2027-01-02");
    expect(isoDayAt(at("2027-01-01T05:30:00Z"), "Etc/GMT+6", 1)).toBe("2027-01-01");
  });
  it("says how far the picker turns", async () => {
    const { monthsBetween } = await import("./plan.ts");
    expect(monthsBetween("2026-12-01", "2026-12-31")).toBe(0);
    expect(monthsBetween("2026-12-01", "2027-01-01")).toBe(1);
    expect(monthsBetween("2027-01-01", "2026-11-30")).toBe(-2);
  });
});

describe("stepAction (Task 309)", () => {
  it("names the one action, a zero too, and refuses what would be skipped", async () => {
    const { stepAction } = await import("./plan.ts");
    expect(stepAction({ day: 0 })).toBe("day");
    expect(stepAction({ fill: "input", value: "" })).toBe("fill");
    expect(stepAction({ drag: "article", by: [10, 0] })).toBe("drag");
    for (const step of [{}, { by: [1, 1] }, { day: 1, wait: 200 }, { tap: "button" }, { click: "a", value: "b" }]) expect(() => stepAction(step)).toThrow("exactly one action");
  });
  it("holds for every step of the maps", async () => {
    const { stepAction } = await import("./plan.ts");
    const { readFileSync } = await import("node:fs");
    for (const name of ["grid", "parts"]) {
      const map = JSON.parse(readFileSync(`scripts/visual-compare/maps/${name}.json`, "utf8"));
      const steps = [...Object.values(map.scenes ?? {}), ...Object.values(map.parts ?? {})].flatMap((scene) => {
        const { boardSteps = [], mainSteps = [] } = scene as Record<string, Record<string, unknown>[]>;
        return [...boardSteps, ...mainSteps];
      });
      expect(steps.length).toBeGreaterThan(0);
      for (const step of steps) stepAction(step);
    }
  });
});

describe("fillSnapshot (Task 326)", () => {
  const row = (id: string, parent_id: string | null, x: number, more = {}) => ({ id, parent_id, x, y: 0, deleted_at: null, archived_at: null, ...more });
  it("puts a task in every empty cell of a Grid, or a project in Home's, and changes nothing else", async () => {
    const { fillSnapshot } = await import("./plan.ts");
    const snapshot = {
      nodes: [row("inbox", null, 0, { hidden_from_grid: true }), row("a", null, 0), row("b", "a", 3)],
      bits: [row("t", "a", 4), row("gone", "a", 5, { deleted_at: "then" })],
    };
    const cellsOf = (filled: typeof snapshot, id: string | null) =>
      [...filled.nodes, ...filled.bits].filter((at) => at.parent_id === id && !at.deleted_at && !("hidden_from_grid" in at)).map(({ x, y }) => `${x},${y}`);
    const inside = fillSnapshot(snapshot, "a");
    expect([cellsOf(inside, "a").length, new Set(cellsOf(inside, "a")).size]).toEqual([162, 162]);
    expect(inside.nodes).toBe(snapshot.nodes);
    expect(inside.bits.slice(0, 2)).toEqual(snapshot.bits);
    const home = fillSnapshot(snapshot, null);
    expect([cellsOf(home, null).length, new Set(cellsOf(home, null)).size, home.bits]).toEqual([162, 162, snapshot.bits]);
  });
});
