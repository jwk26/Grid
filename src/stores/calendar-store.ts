"use client";

import { addMonths, addWeeks, startOfMonth, startOfToday } from "date-fns";
import { create } from "zustand";
import { weekStartOf } from "@/lib/utils/calendar-items";

interface CalendarState {
  drillDownPath: string[];
  currentWeekStart: Date;
  currentMonth: Date;
  expandedDay: number | null;
  isPoolCollapsed: boolean;
  setDrillDownPath: (path: string[]) => void;
  resetDrillDown: () => void;
  goToToday: () => void;
  navigateWeek: (direction: 1 | -1) => void;
  navigateMonth: (direction: 1 | -1) => void;
  setExpandedDay: (day: number | null) => void;
  setPoolCollapsed: (collapsed: boolean) => void;
  togglePool: () => void;
}

export const useCalendarStore = create<CalendarState>((set) => ({
  drillDownPath: [],
  currentWeekStart: weekStartOf(new Date()),
  currentMonth: startOfMonth(new Date()),
  expandedDay: null,
  isPoolCollapsed: false,
  setDrillDownPath: (path) => set({ drillDownPath: path }),
  resetDrillDown: () => set({ drillDownPath: [] }),
  goToToday: () =>
    set({
      currentWeekStart: weekStartOf(startOfToday()),
      currentMonth: startOfMonth(startOfToday()),
      expandedDay: null,
    }),
  navigateWeek: (direction) =>
    set((state) => ({
      currentWeekStart: addWeeks(state.currentWeekStart, direction),
      expandedDay: null,
    })),
  navigateMonth: (direction) =>
    set((state) => ({
      currentMonth: addMonths(state.currentMonth, direction),
    })),
  setExpandedDay: (day) => set({ expandedDay: day }),
  setPoolCollapsed: (collapsed) => set({ isPoolCollapsed: collapsed }),
  togglePool: () =>
    set((state) => ({ isPoolCollapsed: !state.isPoolCollapsed })),
}));
