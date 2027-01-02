import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { calendarRows, countPast, dueItems, leftList } from "@/lib/utils/calendar-list";
import { allDay, bit, chunk, june, node } from "@/lib/utils/calendar-rows.fixture";
import { useCalendarStore } from "@/stores/calendar-store";

// Today's two pools draw the rules of `calendar-list.ts` (Task 361); the rules have tests of their own.

const data = vi.hoisted(() => ({ value: {} as object }));
vi.mock("@/hooks/use-calendar-data", () => ({ useCalendarData: () => data.value }));
vi.mock("@/hooks/use-calendar-actions", () => ({ useCalendarActions: () => ({}) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const { DateCellPopover } = await import("@/app/calendar/monthly/_components/date-cell-popover");
const { DayColumn } = await import("./day-column");
const { ItemsPool } = await import("./items-pool");
const { NodePool } = await import("./node-pool");

const NODES = [node("inbox", { systemRole: "inbox", title: "Inbox" }), node("site", { title: "Site" }), node("pages", { parentId: "site", level: 1, title: "Pages" }), node("deep", { parentId: "pages", level: 2, title: "Deep" })];
function account(nodes = NODES) {
  const rows = calendarRows({
    nodes,
    bits: [
      bit("idea", "inbox", allDay(10)),
      bit("done", "site", { ...allDay(1), status: "complete" }),
      bit("free", "site", { title: "장 보기" }),
      bit("past", "site", { ...allDay(9), priority: "low" }),
      bit("next", "site", allDay(12)),
      bit("inner", "deep"),
    ],
    chunks: [chunk("past-1", "past"), chunk("past-ok", "past", { order: 1, status: "complete", title: "우유 사기" }), chunk("done-left", "done")],
  });
  const due = dueItems(rows);
  data.value = {
    rows,
    nodeMap: new Map(rows.nodes.map((row) => [row.id, row])),
    colorMap: new Map(),
    list: leftList(rows, due, countPast(due, june(10, 9))),
    isLoading: false,
  };
}
const items = () => screen.queryAllByRole("button", { name: /^Open / }).map((button) => button.getAttribute("aria-label")!.slice(5));
const rows = () => [...document.querySelectorAll("p.truncate.font-medium")].map((title) => title.textContent);

beforeEach(() => {
  account();
  useCalendarStore.setState({ drillDownPath: [] });
});
afterEach(cleanup);

it("draws the tasks of the past once, then the open and the finished ones, each with its open steps after it", () => {
  render(<ItemsPool />);
  expect(items()).toEqual(["past", "past-1", "next", "장 보기", "inner", "done", "done-left"]);
});

it("finds a finished step under its task, with spaces aside, and everything again with nothing but spaces", () => {
  render(<ItemsPool />);
  const search = (value: string) => fireEvent.change(screen.getByRole("textbox"), { target: { value } });
  search("우유사기");
  expect(items()).toEqual(["past", "우유 사기"]);
  search("장보기");
  expect(items()).toEqual(["장 보기"]);
  search("  ");
  expect(items()).toHaveLength(7);
});

it("draws no built-in Node on Home, and in a project its projects, then its tasks with the finished last", () => {
  render(<NodePool />);
  const icons = document.querySelectorAll('[aria-roledescription="draggable"]');
  expect(icons).toHaveLength(1);
  fireEvent.click(icons[0]);
  expect(rows()).toEqual(["Pages", "past", "next", "장 보기", "done"]);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "장보기" } });
  expect(rows()).toEqual(["장 보기"]);
});

it("draws a day and the month's list of it in the order they are given", () => {
  // By the clock alone the all-day one, kept at 00:00, would stand between the two.
  const given = [bit("all-day", "site", allDay(10)), bit("midnight", "site", { deadline: june(10) }), bit("before", "site", { deadline: june(9, 23) })];
  render(<DayColumn date={new Date(june(10))} isExpanded isToday={false} items={given} onExpand={() => {}} parentColorMap={new Map()} />);
  expect(items()).toEqual(["all-day", "midnight", "before"]);
  cleanup();
  render(<DateCellPopover bitMap={new Map()} date={new Date(june(10))} items={given} nodeMap={new Map()} onOpenChange={() => {}} open><button type="button">day</button></DateCellPopover>);
  expect([...document.querySelectorAll("p.truncate.text-sm")].map((title) => title.textContent)).toEqual(["all-day", "midnight", "before"]);
});

it("goes to the nearest project that is there when the open one is gone, and from it back to Home", () => {
  useCalendarStore.setState({ drillDownPath: ["site", "pages", "deep"] });
  const view = render(<NodePool />);
  expect(rows()).toEqual(["inner"]);
  account(NODES.filter(({ id }) => id !== "pages"));
  view.rerender(<NodePool key="again" />);
  expect(rows()).toEqual(["past", "next", "장 보기", "done"]);
  fireEvent.click(screen.getByRole("button", { name: "Back" }));
  expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
  account([NODES[0]]);
  useCalendarStore.setState({ drillDownPath: ["site"] });
  view.rerender(<NodePool key="empty" />);
  expect(screen.getByText("No nodes yet")).toBeInTheDocument();
});
