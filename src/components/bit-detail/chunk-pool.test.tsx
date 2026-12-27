import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { isRegisteredDragActive } from "@/hooks/use-escape-layers";
import { toastCopy } from "@/lib/copy/feedback";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { ENTER_SEQUENCE, pressEnter } from "@/lib/locale/ime-test-utils";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { Bit, Chunk } from "@/types";
import { ChunkPool } from "./chunk-pool";
import { ParentDueProvider } from "./parent-due";

/** What the account holds, by id. */
const there = vi.hoisted(() => ({ ids: [] as string[] }));
const actions = vi.hoisted(() => ({
  readChunks: vi.fn(async () => there.ids.map((id, order) => ({ id, order }))),
  readParents: vi.fn(async () => null),
  createChunk: vi.fn<(data: unknown, options?: unknown) => Promise<void>>(async () => undefined),
  updateChunk: vi.fn(async () => undefined),
  deleteChunk: vi.fn(async () => undefined),
  reorderChunks: vi.fn(async () => undefined),
}));
const toasts = vi.hoisted(() => ({ showToast: vi.fn(), showNamedToast: vi.fn(), showActionToast: vi.fn() }));

vi.mock("@/hooks/use-chunk-actions", () => ({ useChunkActions: () => actions }));
vi.mock("@/lib/feedback/toast", () => toasts);
vi.mock("@/hooks/use-card-counts", () => ({ useCardCounts: () => ({ nodes: new Map() }) }));

beforeAll(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

const step = (over: Partial<Chunk> = {}): Chunk => ({
  id: crypto.randomUUID(),
  title: "Chunk",
  description: "",
  time: null,
  timeAllDay: false,
  status: "incomplete",
  order: 0,
  parentId: "bit-1",
  ...over,
});
const three = [step({ id: "a", title: "One" }), step({ id: "b", title: "Two", order: 1 }), step({ id: "c", title: "Three", order: 2 })];
/** A task of its own for each test: what waits for its steps outlives the window. */
let bitId = "bit-1";
let count = 0;
beforeEach(() => {
  bitId = `bit-${(count += 1)}`;
});
const pool = (chunks: Chunk[]) => {
  there.ids = chunks.map(({ id }) => id);
  return (
    <ParentDueProvider project={null}>
      <ChunkPool chunks={chunks} pressOver={async () => {}} project={null} task={{ ...baseEntities.bit, id: bitId } as Bit} />
    </ParentDueProvider>
  );
};
const field = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Add step…" });
const type = (value: string) => fireEvent.change(field(), { target: { value } });
const enter = () => act(async () => void fireEvent.keyDown(field(), { key: "Enter" }));
const titles = () => [...document.querySelectorAll('[data-slot="step-list"] [data-slot="step-title"]')].map((title) => title.textContent);
const orders = () => actions.createChunk.mock.calls.map(([data]) => (data as { order: number }).order);

describe("the steps", () => {
  it("stand in the user's order, with a time or without", () => {
    render(pool([step({ title: "Timed", time: new Date(2026, 3, 10, 9, 0).getTime(), order: 1 }), step({ title: "Untimed" })]));
    expect(titles()).toEqual(["Untimed", "Timed"]);
  });

  it("count as a drag while one is dragged, so nothing opens over it", async () => {
    render(pool(three));
    const [handle] = screen.getAllByRole("button", { name: /Drag to reorder$/ });
    expect(isRegisteredDragActive()).toBe(false);
    fireEvent.keyDown(handle, { key: " ", code: "Space" });
    await waitFor(() => expect(isRegisteredDragActive()).toBe(true));
    fireEvent.keyDown(document, { key: "Escape", code: "Escape" });
    await waitFor(() => expect(isRegisteredDragActive()).toBe(false));
  });

  it("say that one is still there when its delete is refused (Task 232)", async () => {
    actions.deleteChunk.mockRejectedValueOnce(new Error("refused"));
    render(pool(three));
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Delete 'Two'" })));
    expect(toasts.showToast).toHaveBeenCalledWith(toastCopy.stepDeleteFailed, "Two");
    expect(screen.getByRole("button", { name: "Delete 'Two'" })).not.toBeDisabled();
  });

  it.each([
    ["the next one's title", ["a", "c"], "Three"],
    ["the field, after the last", ["a"], null],
  ])("pass the focus of one that went away on to %s", (_to, left, title) => {
    const { rerender } = render(pool(three));
    act(() => screen.getByRole("button", { name: "Delete 'Two'" }).focus());
    rerender(pool(three.filter(({ id }) => left.includes(id))));
    expect(document.activeElement).toBe(title === null ? field() : screen.getByText(title).parentElement);
  });

  it("leave the focus where the user has moved it meanwhile", () => {
    const { rerender } = render(pool(three));
    act(() => screen.getByRole("button", { name: "Delete 'Two'" }).focus());
    act(() => field().focus());
    type("Next");
    rerender(pool([three[0], three[2]]));
    expect(field()).toHaveFocus();
    expect(field()).toHaveValue("Next");
  });
});

describe("a step's delete without an answer", () => {
  const unknown = (kept: boolean | null) => new WriteOutcomeUnknownError(kept);
  const missing = new WriteRejectedError("gone", { code: "not_found" } as never);
  const unsent = new Error("The write timed out before it was sent");
  const button = () => screen.getByRole("button", { name: "Delete 'Two'" });
  const remove = async (error: Error) => {
    actions.deleteChunk.mockRejectedValueOnce(error);
    await act(async () => void fireEvent.click(button()));
  };
  const long = "x".repeat(201);
  /** Leaves an over-long title in the step's field. */
  const typeLong = async (text = long) => {
    if (screen.queryByRole("textbox", { name: "Title" }) === null) fireEvent.click(screen.getByText("Two"));
    const title = screen.getByRole("textbox", { name: "Title" });
    fireEvent.change(title, { target: { value: text } });
    await act(async () => title.blur());
  };
  const goes = (rerender: (ui: React.ReactElement) => void) => rerender(pool([three[0], three[2]]));
  const toastCount = () => toasts.showToast.mock.calls.length + toasts.showNamedToast.mock.calls.length + toasts.showActionToast.mock.calls.length;

  it.each([
    ["it is gone", unknown(true)],
    ["the server does not find it", missing],
    ["that is not known", unknown(null)],
  ])("says nothing when %s, nor of the title typed in it as it goes", async (_what, error) => {
    const { rerender } = render(pool(three));
    await typeLong();
    await remove(error);
    goes(rerender);
    expect(toastCount()).toBe(0);
  });

  it("says nothing of a title typed while the delete is on its way", async () => {
    let answer!: () => void;
    actions.deleteChunk.mockReturnValueOnce(new Promise((resolve) => (answer = () => resolve(undefined))));
    const { rerender } = render(pool(three));
    await act(async () => void fireEvent.click(button()));
    await typeLong();
    await act(async () => answer());
    goes(rerender);
    expect(toastCount()).toBe(0);
  });

  it("says once that it is still there when the account has it", async () => {
    render(pool(three));
    await remove(unknown(false));
    expect(toasts.showToast).toHaveBeenCalledExactlyOnceWith(toastCopy.stepDeleteFailed, "Two");
  });

  it("leaves the step usable while it is not known, and a title typed after it counts again", async () => {
    const { rerender } = render(pool(three));
    await remove(unknown(null));
    expect(button()).not.toHaveAttribute("aria-disabled");
    await typeLong();
    goes(rerender);
    expect(toastCount()).toBe(1);
  });

  it.each([
    ["was never sent", unsent],
    ["is made offline", new WriteOfflineError()],
  ])("stays unknown when a second press %s, also in a window opened again", async (_what, second) => {
    const { unmount } = render(pool(three));
    await remove(unknown(null));
    unmount();
    const { rerender } = render(pool(three));
    await typeLong();
    await remove(second);
    goes(rerender);
    expect(toastCount()).toBe(0);
  });

  it("says nothing of a title typed while the second one is on its way", async () => {
    const { rerender } = render(pool(three));
    await remove(unknown(null));
    let answer!: () => void;
    actions.deleteChunk.mockReturnValueOnce(new Promise((resolve) => (answer = () => resolve(undefined))));
    await act(async () => void fireEvent.click(button()));
    await typeLong();
    await act(async () => answer());
    goes(rerender);
    expect(toastCount()).toBe(0);
  });

  it("is over with a verdict: a refusal after it says that the step is there", async () => {
    render(pool(three));
    await remove(unknown(null));
    await remove(unknown(false));
    await remove(unsent);
    expect(toasts.showToast).toHaveBeenCalledTimes(2);
  });
});

describe("the field for a new step", () => {
  it("is there without steps too, and adds one after the other with the focus in it", async () => {
    render(pool([]));
    act(() => field().focus());
    for (const title of ["하나", " 둘 ", "셋"]) {
      type(title);
      await enter();
      expect(field()).toHaveValue("");
      expect(field()).toHaveFocus();
    }
    expect(actions.createChunk).toHaveBeenCalledTimes(3);
    expect(actions.createChunk).toHaveBeenNthCalledWith(
      2,
      { title: "둘", description: "", time: null, timeAllDay: false, order: 1, parentId: bitId },
      expect.objectContaining({ report: false }),
    );
  });

  it("puts a step after the last one, also after a delete and beside others on their way", async () => {
    actions.createChunk.mockImplementation(() => new Promise(() => undefined));
    render(pool([step({ order: 1 }), step({ order: 2 })]));
    for (const title of ["x", "y"]) {
      type(title);
      await enter();
    }
    expect(orders()).toEqual([3, 4]);
    actions.createChunk.mockImplementation(async () => undefined);
  });

  it.each([ENTER_SEQUENCE])("adds nothing on an Enter that ends a syllable", async (...sequence) => {
    render(pool([]));
    type("한글 단계");
    for (const kind of sequence) {
      await act(async () => void pressEnter(field(), kind));
      expect(actions.createChunk).toHaveBeenCalledTimes(kind === "plain" ? 1 : 0);
    }
  });

  it("adds nothing when it is left, held, empty or over the limit, and keeps the text", async () => {
    render(pool([]));
    act(() => field().focus());
    type("Half");
    await act(async () => void field().blur());
    fireEvent.keyDown(field(), { key: "Enter", repeat: true });
    expect(field()).toHaveValue("Half");
    type("  ");
    await enter();
    type("가".repeat(201));
    await enter();
    expect(field()).toHaveValue("가".repeat(201));
    expect(screen.getByRole("status")).toHaveTextContent("200");
    expect(actions.createChunk).not.toHaveBeenCalled();
  });

  it("drops its text on Esc and keeps the focus; empty, or ending a syllable, it leaves the key alone", () => {
    render(pool([]));
    act(() => field().focus());
    type("Half");
    expect(fireEvent.keyDown(field(), { key: "Escape", isComposing: true, keyCode: 229 })).toBe(true);
    expect(field()).toHaveValue("Half");
    expect(fireEvent.keyDown(field(), { key: "Escape" })).toBe(false);
    expect(field()).toHaveValue("");
    expect(field()).toHaveFocus();
    expect(fireEvent.keyDown(field(), { key: "Escape" })).toBe(true);
  });

  const refusal = (code: string, table?: string) => new WriteRejectedError("rejected", { code, table } as never);

  it("gets a refused text back, and a toast names it", async () => {
    actions.createChunk.mockRejectedValueOnce(refusal("rejected"));
    render(pool([]));
    type("Refused");
    await enter();
    expect(field()).toHaveValue("Refused");
    expect(toasts.showNamedToast).toHaveBeenCalledExactlyOnceWith("ko", expect.objectContaining({ key: "create-failed" }), "Refused");
  });

  it("loses no step that the connection takes back: one returns to the field, a toast names each other", async () => {
    const refusals: ((error: Error) => void)[] = [];
    actions.createChunk.mockImplementation(() => new Promise((_resolve, reject) => refusals.push(reject)));
    const { unmount } = render(pool([]));
    for (const title of ["하나", "둘", "셋"]) {
      type(title);
      await enter();
    }
    await act(async () => refusals.slice(0, 2).forEach((refuse) => refuse(new WriteOfflineError())));
    expect(field()).toHaveValue("하나");
    unmount();
    await act(async () => refusals[2](new WriteOfflineError()));
    expect(toasts.showNamedToast.mock.calls.map((call) => call[2])).toEqual(["둘", "셋"]);
    actions.createChunk.mockImplementation(async () => undefined);
  });

  it("does not put a refused text over the next one", async () => {
    let refuse!: (error: Error) => void;
    actions.createChunk.mockReturnValueOnce(new Promise((_resolve, reject) => (refuse = reject)));
    render(pool([]));
    type("Refused");
    await enter();
    type("Next");
    await act(async () => refuse(refusal("rejected")));
    expect(field()).toHaveValue("Next");
    expect(toasts.showNamedToast).toHaveBeenCalledOnce();
  });

  it("says so when the steps are full", async () => {
    actions.createChunk.mockRejectedValueOnce(refusal("account_limit", "chunks"));
    render(pool([]));
    type("Too many");
    await enter();
    expect(toasts.showNamedToast).toHaveBeenCalledExactlyOnceWith("ko", expect.objectContaining({ key: "create-limit" }), "Too many", "step");
  });

  it.each([
    [null, "", 1],
    [true, "", 0],
    [false, "Lost", 0],
  ])("does not offer an unknown outcome again unless nothing was made (kept: %s)", async (kept, text, unsettled) => {
    actions.createChunk.mockRejectedValueOnce(new WriteOutcomeUnknownError(kept));
    render(pool([]));
    type("Lost");
    await enter();
    expect(field()).toHaveValue(text);
    expect(toasts.showActionToast).toHaveBeenCalledTimes(unsettled);
  });
});

describe("a new order", () => {
  /** Moves the first step one place down by key; jsdom has no layout, so each row is given its box. */
  async function moveFirstDown() {
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      const row = this.closest("[data-step-row]");
      const index = [...document.querySelectorAll("[data-step-row]")].indexOf(row as Element);
      return index === -1 ? new DOMRect(0, 0, 300, 40) : new DOMRect(0, index * 40, 300, 40);
    });
    const key = (target: Element | Document, code: string) =>
      act(async () => {
        fireEvent.keyDown(target, { key: code === "Space" ? " " : code, code });
        await new Promise((resolve) => setTimeout(resolve, 30));
      });
    const [handle] = screen.getAllByRole("button", { name: /Drag to reorder$/ });
    act(() => handle.focus());
    await key(handle, "Space");
    await key(document, "ArrowDown");
    await key(document, "Space");
  }

  it("is sent as one write and spoken by title and place", async () => {
    render(pool(three));
    await moveFirstDown();
    expect(actions.reorderChunks).toHaveBeenCalledExactlyOnceWith(bitId, ["b", "a", "c"]);
    expect(document.querySelector('[aria-live="assertive"]')).toHaveTextContent("'One' dropped at position 2");
  });

  it("waits for a step on its way, shows meanwhile, and names only the steps there are", async () => {
    let refuse!: (error: Error) => void;
    actions.createChunk.mockReturnValueOnce(new Promise((_resolve, reject) => (refuse = reject)));
    const { rerender } = render(pool(three));
    type("New");
    await enter();
    rerender(pool([...three, step({ id: "new", title: "New", order: 3 })]));
    await moveFirstDown();
    expect(actions.reorderChunks).not.toHaveBeenCalled();
    expect(titles()).toEqual(["Two", "One", "Three", "New"]);
    // The account knows of the refusal before the list is drawn again.
    there.ids = three.map(({ id }) => id);
    await act(async () => refuse(new WriteRejectedError("rejected", { code: "rejected" } as never)));
    expect(actions.reorderChunks).toHaveBeenCalledExactlyOnceWith(bitId, ["b", "a", "c"]);
  });

  it("holds a new step and a delete back until its answer, since the server refuses an order without them", async () => {
    let answer!: () => void;
    actions.reorderChunks.mockReturnValueOnce(new Promise((resolve) => (answer = () => resolve(undefined))));
    render(pool(three));
    await moveFirstDown();
    const viewport = document.querySelector('[data-slot="scroll-viewport"]')!;
    Object.defineProperty(viewport, "scrollHeight", { value: 900 });
    type("New");
    await enter();
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Delete 'Three'" })));
    expect(actions.createChunk).not.toHaveBeenCalled();
    expect(actions.deleteChunk).not.toHaveBeenCalled();
    // It is in the list meanwhile, since its text is out of the field.
    expect(titles()).toEqual(["Two", "One", "Three", "New"]);
    expect(viewport.scrollTop).toBe(900);
    await act(async () => answer());
    expect(titles()).not.toContain("New");
    expect(actions.createChunk).toHaveBeenCalledOnce();
    expect(actions.deleteChunk).toHaveBeenCalledExactlyOnceWith("c");
  });

  it.each([
    ["at its end", 500, 900],
    ["scrolled away", 40, 40],
  ])("moves the list for a step that takes its place only when the user is still there (%s)", async (_where, scrollTop, after) => {
    let answer!: () => void;
    actions.reorderChunks.mockReturnValueOnce(new Promise((resolve) => (answer = () => resolve(undefined))));
    const { rerender } = render(pool(three));
    await moveFirstDown();
    const viewport = document.querySelector('[data-slot="scroll-viewport"]')!;
    Object.defineProperty(viewport, "scrollHeight", { value: 900 });
    Object.defineProperty(viewport, "clientHeight", { value: 400 });
    type("New");
    await enter();
    expect(viewport.scrollTop).toBe(900);
    viewport.scrollTop = scrollTop;
    await act(async () => answer());
    rerender(pool([...three, step({ id: "new", title: "New", order: 3 })]));
    expect(viewport.scrollTop).toBe(after);
  });
});
