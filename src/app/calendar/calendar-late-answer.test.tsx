import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render as baseRender, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { createToastRows } from "@/lib/copy/feedback";
import { useCalendarStore } from "@/stores/calendar-store";

// Phase 60 mi-8: an answer that comes after its create dialog was closed leaves the dialog shown by then alone.

const sidebar = vi.hoisted(() => ({}) as { onNodeCreate?: () => void; onBitCreate?: () => void });
const answers = vi.hoisted(() => [] as { resolve: () => void; reject: (error: unknown) => void }[]);
const create = vi.hoisted(() => vi.fn(() => new Promise<void>((resolve, reject) => answers.push({ resolve, reject }))));
const toasts = vi.hoisted(() => ({ showToastIn: vi.fn(), showActionToast: vi.fn(() => "t") }));
const failed = createToastRows("ko").failed.key;
/** The refusals told, each by its title. */
const refusals = () => toasts.showToastIn.mock.calls.filter(([, row]) => row.key === failed).map(([, , title]) => title);

vi.mock("next/navigation", () => ({
  usePathname: () => "/calendar/weekly",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("@/hooks/use-node", async (original) => ({ ...(await original<object>()), useRoutedNode: () => ({ status: "pending", node: null }) }));
vi.mock("@/lib/db/datastore", () => ({
  getDataStore: async () => ({ getNode: async (id: string) => ({ ...baseEntities.node, id, title: "Plans", deadline: null }) }),
  liveRead: () => ({ subscribe: () => ({ unsubscribe: () => {} }) }),
}));
vi.mock("@/lib/feedback/toast", async (original) => ({ ...(await original<object>()), ...toasts }));
vi.mock("@/components/layout/sidebar", () => ({ Sidebar: (props: object) => (Object.assign(sidebar, props), null) }));
vi.mock("@/hooks/use-first-color", () => ({ useFirstColor: () => "hsl(16, 65%, 65%)" }));
vi.mock("@/hooks/use-calendar-data", () => ({
  useCalendarData: () => ({ nodes: [{ ...baseEntities.node, id: "parent-123", title: "Plans" }] }),
}));
vi.mock("@/hooks/use-grid-actions", () => ({
  useGridActions: () => ({ createNode: create, createBit: create, getGridOccupancy: () => Promise.resolve(new Set()) }),
}));
vi.mock("motion/react", () => ({ motion: { aside: "div" }, AnimatePresence: ({ children }: { children: ReactNode }) => children }));
vi.mock("@dnd-kit/core", () => ({ DndContext: ({ children }: { children: ReactNode }) => children, closestCorners: () => null }));
vi.mock("@/hooks/use-dnd", () => ({ useDnd: () => ({ conflictState: { open: false }, overTargetId: null, sensors: [] }) }));
vi.mock("@/components/calendar/items-pool", () => ({ ItemsPool: () => null }));
vi.mock("@/components/calendar/node-pool", () => ({ NodePool: () => null }));
vi.mock("@/components/shared/deadline-conflict-modal", () => ({ DeadlineConflictModal: () => null }));

const { default: CalendarLayout } = await import("@/app/calendar/layout");
const { CreateDialogs } = await import("@/components/grid/create-dialogs");

// The create dialogs live in the one host beside every page (Task 291).
const withHost = (ui: ReactNode) => <>{ui}<CreateDialogs /></>;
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

describe.each([
  ["Node", "onNodeCreate"],
  ["Bit", "onBitCreate"],
] as const)("a late answer to a %s create", (kind, opener) => {
  // A task without a parent still has the Create Bit dialog (Task 304).
  const isWindow = kind === "Node";
  const title = () => screen.getByLabelText<HTMLInputElement>(isWindow ? "제목" : "Title");
  const submit = () => screen.getByRole("button", { name: isWindow ? "프로젝트 만들기" : "Create Bit" });
  const settle = (act_: () => void) =>
    act(async () => {
      act_();
      for (let tick = 0; tick < 10; tick += 1) await Promise.resolve();
    });
  const send = (text: string) => {
    act(() => sidebar[opener]?.());
    fireEvent.change(title(), { target: { value: text } });
    return settle(() => fireEvent.click(submit()));
  };
  const close = () => fireEvent.click(screen.getByRole("button", { name: isWindow ? "닫기" : "Close" }));

  it("leaves the later dialog open, with what was typed, and its own create waiting", async () => {
    render(<CalendarLayout><div /></CalendarLayout>);
    await send("first");
    close();
    await send("second");
    expect(isWindow ? submit().ariaBusy ?? submit().getAttribute("aria-busy") : String((submit() as HTMLButtonElement).disabled)).toBe("true");
    await settle(() => answers[0].resolve());
    expect(title()).toHaveValue("second");
    expect(isWindow ? submit().ariaBusy ?? submit().getAttribute("aria-busy") : String((submit() as HTMLButtonElement).disabled)).toBe("true");
    await settle(() => answers[1].resolve());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(refusals()).toEqual([]);
  });

  it("tells a late refusal in a toast, not in the later dialog", async () => {
    render(<CalendarLayout><div /></CalendarLayout>);
    await send("first");
    close();
    act(() => sidebar[opener]?.());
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
