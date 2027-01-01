import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render as baseRender, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { createToastRows } from "@/lib/copy/feedback";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useCalendarStore } from "@/stores/calendar-store";

// Phase 60 mi-8: an answer that comes after its create dialog was closed leaves the dialog shown by then alone.

const answers = vi.hoisted(() => [] as { resolve: () => void; reject: (error: unknown) => void }[]);
const create = vi.hoisted(() => vi.fn(() => new Promise<void>((resolve, reject) => answers.push({ resolve, reject }))));
const toasts = vi.hoisted(() => ({ showNamedToast: vi.fn(), showActionToast: vi.fn(() => "t") }));
const failed = createToastRows("ko").failed.key;
/** The refusals told, each by its title. */
const refusals = () => toasts.showNamedToast.mock.calls.filter(([, row]) => row.key === failed).map(([, , title]) => title);

vi.mock("next/navigation", () => ({
  usePathname: () => "/calendar/weekly",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("@/hooks/use-node", async (original) => ({ ...(await original<object>()), useRoutedNode: () => ({ status: "pending", node: null }) }));
vi.mock("@/lib/db/datastore", () => ({
  getDataStore: async () => ({ getNode: async (id: string) => ({ ...baseEntities.node, id, title: "Plans", deadline: null }) }),
  liveRead: () => ({ subscribe: ({ next }: { next: (cells: Set<string>) => void }) => (next(new Set()), { unsubscribe: () => {} }) }),
}));
vi.mock("@/lib/feedback/toast", async (original) => ({ ...(await original<object>()), ...toasts }));
vi.mock("@/components/layout/sidebar", () => ({ Sidebar: () => null }));
vi.mock("@/hooks/use-first-color", () => ({ useFirstColor: () => "hsl(16, 65%, 65%)" }));
vi.mock("@/hooks/use-calendar-data", () => ({
  useCalendarData: () => ({ nodes: [{ ...baseEntities.node, id: "parent-123", title: "Plans" }] }),
}));
vi.mock("@/hooks/use-grid-actions", () => ({
  useGridActions: () => ({ createNode: create, createBit: create, getGridOccupancy: () => Promise.resolve(new Set()) }),
}));
vi.mock("motion/react", () => ({ motion: { aside: "div" }, AnimatePresence: ({ children }: { children: ReactNode }) => children }));
vi.mock("@dnd-kit/core", () => ({ DndContext: ({ children }: { children: ReactNode }) => children }));
vi.mock("@/hooks/use-dnd", () => ({ useDnd: () => ({ conflictState: { open: false }, overTargetId: null, sensors: [] }) }));
vi.mock("@/components/calendar/items-pool", () => ({ ItemsPool: () => null }));
vi.mock("@/components/calendar/node-pool", () => ({ NodePool: () => null }));
vi.mock("@/components/shared/deadline-conflict-modal", () => ({ DeadlineConflictModal: () => null }));

const { default: CalendarLayout } = await import("@/app/calendar/layout");
const { EntrySurface } = await import("@/components/quick-capture/entry-surface");
const { CreateDialogs } = await import("@/components/grid/create-dialogs");

// The create dialogs live in the one host beside every page (Task 291).
const withHost = (ui: ReactNode) => <>{ui}<EntrySurface /><CreateDialogs /></>;
function render(ui: ReactNode) {
  const view = baseRender(withHost(ui));
  return { ...view, rerender: (next: ReactNode) => view.rerender(withHost(next)) };
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  useCalendarStore.setState({ isPoolCollapsed: false, drillDownPath: ["parent-123"] });
});
afterEach(() => {
  cleanup();
  answers.length = 0;
  vi.clearAllMocks();
});

/** Through the real `+` menu. */
async function add(name: "프로젝트" | "할 일") {
  act(() => useQuickCaptureStore.getState().toggleEntry(false));
  fireEvent.click(await screen.findByRole("menuitem", { name }));
  await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  await act(() => new Promise((done) => setTimeout(done, 5)));
}

describe("a late answer to a create", () => {
  const title = () => screen.getByLabelText<HTMLInputElement>("제목");
  const submit = () => screen.getByRole("button", { name: "프로젝트 만들기" });
  const settle = (act_: () => void) =>
    act(async () => {
      act_();
      for (let tick = 0; tick < 10; tick += 1) await Promise.resolve();
    });
  const send = async (text: string) => {
    await add("프로젝트");
    fireEvent.change(title(), { target: { value: text } });
    return settle(() => fireEvent.click(submit()));
  };
  const close = () => fireEvent.click(screen.getByRole("button", { name: "닫기" }));

  it("leaves the later dialog open, with what was typed, and its own create waiting", async () => {
    render(<CalendarLayout><div /></CalendarLayout>);
    await send("first");
    close();
    await send("second");
    expect(submit()).toHaveAttribute("aria-busy", "true");
    await settle(() => answers[0].resolve());
    expect(title()).toHaveValue("second");
    expect(submit()).toHaveAttribute("aria-busy", "true");
    await settle(() => answers[1].resolve());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(refusals()).toEqual([]);
  });

  it("tells a late refusal in a toast, not in the later dialog", async () => {
    render(<CalendarLayout><div /></CalendarLayout>);
    await send("first");
    close();
    await add("프로젝트");
    await settle(() => answers[0].reject(new WriteRejectedError("refused", { code: "invalid_target" })));
    expect(refusals()).toEqual(["first"]);
    expect(screen.queryByRole("alert")?.textContent ?? "").toBe("");
  });

  it("tells nothing about a late unknown outcome that was kept", async () => {
    render(<CalendarLayout><div /></CalendarLayout>);
    await send("first");
    close();
    await settle(() => answers[0].reject(new WriteOutcomeUnknownError(true)));
    expect(refusals()).toEqual([]);
  });
});
