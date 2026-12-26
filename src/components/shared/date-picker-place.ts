/** The calendar's drawn size, border and padding included, by its day cells (`--day-size`): a month of five weeks, and of six. */
const CALENDAR = { width: 290, five: 274, six: 312 };
const COMPACT = { five: 222, six: 252 };
const GAP = 8;
/** At this height the calendar takes the 28px cells (DESIGN_TOKENS "Parts (Phases 64 and 65)", The deadline row). */
const LOW_WINDOW = 640;

type Box = Pick<DOMRect, "top" | "bottom" | "right">;

export type CalendarPlace = { isBeside: boolean; isCompact: boolean; /** Beside the window; it stays while the months change. */ top: number };

/** The window of the task is wide: in a narrow browser window even the small calendar has no room beside it. */
const COMPACT_WIDTH = 234;

/**
 * Where the create window's calendar opens (SPEC Create and edit windows, Deadline): under its button or, with
 * no room there, beside the window, never over the title or the parent. The task window's, with no room on
 * either, is a small one under its button.
 */
export function calendarPlace(button: Box, owner: Box, view: { width: number; height: number }): CalendarPlace {
  const hasRoomBelow = button.bottom + GAP + CALENDAR.six + GAP <= view.height;
  if (hasRoomBelow) return { isBeside: false, isCompact: false, top: 0 };
  if (owner.right + GAP + COMPACT_WIDTH + GAP > view.width) return { isBeside: false, isCompact: true, top: 0 };
  const hasRoomBeside = owner.right + GAP + CALENDAR.width + GAP <= view.width;
  const isCompact = !hasRoomBeside || view.height <= LOW_WINDOW;
  const { five, six } = isCompact ? COMPACT : CALENDAR;
  // Level with the button, with room for a month of six weeks: moved by one, its arrows would leave the pointer.
  const level = (button.top + button.bottom - five) / 2;
  return { isBeside: true, isCompact, top: Math.max(GAP, Math.min(level, view.height - GAP - six)) };
}
