import { describe, expect, it } from "vitest";
import type { PullRow } from "./pull-deadlines";
import { headingWords, lateWords, rowDates, type PullKind } from "./pull-words";

const now = new Date(2026, 10, 13);
const at = (day: number, hour?: number, minute = 0, year = 2026) =>
  hour === undefined ? { deadline: new Date(year, 10, day).getTime(), deadlineAllDay: true } : { deadline: new Date(year, 10, day, hour, minute).getTime(), deadlineAllDay: false };
const row = (title: string, from = at(22), to = at(16)) => ({ id: title, title, from, to }) as PullRow;
const heading = (due: ReturnType<typeof at>, before: ReturnType<typeof at> | { deadline: null; deadlineAllDay: false }, rows: PullRow[] = [row("a")], language: "ko" | "en" = "ko", kind: PullKind = "project") => {
  const words = headingWords({ kind, before, due, rows, now, language });
  return words.before + words.date + words.after;
};

describe("the heading", () => {
  it.each([
    ["another day", at(16), at(27), "프로젝트 '{이름}'의 마감일이 11월 16일로 조정돼요."],
    ["another day, its time unsaid", at(16, 14), at(27), "프로젝트 '{이름}'의 마감일이 11월 16일로 조정돼요."],
    ["the same day, on the hour", at(27, 13), at(27), "프로젝트 '{이름}'의 마감일이 11월 27일 오후 1시로 조정돼요."],
    ["the same day, with minutes", at(27, 15, 30), at(27), "프로젝트 '{이름}'의 마감일이 11월 27일 오후 3:30으로 조정돼요."],
    ["a first deadline", at(16), { deadline: null, deadlineAllDay: false } as const, "프로젝트 '{이름}'의 마감일이 11월 16일로 조정돼요."],
  ])("%s", (_name, due, before, text) => expect(heading(due, before)).toBe(text));
  it("names the time when a row stays on its day", () => {
    expect(heading(at(16, 14), at(27), [row("a", at(16, 15), at(16, 14))])).toContain("11월 16일 오후 2시로");
  });
  it("says that a task is one", () => {
    expect(heading(at(16), at(27), undefined, "ko", "task")).toBe("할 일 '{이름}'의 마감일이 11월 16일로 조정돼요.");
    expect(heading(at(16), at(27), undefined, "en", "task")).toBe("The task '{name}' will be due Nov 16.");
  });
  it("says a new name without quotes or a kind", () => {
    expect(heading(at(16), at(27), undefined, "ko", "untitled")).toBe("{이름}의 마감일이 11월 16일로 조정돼요.");
  });
  it("in English", () => {
    expect(heading(at(16), at(27), undefined, "en")).toBe("The project '{name}' will be due Nov 16.");
    expect(heading(at(27, 15, 30), at(27), undefined, "en")).toContain("3:30 PM.");
  });
});

describe("the line under it", () => {
  it.each([
    [["짐 싸기"], "마감일보다 늦은 '{이름}'가 있어요."],
    [["우편물"], "마감일보다 늦은 '{이름}'이 있어요."],
    [["Wi-Fi"], "마감일보다 늦은 '{이름}'이(가) 있어요."],
    [["짐 싸기", "b", "c"], "마감일보다 늦은 '{이름}' 외 2개가 있어요."],
  ])("%j", (titles, text) => expect(lateWords(titles.map((title) => row(title)), "ko")).toBe(text));
  it("in English", () => {
    expect(lateWords([row("a")], "en")).toBe("'{name}' is later than the new due date.");
    expect(lateWords([row("a"), row("b")], "en")).toBe("'{name}' and 1 more are later than the new due date.");
  });
});

describe("a row's dates", () => {
  it.each([
    [at(22, 15), at(16, 15), "11월 22일", "11월 16일"],
    [at(16, 15), at(16, 14), "오후 3:00", "오후 2:00"],
    [at(16), at(16, 14), "종일", "오후 2:00"],
  ])("%#", (from, to, was, is) => expect(rowDates({ from, to }, now, "ko")).toEqual({ from: was, to: is }));
  it("names a far year", () => expect(rowDates({ from: at(22, undefined, 0, 2027), to: at(16) }, now, "ko").from).toContain("2027"));
});
