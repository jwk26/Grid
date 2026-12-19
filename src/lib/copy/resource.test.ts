import { describe, expect, it } from "vitest";
import { countText, defineCopy, fill, pickCopy } from "./resource";

describe("fill", () => {
  it("fills slots by name, in any order", () => {
    expect(fill("{m}월 {n}일", { m: 11, n: 28 })).toBe("11월 28일");
    expect(fill("{month} {day}, {yyyy}", { yyyy: 2026, day: 18, month: "Nov" })).toBe("Nov 18, 2026");
  });

  it("gives a repeated name one value per occurrence", () => {
    expect(fill("{n} / {n}", { n: [2, 7] })).toBe("2 / 7");
    expect(fill("{m}월 {n}일 · {n}일 전", { m: 10, n: [29, 30] })).toBe("10월 29일 · 30일 전");
  });

  it("keeps a slot with no value and never rescans a filled value", () => {
    expect(fill("{a} · {b}", { a: "{b}", b: "x" })).toBe("{b} · x");
    expect(fill("{a} {b}", { a: "x" })).toBe("x {b}");
    expect(fill("{n} / {n}", { n: [2] })).toBe("2 / {n}");
    expect(fill("{m}월 {n}일")).toBe("{m}월 {n}일");
  });
});

describe("countText", () => {
  it("agrees an English plural with its number", () => {
    const tasks = { one: "1 task", other: "{n} tasks" };
    expect(countText(tasks, 1)).toBe("1 task");
    expect(countText(tasks, 0)).toBe("0 tasks");
    expect(countText(tasks, 5)).toBe("5 tasks");
    expect(countText(tasks)).toBe("{n} tasks");
  });

  it("fills a plain template", () => {
    expect(countText("할 일 {n}개", 5)).toBe("할 일 5개");
    expect(countText("할 일 {n}개")).toBe("할 일 {n}개");
  });
});

describe("pickCopy", () => {
  it("returns one language's values", () => {
    const copy = defineCopy<{ cancel: string; tasks: string | { one: string; other: string } }>({
      cancel: { ko: "취소", en: "Cancel" },
      tasks: { ko: "할 일 {n}개", en: { one: "1 task", other: "{n} tasks" } },
    });
    expect(pickCopy(copy, "ko")).toEqual({ cancel: "취소", tasks: "할 일 {n}개" });
    expect(pickCopy(copy, "en")).toEqual({ cancel: "Cancel", tasks: { one: "1 task", other: "{n} tasks" } });
  });
});
