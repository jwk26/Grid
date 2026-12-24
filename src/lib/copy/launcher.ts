// The launcher's rows of the copy table (Phase 61, Tasks 292 and 293; `ko-copy.tsv`), beside the 공통 and 메뉴
// rows it shares. Shown in the device language, since the launcher is a redrawn overlay (SPEC §Copy and
// Localization "Language").

import { defineCopy, type CopyText } from "./resource";

export interface LauncherCopy {
  launcher: string;
  /** What a screen reader calls the list. */
  results: string;
  placeholder: string;
  actions: string;
  recent: string;
  /** The heading of the steps. */
  step: string;
  idea: string;
  /** The 아이디어 screen, where an idea is. */
  ideas: string;
  run: string;
  add: string;
  chooseAction: string;
  moreOptions: string;
  addTo: string;
  chooseParent: string;
  showMore: CopyText;
  addAsIdea: string;
  addAsProject: string;
  addAsTask: string;
  nothingFound: string;
  noEmptyCell: string;
  cannotOpen: string;
  moreOptionsRow: string;
  deadlineAndPriority: string;
  createKindIn: string;
  removeAction: string;
  /** The empty input, once the title is a chip. */
  whichProject: string;
  createIn: string;
  backToTitle: string;
  title: string;
  browseHome: string;
  back: string;
  /** What a screen reader says of the `›`. */
  holdsProjects: string;
  noProjects: string;
}

export const LAUNCHER_COPY = defineCopy<LauncherCopy>({
  launcher: { ko: "런처", en: "Launcher" },
  results: { ko: "결과", en: "Results" },
  placeholder: { ko: "아이디어 · 프로젝트 · 할 일 · 단계 검색…", en: "Search ideas, projects, tasks, steps…" },
  actions: { ko: "동작", en: "Actions" },
  recent: { ko: "최근", en: "Recent" },
  step: { ko: "단계", en: "Step" },
  idea: { ko: "아이디어", en: "Idea" },
  ideas: { ko: "아이디어", en: "Ideas" },
  run: { ko: "실행", en: "Run" },
  add: { ko: "추가", en: "Add" },
  chooseAction: { ko: "동작 선택", en: "Choose action" },
  moreOptions: { ko: "자세히 설정", en: "More options" },
  addTo: { ko: "{이름}에 추가", en: "Add to {name}" },
  chooseParent: { ko: "상위 프로젝트 고르기", en: "Choose a parent project" },
  showMore: { ko: "{종류} {n}개 더 보기", en: { one: "1 more {kind}", other: "{n} more {kind}s" } },
  addAsIdea: { ko: "'{이름}' 아이디어로 추가", en: "Add '{name}' as an idea" },
  addAsProject: { ko: "'{이름}' 프로젝트로 추가", en: "Add '{name}' as a project" },
  addAsTask: { ko: "'{이름}' 할 일로 추가", en: "Add '{name}' as a task" },
  nothingFound: { ko: "찾는 항목이 없어요", en: "No matches" },
  noEmptyCell: { ko: "빈 칸이 없어요", en: "No empty cells" },
  cannotOpen: { ko: "이 프로젝트는 열 수 없어요", en: "This project can't be opened" },
  moreOptionsRow: { ko: "자세히 설정…", en: "More options…" },
  deadlineAndPriority: { ko: "마감 · 중요도", en: "Due date · Priority" },
  createKindIn: { ko: "{이름}에 {종류} 만들기", en: "Create {kind} in {name}" },
  removeAction: { ko: "{이름} 빼기", en: "Remove action" },
  whichProject: { ko: "어느 프로젝트에 만들까요?", en: "Which project?" },
  createIn: { ko: "{이름}에 만들기", en: "Create in {name}" },
  backToTitle: { ko: "제목으로", en: "Back to title" },
  title: { ko: "제목", en: "Title" },
  browseHome: { ko: "둘러보기 · 홈", en: "Browse · Home" },
  back: { ko: "뒤로", en: "Back" },
  holdsProjects: { ko: "안에 프로젝트 있음", en: "Contains projects" },
  noProjects: { ko: "아직 프로젝트가 없어요", en: "No projects yet" },
});

/** Each moved row and its key. */
export const LAUNCHER_ROWS: Readonly<Record<string, keyof LauncherCopy>> = {
  "런처-1": "recent",
  "런처-2": "placeholder",
  "런처-3": "run",
  "런처-4": "chooseAction",
  "런처-5": "moreOptions",
  "런처-7": "addTo",
  "런처-10": "moreOptionsRow",
  "런처-11": "deadlineAndPriority",
  "런처-12": "createKindIn",
  "런처-13": "removeAction",
  "런처-15": "createIn",
  "런처-16": "backToTitle",
  "런처-17": "addTo",
  "런처-23": "holdsProjects",
  "런처-34": "actions",
  "런처-35": "step",
  "런처-37": "showMore",
  "런처-38": "chooseParent",
  "런처-39": "results",
  "런처-40": "noProjects",
  "런처-41": "whichProject",
  "만들기-12": "title",
  "만들기-23": "recent",
  "만들기-24": "browseHome",
  "만들기-27": "back",
  "메뉴-14": "noEmptyCell",
  "사이드바-25": "idea",
  "사이드바-26": "add",
  "사이드바-27": "launcher",
  "상태-40": "cannotOpen",
  "안내-3": "addAsIdea",
  "안내-4": "addAsProject",
  "안내-5": "addAsTask",
  "안내-18": "ideas",
  "안내-73": "nothingFound",
};
