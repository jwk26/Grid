import type { Active, Announcements, Over } from "@dnd-kit/core";
import { COMMON_COPY } from "@/lib/copy/common";
import { MOVE_COPY, type MoveCopy } from "@/lib/copy/move";
import { fill, pickCopy } from "@/lib/copy/resource";
import { TASK_WINDOW_COPY, type TaskWindowCopy } from "@/lib/copy/task-window";
import type { Language } from "@/lib/locale/language";
import type { DropAnswer, DropPlace } from "@/lib/utils/drop-answer";
import type { Cell } from "@/lib/utils/grid-roving";

/** What a card of a Grid gives its drag, as far as it is spoken. */
type DraggedCard = { id?: string; title?: string; x?: number; y?: number };

/**
 * Whether the card of the one drag there can be has left its cell: the library reports that cell right after the
 * lift, which would cut off what the lift says. Not in the handlers, which are made again when the account changes.
 */
let hasMoved = false;

/**
 * What a screen reader hears during a drag on a Grid (SPEC Grid cards, Moving a card, Spoken): the card's title and
 * its place, never an internal id. `answerFor` judges the event's own target: the answer that is drawn is still the
 * one before when the library asks. A region that is given the same words again stays silent, so each step has its own.
 */
export function dragAnnouncements(language: Language, answerFor: (card: string, over: Over | null) => DropAnswer | null): Announcements {
  const copy = pickCopy(MOVE_COPY, language);
  const { home } = pickCopy(COMMON_COPY, language);
  const cardOf = (active: Active) => (active.data.current ?? {}) as DraggedCard;
  const say = (words: keyof MoveCopy, { title }: DraggedCard, { cell, into, place: at }: { cell?: Cell | null; into?: DropPlace; place?: number } = {}) => {
    if (title === undefined) return undefined;
    const place = into && (into.title ?? home);
    return fill(copy[words], { 이름: title, name: title, r: cell ? cell.y + 1 : undefined, c: cell ? cell.x + 1 : undefined, 곳: place, place, n: at === undefined ? undefined : at + 1 });
  };
  const cellOf = ({ x, y }: DraggedCard): Cell | null => (x === undefined || y === undefined ? null : { x, y });
  return {
    onDragStart: ({ active }) => {
      hasMoved = false;
      const card = cardOf(active);
      return cellOf(card) ? say("lifted", card, { cell: cellOf(card) }) : undefined;
    },
    onDragOver: ({ active, over }) => {
      const card = cardOf(active);
      const answer = card.id === undefined ? null : answerFor(card.id, over);
      if (answer === null || (answer.kind === "origin" && !hasMoved)) return undefined;
      hasMoved = true;
      switch (answer.kind) {
        case "origin":
        case "move":
          return say("over", card, answer);
        case "taken":
          return say("overTask", card, answer);
        case "into":
          return say("overProject", card, answer);
        case "refused":
          return say("overRefusing", card, answer);
        case "favorite":
          return say("overFavorites", card, answer);
        case "none":
          return say("overNothing", card);
      }
    },
    onDragEnd: ({ active, over }) => {
      const card = cardOf(active);
      const answer = card.id === undefined ? null : answerFor(card.id, over);
      // The question says what comes of it.
      if (answer?.kind === "into") return undefined;
      if (answer?.kind === "move") return say("dropped", card, answer);
      if (answer?.kind === "favorite") return say("droppedFavorite", card, answer);
      return cellOf(card) ? say("back", card, { cell: cellOf(card) }) : undefined;
    },
    onDragCancel: ({ active }) => {
      const card = cardOf(active);
      return cellOf(card) ? say("back", card, { cell: cellOf(card) }) : undefined;
    },
  };
}

/** What the drag library's sortable list keeps of an item that is dragged or passed over. */
type SortedStep = { title?: string; sortable?: { index: number } };
const stepOf = (item: Active | Over): SortedStep => (item.data.current ?? {}) as SortedStep;

/** The same for a step of the task window: its title and its place in the list. */
export function stepAnnouncements(language: Language): Announcements {
  const copy = pickCopy(TASK_WINDOW_COPY, language);
  /** The place the lift began on, which the library reports as the first one passed. */
  let from = -1;
  let last = -1;
  const say = (words: keyof TaskWindowCopy, active: Active, index: number | undefined) => {
    const { title } = stepOf(active);
    if (title === undefined || index === undefined) return undefined;
    return fill(copy[words], { 이름: title, name: title, n: index + 1 });
  };
  return {
    onDragStart: ({ active }) => {
      from = last = stepOf(active).sortable?.index ?? -1;
      return say("stepLifted", active, from);
    },
    onDragOver: ({ active, over }) => {
      const index = over ? stepOf(over).sortable?.index : undefined;
      if (index === undefined || index === last) return undefined;
      last = index;
      return say("stepOver", active, index);
    },
    onDragEnd: ({ active, over }) => {
      const index = over ? stepOf(over).sortable?.index : undefined;
      return index === undefined || index === from ? say("stepBack", active, from) : say("stepDropped", active, index);
    },
    onDragCancel: ({ active }) => say("stepBack", active, from),
  };
}

/** The same for a Favorite: its title and its place among them, from 1. `over` carries a place, or that it goes out. */
export function favoriteAnnouncements(language: Language): Announcements {
  const copy = pickCopy(MOVE_COPY, language);
  const dragged = (active: Active) => (active.data.current ?? {}) as { title?: string; place?: number };
  const say = (words: keyof MoveCopy, { title }: { title?: string }, place: number) =>
    title === undefined ? undefined : fill(copy[words], { 이름: title, name: title, n: place + 1 });
  const placeOf = (active: Active, over: Over | null): number | "out" => (over?.data.current as { place?: number | "out" } | undefined)?.place ?? dragged(active).place ?? 0;
  let last: number | "out" = 0;
  return {
    onDragStart: ({ active }) => {
      last = dragged(active).place ?? 0;
      return say("favoriteLifted", dragged(active), last);
    },
    onDragOver: ({ active, over }) => {
      const place = placeOf(active, over);
      if (place === last) return undefined;
      last = place;
      return place === "out" ? say("favoriteOut", dragged(active), 0) : say("favoriteOver", dragged(active), place);
    },
    onDragEnd: ({ active, over }) => {
      const place = placeOf(active, over);
      if (place === "out") return say("favoriteRemoved", dragged(active), 0);
      return say(place === dragged(active).place ? "favoriteBack" : "favoriteDropped", dragged(active), place);
    },
    onDragCancel: ({ active }) => say("favoriteBack", dragged(active), dragged(active).place ?? 0),
  };
}
