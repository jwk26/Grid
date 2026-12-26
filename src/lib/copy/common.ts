// The 공통 group of the copy table (`2026-11-17-korean-first/copy/ko-copy.tsv`), moved in Phase 57
// Task 280. Korean values are the table's 확정 column, English its 영문 확정 column, written from the
// Korean's meaning with the names on screen (Project, Task, Step, Idea, Home, Trash; SPEC Copy and
// Localization "English copy"). Rows with the same value share a key; `COMMON_ROWS` names each moved
// row's key. 공통-16 (Close) moved in Task 281 (user, 2026-12-20, Q1). 공통-17 (a card's `…`) moved in Task 287 (user, 2026-12-23). 공통-18 and 36 are in `task-window.ts` (Task 315). Not moved: 공통-37 and 38 (no 확정 yet) and 공통-41 (the Calendar guide's demo
// step, owned by the guide phase; user, 2026-12-19). Shown from Task 281 in the restyled parts and the
// parts catalog, through the screen language (`useScreenCopy`).

import { defineCopy, type CopyText } from "./resource";

export interface CommonCopy {
  priorityHigh: string;
  priorityMedium: string;
  priorityLow: string;
  open: string;
  moveToTrash: string;
  edit: string;
  markDone: string;
  addStep: string;
  move: string;
  addTask: string;
  restore: string;
  searchProjects: string;
  addIdea: string;
  addProject: string;
  dueDate: string;
  addToFavorites: string;
  newestFirst: string;
  home: string;
  itemCount: CopyText;
  moreBelow: string;
  cancel: string;
  escKey: string;
  inAWeek: string;
  thisWeekend: string;
  nextWeekend: string;
  clearDueDate: string;
  undo: string;
  alreadyDeepest: string;
  task: string;
  project: string;
  turnIntoProject: string;
  close: string;
  menuOf: string;
}

export const COMMON_COPY = defineCopy<CommonCopy>({
  priorityHigh: { ko: "높음", en: "High" },
  priorityMedium: { ko: "보통", en: "Medium" },
  priorityLow: { ko: "낮음", en: "Low" },
  open: { ko: "열기", en: "Open" },
  moveToTrash: { ko: "휴지통으로 이동", en: "Move to Trash" },
  edit: { ko: "수정", en: "Edit" },
  markDone: { ko: "완료로 표시", en: "Mark as done" },
  addStep: { ko: "단계 추가…", en: "Add step…" },
  move: { ko: "이동", en: "Move" },
  addTask: { ko: "할 일 추가", en: "Add task" },
  restore: { ko: "복원", en: "Restore" },
  searchProjects: { ko: "프로젝트 검색", en: "Search projects" },
  addIdea: { ko: "아이디어 추가", en: "Add idea" },
  addProject: { ko: "프로젝트 추가", en: "Add project" },
  dueDate: { ko: "마감일", en: "Due date" },
  addToFavorites: { ko: "즐겨찾기에 추가", en: "Add to favorites" },
  newestFirst: { ko: "최신순", en: "Newest first" },
  home: { ko: "홈", en: "Home" },
  itemCount: { ko: "항목 {n}개", en: { one: "1 item", other: "{n} items" } },
  moreBelow: { ko: "아래에 더 있어요", en: "More below" },
  cancel: { ko: "취소", en: "Cancel" },
  escKey: { ko: "Esc", en: "Esc" },
  inAWeek: { ko: "일주일 뒤", en: "In a week" },
  thisWeekend: { ko: "이번 주말", en: "This weekend" },
  nextWeekend: { ko: "다음 주말", en: "Next weekend" },
  clearDueDate: { ko: "마감 지우기", en: "Clear due date" },
  undo: { ko: "되돌리기", en: "Undo" },
  alreadyDeepest: { ko: "이미 가장 깊은 층이에요", en: "Already at the deepest level" },
  task: { ko: "할 일", en: "Task" },
  project: { ko: "프로젝트", en: "Project" },
  turnIntoProject: { ko: "프로젝트로 올리기", en: "Turn into project" },
  close: { ko: "닫기", en: "Close" },
  menuOf: { ko: "'{이름}' 메뉴", en: "Menu for '{name}'" },
});

/** Each moved 공통 row and its key. */
export const COMMON_ROWS: Readonly<Record<string, keyof CommonCopy>> = {
  "공통-1": "priorityHigh",
  "공통-2": "open",
  "공통-3": "priorityLow",
  "공통-4": "moveToTrash",
  "공통-5": "edit",
  "공통-6": "markDone",
  "공통-7": "addStep",
  "공통-8": "move",
  "공통-9": "addTask",
  "공통-10": "restore",
  "공통-11": "searchProjects",
  "공통-12": "addIdea",
  "공통-13": "addProject",
  "공통-14": "dueDate",
  "공통-15": "addToFavorites",
  "공통-16": "close",
  "공통-17": "menuOf",
  "공통-19": "newestFirst",
  "공통-20": "home",
  "공통-21": "itemCount",
  "공통-22": "edit",
  "공통-23": "moreBelow",
  "공통-24": "priorityHigh",
  "공통-25": "priorityLow",
  "공통-26": "priorityMedium",
  "공통-27": "cancel",
  "공통-28": "escKey",
  "공통-29": "escKey",
  "공통-30": "itemCount",
  "공통-31": "inAWeek",
  "공통-32": "open",
  "공통-33": "undo",
  "공통-34": "alreadyDeepest",
  "공통-35": "clearDueDate",
  "공통-39": "task",
  "공통-40": "project",
  "공통-42": "turnIntoProject",
  "공통-43": "cancel",
  "공통-44": "thisWeekend",
  "공통-45": "nextWeekend",
};
