// The 메뉴 rows of the copy table that the item menus use (Phase 60; `ko-copy.tsv`), beside the 공통 rows
// in `common.ts`. Shown in the device language, since a menu is a redrawn overlay (SPEC §Copy and
// Localization "Language").

import { COMMON_COPY } from "./common";
import { defineCopy, fill, pickCopy } from "./resource";
import type { Language } from "@/lib/locale/language";
import { NODE_TITLE_MAX_LENGTH } from "@/lib/constants";
import type { DimReason, MenuAction } from "@/lib/menus/item-menu";

export interface MenuCopy {
  markNotDone: string;
  shortenTitle: string;
  moveToArchive: string;
  newProjectHere: string;
  newTaskHere: string;
  deletePermanently: string;
  removeFromFavorites: string;
}

export const MENU_COPY = defineCopy<MenuCopy>({
  markNotDone: { ko: "완료 취소", en: "Mark as not done" },
  shortenTitle: { ko: "제목을 {n}자 이하로 줄여 주세요", en: "Shorten the title to {n} characters" },
  moveToArchive: { ko: "아카이브로 이동", en: "Move to Archive" },
  newProjectHere: { ko: "여기에 새 프로젝트", en: "New project here" },
  newTaskHere: { ko: "여기에 새 할 일", en: "New task here" },
  deletePermanently: { ko: "영구 삭제", en: "Delete permanently" },
  removeFromFavorites: { ko: "즐겨찾기에서 제거", en: "Remove from favorites" },
});

/** Each moved 메뉴 row and its key. */
export const MENU_ROWS: Readonly<Record<string, keyof MenuCopy>> = {
  "메뉴-9": "deletePermanently",
  "메뉴-10": "markNotDone",
  "메뉴-16": "shortenTitle",
  "메뉴-66": "newProjectHere",
  "메뉴-67": "newTaskHere",
  "메뉴-68": "moveToArchive",
  "사이드바-14": "removeFromFavorites",
};

export function menuText(language: Language): {
  labels: Readonly<Record<MenuAction, string>>;
  reasons: Readonly<Record<DimReason, string>>;
} {
  const common = pickCopy(COMMON_COPY, language);
  const menu = pickCopy(MENU_COPY, language);
  return {
    labels: {
      open: common.open,
      edit: common.edit,
      favorite: common.addToFavorites,
      unfavorite: menu.removeFromFavorites,
      complete: common.markDone,
      reopen: menu.markNotDone,
      promote: common.turnIntoProject,
      archive: menu.moveToArchive,
      trash: common.moveToTrash,
      "new-node": menu.newProjectHere,
      "new-bit": menu.newTaskHere,
      restore: common.restore,
      delete: menu.deletePermanently,
    },
    reasons: {
      deepest: common.alreadyDeepest,
      "title-too-long": fill(menu.shortenTitle, { n: NODE_TITLE_MAX_LENGTH }),
    },
  };
}
