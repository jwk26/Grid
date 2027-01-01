import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCalendarStore } from "@/stores/calendar-store";
import type { Bit, Node } from "@/types";

// One item can be on screen several times, and each is dragged as its own (SPEC Calendar, Dragging; Task 360).
// dnd-kit, the pools, the days and the drop are the real ones; only the sizes and the store are made up.

const store = vi.hoisted(() => ({ updateNode: vi.fn(), updateBit: vi.fn(), updateChunk: vi.fn(), getCalendarItems: vi.fn() }));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: () => Promise.resolve(store) }));
const data = vi.hoisted(() => ({ value: {} as object }));
vi.mock("@/hooks/use-calendar-data", () => ({ useCalendarData: () => data.value, CalendarDataProvider: ({ children }: { children: ReactNode }) => children }));
vi.mock("@/components/layout/sidebar", () => ({ Sidebar: () => null }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/calendar/weekly",
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("next/link", () => ({ default: ({ children }: { children: ReactNode }) => <a>{children}</a> }));
vi.mock("motion/react", async () => {
  const { createElement, forwardRef } = await import("react");
  const plain = (tag: string) =>
    forwardRef<HTMLElement, Record<string, unknown>>(function Plain(props, ref) {
      return createElement(tag, { ref, className: props.className, style: props.style }, props.children as ReactNode);
    });
  const pass = ({ children }: { children: ReactNode }) => children;
  return { motion: { aside: plain("aside"), div: plain("div") }, AnimatePresence: pass, LayoutGroup: pass, useReducedMotion: () => true };
});

const { default: CalendarLayout } = await import("@/app/calendar/layout");
const { MonthGrid } = await import("@/app/calendar/monthly/_components/month-grid");
const { default: WeeklyCalendarPage } = await import("@/app/calendar/weekly/page");

const at = (day: number, hour = 0) => new Date(2026, 3, day, hour).getTime();
const live = { deletedAt: null, archivedAt: null, systemRole: null, hiddenFromGrid: false, version: 1, icon: "Box", mtime: 0, createdAt: 0 };
const project = (id: string, title: string, parentId: string | null, deadline: number | null) =>
  ({ ...live, id, title, parentId, deadline, deadlineAllDay: deadline !== null, color: "hsl(210, 80%, 55%)" }) as unknown as Node;
const SITE = project("site", "Site", null, null);
const PAGES = project("pages", "Pages", "site", at(16));
const COPY = { ...live, id: "copy", title: "Copy", parentId: "site", deadline: at(13, 17), deadlineAllDay: false, status: "active", priority: null } as unknown as Bit;

const box = (left: number, top: number, width: number, height: number) =>
  ({ x: left, y: top, left, top, width, height, right: left + width, bottom: top + height }) as DOMRect;
/** Sunday 12 April is the first day; 2px lie between two days. */
const DAY_LEFT = 360;
const DAY_STEP = 100;
const dayAt = (date: number) => ({ x: DAY_LEFT + (date - 12) * DAY_STEP + 50, y: 400 });
const NODES = { x: 150, y: 200 };
const ITEMS = { x: 150, y: 700 };
/** On the 2px between Monday and Tuesday. */
const GAP = { x: DAY_LEFT + 2 * DAY_STEP - 1, y: 400 };

const nodePool = () => screen.getByRole("heading", { name: "Node pool" }).closest("section")!;
const itemsPool = () => screen.getByRole("heading", { name: "Items pool" }).closest("section")!;
const days = () => [...document.querySelectorAll<HTMLElement>('[class*="calendar-day-min-width"]')];

// The library swallows clicks for 50ms after a drag.
const settle = (ms = 20) => act(async () => void (await new Promise((done) => setTimeout(done, ms))));
async function lift(card: Element, from: { x: number; y: number }) {
  fireEvent.mouseDown(card, { clientX: from.x, clientY: from.y, button: 0 });
  fireEvent.mouseMove(document, { clientX: from.x + 12, clientY: from.y });
  await settle();
}
async function drag(card: Element, from: { x: number; y: number }, to: { x: number; y: number }) {
  await lift(card, from);
  expect(card.closest('[aria-roledescription="draggable"]')).toHaveAttribute("aria-pressed", "true");
  fireEvent.mouseMove(document, { clientX: to.x, clientY: to.y });
  await settle();
  fireEvent.mouseUp(document, { clientX: to.x, clientY: to.y });
  await settle(60);
}
const writes = () => [store.updateNode, store.updateBit, store.updateChunk].flatMap((write) => write.mock.calls).map(([id, due]) => [id, due]);

const copyInItems = () => within(itemsPool()).getByRole("button", { name: "Open Copy" }).parentElement!;
/** The row of a project or a task in the Node pool, and the grip it is dragged by. */
const rowInNodes = (title: string) => within(nodePool()).getByText(title).closest("button")!;
const gripOf = (row: Element) => row.querySelector("svg")!;
const copyOnItsDay = () => within(days()[1]).getByRole("button", { name: "Open Copy" }).closest('[aria-roledescription="draggable"]')!;
const openSite = () => fireEvent.click(nodePool().querySelector('[aria-roledescription="draggable"]')!);

beforeEach(() => {
  vi.clearAllMocks();
  for (const write of [store.updateNode, store.updateBit, store.updateChunk]) write.mockResolvedValue(undefined);
  store.getCalendarItems.mockResolvedValue({ nodes: [SITE, PAGES], bits: [COPY], chunks: [] });
  data.value = {
    rows: { nodes: [SITE, PAGES], bits: [COPY], chunks: [] },
    stored: { nodes: [SITE, PAGES], bits: [COPY], chunks: [] },
    nodeMap: new Map([SITE, PAGES].map((node) => [node.id, node])),
    bitMap: new Map([[COPY.id, COPY]]),
    colorMap: new Map(),
    list: { past: [], tasks: [COPY], finished: [], steps: new Map() },
    days: new Map<string, (Node | Bit)[]>([["2026-04-13", [COPY]], ["2026-04-16", [PAGES]]]),
    isLoading: false,
  };
  useCalendarStore.setState({ drillDownPath: [], currentWeekStart: new Date(2026, 3, 12), expandedDay: null, isPoolCollapsed: false });
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.matches("section") && this.contains(screen.queryByRole("heading", { name: "Node pool" }))) return box(0, 48, 288, 500);
    if (this.matches("section") && this.contains(screen.queryByRole("heading", { name: "Items pool" }))) return box(0, 548, 288, 400);
    const day = days().indexOf(this as HTMLElement);
    if (day >= 0) return box(DAY_LEFT + day * DAY_STEP, 90, DAY_STEP - 2, 800);
    return box(0, 0, 90, 20);
  });
  render(<CalendarLayout><WeeklyCalendarPage /></CalendarLayout>);
});
afterEach(async () => {
  // A test that failed between a press and its release leaves the next one no open drag.
  fireEvent.keyDown(document, { code: "Escape" });
  await settle(60);
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("a task that is in both pools and on a day", () => {
  it("is still dragged from the Items pool after its project was opened in the Node pool and left", async () => {
    openSite();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    await drag(copyInItems(), ITEMS, dayAt(15));
    expect(writes()).toEqual([["copy", { deadline: at(15, 17), deadlineAllDay: false }]]);
  });

  it("is drawn as dragged only where it was lifted", async () => {
    openSite();
    const isLifted = () => [copyInItems(), rowInNodes("Copy"), copyOnItsDay()].map((card) => /(^|\s)opacity-[45]0(\s|$)/.test(card.className));
    await lift(copyInItems(), ITEMS);
    expect(isLifted()).toEqual([true, false, false]);
    fireEvent.mouseUp(document, { clientX: ITEMS.x, clientY: ITEMS.y });
    await settle(60);
    await lift(gripOf(rowInNodes("Copy")), NODES);
    expect(isLifted()).toEqual([false, true, false]);
    fireEvent.mouseUp(document, { clientX: NODES.x, clientY: NODES.y });
    await settle(60);
    await lift(copyOnItsDay(), dayAt(13));
    expect(isLifted()).toEqual([false, false, true]);
    fireEvent.mouseUp(document, dayAt(13));
    await settle(60);
  });

  it("goes from the Node pool to the day under the pointer, by its own id", async () => {
    openSite();
    await drag(gripOf(rowInNodes("Copy")), NODES, dayAt(15));
    expect(writes()).toEqual([["copy", { deadline: at(15, 17), deadlineAllDay: false }]]);
  });

  it("keeps its date when it is let go in either pool, from either", async () => {
    openSite();
    await drag(copyInItems(), ITEMS, { x: ITEMS.x, y: ITEMS.y + 30 });
    await drag(copyInItems(), ITEMS, NODES);
    await drag(gripOf(rowInNodes("Copy")), NODES, { x: NODES.x, y: NODES.y + 30 });
    await drag(gripOf(rowInNodes("Copy")), NODES, ITEMS);
    expect(writes()).toEqual([]);
  });

  it("loses its date only when it is dragged from its day onto a pool", async () => {
    await drag(copyOnItsDay(), dayAt(13), ITEMS);
    expect(writes()).toEqual([["copy", { deadline: null, deadlineAllDay: false }]]);
  });

  it("writes nothing when it is let go on its own day or between two days", async () => {
    await drag(copyOnItsDay(), dayAt(13), { x: dayAt(13).x + 2, y: 420 });
    await drag(copyOnItsDay(), dayAt(13), GAP);
    await drag(copyInItems(), ITEMS, GAP);
    expect(writes()).toEqual([]);
  });
});

describe("a project in the Node pool", () => {
  it("goes to the day under the pointer by its own id, as an icon and as a row", async () => {
    await drag(nodePool().querySelector('[aria-roledescription="draggable"]')!, NODES, dayAt(17));
    openSite();
    await drag(gripOf(rowInNodes("Pages")), NODES, dayAt(15));
    expect(writes().map(([id]) => id)).toEqual(["site", "pages"]);
  });
});

it("asks about what is later inside after a real drag, which its own second press does not answer, and gives the focus back", async () => {
  const icon = nodePool().querySelector<HTMLElement>('[aria-roledescription="draggable"]')!;
  await lift(icon, NODES);
  fireEvent.mouseMove(document, { clientX: dayAt(14).x, clientY: dayAt(14).y });
  await settle();
  fireEvent(window, new MouseEvent("pointerup", { clientX: dayAt(14).x, clientY: dayAt(14).y }));
  fireEvent.mouseUp(document, { clientX: dayAt(14).x, clientY: dayAt(14).y });
  await settle(60);
  const yes = screen.getByRole("button", { name: "함께 조정" });
  const at = { clientX: dayAt(14).x + 1, clientY: dayAt(14).y, bubbles: true, cancelable: true };
  fireEvent(yes, new MouseEvent("pointerdown", at));
  fireEvent(yes, new MouseEvent("click", { ...at, detail: 2 }));
  await settle();
  expect([screen.queryByRole("alertdialog") === null, writes()]).toEqual([false, []]);
  fireEvent.click(screen.getByRole("button", { name: "마감일 바꾸기 그만두기" }));
  await settle(50);
  expect([writes(), document.activeElement?.getAttribute("data-drag-id")]).toEqual([[], "node-pool:site"]);
});

it("gives the card of each place an id of its own", async () => {
  await lift(nodePool().querySelector('[aria-roledescription="draggable"]')!, NODES);
  expect(screen.getByRole("status")).toHaveTextContent("node-pool:site");
});

describe("on a day of the month", () => {
  it.each([
    ["a project", "Open Pages details or drag to reschedule", "pages"],
    ["a task", "Open Copy details or drag to reschedule", "copy"],
  ])("%s loses its date when it is dragged onto a pool", async (_, name, id) => {
    cleanup();
    useCalendarStore.setState({ currentMonth: new Date(2026, 3, 1) });
    render(<CalendarLayout><MonthGrid /></CalendarLayout>);
    await drag(screen.getByRole("button", { name }), { x: 400, y: 300 }, ITEMS);
    expect(writes()).toEqual([[id, { deadline: null, deadlineAllDay: false }]]);
  });
});
