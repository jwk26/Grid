import { describe, expect, it } from "vitest";
import { neighbourByDate, orderAfter, stepOrder } from "./step-place";

const at = (day: number, hour = 0) => new Date(2027, 0, day, hour).getTime();
/** `16`: all day on the 16th; `16.1`: at 10:00 on it; `null`: no date. The name is the place it starts from. */
const list = (...days: (number | null)[]) =>
  days.map((day, index) => ({
    id: "abcdefgh"[index],
    time: day === null ? null : at(Math.floor(day), Number.isInteger(day) ? 0 : Math.round((day % 1) * 100)),
    timeAllDay: day !== null && Number.isInteger(day),
  }));
const place = (days: (number | null)[], ...dated: string[]) => stepOrder(list(...days), dated)?.join("") ?? null;

describe("stepOrder", () => {
  it.each([
    ["between two", [14, 18, 16], "c", "acb"],
    ["before all", [14, 18, 12], "c", "cab"],
    ["after all, undated ones below it staying", [20, 14, null], "a", "bac"],
    ["under the last that is not later, in a list mixed by hand", [27, 31, 25, 27, 29], "e", null],
    ["29 in 31, 25, 29, 30, 27", [31, 25, 29, 30, 27], "c", null],
    ["after the same day with a time, which ends earlier", [16, 16.1, 18], "a", "bac"],
    ["a time before the same day without one", [14, 16, 16.1], "c", "acb"],
    ["the same moment as another: after it", [16, 18, 16], "c", "acb"],
    ["alone with a date", [null, 16, null], "b", null],
    ["after 27 and two without a date it stays", [27, null, null, 29], "d", null],
    ["undated ones between keep their places", [14, null, 18, 16], "d", "adbc"],
    ["without a date", [14, 18, null], "c", null],
    ["not there any more", [14, 18], "h", null],
  ] as [string, (number | null)[], string, string | null][])("%s", (_name, days, dated, order) => {
    expect(place(days, dated)).toBe(order);
  });

  it("goes to the last not later one of a mixed list", () => {
    expect(place([31, 29, 25, 27, null], "b")).toBe("acdbe");
  });

  it("places steps that waited together as if one after the other", () => {
    expect(place([16, 16, 14, 18], "a", "b")).toBe("cabd");
    expect(place([16, 16, 14, 18], "b", "a")).toBe("cbad");
  });
});

describe("neighbourByDate: the step that one with a date belongs after", () => {
  it.each([
    ["the last that is not later", [25, 27, 26], "c", [], { after: "a" }],
    ["first", [25, 27, 20], "c", [], { after: null }],
    ["before the first dated one, after one without a date", [null, 25, 20], "c", [], { after: "a" }],
    ["none when it stands right", [25, 27, 31], "c", [], null],
    ["none without a date", [25, 27, null], "c", [], null],
    ["none when it is not there", [25, 27], "h", [], null],
    ["none when it is alone", [25], "a", [], null],
    ["a waiting one counts as undated", [1, 3, 2], "c", ["b"], null],
    ["and the next one sees it placed", [1, 2, 2], "b", [], null],
    ["the waiting one itself does not stop its own place", [25, 27, 26], "c", ["c"], { after: "a" }],
  ] as [string, (number | null)[], string, string[], unknown][])("%s", (_name, days, id, waiting, wanted) => {
    expect(neighbourByDate(list(...days), id, new Set(waiting))).toEqual(wanted);
  });
});

describe("orderAfter: one step right after another, or first", () => {
  const steps = [..."abc"].map((id) => ({ id }));
  it.each([
    ["a", null, "abc"], ["a", "b", "bac"], ["a", "c", "bca"], ["b", null, "bac"], ["b", "a", "abc"],
    ["b", "c", "acb"], ["c", null, "cab"], ["c", "a", "acb"], ["c", "b", "abc"],
  ])("%s after %s: %s", (id, after, wanted) => {
    expect(orderAfter(steps, id, after)?.join("")).toBe(wanted);
  });

  it("says nothing when one of the two is not there, or both are one", () => {
    expect([orderAfter(steps, "a", "x"), orderAfter(steps, "x", "a"), orderAfter(steps, "x", null), orderAfter(steps, "a", "a"), orderAfter([], "a", null)]).toEqual([null, null, null, null, null]);
    expect(orderAfter([{ id: "a" }], "a", null)).toEqual(["a"]);
  });
});
