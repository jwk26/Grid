// The rail's rows of the copy table (Phase 70, Task 324; `ko-copy.tsv`). Shown in the device language on every
// page, beside pages that are not redrawn yet, so the rail reads it with `useSidebarCopy()` and is not a redrawn
// screen itself: the path and the account's windows, which are drawn inside it, keep their language.

import { useMemo } from "react";
import { useLanguage } from "@/stores/locale-store";
import { LAUNCHER_COPY } from "./launcher";
import { defineCopy, pickCopy } from "./resource";

export interface SidebarCopy {
  home: string;
  add: string;
  /** Over the two groups of the `+` menu. */
  addLater: string;
  addNow: string;
  launcher: string;
  /** The launcher's key on a Mac; elsewhere `LAUNCHER_KEY_ELSEWHERE`. */
  launcherKey: string;
  ideas: string;
  /** With their number, for assistive technology. */
  ideasMarked: string;
  calendar: string;
  /** With the red "!", and with a dot. */
  calendarOverdue: string;
  calendarNear: string;
  archive: string;
  /** The balloon and the name of a dotted slot. */
  favoriteSlot: string;
  /** Over the chooser of a dotted slot, and when it has nothing to choose. */
  chooserTitle: string;
  noneToChoose: string;
  /** The drawer's button. */
  favoritesMore: string;
  /** Beside a Favorite that is held outside the rail. */
  releaseToRemove: string;
  trash: string;
  theme: string;
  /** On the preview of the theme in use. */
  themeInUse: string;
  /** The balloon and the name of the theme window's `×`. */
  themeClose: string;
  account: string;
  /** With the backup's mark: the last run failed, or no check in `{n}` days. */
  accountBackupFailed: string;
  accountBackupStale: string;
  /** The same in the balloon. */
  backupFailed: string;
  backupStale: string;
  /** The connection, in the balloon and at the end of the name. */
  offline: string;
  /** For screen readers only. */
  recovered: string;
}

export const SIDEBAR_COPY = defineCopy<SidebarCopy>({
  home: { ko: "홈", en: "Home" },
  add: LAUNCHER_COPY.add,
  addLater: { ko: "가볍게 메모하고 나중에 배치해요", en: "Jot down, place it later" },
  addNow: { ko: "원하는 위치에 바로 배치해요", en: "Place it now" },
  launcher: LAUNCHER_COPY.launcher,
  launcherKey: { ko: "⌘K", en: "⌘K" },
  ideas: LAUNCHER_COPY.ideas,
  calendar: { ko: "캘린더", en: "Calendar" },
  ideasMarked: { ko: "아이디어, {n}개", en: "Ideas, {n}" },
  calendarOverdue: { ko: "캘린더, 지난 마감 있음", en: "Calendar, a deadline has passed" },
  calendarNear: { ko: "캘린더, 가까운 마감 있음", en: "Calendar, a deadline is near" },
  archive: { ko: "아카이브", en: "Archive" },
  favoriteSlot: { ko: "자주 여는 프로젝트는 즐겨찾기에 고정해 두세요", en: "Pin the projects you open often to your favorites" },
  chooserTitle: { ko: "즐겨찾기에 추가할 프로젝트", en: "Project to add to favorites" },
  noneToChoose: { ko: "모든 프로젝트가 즐겨찾기에 있어요", en: "All projects are in your favorites" },
  releaseToRemove: { ko: "놓으면 제거", en: "Release to remove" },
  favoritesMore: { ko: "즐겨찾기 {n}개 더 보기", en: "More favorites, {n}" },
  trash: { ko: "휴지통", en: "Trash" },
  theme: { ko: "테마", en: "Appearance" },
  themeInUse: { ko: "사용 중", en: "In use" },
  themeClose: { ko: "닫기", en: "Close" },
  account: { ko: "계정", en: "Account" },
  accountBackupFailed: { ko: "계정, 마지막 백업 실패", en: "Account, the last backup failed" },
  accountBackupStale: { ko: "계정, {n}일 넘게 백업을 확인하지 못함", en: "Account, no backup check in over {n} days" },
  backupFailed: { ko: "마지막 백업 실패", en: "The last backup failed" },
  backupStale: { ko: "{n}일 넘게 백업을 확인하지 못함", en: "No backup check in over {n} days" },
  offline: {
    ko: "오프라인이에요. 둘러볼 수는 있지만 바꾼 내용은 저장되지 않아요.",
    en: "You're offline. You can look around, but changes can't be saved.",
  },
  recovered: { ko: "다시 연결됐어요", en: "Back online." },
});

/** A key's name, the same in every language. */
export const LAUNCHER_KEY_ELSEWHERE = "Ctrl K";

/** Each row and its key. */
export const SIDEBAR_ROWS: Readonly<Record<string, keyof SidebarCopy>> = {
  "사이드바-1": "home",
  "사이드바-2": "trash",
  "사이드바-3": "account",
  "사이드바-6": "launcherKey",
  "사이드바-8": "addLater",
  "사이드바-9": "addNow",
  "사이드바-26": "add",
  "사이드바-27": "launcher",
  "사이드바-28": "theme",
  "사이드바-29": "calendar",
  "사이드바-30": "archive",
  "사이드바-32": "chooserTitle",
  "사이드바-33": "noneToChoose",
  "사이드바-34": "favoritesMore",
  "사이드바-51": "releaseToRemove",
  "사이드바-35": "ideasMarked",
  "사이드바-36": "calendarOverdue",
  "사이드바-37": "calendarNear",
  "사이드바-4": "accountBackupFailed",
  "사이드바-5": "accountBackupStale",
  "사이드바-39": "backupFailed",
  "사이드바-40": "backupStale",
  "사이드바-13": "offline",
  "사이드바-38": "recovered",
  "테마-10": "themeInUse",
  "테마-13": "themeClose",
  "안내-18": "ideas",
  "안내-104": "favoriteSlot",
};

export function useSidebarCopy(): SidebarCopy {
  const language = useLanguage();
  return useMemo(() => pickCopy(SIDEBAR_COPY, language), [language]);
}
