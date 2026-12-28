// The 할 일 창 rows of the copy table that the task window uses (Phase 68, Task 315; `ko-copy.tsv`), with the 공통
// rows of its steps. The deadline question's rows are in `item-window.ts`.

import { defineCopy } from "./resource";

export interface TaskWindowCopy {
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
  setStepDate: string;
  clearStepDate: string;
  clearStepTime: string;
  pastProject: string;
  pastProjectTime: string;
}

export const TASK_WINDOW_COPY = defineCopy<TaskWindowCopy>({
  /** Beside the project's name. */
  parentDueOn: { ko: "프로젝트 마감 {날짜}", en: "Project due {date}" },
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
  setStepDate: { ko: "'{이름}' 날짜 정하기", en: "Set a date for '{name}'" },
  clearStepDate: { ko: "'{이름}' 날짜 지우기", en: "Clear the date of '{name}'" },
  clearStepTime: { ko: "'{이름}' 시간 지우기", en: "Clear the time of '{name}'" },
  /** Under a step whose date can be neither saved nor asked about. */
  pastProject: { ko: "상위 프로젝트의 마감일보다 늦게 지정할 수 없어요", en: "Can't be later than the parent project's due date" },
  /** On the same day, which the window's head shows without its time. */
  pastProjectTime: { ko: "상위 프로젝트의 마감일({날짜})보다 늦게 지정할 수 없어요", en: "Can't be later than the parent project's due date ({date})" },
});

/** The copy table's row of each key (`copy-table.test.ts`). */
export const TASK_WINDOW_ROWS: Readonly<Record<string, keyof TaskWindowCopy>> = {
  "할일창-6": "stepsDone",
  "할일창-14": "enterAdds",
  "할일창-16": "more",
  "할일창-17": "priorityOf",
  "할일창-59": "noPriority",
  "할일창-60": "movableStep",
  "할일창-61": "stepLifted",
  "할일창-62": "stepOver",
  "할일창-63": "stepDropped",
  "할일창-64": "stepBack",
  "할일창-65": "parentDueOn",
  "할일창-66": "setStepDate",
  "할일창-67": "clearStepDate",
  "할일창-68": "clearStepTime",
  "할일창-69": "pastProject",
  "할일창-71": "pastProjectTime",
  "공통-18": "deleteStep",
  "공통-36": "reorder",
};
