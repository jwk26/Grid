import { addDays, isSameDay, startOfDay } from "date-fns";

// The days that the date button suggests (SPEC Create and edit windows, "The date button").

export type SuggestedWord = "today" | "tomorrow" | "thisWeekend" | "nextWeekend" | "inAWeek";
export type SuggestedDate = { word: SuggestedWord; day: Date };

const SUNDAY = 0;
const SATURDAY = 6;

/** The rows of the day that `now` is in. Of two names for one day the first stays. */
export function suggestedDates(now: Date): SuggestedDate[] {
  const today = startOfDay(now);
  const weekday = today.getDay();
  const isWeekend = weekday === SATURDAY || weekday === SUNDAY;
  const all: SuggestedDate[] = [
    { word: "today", day: today },
    { word: "tomorrow", day: addDays(today, 1) },
    // The first Saturday after today.
    { word: isWeekend ? "nextWeekend" : "thisWeekend", day: addDays(today, SATURDAY - weekday || 7) },
    { word: "inAWeek", day: addDays(today, 7) },
  ];
  return all.filter(({ day }, at) => all.findIndex((other) => isSameDay(other.day, day)) === at);
}

/** The hours that the time button suggests. */
export const SUGGESTED_HOURS: readonly number[] = [9, 12, 15, 18, 21];
