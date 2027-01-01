// What a move on a Grid says (Phase 67, Task 313; SPEC Grid cards, Moving a card): the spoken steps of a drag and
// the question before a card goes into another project. The toasts of a refused move are in `feedback.ts`.

import { defineCopy } from "./resource";

export interface MoveCopy {
  /** How a card is moved by key, heard with every card. */
  howTo: string;
  /** What a card is, in place of "button". */
  card: string;
  lifted: string;
  over: string;
  overTask: string;
  overProject: string;
  overRefusing: string;
  overNothing: string;
  dropped: string;
  back: string;
  /** Over the Favorites, and let go there. */
  overFavorites: string;
  droppedFavorite: string;
  /** A Favorite that is dragged itself. */
  favoriteHowTo: string;
  favorite: string;
  favoriteLifted: string;
  favoriteOver: string;
  favoriteOut: string;
  favoriteDropped: string;
  favoriteBack: string;
  favoriteRemoved: string;
  askTask: string;
  askProject: string;
  askHome: string;
}

export const MOVE_COPY = defineCopy<MoveCopy>({
  howTo: {
    ko: "Space로 들고 화살표로 옮긴 다음 다시 Space로 놓아요. Esc를 누르면 취소해요.",
    en: "Press Space to pick it up, the arrow keys to move it, and Space again to drop it. Press Escape to cancel.",
  },
  card: { ko: "옮길 수 있는 카드", en: "movable card" },
  lifted: { ko: "'{이름}', {r}행 {c}열. 들었어요", en: "'{name}', row {r}, column {c}. Picked up" },
  over: { ko: "'{이름}', {r}행 {c}열", en: "'{name}', row {r}, column {c}" },
  overTask: { ko: "'{이름}', {r}행 {c}열. 할 일이 있는 칸이에요", en: "'{name}', row {r}, column {c}. A task is here" },
  overProject: { ko: "'{이름}', '{곳}' 안으로 옮기기", en: "'{name}', move inside '{place}'" },
  overRefusing: { ko: "'{이름}', '{곳}' 안으로 옮길 수 없어요", en: "'{name}' can't move inside '{place}'" },
  overNothing: { ko: "'{이름}', 놓을 수 없는 곳이에요", en: "'{name}' can't be dropped here" },
  dropped: { ko: "'{이름}', {r}행 {c}열에 놓았어요", en: "'{name}' dropped at row {r}, column {c}" },
  back: { ko: "'{이름}', {r}행 {c}열로 돌아왔어요", en: "'{name}' is back at row {r}, column {c}" },
  overFavorites: { ko: "'{이름}', 즐겨찾기 {n}번째에 추가", en: "'{name}', add to favorites at position {n}" },
  droppedFavorite: { ko: "'{이름}', 즐겨찾기 {n}번째에 추가했어요", en: "'{name}' added to favorites at position {n}" },
  favoriteHowTo: {
    ko: "Space로 들고 위아래 화살표로 옮긴 다음 다시 Space로 놓아요. Esc를 누르면 취소해요.",
    en: "Press Space to pick it up, the up and down arrow keys to move it, and Space again to drop it. Press Escape to cancel.",
  },
  favorite: { ko: "옮길 수 있는 즐겨찾기", en: "movable favorite" },
  favoriteLifted: { ko: "'{이름}', 즐겨찾기 {n}번째. 들었어요", en: "'{name}', position {n} in favorites. Picked up" },
  favoriteOver: { ko: "'{이름}', 즐겨찾기 {n}번째", en: "'{name}', position {n} in favorites" },
  favoriteOut: { ko: "'{이름}', 즐겨찾기에서 제거", en: "'{name}', remove from favorites" },
  favoriteDropped: { ko: "'{이름}', 즐겨찾기 {n}번째에 놓았어요", en: "'{name}' dropped at position {n} in favorites" },
  favoriteBack: { ko: "'{이름}', 즐겨찾기 {n}번째로 돌아왔어요", en: "'{name}' is back at position {n} in favorites" },
  favoriteRemoved: { ko: "'{이름}', 즐겨찾기에서 제거했어요", en: "'{name}' removed from favorites" },
  /** Both names have slots of their own, the item first; a long one is cut. */
  askTask: { ko: "할 일 '{이름}'을(를) 프로젝트 '{이름}'(으)로 옮길까요?", en: "Move the task '{name}' to the project '{name}'?" },
  askProject: { ko: "프로젝트 '{이름}'을(를) 프로젝트 '{이름}'(으)로 옮길까요?", en: "Move the project '{name}' to the project '{name}'?" },
  /** Only a project can lie on Home. */
  askHome: { ko: "프로젝트 '{이름}'을(를) 홈으로 옮길까요?", en: "Move the project '{name}' to Home?" },
});

/** The copy table's row of each key (`copy-table.test.ts`). */
export const MOVE_ROWS: Readonly<Record<string, keyof MoveCopy>> = {
  "Grid-33": "howTo",
  "Grid-34": "card",
  "Grid-35": "lifted",
  "Grid-36": "over",
  "Grid-37": "overTask",
  "Grid-38": "overProject",
  "Grid-39": "overRefusing",
  "Grid-41": "overNothing",
  "Grid-42": "dropped",
  "Grid-43": "back",
  "사이드바-41": "overFavorites",
  "사이드바-42": "droppedFavorite",
  "사이드바-43": "favoriteHowTo",
  "사이드바-44": "favorite",
  "사이드바-45": "favoriteLifted",
  "사이드바-46": "favoriteOver",
  "사이드바-47": "favoriteOut",
  "사이드바-48": "favoriteDropped",
  "사이드바-49": "favoriteBack",
  "사이드바-50": "favoriteRemoved",
  "Grid-44": "askTask",
  "Grid-45": "askProject",
  "Grid-46": "askHome",
};
