import type { Active, Announcements, Over } from "@dnd-kit/core";
import { COMMON_COPY } from "@/lib/copy/common";
import { MOVE_COPY, type MoveCopy } from "@/lib/copy/move";
import { fill, pickCopy } from "@/lib/copy/resource";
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
  const say = (words: keyof MoveCopy, { title }: DraggedCard, { cell, into }: { cell?: Cell | null; into?: DropPlace } = {}) => {
    if (title === undefined) return undefined;
    const place = into && (into.title ?? home);
    return fill(copy[words], { 이름: title, name: title, r: cell ? cell.y + 1 : undefined, c: cell ? cell.x + 1 : undefined, 곳: place, place });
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
        case "trash":
          return say("overTrash", card);
        case "none":
          return say("overNothing", card);
      }
    },
    onDragEnd: ({ active, over }) => {
      const card = cardOf(active);
      const answer = card.id === undefined ? null : answerFor(card.id, over);
      // The question, or the toast with Undo, says what comes of it.
      if (answer?.kind === "into" || answer?.kind === "trash") return undefined;
      if (answer?.kind === "move") return say("dropped", card, answer);
      return cellOf(card) ? say("back", card, { cell: cellOf(card) }) : undefined;
    },
    onDragCancel: ({ active }) => {
      const card = cardOf(active);
      return cellOf(card) ? say("back", card, { cell: cellOf(card) }) : undefined;
    },
  };
}
