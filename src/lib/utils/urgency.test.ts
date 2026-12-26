import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getUrgencyLevel, isPastDeadline, mostUrgent } from "@/lib/utils/urgency";
import type { UrgencyLevel } from "@/types";

const at = (year: number, month: number, day: number, hour = 0, minute = 0, second = 0, ms = 0) =>
  new Date(year, month - 1, day, hour, minute, second, ms).getTime();

/** The level of a deadline `days` calendar days after the day of `today`, by every form a deadline has. */
function levelsOn(today: [number, number, number], days: number): Set<UrgencyLevel> {
  const [y, m, d] = today;
  const seen = new Set<UrgencyLevel>();
  for (const now of [at(y, m, d), at(y, m, d, 12), at(y, m, d, 23, 59, 59, 999)]) {
    seen.add(getUrgencyLevel(at(y, m, d + days), true, now));
    seen.add(getUrgencyLevel(at(y, m, d + days, 23, 59, 59, 999), false, now));
    if (days > 0) seen.add(getUrgencyLevel(at(y, m, d + days), false, now));
  }
  return seen;
}

const EDGES: [number, UrgencyLevel][] = [[30, null], [8, null], [7, "near"], [4, "near"], [3, "soon"], [1, "soon"], [0, "soon"]];

function edgesHold(today: [number, number, number]) {
  for (const [days, level] of EDGES) expect([days, [...levelsOn(today, days)]]).toEqual([days, [level]]);
}

describe("getUrgencyLevel", () => {
  it("has none without a deadline", () => {
    expect(getUrgencyLevel(null, false, at(2026, 12, 26))).toBeNull();
  });

  it("changes by the calendar day, at any hour, all day and timed", () => edgesHold([2026, 6, 10]));
  it("over the end of a month", () => edgesHold([2026, 4, 28]));
  it("over the end of a year", () => edgesHold([2026, 12, 28]));

  it("a timed deadline is overdue right after its moment, an all-day one after its day", () => {
    const noon = at(2026, 6, 10, 12);
    expect(getUrgencyLevel(noon, false, noon)).toBe("soon");
    expect(getUrgencyLevel(noon, false, noon + 1)).toBe("overdue");
    const day = at(2026, 6, 10);
    expect(getUrgencyLevel(day, true, at(2026, 6, 10, 23, 59, 59, 999))).toBe("soon");
    expect(getUrgencyLevel(day, true, at(2026, 6, 11))).toBe("overdue");
  });

  describe("where the clocks change (New York)", () => {
    const zone = process.env.TZ;
    beforeEach(() => void (process.env.TZ = "America/New_York"));
    afterEach(() => {
      if (zone === undefined) delete process.env.TZ;
      else process.env.TZ = zone;
    });

    it("runs in that zone", () => {
      expect(at(2026, 3, 9) - at(2026, 3, 8)).toBe(23 * 3_600_000);
      expect(at(2026, 11, 2) - at(2026, 11, 1)).toBe(25 * 3_600_000);
    });
    it("to summer time: a day of 23 hours", () => {
      for (const day of [1, 4, 5, 7, 8]) edgesHold([2026, 3, day]);
    });
    it("back: a day of 25 hours", () => {
      edgesHold([2026, 10, 25]);
      edgesHold([2026, 10, 29]);
      edgesHold([2026, 11, 1]);
    });
  });
});

describe("mostUrgent", () => {
  it("puts overdue over soon, soon over near, whatever the order", () => {
    expect(mostUrgent([])).toBeNull();
    expect(mostUrgent([null, "near", null])).toBe("near");
    expect(mostUrgent(["soon", "near"])).toBe("soon");
    expect(mostUrgent(["overdue", "soon", "near"])).toBe("overdue");
    expect(mostUrgent(["near", "soon", "overdue"])).toBe("overdue");
  });
});

describe("isPastDeadline", () => {
  it("is past right after its moment", () => {
    const now = at(2026, 3, 25, 12);
    expect(isPastDeadline(null, false, now)).toBe(false);
    expect(isPastDeadline(now, false, now)).toBe(false);
    expect(isPastDeadline(now - 1, false, now)).toBe(true);
  });
  it("reads an all-day deadline, stored at 00:00, as passing at the end of its day (mi-6)", () => {
    const day = at(2026, 3, 25);
    expect(isPastDeadline(day, true, at(2026, 3, 25, 23, 59))).toBe(false);
    expect(isPastDeadline(day, false, at(2026, 3, 25, 12))).toBe(true);
    expect(isPastDeadline(day, true, at(2026, 3, 26))).toBe(true);
  });
});
