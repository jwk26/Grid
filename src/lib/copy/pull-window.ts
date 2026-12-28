// The 할 일 창 rows of the copy table that the pulling window uses (Phase 68, Task 317; `ko-copy.tsv`).

import { defineCopy } from "./resource";

export interface PullWindowCopy {
  heading: string;
  lateMore: string;
  lateOne: string;
  change: string;
  stays: string;
  all: string;
  count: string;
  alone: string;
  together: string;
  giveUp: string;
  addDue: string;
}

export const PULL_WINDOW_COPY = defineCopy<PullWindowCopy>({
  /** The name and the date are drawn apart; the particle follows what is read (`pull-words.ts`). */
  heading: { ko: "{이름} 마감일이 {날짜}로 조정돼요.", en: "{name} will be due {date}." },
  /** The first row, and how many more there are at every level together. */
  lateMore: { ko: "마감일보다 늦은 {이름} 외 {n}개가 있어요.", en: "{name} and {n} more are later than the new due date." },
  lateOne: { ko: "마감일보다 늦은 {이름}이(가) 있어요.", en: "{name} is later than the new due date." },
  change: { ko: "{날짜} → {날짜}", en: "{date} → {date}" },
  stays: { ko: "{날짜} 그대로", en: "Stays {date}" },
  all: { ko: "모두", en: "All" },
  count: { ko: "{n}개 가운데 {n}개", en: "{done} of {total}" },
  alone: { ko: "{이름}만 조정", en: "Adjust only {name}" },
  together: { ko: "함께 조정", en: "Adjust together" },
  giveUp: { ko: "마감일 바꾸기 그만두기", en: "Cancel the due date change" },
  /** The calendar icon beside the path of a project without a deadline. */
  addDue: { ko: "마감일 추가", en: "Add due date" },
});

/** The copy table's row of each key (`copy-table.test.ts`). */
export const PULL_WINDOW_ROWS: Readonly<Record<string, keyof PullWindowCopy>> = {
  "할일창-43": "heading",
  "할일창-44": "lateMore",
  "할일창-45": "lateOne",
  "할일창-47": "change",
  "할일창-48": "stays",
  "할일창-49": "all",
  "할일창-50": "count",
  "할일창-51": "alone",
  "할일창-52": "together",
  "할일창-53": "giveUp",
  "할일창-72": "addDue",
};
