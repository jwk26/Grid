import { describe, expect, it } from "vitest";
import { afterChoice, agree, extendsParent, isLaterThanParent, mustAsk, type Due } from "./deadline-question";

const at = (day: number, hour?: number): Due => ({
  deadline: new Date(2026, 10, day, hour ?? 0).getTime(),
  deadlineAllDay: hour === undefined,
});
const NONE: Due = { deadline: null, deadlineAllDay: false };
const parent = (due: Due, id = "site") => ({ ...due, id });

describe("whether an item is later than its parent", () => {
  it.each<[string, Due, Due | null, boolean]>([
    ["a later day", at(18), at(15), true],
    ["the same day, both all day", at(15), at(15), false],
    ["all day against a time that day", at(15), at(15, 17), true],
    ["a time against all day", at(15, 23), at(15), false],
    ["a later time that day", at(15, 18), at(15, 17), true],
    ["no date", NONE, at(15), false],
    ["a parent without a date", at(18), NONE, false],
    ["no parent", at(18), null, false],
  ])("%s", (_label, item, due, isLater) => {
    expect(isLaterThanParent(item, due && parent(due))).toBe(isLater);
    expect(mustAsk(item, due && parent(due), null)).toBe(isLater);
  });
});

describe("an agreement", () => {
  const site = parent(at(15));
  const agreed = agree(at(18), site);

  it("covers that date and any before it, and asks again for one that goes further", () => {
    expect(mustAsk(at(18), site, agreed)).toBe(false);
    expect(mustAsk(at(17), site, agreed)).toBe(false);
    expect(mustAsk(at(18, 9), site, agreed)).toBe(false);
    expect(mustAsk(at(19), site, agreed)).toBe(true);
    // A time agreed to does not cover the whole day.
    expect(mustAsk(at(18), site, agree(at(18, 9), site))).toBe(true);
  });

  it("is only for its own parent", () => {
    expect(mustAsk(at(18), parent(at(15), "other"), agreed)).toBe(true);
    expect(extendsParent(at(18), parent(at(15), "other"), agreed)).toBe(false);
  });

  it("moves the parent only while the item is later and covered", () => {
    expect(extendsParent(at(18), site, agreed)).toBe(true);
    expect(extendsParent(at(18), site, null)).toBe(false);
    expect(extendsParent(at(14), site, agreed)).toBe(false);
  });

  it("stands when the parent's date was changed in another tab, and is not used when it fits by then", () => {
    expect(extendsParent(at(18), parent(at(10)), agreed)).toBe(true);
    expect(extendsParent(at(18), parent(at(20)), agreed)).toBe(false);
    expect(mustAsk(at(18), parent(at(20)), agreed)).toBe(false);
    expect(extendsParent(at(18), parent(NONE), agreed)).toBe(false);
  });

  it("lapses with a choice that fits, clears the date or takes another parent, and not with an earlier one", () => {
    expect(afterChoice(at(14), site, agreed)).toBeNull();
    expect(afterChoice(NONE, site, agreed)).toBeNull();
    expect(afterChoice(at(18), parent(at(15), "other"), agreed)).toBeNull();
    expect(afterChoice(at(18), null, agreed)).toBeNull();
    expect(afterChoice(at(17), site, agreed)).toBe(agreed);
  });
});
