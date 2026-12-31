import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render as baseRender, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { createToastRows } from "@/lib/copy/feedback";
import { redraw, useRedraw } from "@/hooks/redraw-test-utils";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useAddFlow } from "./add-flow-context";
import { CreateDialogs } from "@/components/grid/create-dialogs";
import { EntrySurface } from "@/components/quick-capture/entry-surface";
import { GridRuntime } from "./grid-runtime";

// The create dialogs live in the one host beside every page (Task 291).
const withHost = (ui: ReactNode) => <>{ui}<EntrySurface /><CreateDialogs /></>;
function render(ui: ReactNode) {
  const view = baseRender(withHost(ui));
  return { ...view, rerender: (next: ReactNode) => (view.rerender(withHost(next)), redraw()) };
}

// The create that an empty cell's menu starts, with the real window: where the focus goes afterwards, and
// an answer that comes after its dialog was closed (Phase 60 mi-8).

const answers = vi.hoisted(() => [] as { resolve: () => void; reject: (error: unknown) => void }[]);
const create = vi.hoisted(() => vi.fn<(input: unknown) => Promise<void>>(() => new Promise<void>((resolve, reject) => answers.push({ resolve, reject }))));
const occupied = vi.hoisted(() => ({ cells: new Set<string>() }));
const page = vi.hoisted(() => ({ id: "p" }));
const move = vi.hoisted(() => ({ pending: null as object | null }));
const toasts = vi.hoisted(() => ({ showNamedToast: vi.fn(), showActionToast: vi.fn(() => "t") }));
const failed = createToastRows("ko").failed.key;
/** The refusals told, each by its title. */
const refusals = () => toasts.showNamedToast.mock.calls.filter(([, row]) => row.key === failed).map(([, , title]) => title);
const parent = { ...baseEntities.node, id: "p", title: "Plans", level: 0, deadline: null };

vi.mock("next/navigation", () => ({
  useParams: () => ({ nodeId: page.id }),
  usePathname: () => (useRedraw(), `/grid/${page.id}`),
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));
vi.mock("@/lib/feedback/toast", async (original) => ({ ...(await original<object>()), ...toasts }));
vi.mock("@/hooks/use-node", async (original) => ({
  ...(await original<object>()),
  useRoutedNode: () => ({ status: "found", node: { ...parent, id: page.id } }),
}));
vi.mock("@/lib/db/datastore", () => ({ liveRead: () => ({ subscribe: ({ next }: { next: (cells: Set<string>) => void }) => (next(new Set()), { unsubscribe: () => {} }) }), getDataStore: async () => ({ getNode: async (id: string) => ({ ...parent, id }) }) }));
vi.mock("@/hooks/use-first-color", () => ({ useFirstColor: () => "hsl(16, 65%, 65%)" }));
vi.mock("@/hooks/use-calendar-data", () => ({ useCalendarData: () => ({ nodes: [parent] }) }));
vi.mock("@/hooks/use-grid-actions", () => ({
  useGridActions: () => ({ createNode: create, createBit: create, moveToTrash: vi.fn(), getGridOccupancy: () => Promise.resolve(occupied.cells) }),
}));
vi.mock("@/hooks/use-dnd", () => ({
  useDnd: () => ({ activeItem: null, lateMove: null, pendingMove: move.pending, sensors: [] }),
}));
vi.mock("@/components/layout/sidebar", () => ({ Sidebar: () => null }));

function Page() {
  const { openAddAtCell } = useAddFlow();
  return (
    <>
      <button onClick={() => openAddAtCell("node", 4, 3)} type="button">Node here</button>
      <button onClick={() => openAddAtCell("bit", 4, 3)} type="button">Bit here</button>
      <div data-grid-page={page.id}>
        {["4,3", "3,3", "5,3", "4,2", "4,4", "0,0"].map((place) => (
          <div key={place} data-grid-cell={place} data-grid-stop="" tabIndex={place === "0,0" ? 0 : -1} />
        ))}
      </div>
    </>
  );
}

const cell = (place: string) => document.querySelector(`[data-grid-cell="${place}"]`);
const settle = (run: () => void) =>
  act(async () => {
    run();
    for (let tick = 0; tick < 10; tick += 1) await Promise.resolve();
  });

let rerender: ReturnType<typeof render>["rerender"];
beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  occupied.cells = new Set();
  page.id = "p";
  move.pending = null;
  ({ rerender } = render(<GridRuntime><Page /></GridRuntime>));
});
afterEach(async () => {
  cleanup();
  // A dialog gives the focus back a moment after it is gone.
  await new Promise((done) => setTimeout(done, 5));
  answers.length = 0;
  useQuickCaptureStore.setState({ activeOverlay: null });
  vi.clearAllMocks();
});

describe.each(["Node", "Bit"])("a %s made from an empty cell", (kind) => {
  const open = () => fireEvent.click(screen.getByRole("button", { name: `${kind} here`, hidden: true }));
  const title = () => screen.getByLabelText<HTMLTextAreaElement>("제목");
  const submit = () => screen.getByRole("button", { name: kind === "Node" ? "프로젝트 만들기" : "할 일 만들기" });
  const send = (text: string) => {
    open();
    fireEvent.change(title(), { target: { value: text } });
    return settle(() => fireEvent.click(submit()));
  };
  /** With text it asks first. */
  const discard = () => {
    const question = screen.queryByRole("alertdialog");
    if (question) fireEvent.click(within(question).getByRole("button", { name: "지우기" }));
  };
  const cancel = () => {
    fireEvent.click(screen.getByRole("button", { name: "취소" }));
    discard();
  };
  const escape = () => {
    fireEvent.keyDown(title(), { key: "Escape" });
    discard();
  };

  it("lands in that cell and gives it the focus", async () => {
    await send("first");
    expect(create.mock.calls[0][0]).toMatchObject({ parentId: "p", x: 4, y: 3 });
    await settle(() => answers[0].resolve());
    await waitFor(() => expect(cell("4,3")).toHaveFocus());
  });

  it("gives the focus to the cell it landed in when that one was taken meanwhile", async () => {
    open();
    occupied.cells = new Set(["4,3"]);
    fireEvent.change(title(), { target: { value: "first" } });
    await settle(() => fireEvent.click(submit()));
    const { x, y } = create.mock.calls[0][0] as { x: number; y: number };
    expect([x, y]).not.toEqual([4, 3]);
    await settle(() => answers[0].reject(new WriteOutcomeUnknownError(true)));
    await waitFor(() => expect(cell(`${x},${y}`)).toHaveFocus());
  });

  it("gives the focus back to the cell on cancel, after a refusal too", async () => {
    occupied.cells = new Set(["4,3"]);
    await send("first");
    await settle(() => answers[0].reject(new WriteRejectedError("refused", { code: "cell_taken" })));
    expect(screen.getByRole("alert")).not.toBeEmptyDOMElement();
    cancel();
    await waitFor(() => expect(cell("4,3")).toHaveFocus());
  });

  it("leaves the focus where the user has gone by the time it has closed", async () => {
    open();
    escape();
    const elsewhere = screen.getByRole("button", { name: "Node here" });
    act(() => elsewhere.focus());
    await act(() => new Promise((done) => setTimeout(done, 20)));
    expect(elsewhere).toHaveFocus();
  });

  it("closes when another page is shown, and creates nothing there", async () => {
    open();
    page.id = "q";
    rerender(<GridRuntime><Page /></GridRuntime>);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() => expect(cell("0,0")).toHaveFocus());
    expect(create).not.toHaveBeenCalled();
  });

  it("leaves a later dialog open when an earlier create is answered, with its own create waiting", async () => {
    await send("first");
    escape();
    await send("second");
    await settle(() => answers[0].resolve());
    expect(title()).toHaveValue("second");
    expect(submit()).toHaveAttribute("aria-busy", "true");
    await settle(() => answers[1].resolve());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(refusals()).toEqual([]);
  });

  it("tells a late refusal in a toast, and a full Grid found late too", async () => {
    await send("first");
    escape();
    open();
    await settle(() => answers[0].reject(new WriteRejectedError("refused", { code: "invalid_target" })));
    expect(refusals()).toEqual(["first"]);
    expect(screen.queryByRole("alert")).toBeNull();

    occupied.cells = new Set(Array.from({ length: 162 }, (_, i) => `${i % 18},${Math.floor(i / 18)}`));
    fireEvent.change(title(), { target: { value: "third" } });
    await settle(() => {
      fireEvent.click(submit());
      escape();
    });
    expect(refusals().at(-1)).toBe("third");
  });

  it("does not send the focus to a cell when the dialog came from the `+`", async () => {
    open();
    cancel();
    await waitFor(() => expect(cell("4,3")).toHaveFocus());
    act(() => screen.getByRole("button", { name: "Node here" }).focus());
    act(() => useQuickCaptureStore.getState().toggleEntry(false));
    fireEvent.click(await screen.findByRole("menuitem", { name: kind === "Node" ? "프로젝트" : "할 일" }));
    await screen.findByRole("dialog");
    cancel();
    await act(() => new Promise((done) => setTimeout(done, 30)));
    expect(document.activeElement?.closest("[data-grid-cell]") ?? null).toBeNull();
  });
});

it("a move's question gives the focus back only when nothing else has it", async () => {
  const ask = (pending: object | null) => {
    move.pending = pending;
    rerender(<GridRuntime><Page /></GridRuntime>);
  };
  const settle = () => act(() => new Promise((done) => setTimeout(done, 20)));
  const question = { card: { id: "card", type: "bit" }, title: "Card", into: { id: "target", title: "Target" } };
  ask(question);
  ask(null);
  await settle();
  expect(cell("0,0")).toHaveFocus();
  ask(question);
  ask(null);
  const elsewhere = screen.getByRole("button", { name: "Bit here" });
  act(() => elsewhere.focus());
  await settle();
  expect(elsewhere).toHaveFocus();
});
