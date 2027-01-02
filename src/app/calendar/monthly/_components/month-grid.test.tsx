import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useCalendarStore } from "@/stores/calendar-store";
import type { Bit, Node } from "@/types";

// What a day of the month draws stays inside it (Task 360). The rule is tested in `month-fit.test.ts`; this
// holds that each day gives it the width of its own row, and draws and counts what it says.

const days = vi.hoisted(() => ({ items: new Map<string, unknown[]>() }));
vi.mock("@/hooks/use-calendar-data", () => ({
  useCalendarData: () => ({ bitMap: new Map(), colorMap: new Map(), nodeMap: new Map(), days: days.items }),
}));
vi.mock("@/components/calendar/calendar-view-header", () => ({ CalendarViewHeader: () => null }));
vi.mock("@/app/calendar/monthly/_components/date-cell-popover", () => ({ DateCellPopover: ({ children, open }: { children: ReactNode; open: boolean }) => <div data-open={open}>{children}</div> }));

const { MonthGrid } = await import("@/app/calendar/monthly/_components/month-grid");

const deadline = new Date(2026, 3, 15).getTime();
const project = (n: number) => ({ id: `p${n}`, title: `Project ${n}`, color: "red", icon: "Box", deadline, deadlineAllDay: true }) as unknown as Node;
const task = (n: number) => ({ id: `t${n}`, title: `Task ${n}`, priority: null, parentId: "p", deadline, deadlineAllDay: true }) as unknown as Bit;

/** The width of a day's row: today's has a thicker border. */
let widths = { day: 200, today: 200 };
let resize: (() => void)[] = [];
const cell = (date: number) => screen.getByRole("group", { name: new RegExp(`, April ${date}, 2026`) });
const drawn = (date: number) => within(cell(date)).queryAllByRole("button", { name: /details or drag/ }).map((mark) => mark.getAttribute("aria-label")!.split(" ").slice(1, 3).join(" "));
const count = (date: number) => within(cell(date)).queryByText(/^\+\d+$/)?.textContent;

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 3, 16, 12), toFake: ["Date"] });
  useCalendarStore.setState({ currentMonth: new Date(2026, 3, 1) });
  widths = { day: 200, today: 200 };
  resize = [];
  days.items = new Map([["2026-04-15", [task(1), project(1), project(2), task(2), project(3), project(4)]]]);
  vi.stubGlobal("ResizeObserver", class {
    constructor(private readonly tell: () => void) {}
    observe() { resize.push(this.tell); }
    disconnect() { resize = resize.filter((tell) => tell !== this.tell); }
  });
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const isToday = this.closest('[role="group"]')?.getAttribute("aria-label")?.includes("April 16,");
    return { width: isToday ? widths.today : widths.day } as DOMRect;
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("shows four of a full day in a wide month, projects first, and counts the others", () => {
  render(<MonthGrid />);
  expect(drawn(15)).toEqual(["Project 1", "Project 2", "Project 3", "Project 4"]);
  expect(count(15)).toBe("+2");
});

it("shows what fits in a narrow month from its first picture, and follows a change of width", () => {
  widths.day = 76;
  render(<MonthGrid />);
  expect(drawn(15)).toEqual(["Project 1"]);
  expect(count(15)).toBe("+5");

  widths.day = 200;
  act(() => resize.forEach((tell) => tell()));
  expect(drawn(15)).toHaveLength(4);
  expect(count(15)).toBe("+2");
});

it("measures each day by itself: today has less room", () => {
  widths = { day: 80, today: 78 };
  const three = [project(1), project(2), project(3)];
  days.items = new Map([["2026-04-15", three], ["2026-04-16", three]]);
  render(<MonthGrid />);
  expect([drawn(15).length, count(15)]).toEqual([3, undefined]);
  expect([drawn(16).length, count(16)]).toEqual([2, "+1"]);
});

it("stops measuring when the month is left", () => {
  render(<MonthGrid />).unmount();
  expect(resize).toEqual([]);
});

it("draws the sizes that the rule counts with", () => {
  days.items = new Map([["2026-04-15", [project(1), task(1), task(2), task(3), task(4)]]]);
  render(<MonthGrid />);
  const marks = within(cell(15)).getAllByRole("button", { name: /details or drag/ });
  expect(marks[0]).toHaveClass("w-[24px]", "flex-shrink-0");
  expect(marks[1]).toHaveClass("w-[10px]", "flex-shrink-0");
  expect(marks[0].parentElement).toHaveClass("gap-[4px]");
  expect(within(cell(15)).getByText("+1")).toHaveClass("min-w-[20px]", "px-[4px]", "flex-shrink-0");
});

it("opens the day's list by a press on its count, as on the rest of the day", () => {
  render(<MonthGrid />);
  const isOpen = () => cell(15).querySelector("[data-open]")?.getAttribute("data-open");
  expect(isOpen()).toBe("false");
  fireEvent.click(within(cell(15)).getByText("+2"));
  expect(isOpen()).toBe("true");
});

it("draws whole weeks from Sunday, under their names", () => {
  render(<MonthGrid />);
  const cells = screen.getAllByRole("group").map((day) => day.getAttribute("aria-label")!);
  expect([cells.length, cells[0], cells.at(-1)]).toEqual([35, "Sunday, March 29, 2026, 0 items", "Saturday, May 2, 2026, 0 items"]);
  expect(screen.getAllByText(/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat)$/).map((name) => name.textContent)).toEqual(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
});
