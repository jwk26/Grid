// The rows of the copy table that the Trash confirmations use (Phase 60, Task 290; `ko-copy.tsv`), beside
// 공통-27 (Cancel) and 메뉴-9 (Delete permanently). Shown in the device language, since a confirmation is a
// redrawn overlay (SPEC §Copy and Localization "Language"); the Trash screen itself is redrawn later.

import { defineCopy } from "./resource";

export interface TrashCopy {
  deleteTitle: string;
  deleteNodeBody: string;
  deleteBitBody: string;
  deleteScratchBody: string;
  emptyTitle: string;
  emptyBody: string;
  emptyAction: string;
}

export const TRASH_COPY = defineCopy<TrashCopy>({
  deleteTitle: { ko: "영구 삭제할까요?", en: "Delete permanently?" },
  deleteNodeBody: {
    ko: "이 프로젝트와 휴지통에 있는 하위 항목을 영구 삭제해요",
    en: "This project and its items in Trash will be deleted permanently",
  },
  deleteBitBody: { ko: "이 할 일과 단계를 영구 삭제해요", en: "This task and its steps will be deleted permanently" },
  deleteScratchBody: { ko: "이 아이디어와 줄을 영구 삭제해요", en: "This idea and its rows will be deleted permanently" },
  emptyTitle: { ko: "휴지통을 비울까요?", en: "Empty Trash?" },
  emptyBody: { ko: "되돌릴 수 없어요", en: "This can't be undone" },
  emptyAction: { ko: "비우기", en: "Empty Trash" },
});

/**
 * The words that a body shows in bold: what goes (user, 2026-12-23). Kept beside the texts, which stay as the
 * copy table writes them.
 */
export const TRASH_BOLD = defineCopy<Pick<Record<keyof TrashCopy, readonly string[]>, "deleteNodeBody" | "deleteBitBody" | "deleteScratchBody">>({
  deleteNodeBody: { ko: ["프로젝트"], en: ["project"] },
  deleteBitBody: { ko: ["할 일", "단계"], en: ["task", "steps"] },
  deleteScratchBody: { ko: ["아이디어", "줄"], en: ["idea", "rows"] },
});

/** Each moved row and its key. */
export const TRASH_ROWS: Readonly<Record<string, keyof TrashCopy>> = {
  "메뉴-15": "deleteNodeBody",
  "메뉴-17": "deleteTitle",
  "메뉴-18": "emptyTitle",
  "메뉴-19": "emptyBody",
  "메뉴-20": "emptyAction",
  "휴지통-12": "deleteBitBody",
  "휴지통-13": "deleteScratchBody",
};
