import { dayKey } from "@/lib/utils/calendar-items";

// Where an item of the Calendar is in the page. A draggable card says its drag id (`data-drag-id`), and the button of
// a day its date (`data-calendar-day`).

/** An item that was let go on a day, and the card that was lifted. */
export type CalendarPlace = { dragId: string; id: string; day: number };

const PLACED = "placed:";

/** The card that was lifted, else the item on its day, else the day: in a month it may be one of "+N". */
export function focusCalendarItem({ dragId, id, day }: CalendarPlace): void {
  const cards = [...document.querySelectorAll<HTMLElement>("[data-drag-id]")];
  const find = (wanted: string) => cards.find(({ dataset }) => dataset.dragId === wanted);
  const target = find(dragId) ?? find(PLACED + id) ?? document.querySelector<HTMLElement>(`[data-calendar-day="${dayKey(day)}"]`);
  target?.focus({ preventScroll: true });
}
