// The 만들기 창 rows of the copy table that the idea window uses (Phase 64, Task 302; `ko-copy.tsv`). The
// create and edit windows add theirs (Phase 65).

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
};
