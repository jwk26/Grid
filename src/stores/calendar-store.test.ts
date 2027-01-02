import { addWeeks, startOfMonth, startOfToday, startOfWeek } from "date-fns";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCalendarStore } from "./calendar-store";

describe("useCalendarStore", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 3, 15, 9, 0));
    useCalendarStore.setState({
      currentMonth: new Date(2026, 3, 1),
      currentWeekStart: startOfWeek(new Date(2026, 3, 15), { weekStartsOn: 0 }),
      drillDownPath: [],
      expandedDay: null,
      isPoolCollapsed: false,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    useCalendarStore.setState({
      currentMonth: new Date(),
      currentWeekStart: startOfWeek(new Date(), { weekStartsOn: 0 }),
      drillDownPath: [],
      isPoolCollapsed: false,
    });
  });

  it("stores an explicit expanded day index", () => {
    useCalendarStore.getState().setExpandedDay(3);

    expect(useCalendarStore.getState().expandedDay).toBe(3);
  });

  it("resets the expanded day when navigating weeks", () => {
    const initialWeek = useCalendarStore.getState().currentWeekStart;
    useCalendarStore.getState().setExpandedDay(4);

    useCalendarStore.getState().navigateWeek(1);

    expect(useCalendarStore.getState().currentWeekStart).toEqual(addWeeks(initialWeek, 1));
    expect(useCalendarStore.getState().expandedDay).toBeNull();
  });

  it("goToToday resets currentWeekStart, currentMonth, and expandedDay", () => {
    useCalendarStore.getState().setExpandedDay(3);
    useCalendarStore.getState().navigateWeek(-1);

    useCalendarStore.getState().goToToday();

    expect(useCalendarStore.getState().currentWeekStart).toEqual(
      startOfWeek(startOfToday(), { weekStartsOn: 0 }),
    );
    expect(useCalendarStore.getState().currentMonth).toEqual(startOfMonth(startOfToday()));
    expect(useCalendarStore.getState().expandedDay).toBeNull();
  });
});
