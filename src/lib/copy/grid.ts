// The Grid 화면 rows of the copy table that an ordinary Grid uses (Phase 60; `ko-copy.tsv`). Names on
// cards and cells follow the screen language: English until the card family phase (D4); the quick-add
// field speaks the device language (Phase 61).

import { defineCopy } from "./resource";

export interface GridCopy {
  emptyCell: string;
  projectName: string;
  taskName: string;
  discardTitle: string;
  discardBody: string;
  discard: string;
  deepestTitle: string;
  deepestBody: string;
  ok: string;
  newItem: string;
  moveInside: string;
  cellTaken: string;
  keyMove: string;
  keyDrop: string;
}

export const GRID_COPY = defineCopy<GridCopy>({
  emptyCell: { ko: "빈 칸, {r}행 {c}열", en: "Empty cell, row {r}, column {c}" },
  projectName: { ko: "프로젝트", en: "Project" },
  taskName: { ko: "할 일", en: "Task" },
  discardTitle: { ko: "쓰던 글을 지울까요?", en: "Discard your text?" },
  discardBody: { ko: "지우면 되돌릴 수 없어요", en: "This can't be undone" },
  discard: { ko: "지우기", en: "Discard" },
  deepestTitle: { ko: "더 이상 하위 프로젝트를 만들 수 없어요", en: "You can't add projects any deeper" },
  deepestBody: {
    ko: "너무 잘게 나누면 오히려 시작하기 어려워요. 이곳에서는 할 일에만 집중해 보세요.",
    en: "Splitting things too finely makes them harder to start. Here, just focus on tasks.",
  },
  ok: { ko: "확인", en: "OK" },
  newItem: { ko: "NEW", en: "NEW" },
  moveInside: { ko: "안으로 옮기기", en: "Move inside" },
  cellTaken: { ko: "할 일이 있는 칸이에요", en: "A task is here" },
  keyMove: { ko: "옮기기", en: "Move" },
  keyDrop: { ko: "놓기", en: "Drop" },
});

/** The words of a text that are bold. */
export const GRID_BOLD = defineCopy<{ deepestBody: readonly string[] }>({ deepestBody: { ko: ["할 일"], en: ["tasks"] } });

/** Each moved Grid row and its key. */
export const GRID_COPY_ROWS: Readonly<Record<string, keyof GridCopy>> = {
  "Grid-1": "discardTitle",
  "Grid-2": "discardBody",
  "Grid-4": "ok",
  "Grid-5": "projectName",
  "Grid-6": "taskName",
  "Grid-25": "discard",
  "Grid-26": "deepestTitle",
  "Grid-27": "deepestBody",
  "Grid-28": "emptyCell",
  "알림-5": "newItem",
  "Grid-29": "moveInside",
  "Grid-30": "cellTaken",
  "Grid-31": "keyMove",
  "Grid-32": "keyDrop",
};
