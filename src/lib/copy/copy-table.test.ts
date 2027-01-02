import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { COLOR_THEME_LABELS } from "@/lib/color-themes";
import { weekdayLetters } from "@/lib/locale/format-date";
import { DATE_NUMBER_ROWS } from "@/lib/locale/format-date-rows";
import { COMMON_COPY, COMMON_ROWS } from "./common";
import { CALENDAR_TOAST_COPY, CALENDAR_TOAST_ROWS, CREATE_TOAST_COPY, CREATE_TOAST_ROWS, FAVORITE_TOAST_COPY, FAVORITE_TOAST_ROWS, MOVE_TOAST_COPY, MOVE_TOAST_ROWS, PROMOTE_TOAST_COPY, PROMOTE_TOAST_ROWS, TOAST_PART_COPY, TOAST_PART_ROWS, TRASH_TOAST_COPY, TRASH_TOAST_ROWS } from "./feedback";
import { GRID_COPY, GRID_COPY_ROWS } from "./grid";
import { ICON_NAME_COPY, ICON_NAME_ROWS } from "./icon-names";
import { ITEM_WINDOW_COPY, ITEM_WINDOW_ROWS } from "./item-window";
import { LAUNCHER_COPY, LAUNCHER_ROWS } from "./launcher";
import { MENU_COPY, MENU_ROWS } from "./menu";
import { MOVE_COPY, MOVE_ROWS } from "./move";
import { PULL_WINDOW_COPY, PULL_WINDOW_ROWS } from "./pull-window";
import { countText } from "./resource";
import { SIDEBAR_COPY, SIDEBAR_ROWS } from "./sidebar";
import { TASK_WINDOW_COPY, TASK_WINDOW_ROWS } from "./task-window";
import { TRASH_COPY, TRASH_ROWS } from "./trash";

// The copy table is the source of the resources' values (SPEC Copy and Localization "Resources"):
// every moved row must render, from the resources, as the table writes it. Slot names inside `{…}`
// document meaning only and are not compared.

const TABLE = path.resolve(__dirname, "../../../docs/brainstorming/2026-11-17-korean-first/copy/ko-copy.tsv");

interface TableRow {
  id: string;
  group: string;
  settled: string;
  english: string;
}

function readTable(): TableRow[] {
  const [header, ...lines] = readFileSync(TABLE, "utf8").split("\n").filter((line) => line.length > 0);
  const columns = header.split("\t");
  const at = (name: string) => {
    const index = columns.indexOf(name);
    if (index === -1) throw new Error(`no column ${name}`);
    return index;
  };
  const [id, group, settled, english] = [at("번호"), at("화면"), at("확정"), at("영문 확정")];
  return lines.map((line) => {
    const cells = line.split("\t");
    return { id: cells[id], group: cells[group], settled: cells[settled], english: cells[english] ?? "" };
  });
}

const slotless = (text: string) => text.replace(/\{[^{}]+\}/g, "{}");

/** A 영문 확정 cell: the English as written, and its singular in parentheses when a count changes it. */
const englishCell = (many: string, one: string) => (one === many ? many : `${many} (${one})`);

const table = readTable();

it("no number stands twice in the copy table", () => {
  const ids = table.map((row) => row.id);
  expect(ids.filter((id, n) => ids.indexOf(id) !== n)).toEqual([]);
});

describe("copy table: 날짜 · 숫자", () => {
  const rows = table.filter((row) => row.group === "날짜 · 숫자");

  it("moves every row that has a settled Korean value, and only those", () => {
    const moved = rows.filter((row) => row.settled !== "").map((row) => row.id);
    expect(moved).toHaveLength(43);
    expect(Object.keys(DATE_NUMBER_ROWS).sort()).toEqual([...moved].sort());
  });

  it.each(rows.filter((row) => row.settled !== "").map((row) => [row.id, row.settled]))(
    "%s renders its 확정 in Korean",
    (id, settled) => {
      expect(slotless(DATE_NUMBER_ROWS[id]("ko"))).toBe(slotless(settled));
    },
  );

  it.each(rows.filter((row) => row.settled !== "").map((row) => [row.id, row.english]))(
    "%s renders its 영문 확정 in English, the singular in parentheses",
    (id, english) => {
      expect(english).not.toBe("");
      expect(DATE_NUMBER_ROWS[id]("en")).toBe(english.replace(/ \(.*\)$/, ""));
      expect(englishCell(DATE_NUMBER_ROWS[id]("en"), DATE_NUMBER_ROWS[id]("en", true))).toBe(english);
    },
  );
});

describe("copy table: 공통", () => {
  const rows = table.filter((row) => row.group === "공통");
  // Kept out: no 확정 yet, or the guide's demo step (user, 2026-12-19, Task 280 Q1).
  const KEPT_OUT = ["공통-37", "공통-38", "공통-41"];
  /** In the task window's resource. */
  const ELSEWHERE = ["공통-18", "공통-36"];

  it("moves every row with a settled Korean value except the guide's demo step", () => {
    const moved = rows.filter((row) => row.settled !== "" && ![...KEPT_OUT, ...ELSEWHERE].includes(row.id)).map((row) => row.id);
    expect(moved).toHaveLength(40);
    expect(Object.keys(COMMON_ROWS).sort()).toEqual([...moved].sort());
    expect(rows.filter((row) => row.settled === "").map((row) => row.id)).toEqual(KEPT_OUT.filter((id) => id !== "공통-41"));
  });

  it("leaves the kept-out rows' 영문 확정 empty", () => {
    for (const row of rows.filter((row) => KEPT_OUT.includes(row.id))) expect(row.english).toBe("");
  });

  const value = (text: string | { one: string; other: string }) => (typeof text === "string" ? text : countText(text));

  it.each(rows.filter((row) => row.id in COMMON_ROWS).map((row) => [row.id, row.settled, row.english]))(
    "%s: Korean is 확정, English is 영문 확정",
    (id, settled, english) => {
      const key = COMMON_ROWS[id];
      expect(value(COMMON_COPY[key].ko)).toBe(settled);
      expect(english).not.toBe("");
      const en = COMMON_COPY[key].en;
      expect(englishCell(value(en), typeof en === "string" ? en : countText(en, 1))).toBe(english);
    },
  );
});

describe("copy table: 메뉴", () => {
  it.each(Object.entries(MENU_ROWS))("%s: Korean is 확정, English is 영문 확정", (id, key) => {
    const row = table.find((candidate) => candidate.id === id);
    expect(MENU_COPY[key].ko).toBe(row?.settled);
    expect(row?.english).not.toBe("");
    expect(MENU_COPY[key].en).toBe(row?.english);
  });
});

describe("copy table: 런처", () => {
  it.each(Object.entries(LAUNCHER_ROWS))("%s: Korean is 확정, English is 영문 확정", (id, key) => {
    const row = table.find((candidate) => candidate.id === id);
    const { ko, en } = LAUNCHER_COPY[key];
    expect(ko).toBe(row?.settled);
    expect(typeof en === "string" ? en : `${en.other} (${en.one})`).toBe(row?.english);
  });

  it("names every string in the table", () => {
    expect(new Set(Object.values(LAUNCHER_ROWS))).toEqual(new Set(Object.keys(LAUNCHER_COPY)));
  });
});

describe("copy table: the project icons' names", () => {
  it.each(Object.entries(ICON_NAME_ROWS))("%s: Korean is 확정, English is 영문 확정", (id, name) => {
    const row = table.find((candidate) => candidate.id === id);
    expect(ICON_NAME_COPY[name]).toEqual({ ko: row?.settled, en: row?.english });
  });

  it("names each of the 38 in the table once", () => {
    expect(Object.values(ICON_NAME_ROWS).sort()).toEqual(Object.keys(ICON_NAME_COPY).sort());
  });
});

describe("copy table: the Trash confirmations", () => {
  it.each(Object.entries(TRASH_ROWS))("%s: Korean is 확정, English is 영문 확정", (id, key) => {
    const row = table.find((candidate) => candidate.id === id);
    expect(TRASH_COPY[key]).toEqual({ ko: row?.settled, en: row?.english });
  });
});

describe("copy table: 만들기 창", () => {
  it.each(Object.entries(ITEM_WINDOW_ROWS))("%s: Korean is 확정, English is 영문 확정", (id, key) => {
    const row = table.find((candidate) => candidate.id === id);
    expect(ITEM_WINDOW_COPY[key]).toEqual({ ko: row?.settled, en: row?.english });
  });

  it("만들기-36, a weekday head, comes from the date formatter", () => {
    const row = table.find((candidate) => candidate.id === "만들기-36");
    expect([weekdayLetters("ko")[1], weekdayLetters("en")[1]]).toEqual([row?.settled, row?.english]);
  });

  it("names every string in the table", () => {
    // A few strings stand in two rows, one of each window.
    expect([...new Set(Object.values(ITEM_WINDOW_ROWS))].sort()).toEqual(Object.keys(ITEM_WINDOW_COPY).sort());
  });
});

describe("copy table: 할 일 창", () => {
  it.each(Object.entries(TASK_WINDOW_ROWS))("%s: Korean is 확정, English is 영문 확정", (id, key) => {
    const row = table.find((candidate) => candidate.id === id);
    expect(TASK_WINDOW_COPY[key]).toEqual({ ko: row?.settled, en: row?.english });
  });

  it("names every string in the table", () => {
    expect(Object.values(TASK_WINDOW_ROWS).sort()).toEqual(Object.keys(TASK_WINDOW_COPY).sort());
  });
});

describe("copy table: Grid 화면", () => {
  it.each(Object.entries(GRID_COPY_ROWS))("%s: Korean is 확정, English is 영문 확정", (id, key) => {
    const row = table.find((candidate) => candidate.id === id);
    expect(GRID_COPY[key]).toEqual({ ko: row?.settled, en: row?.english });
  });
});

describe("copy table: 알림(toast)", () => {
  it.each(Object.entries(CALENDAR_TOAST_ROWS))("%s: Korean is 확정, English is 영문 확정", (id, key) => {
    const row = table.find((candidate) => candidate.id === id);
    expect(CALENDAR_TOAST_COPY[key]).toEqual({ ko: row?.settled, en: row?.english });
  });

  it.each(Object.entries(FAVORITE_TOAST_ROWS))("%s: Korean is 확정, English is 영문 확정", (id, key) => {
    const row = table.find((candidate) => candidate.id === id);
    expect(FAVORITE_TOAST_COPY[key]).toEqual({ ko: row?.settled, en: row?.english });
  });

  it.each(Object.entries(TOAST_PART_ROWS))("%s: Korean is 확정, English is 영문 확정", (id, key) => {
    const row = table.find((candidate) => candidate.id === id);
    expect(TOAST_PART_COPY[key].ko).toBe(row?.settled);
    expect(row?.english).not.toBe("");
    expect(TOAST_PART_COPY[key].en).toBe(row?.english);
  });

  it.each(Object.entries(PROMOTE_TOAST_ROWS))("%s: Korean is 확정, English is 영문 확정", (id, key) => {
    const row = table.find((candidate) => candidate.id === id);
    expect(PROMOTE_TOAST_COPY[key]).toEqual({ ko: row?.settled, en: row?.english });
  });

  it.each(Object.entries(MOVE_TOAST_ROWS))("%s: Korean is 확정, English is 영문 확정", (id, key) => {
    const row = table.find((candidate) => candidate.id === id);
    expect(MOVE_TOAST_COPY[key]).toEqual({ ko: row?.settled, en: row?.english });
  });

  it.each(Object.entries(MOVE_ROWS))("%s: Korean is 확정, English is 영문 확정", (id, key) => {
    const row = table.find((candidate) => candidate.id === id);
    expect(MOVE_COPY[key]).toEqual({ ko: row?.settled, en: row?.english });
  });

  it("has a row for every text of a move", () => {
    expect(Object.values(MOVE_ROWS).sort()).toEqual(Object.keys(MOVE_COPY).sort());
    expect(Object.values(MOVE_TOAST_ROWS).sort()).toEqual(Object.keys(MOVE_TOAST_COPY).sort());
  });

  it.each(Object.entries(CREATE_TOAST_ROWS))("%s: Korean is 확정, English is 영문 확정", (id, key) => {
    const row = table.find((candidate) => candidate.id === id);
    expect(CREATE_TOAST_COPY[key]).toEqual({ ko: row?.settled, en: row?.english });
  });

  // Phase 60, Task 286: Move to Trash and its Undo.
  it("moves the rows Move to Trash and its Undo raise", () => {
    expect(Object.keys(TRASH_TOAST_ROWS)).toEqual([
      "알림-2", "알림-3", "알림-9", "알림-10", "알림-11", "휴지통-4", "휴지통-11", "휴지통-125", "휴지통-126", "상태-2",
    ]);
  });

  it.each(Object.entries(TRASH_TOAST_ROWS))("%s: Korean is 확정, English is 영문 확정", (id, key) => {
    const row = table.find((candidate) => candidate.id === id);
    expect(TRASH_TOAST_COPY[key].ko).toBe(row?.settled);
    expect(row?.english).not.toBe("");
    expect(TRASH_TOAST_COPY[key].en).toBe(row?.english);
  });
});

describe("English counts agree with their number", () => {
  it("uses the one form for exactly 1", () => {
    expect(countText(COMMON_COPY.itemCount.en, 1)).toBe("1 item");
    expect(countText(COMMON_COPY.itemCount.en, 4)).toBe("4 items");
    expect(countText(COMMON_COPY.itemCount.ko, 1)).toBe("항목 1개");
  });
});

describe("copy table: the pulling window", () => {
  it.each(Object.entries(PULL_WINDOW_ROWS))("%s: Korean is 확정, English is 영문 확정", (id, key) => {
    const row = table.find((candidate) => candidate.id === id);
    expect(PULL_WINDOW_COPY[key]).toEqual({ ko: row?.settled, en: row?.english });
  });

  it("names every string in the table", () => {
    expect(new Set(Object.values(PULL_WINDOW_ROWS))).toEqual(new Set(Object.keys(PULL_WINDOW_COPY)));
  });
});

describe("copy table: the themes' names", () => {
  it.each([["테마-5", "griddo"], ["테마-6", "ink"], ["테마-7", "neumorphism"], ["테마-8", "claymorphism"], ["테마-9", "retro-mac"]] as const)("%s is the name of %s in both languages", (id, theme) => {
    const row = table.find((candidate) => candidate.id === id);
    expect([row?.settled, row?.english]).toEqual([COLOR_THEME_LABELS[theme], COLOR_THEME_LABELS[theme]]);
  });
});

describe("copy table: the rail", () => {
  it.each(Object.entries(SIDEBAR_ROWS))("%s: Korean is 확정, English is 영문 확정", (id, key) => {
    const row = table.find((candidate) => candidate.id === id);
    expect(SIDEBAR_COPY[key]).toEqual({ ko: row?.settled, en: row?.english });
  });

  it("names every string in the table", () => {
    expect(Object.values(SIDEBAR_ROWS).sort()).toEqual(Object.keys(SIDEBAR_COPY).sort());
  });
});
