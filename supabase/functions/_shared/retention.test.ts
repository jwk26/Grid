import { describe, expect, it } from "vitest";
import { isoWeek, keysThatHoldAState, planPreRestorePrune, planPrune } from "./retention.ts";

const ID = "3f2b8c1e-5a47-4d0e-9b6a-1c2d3e4f5a6b";
const key = (d: string) => `accounts/${ID}/${d}.json.gz`;
const keys = (dates: string[]) => dates.map(key);
const dates = (list: string[]) => list.map((k) => k.slice(-18, -8));

describe("isoWeek", () => {
  it("handles ISO week 53 and the year boundary", () => {
    expect(isoWeek("2026-12-31")).toBe("2026-W53");
    expect(isoWeek("2027-01-03")).toBe("2026-W53"); // Sunday
    expect(isoWeek("2027-01-04")).toBe("2027-W01");
    expect(isoWeek("2024-12-30")).toBe("2025-W01"); // Monday that belongs to the next ISO year
    expect(isoWeek("2026-01-01")).toBe("2026-W01");
  });
});

describe("planPrune", () => {
  it("keeps everything with fewer than 8 files", () => {
    const k = keys(["2026-11-01", "2026-11-02", "2026-11-03"]);
    expect(planPrune(ID, k)).toEqual({ keep: [k[2], k[1], k[0]], remove: [] });
  });

  it("keeps 7 files and nothing older when no older file exists", () => {
    const d = ["01", "02", "03", "04", "05", "06", "07"].map((x) => `2026-11-${x}`);
    expect(planPrune(ID, keys(d)).remove).toEqual([]);
  });

  it("keeps the 7 latest and the latest file of each of 4 earlier weeks, 14 days over 8 weeks", () => {
    // 7 recent: 2026-11-02 (Mon, W45) .. 2026-11-08; 7 older, one in each of W44..W38.
    const recent = ["02", "03", "04", "05", "06", "07", "08"].map((x) => `2026-11-${x}`);
    const older = ["2026-10-27", "2026-10-20", "2026-10-13", "2026-10-06", "2026-09-29", "2026-09-22", "2026-09-15"];
    const plan = planPrune(ID, keys([...older, ...recent]));
    expect(dates(plan.keep).sort()).toEqual([...recent, ...older.slice(0, 4)].sort());
    expect(dates(plan.remove).sort()).toEqual(older.slice(4).sort());
  });

  it("keeps only the latest of several files in one earlier week", () => {
    const recent = ["02", "03", "04", "05", "06", "07", "08"].map((x) => `2026-11-${x}`);
    const older = ["2026-10-26", "2026-10-27", "2026-10-30", "2026-10-19"]; // W44 x3, W43
    const plan = planPrune(ID, keys([...recent, ...older]));
    expect(dates(plan.keep).sort()).toEqual([...recent, "2026-10-30", "2026-10-19"].sort());
    expect(dates(plan.remove).sort()).toEqual(["2026-10-26", "2026-10-27"]);
  });

  it("does not keep an older file that is in the 7th file's own week", () => {
    // The 7th latest is 2026-11-02 (Mon, W45); 2026-11-01 (Sun) is W44, 2026-10-31 is W44.
    const seven = ["2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-07", "2026-11-08"];
    // Put the 7th in the middle of a week: 7 files Wed..Tue.
    const mid = ["2026-11-04", "2026-11-05", "2026-11-06", "2026-11-07", "2026-11-08", "2026-11-09", "2026-11-10"];
    const sameWeekOlder = "2026-11-03"; // W45, the 7th (11-04) is also W45
    const earlier = "2026-10-30"; // W44
    const plan = planPrune(ID, keys([...mid, sameWeekOlder, earlier]));
    expect(dates(plan.remove)).toEqual([sameWeekOlder]);
    expect(dates(plan.keep)).toContain(earlier);
    expect(seven.length).toBe(7);
  });

  it("spans ISO week 53 and the year boundary as separate weeks", () => {
    const recent = ["2027-01-11", "2027-01-12", "2027-01-13", "2027-01-14", "2027-01-15", "2027-01-16", "2027-01-17"];
    const older = ["2027-01-05", "2027-01-03", "2026-12-30", "2026-12-23", "2026-12-17"];
    // weeks: 2027-W01 (01-05), 2026-W53 (01-03 and 12-30), 2026-W52 (12-23), 2026-W51 (12-17)
    const plan = planPrune(ID, keys([...recent, ...older]));
    expect(dates(plan.keep).sort()).toEqual([...recent, "2027-01-05", "2027-01-03", "2026-12-23", "2026-12-17"].sort());
    expect(dates(plan.remove)).toEqual(["2026-12-30"]);
  });

  it("leaves identity.json, pre-restore files, other accounts and malformed names alone", () => {
    const other = "11111111-1111-4111-8111-111111111111";
    const k = [
      key("2026-11-05"),
      `accounts/${ID}/identity.json`,
      `accounts/${ID}/pre-restore/2026-11-05T01:00:00Z.json.gz`,
      `accounts/${other}/2026-11-01.json.gz`,
      `accounts/${ID}/2026-13-45.json.gz`,
      `accounts/${ID}/latest.json.gz`,
    ];
    expect(planPrune(ID, k)).toEqual({ keep: [key("2026-11-05")], remove: [] });
  });

  it("always keeps the newest file", () => {
    const d = Array.from({ length: 40 }, (_, i) => new Date(Date.UTC(2026, 0, 1 + i * 3)).toISOString().slice(0, 10));
    const plan = planPrune(ID, keys(d));
    expect(plan.keep[0]).toBe(key(d[d.length - 1]));
    expect(plan.keep.length).toBeLessThanOrEqual(11);
  });
});

describe("planPreRestorePrune", () => {
  const pre = (t: string) => `accounts/${ID}/pre-restore/${t}.json.gz`;
  const times = (n: number) => Array.from({ length: n }, (_, i) => `2026-11-0${i + 1}T10-00-00Z`);

  it("keeps the 5 latest pre-restore files and removes the older ones", () => {
    const keys = times(7).map(pre);
    const plan = planPreRestorePrune(ID, keys, null);
    expect(plan.keep).toEqual([7, 6, 5, 4, 3].map((d) => pre(`2026-11-0${d}T10-00-00Z`)));
    expect(plan.remove).toEqual([2, 1].map((d) => pre(`2026-11-0${d}T10-00-00Z`)));
  });

  it("never removes the chosen file, even when it is the oldest of the six", () => {
    const keys = times(6).map(pre);
    const chosen = pre("2026-11-01T10-00-00Z");
    const plan = planPreRestorePrune(ID, keys, chosen);
    expect(plan.remove).toEqual([]);
    expect(plan.keep).toContain(chosen);
  });

  it("keeps the chosen file and still keeps the 5 latest when more are older", () => {
    const keys = times(8).map(pre);
    const chosen = pre("2026-11-02T10-00-00Z");
    const plan = planPreRestorePrune(ID, keys, chosen);
    expect(plan.keep.length).toBe(6);
    expect(plan.remove).toEqual([pre("2026-11-03T10-00-00Z"), pre("2026-11-01T10-00-00Z")]);
  });

  it("leaves date slots, identity.json and another account's files out of both lists", () => {
    const keys = [
      `accounts/${ID}/2026-11-01.json.gz`, `accounts/${ID}/identity.json`,
      `accounts/11111111-1111-4111-8111-111111111111/pre-restore/2026-11-01T10-00-00Z.json.gz`,
      pre("2026-11-01T10-00-00Z"),
    ];
    expect(planPreRestorePrune(ID, keys, null)).toEqual({ keep: [pre("2026-11-01T10-00-00Z")], remove: [] });
  });
});

describe("keysThatHoldAState (the files a restore may rely on instead of a save)", () => {
  const now = new Date("2026-11-10T12:00:00Z");
  const pre = (t: string) => `accounts/${ID}/pre-restore/${t}.json.gz`;

  it("counts every pre-restore file and the earlier daily files, never today's slot, a later date or a stranger", () => {
    const listed = [
      ...keys(["2026-11-08", "2026-11-09", "2026-11-10", "2026-11-11"]),
      pre("2026-11-01T10-00-00Z"),
      pre("2026-11-10T11-00-00Z"),
      `accounts/${ID}/identity.json`,
      "accounts/00000000-0000-4000-8000-000000000000/2026-11-08.json.gz",
    ];
    expect(keysThatHoldAState(ID, listed, now).sort()).toEqual(
      [...keys(["2026-11-08", "2026-11-09"]), pre("2026-11-01T10-00-00Z"), pre("2026-11-10T11-00-00Z")].sort(),
    );
  });

  // 11-03 (Tue) to 11-09 (Mon) are the 7 latest. 11-02 and the days before it are older.
  const seven = ["03", "04", "05", "06", "07", "08", "09"].map((d) => `2026-11-${d}`);

  it("leaves out an older daily file that the next prunes would remove, before and after today's file exists", () => {
    // Adding 11-10 and 11-11 moves the 7th latest to 11-05 (W45): 11-04 and 11-03 lie in its own week.
    for (const today of [[], ["2026-11-10"]]) {
      expect(dates(keysThatHoldAState(ID, keys([...seven, ...today]), now)).sort()).toEqual(seven.slice(2));
    }
  });

  it("counts an older daily file that stays as the latest of its week", () => {
    // 10-30 is the latest file of W44; 10-28 is not.
    const listed = keys([...seven, "2026-10-28", "2026-10-30"]);
    expect(dates(keysThatHoldAState(ID, listed, now)).sort()).toEqual(["2026-10-30", ...seven.slice(2)]);
  });

  it("only counts files that both the next prune of today and of tomorrow leave in place", () => {
    const listed = keys([...seven, "2026-10-28", "2026-10-30", "2026-10-20", "2026-10-13", "2026-10-06", "2026-09-29"]);
    const counted = keysThatHoldAState(ID, listed, now);
    const afterToday = planPrune(ID, [...listed, key("2026-11-10")]).keep;
    const afterTomorrow = planPrune(ID, [...afterToday, key("2026-11-11")]).keep;
    for (const k of counted) expect(afterTomorrow, k).toContain(k);
    expect(counted.length).toBeGreaterThan(0);
  });

  it("takes the date in UTC", () => {
    const listed = keys(["2026-11-09", "2026-11-10"]);
    expect(dates(keysThatHoldAState(ID, listed, new Date("2026-11-10T23:59:59Z")))).toEqual(["2026-11-09"]);
    expect(dates(keysThatHoldAState(ID, listed, new Date("2026-11-11T00:00:00Z"))).sort()).toEqual(["2026-11-09", "2026-11-10"]);
  });
});
