import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bitToRow, nodeToRow } from "@/lib/db/row-mapping";
import type { DataStore } from "@/lib/db/datastore";
import { SnapshotStore } from "@/lib/db/snapshot-store";
import { createSupabaseStore } from "@/lib/db/supabase-store";
import { allDay, bit, june, node } from "@/lib/utils/calendar-rows.fixture";

// The page whole: the layout with its one read, the pools and the two views, over the real store.

const current = vi.hoisted(() => ({ store: null as unknown }));
vi.mock("@/lib/db/datastore", () => ({
  getDataStore: async () => current.store,
  liveRead: (read: (store: DataStore) => Promise<unknown>) => (current.store as DataStore).liveRead(read),
}));
vi.mock("@/components/layout/sidebar", () => ({ Sidebar: () => null }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/calendar/weekly",
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("next/link", () => ({ default: ({ children }: { children: ReactNode }) => <a>{children}</a> }));

const USER = "00000000-0000-4000-8000-0000000000aa";
const rows = () => ({
  nodes: [node("inbox", { systemRole: "inbox" }), node("site")].map((row) => nodeToRow(row, USER)),
  bits: [bit("idea", "inbox", allDay(13)), bit("copy", "site", allDay(13))].map((row) => bitToRow(row, USER)),
  chunks: [],
  scratch_breakdowns: [],
  staged_candidates: [],
});
const pass = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));

/** At 23:00 on Saturday 13 June 2026; the store of the page is made anew, as at a load. */
async function open(view: "week" | "month") {
  const { default: CalendarLayout } = await import("@/app/calendar/layout");
  const { MonthGrid } = await import("@/app/calendar/monthly/_components/month-grid");
  const { default: WeeklyCalendarPage } = await import("@/app/calendar/weekly/page");
  const snapshot = new SnapshotStore({ fetchSnapshot: async () => rows() });
  await snapshot.load();
  current.store = createSupabaseStore(snapshot);
  render(<CalendarLayout>{view === "week" ? <WeeklyCalendarPage /> : <MonthGrid />}</CalendarLayout>);
  await pass(1_000);
  return snapshot;
}
const columns = () => [...document.querySelectorAll<HTMLElement>('[class*="calendar-day-min-width"]')];
const dayOf = (column: HTMLElement) => within(column).getAllByRole("button")[0].textContent;
const todayIn = {
  week: () => columns().filter((column) => column.querySelector("p.text-primary")).map(dayOf),
  month: () => screen.getAllByRole("group").filter((cell) => cell.querySelector(".bg-primary.rounded-full")).map((cell) => cell.getAttribute("aria-label")),
};

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  vi.setSystemTime(june(13, 23));
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

// Each test loads the whole page anew: 1 second alone, over the usual 5 beside other heavy work (Task 364).
vi.setConfig({ testTimeout: 20_000 });

describe("the Calendar as a page", () => {
  it("opens the week from Sunday with its day, its pools and no idea", async () => {
    await open("week");
    expect(columns().map(dayOf)).toEqual(["Sun70 items", "Mon80 items", "Tue90 items", "Wed100 items", "Thu110 items", "Fri120 items", "Sat131 items"]);
    expect(within(columns()[6]).getByRole("button", { name: "Open copy" })).toBeInTheDocument();
    const pool = screen.getByRole("heading", { name: "Items pool" }).closest("section")!;
    expect(within(pool).getAllByRole("button", { name: /^Open / }).map((button) => button.getAttribute("aria-label"))).toEqual(["Open copy"]);
  });

  it.each([
    ["week", ["Sat131 items"], []],
    ["month", ["Saturday, June 13, 2026, 1 item"], ["Sunday, June 14, 2026, 0 items"]],
  ] as const)("moves today at midnight in the %s, with the same rows read again", async (view, before, after) => {
    const snapshot = await open(view);
    expect(todayIn[view]()).toEqual(before);
    await pass(3_600_000);
    await act(async () => void (await snapshot.refetch()));
    await pass(1_000);
    expect(todayIn[view]()).toEqual(after);
  });
});
