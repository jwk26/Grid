// The 만들기 창 rows of the copy table that the idea window (Phase 64, Task 302) and the create window (Phase
// 65, Task 303) use (`ko-copy.tsv`). 만들기-36, a weekday head, comes from the date formatter.

import { COMMON_COPY } from "./common";
import { defineCopy } from "./resource";

export interface ItemWindowCopy {
  saveToIdeas: string;
  placeLater: string;
  ideaPlaceholder: string;
  saving: string;
  discardIdea: string;
  discardBody: string;
  discard: string;
  ideaLimit: string;
  notSaved: string;
  createTask: string;
  createProject: string;
  priorityHigh: string;
  dueDate: string;
  createClose: string;
  parentProject: string;
  priority: string;
  priorityMedium: string;
  priorityLow: string;
  priorityNone: string;
  date: string;
  enterCreates: string;
  icon: string;
  color: string;
  tooLong: string;
  create: string;
  kind: string;
  iconNamed: string;
  colorNumber: string;
  chooseDate: string;
  fromCalendar: string;
  chooseIcon: string;
  time: string;
  clearTime: string;
  taskLimit: string;
  projectLimit: string;
  parentGone: string;
  noProjectHere: string;
  notCreated: string;
  taskTitle: string;
  projectTitle: string;
  gridFull: string;
  hour: string;
  minute: string;
  change: string;
  move: string;
  choose: string;
  current: string;
  parentFull: string;
  allDay: string;
  dueConflict: string;
  taskLater: string;
  projectLater: string;
  untitledLater: string;
  stepLater: string;
  untitledTask: string;
  untitledProject: string;
  askExtend: string;
  askExtendTask: string;
  keepParentDue: string;
  extendParentDue: string;
  discardTask: string;
  discardProject: string;
  editTask: string;
  editProject: string;
  saveClose: string;
  save: string;
  cannotMove: string;
  discardChanges: string;
  projectStays: string;
  taskStays: string;
  discardEdit: string;
}

export const ITEM_WINDOW_COPY = defineCopy<ItemWindowCopy>({
  saveToIdeas: { ko: "아이디어에 저장", en: "Save to Ideas" },
  placeLater: { ko: "아이디어에서 나중에 배치", en: "Place it later from Ideas" },
  ideaPlaceholder: { ko: "떠오른 생각을 적어 보세요", en: "Jot down a thought" },
  saving: { ko: "저장 중…", en: "Saving…" },
  discardIdea: { ko: "이 아이디어를 버릴까요?", en: "Discard this idea?" },
  discardBody: { ko: "적은 내용은 사라져요", en: "You'll lose what you typed" },
  discard: { ko: "지우기", en: "Discard" },
  /** Ideas share their limit with the tasks. */
  ideaLimit: {
    ko: "할 일과 아이디어가 가득 찼어요. 안 쓰는 것을 지우고 휴지통을 비워 주세요.",
    en: "You're out of room for tasks and ideas. Delete some and empty the Trash.",
  },
  notSaved: { ko: "저장하지 못했어요. 다시 시도해 주세요.", en: "Couldn't save it. Try again." },
  createTask: { ko: "할 일 만들기", en: "Create task" },
  createProject: { ko: "프로젝트 만들기", en: "Create project" },
  priorityHigh: COMMON_COPY.priorityHigh,
  dueDate: { ko: "마감일", en: "Due date" },
  /** The two hints of the foot, drawn apart. */
  createClose: { ko: "만들기 닫기", en: "Create Close" },
  parentProject: { ko: "상위 프로젝트", en: "Parent project" },
  priority: { ko: "중요도", en: "Priority" },
  priorityMedium: COMMON_COPY.priorityMedium,
  priorityLow: COMMON_COPY.priorityLow,
  priorityNone: { ko: "없음", en: "None" },
  date: { ko: "날짜", en: "Date" },
  enterCreates: { ko: "↵ 만들기", en: "↵ Create" },
  icon: { ko: "아이콘", en: "Icon" },
  color: { ko: "색", en: "Color" },
  /** `{n}`: the limit of the kind. How many there are stands beside it. */
  tooLong: { ko: "제목은 {n}자까지 쓸 수 있어요", en: "Titles can be up to {n} characters" },
  create: { ko: "만들기", en: "Create" },
  kind: { ko: "종류", en: "Type" },
  iconNamed: { ko: "아이콘: {이름}", en: "Icon: {name}" },
  colorNumber: { ko: "색 {n}", en: "Color {n}" },
  chooseDate: { ko: "날짜 고르기", en: "Choose a date" },
  fromCalendar: { ko: "달력에서 고르기…", en: "Choose from calendar…" },
  chooseIcon: { ko: "아이콘 고르기", en: "Choose an icon" },
  time: { ko: "시간", en: "Time" },
  clearTime: { ko: "시간 지우기", en: "Clear time" },
  taskLimit: { ko: "할 일이 가득 찼어요. 안 쓰는 것을 지우고 휴지통을 비워 주세요.", en: "You're out of room for tasks. Delete some and empty the Trash." },
  projectLimit: { ko: "프로젝트가 가득 찼어요. 안 쓰는 것을 지우고 휴지통을 비워 주세요.", en: "You're out of room for projects. Delete some and empty the Trash." },
  parentGone: { ko: "이 프로젝트에는 만들 수 없어요. 다른 프로젝트를 골라 주세요.", en: "You can't add to this project. Choose another one." },
  noProjectHere: { ko: "이곳에는 프로젝트를 만들 수 없어요.", en: "You can't create a project here." },
  notCreated: { ko: "만들지 못했어요. 다시 시도해 주세요.", en: "Couldn't create it. Try again." },
  taskTitle: { ko: "할 일 제목", en: "Task title" },
  projectTitle: { ko: "프로젝트 제목", en: "Project title" },
  gridFull: { ko: "빈 칸이 없어요. 항목을 옮기거나 지워 주세요.", en: "No empty cells. Move or delete an item." },
  hour: { ko: "시", en: "Hour" },
  minute: { ko: "분", en: "Minute" },
  change: { ko: "변경", en: "Change" },
  move: COMMON_COPY.move,
  choose: { ko: "선택", en: "Choose" },
  current: { ko: "현재", en: "Current" },
  parentFull: { ko: "빈 칸이 없어요. 다른 프로젝트를 골라 주세요.", en: "No empty cells. Choose another project." },
  allDay: { ko: "종일", en: "All day" },
  dueConflict: { ko: "마감일 충돌", en: "Due date conflict" },
  /** What each item is and its name: the item, then what it is inside. The names stand out, so their slots are drawn apart, here and in `askExtend`. */
  taskLater: { ko: "할 일 '{이름}'의 마감일이 상위 프로젝트 '{이름}'보다 늦어요.", en: "The task '{name}' is due after its parent project '{name}'." },
  projectLater: { ko: "하위 프로젝트 '{이름}'의 마감일이 상위 프로젝트 '{이름}'보다 늦어요.", en: "The project '{name}' is due after its parent project '{name}'." },
  /** `untitledTask` or `untitledProject`, which says itself what it is. */
  untitledLater: { ko: "{이름}의 마감일이 상위 프로젝트 '{이름}'보다 늦어요.", en: "{name} is due after its parent project '{name}'." },
  /** A step has a date, not a deadline. */
  stepLater: { ko: "단계 '{이름}'의 날짜가 할 일 '{이름}'의 마감일보다 늦어요.", en: "The step '{name}' is set later than the due date of its task '{name}'." },
  /** An item that has no title yet. */
  untitledTask: { ko: "새 할 일", en: "New task" },
  untitledProject: { ko: "새 프로젝트", en: "New project" },
  askExtend: { ko: "상위 프로젝트 '{이름}'의 마감일도 함께 조정할까요?", en: "Adjust the due date of the parent project '{name}' too?" },
  /** For a step: the deadline of its task. */
  askExtendTask: { ko: "할 일 '{이름}'의 마감일도 함께 조정할까요?", en: "Adjust the due date of the task '{name}' too?" },
  keepParentDue: COMMON_COPY.cancel,
  extendParentDue: { ko: "함께 조정", en: "Adjust both" },
  discardTask: { ko: "이 할 일을 버릴까요?", en: "Discard this task?" },
  discardProject: { ko: "이 프로젝트를 버릴까요?", en: "Discard this project?" },
  editTask: { ko: "할 일 수정", en: "Edit task" },
  editProject: { ko: "프로젝트 수정", en: "Edit project" },
  /** The two hints of the foot, drawn apart. */
  saveClose: { ko: "저장 닫기", en: "Save Close" },
  save: { ko: "저장", en: "Save" },
  cannotMove: { ko: "이 프로젝트로 옮길 수 없어요. 다른 프로젝트를 골라 주세요.", en: "You can't move it to this project. Choose another one." },
  discardChanges: { ko: "바꾼 내용을 버릴까요?", en: "Discard your changes?" },
  projectStays: { ko: "프로젝트는 바꾸기 전 그대로 남아요", en: "The project stays as it was" },
  taskStays: { ko: "할 일은 바꾸기 전 그대로 남아요", en: "The task stays as it was" },
  discardEdit: { ko: "버리기", en: "Discard" },
});

/** Each moved row and its key. */
export const ITEM_WINDOW_ROWS: Readonly<Record<string, keyof ItemWindowCopy>> = {
  "만들기-7": "saveToIdeas",
  "만들기-8": "placeLater",
  "만들기-38": "discardBody",
  "만들기-40": "discard",
  "만들기-94": "ideaLimit",
  "만들기-97": "notSaved",
  "만들기-99": "discardIdea",
  "만들기-104": "ideaPlaceholder",
  "만들기-105": "saving",
  "만들기-1": "createTask",
  "만들기-3": "createProject",
  "만들기-11": "priorityHigh",
  "만들기-13": "dueDate",
  "만들기-14": "createClose",
  "만들기-15": "parentProject",
  "만들기-16": "priority",
  "만들기-17": "priorityMedium",
  "만들기-18": "priorityLow",
  "만들기-19": "priorityNone",
  "만들기-22": "date",
  "만들기-28": "enterCreates",
  "만들기-30": "icon",
  "만들기-32": "color",
  "만들기-34": "tooLong",
  "만들기-41": "create",
  "만들기-42": "kind",
  "만들기-43": "iconNamed",
  "만들기-44": "colorNumber",
  "만들기-45": "chooseDate",
  "만들기-114": "fromCalendar",
  "만들기-46": "chooseIcon",
  "만들기-89": "time",
  "만들기-90": "clearTime",
  "만들기-92": "taskLimit",
  "만들기-93": "projectLimit",
  "만들기-95": "parentGone",
  "만들기-96": "notCreated",
  "캘린더-3": "taskTitle",
  "만들기-106": "projectTitle",
  "만들기-107": "gridFull",
  "만들기-108": "hour",
  "만들기-109": "minute",
  "만들기-110": "noProjectHere",
  "만들기-21": "change",
  "만들기-25": "move",
  "만들기-26": "choose",
  "만들기-29": "current",
  "만들기-91": "parentFull",
  "만들기-6": "discardTask",
  "만들기-98": "discardProject",
  "만들기-20": "allDay",
  "만들기-111": "untitledProject",
  "할일창-1": "taskLater",
  "할일창-73": "projectLater",
  "할일창-74": "untitledLater",
  "할일창-70": "stepLater",
  "할일창-2": "untitledTask",
  "할일창-10": "dueConflict",
  "할일창-11": "askExtend",
  "할일창-75": "askExtendTask",
  "할일창-12": "keepParentDue",
  "할일창-13": "extendParentDue",
  "만들기-5": "editTask",
  "만들기-10": "editTask",
  "만들기-88": "editProject",
  "만들기-35": "saveClose",
  "아이디어-52": "save",
  "만들기-113": "cannotMove",
  "만들기-100": "discardChanges",
  "만들기-101": "projectStays",
  "만들기-102": "taskStays",
  "만들기-103": "discardEdit",
};
