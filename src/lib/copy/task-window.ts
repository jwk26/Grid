// The 할 일 창 rows of the copy table that the task window uses (Phase 68, Task 315; `ko-copy.tsv`), with the 공통
// rows of its steps. The deadline question's rows are in `item-window.ts`.

import { defineCopy } from "./resource";

export interface TaskWindowCopy {
  parentDueHint: string;
  parentDue: string;
  parentDueOn: string;
  stepsDone: string;
  enterAdds: string;
  more: string;
  priorityOf: string;
  noPriority: string;
  deleteStep: string;
  reorder: string;
  movableStep: string;
  stepLifted: string;
  stepOver: string;
  stepDropped: string;
  stepBack: string;
}

export const TASK_WINDOW_COPY = defineCopy<TaskWindowCopy>({
  parentDueHint: {
    ko: "상위 프로젝트의 마감일이에요. 더 늦게 잡으면 상위 마감일도 함께 조정할지 물어봐요.",
    en: "The parent project's due date. Pick a later one and you'll be asked whether to adjust it too.",
  },
  parentDue: { ko: "상위 마감: {날짜}", en: "Parent due date: {date}" },
  /** Beside the project's name. */
  parentDueOn: { ko: "{날짜} 마감", en: "Due {date}" },
  stepsDone: { ko: "단계 {n}개 중 {n}개 완료", en: "{done} of {total} steps done" },
  enterAdds: { ko: "↵ 추가", en: "↵ Add" },
  more: { ko: "더 보기", en: "More" },
  priorityOf: { ko: "중요도: {중요도}. 누르면 바뀌어요.", en: "Priority: {priority}. Press to change it." },
  /** On the button of a task without one. */
  noPriority: { ko: "중요도 없음", en: "No priority" },
  deleteStep: { ko: "'{이름}' 삭제", en: "Delete '{name}'" },
  reorder: { ko: "끌어서 순서 바꾸기", en: "Drag to reorder" },
  /** What the button that moves a step is, in place of "sortable". */
  movableStep: { ko: "옮길 수 있는 단계", en: "movable step" },
  stepLifted: { ko: "'{이름}', {n}번째. 들었어요", en: "'{name}', position {n}. Picked up" },
  stepOver: { ko: "'{이름}', {n}번째", en: "'{name}', position {n}" },
  stepDropped: { ko: "'{이름}', {n}번째에 놓았어요", en: "'{name}' dropped at position {n}" },
  stepBack: { ko: "'{이름}', {n}번째로 돌아왔어요", en: "'{name}' is back at position {n}" },
});

/** The copy table's row of each key (`copy-table.test.ts`). */
export const TASK_WINDOW_ROWS: Readonly<Record<string, keyof TaskWindowCopy>> = {
  "할일창-5": "parentDueHint",
  "할일창-6": "stepsDone",
  "할일창-14": "enterAdds",
  "할일창-16": "more",
  "할일창-17": "priorityOf",
  "할일창-42": "parentDue",
  "할일창-59": "noPriority",
  "할일창-60": "movableStep",
  "할일창-61": "stepLifted",
  "할일창-62": "stepOver",
  "할일창-63": "stepDropped",
  "할일창-64": "stepBack",
  "할일창-65": "parentDueOn",
  "공통-18": "deleteStep",
  "공통-36": "reorder",
};
