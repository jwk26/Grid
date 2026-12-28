import { WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { getConnectionMonitor } from "@/lib/db/connection";
import { toastCopy } from "@/lib/copy/feedback";
import { markReported } from "@/lib/db/write-failure";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { startOfToday } from "date-fns";
import type { ComponentPropsWithoutRef, PropsWithChildren } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ENTER_SEQUENCE, pressEnter } from "@/lib/locale/ime-test-utils";
import { promoteBit } from "@/hooks/use-promote-bit";
import { isWindowFocusWanted, takeWindowFocus, wantWindowFocus } from "@/lib/bit-window-focus";
import { wantGridAfterWindow } from "@/lib/grid-stop";
import { lastCell } from "@/stores/grid-focus-store";
import type { Bit, Chunk, Node } from "@/types";

const closeMock = vi.hoisted(() => vi.fn());
const showToastMock = vi.hoisted(() => vi.fn());
vi.mock("@/lib/feedback/toast", () => ({ showToast: showToastMock, showToastIn: showToastMock, showNamedToast: showToastMock, showActionToast: showToastMock }));
const useBitDetailMock = vi.hoisted(() => vi.fn());
const updateBitMock = vi.hoisted(() => vi.fn(async () => undefined));
/** The project as the store has it when a refusal is read. */
const readParentMock = vi.hoisted(() => vi.fn(async (): Promise<object | null> => null));
const updateNodeMock = vi.hoisted(() => vi.fn(async () => undefined));
const moveToTrashMock = vi.hoisted(() => vi.fn(async () => undefined));
const updateChunkMock = vi.hoisted(() => vi.fn(async () => undefined));
const promoteBitToNodeMock = vi.hoisted(() => vi.fn(async () => undefined));

type DivProps = PropsWithChildren<ComponentPropsWithoutRef<"div">>;

function MockFragment({ children }: PropsWithChildren) {
  return <>{children}</>;
}

function MockDiv({ children, ...props }: DivProps) {
  return <div {...props}>{children}</div>;
}

vi.mock("motion/react", () => ({
  AnimatePresence: MockFragment,
  useReducedMotion: () => false,
  motion: {
    div: MockDiv,
  },
}));

/** Outside a drawing. */
const readNow = useBitDetailMock;
vi.mock("@/hooks/use-bit-detail", () => ({
  useBitDetail: useBitDetailMock,
}));

vi.mock("@/hooks/use-bit-detail-actions", () => ({
  useBitDetailActions: () => ({
    updateBit: updateBitMock,
    readParent: readParentMock,
    readTask: async () => null,
    readTaskAgain: async () => {
      const { bit, chunks, parentNode } = readNow();
      return { error: null, task: { bit, steps: chunks, project: parentNode }, place: {}, isRedated: false };
    },
    updateNode: updateNodeMock,
    moveToTrash: moveToTrashMock,
  }),
}));

vi.mock("@/hooks/use-chunk-actions", () => ({ useChunkActions: () => ({ updateChunk: updateChunkMock, readChunks: async () => [], readParents: async () => null }) }));

vi.mock("@/lib/db/datastore", () => ({
  getDataStore: async () => ({ promoteBitToNode: promoteBitToNodeMock }),
}));

// A question that comes takes the keys for half a second, in the next test too.
vi.mock("@/lib/launcher-open", async (original) => ({ ...(await original<object>()), dropUnseenAnswers: () => {} }));

vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });

vi.mock("@/components/ui/calendar", () => ({
  Calendar: ({
    onSelect,
  }: {
    onSelect?: (date: Date | undefined) => void;
  }) => (
    <button onClick={() => onSelect?.(new Date(2026, 3, 13))} type="button">
      Choose April 13
    </button>
  ),
}));


const { BitDetailPopup } = await import("@/components/bit-detail/bit-detail-popup");

/** The date's list, and from it the calendar, whose one day is April 13. */
function chooseDay(name: "오늘" | "April 13") {
  fireEvent.click(document.querySelector('[data-slot="deadline-pill"]')!);
  if (name === "오늘") return void fireEvent.click(screen.getByRole("menuitemradio", { name: /^오늘/ }));
  fireEvent.click(screen.getByRole("menuitem", { name: "달력에서 고르기…" }));
  fireEvent.click(screen.getByRole("button", { name: "Choose April 13" }));
}

function createBit(overrides: Partial<Bit> = {}): Bit {
  return {
    id: overrides.id ?? "bit-1",
    title: overrides.title ?? "Refine detail surface",
    description: overrides.description ?? "",
    icon: overrides.icon ?? "Box",
    deadline: overrides.deadline ?? null,
    deadlineAllDay: overrides.deadlineAllDay ?? false,
    priority: overrides.priority ?? null,
    status: overrides.status ?? "active",
    mtime: overrides.mtime ?? Date.now(),
    createdAt: overrides.createdAt ?? Date.now(),
    parentId: overrides.parentId ?? "node-1",
    x: overrides.x ?? 0,
    y: overrides.y ?? 0,
    deletedAt: overrides.deletedAt ?? null,
    archivedAt: overrides.archivedAt ?? null,
    version: overrides.version ?? 1,
    pastDeadlineDismissed: overrides.pastDeadlineDismissed ?? false,
  };
}

function createChunk(overrides: Partial<Chunk> = {}): Chunk {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    title: overrides.title ?? "Chunk",
    description: overrides.description ?? "",
    time: overrides.time ?? null,
    timeAllDay: overrides.timeAllDay ?? false,
    status: overrides.status ?? "incomplete",
    order: overrides.order ?? 0,
    parentId: overrides.parentId ?? "bit-1",
  };
}

function createNode(overrides: Partial<Node> = {}): Node {
  return {
    id: overrides.id ?? "node-1",
    title: overrides.title ?? "Parent node",
    color: overrides.color ?? "hsl(221, 83%, 53%)",
    icon: overrides.icon ?? "Folder",
    deadline: overrides.deadline ?? null,
    deadlineAllDay: overrides.deadlineAllDay ?? false,
    mtime: overrides.mtime ?? Date.now(),
    createdAt: overrides.createdAt ?? Date.now(),
    parentId: overrides.parentId ?? null,
    level: overrides.level ?? 0,
    x: overrides.x ?? 0,
    y: overrides.y ?? 0,
    deletedAt: overrides.deletedAt ?? null,
    archivedAt: overrides.archivedAt ?? null,
    systemRole: overrides.systemRole ?? null,
    hiddenFromGrid: overrides.hiddenFromGrid ?? false,
    version: overrides.version ?? 1,
    pastDeadlineDismissed: overrides.pastDeadlineDismissed ?? false,
    favoriteOrder: null,
  };
}

function mockBitDetail(bit: Bit | null, chunks: Chunk[] = [], parentNode: Node | null = null) {
  useBitDetailMock.mockReturnValue({
    bit,
    chunks,
    parentNode,
    isOpen: true,
    close: closeMock,
  });
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.useRealTimers();
});

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 3, 10, 9, 0));
});

/** The title's field, opened by a press when it is at rest. */
function title(): HTMLTextAreaElement {
  const head = document.querySelector('[data-slot="task-title-row"]')!;
  const rest = head.querySelector('[data-slot="title-rest"]');
  if (rest) fireEvent.click(rest);
  return head.querySelector("textarea")!;
}
/** What the title shows, at rest or in its field. */
const shownTitle = () => {
  const head = document.querySelector('[data-slot="task-title-row"]')!;
  return head.querySelector("textarea")?.value ?? head.querySelector('[data-slot="title-rest"]')?.textContent;
};
/** Leaves a field as a press elsewhere does. */
const leave = async (field: HTMLElement) => {
  act(() => field.focus());
  await act(async () => field.blur());
};

describe("BitDetailPopup", () => {
  const more = () => screen.getByRole("button", { name: "더 보기", hidden: true });
  const openMenu = () => fireEvent.pointerDown(more(), { button: 0, ctrlKey: false, pointerType: "mouse" });
  const row = (name: RegExp) => screen.getByRole("menuitem", { name });
  const promoteRow = () => row(/^프로젝트로 올리기/);
  const trashRow = () => row(/^휴지통으로 이동/);
  const reason = () => document.querySelector('[data-part="reason"]')?.textContent;

  describe("the window's …", () => {
    it("does not hand an open deadline question on to the next window", async () => {
      mockBitDetail(createBit(), [], createNode({ level: 1, deadline: 1 }));
      const { rerender } = render(<BitDetailPopup />);
      chooseDay("오늘");
      await act(async () => {});
      expect(screen.getByRole("alertdialog")).toBeInTheDocument();
      useBitDetailMock.mockReturnValue({ bit: null, chunks: [], parentNode: null, isOpen: true, unavailable: false, close: closeMock });
      rerender(<BitDetailPopup />);
      expect(screen.queryByRole("alertdialog")).toBeNull();
    });

    it.each([
      ["refused", new WriteRejectedError("rejected", { code: "rejected" }), true],
      ["unknown and not kept", new WriteOutcomeUnknownError(false), true],
      ["unknown", new WriteOutcomeUnknownError(null), false],
    ])("keeps a step's title in its field when its save is %s", async (_name, error, stays) => {
      mockBitDetail(createBit(), [createChunk({ title: "Step one" })], createNode({ level: 1 }));
      updateChunkMock.mockRejectedValueOnce(markReported(error));
      render(<BitDetailPopup />);
      fireEvent.click(screen.getByText("Step one"));
      const field = screen.getByDisplayValue("Step one");
      fireEvent.change(field, { target: { value: "Typed" } });
      await leave(field);
      expect(screen.queryByDisplayValue("Typed") !== null).toBe(stays);
    });

    it("does not stay open for the next Bit when its window went away", () => {
      mockBitDetail(createBit(), [], createNode({ level: 1 }));
      const { rerender } = render(<BitDetailPopup />);
      openMenu();
      expect(screen.getByRole("menu")).toBeInTheDocument();
      useBitDetailMock.mockReturnValue({ bit: null, chunks: [], parentNode: null, isOpen: false, unavailable: false, close: closeMock });
      rerender(<BitDetailPopup />);
      mockBitDetail(createBit({ id: "other" }), [], createNode({ level: 1 }));
      rerender(<BitDetailPopup />);
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.queryByRole("menu")).toBeNull();
    });

    it.each([[[createChunk()]], [[]]])("is not there for an Inbox-parented Scratch (H21)", (chunks) => {
      mockBitDetail(createBit({ parentId: "inbox-node" }), chunks, createNode({ id: "inbox-node", systemRole: "inbox", level: 0 }));
      render(<BitDetailPopup />);
      expect(screen.queryByRole("button", { name: "더 보기" })).not.toBeInTheDocument();
    });

    it("waits for the parent, which says what the Bit is", () => {
      mockBitDetail(createBit({ parentId: "unresolved-parent" }), [createChunk()]);
      render(<BitDetailPopup />);
      expect(screen.queryByRole("button", { name: "더 보기" })).not.toBeInTheDocument();
    });

    it.each([
      [0, "a"],
      [1, "x".repeat(100)],
    ])("holds Promote and Move to Trash, in the device language (level %i)", (level, title) => {
      mockBitDetail(createBit({ title }), [], createNode({ level }));
      render(<BitDetailPopup />);
      openMenu();
      expect(screen.getAllByRole("menuitem")).toEqual([promoteRow(), trashRow()]);
      expect(promoteRow()).not.toHaveAttribute("aria-disabled");
      expect(trashRow()).toHaveAttribute("data-variant", "danger");
      expect(screen.getAllByRole("separator")).toHaveLength(1);
    });

    it.each([
      ["a title over the limit", "x".repeat(101), 1, "제목을 100자 이하로 줄여 주세요"],
      ["a level 2 parent", "a", 2, "이미 가장 깊은 층이에요"],
    ])("dims Promote with its reason for %s, and runs nothing", async (_case, title, level, why) => {
      mockBitDetail(createBit({ title }), [], createNode({ level }));
      render(<BitDetailPopup />);
      openMenu();
      expect(promoteRow()).toHaveAttribute("aria-disabled", "true");
      expect(reason()).toBe(why);
      await act(async () => void fireEvent.click(promoteRow()));
      expect(promoteBitToNodeMock).not.toHaveBeenCalled();
    });
  });

  it("renders nothing for an unavailable Bit (ST31)", () => {
    useBitDetailMock.mockReturnValue({
      bit: null,
      chunks: [],
      parentNode: null,
      isOpen: true,
      unavailable: true,
      close: closeMock,
    });

    render(<BitDetailPopup />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows the saved text when the same Bit is opened again, not what was typed before", () => {
    mockBitDetail(createBit({ title: "Saved" }), [], createNode({ level: 1 }));
    const { rerender } = render(<BitDetailPopup />);
        fireEvent.change(title(), { target: { value: "Typed, then rolled back" } });

    useBitDetailMock.mockReturnValue({ bit: null, chunks: [], parentNode: null, isOpen: false, unavailable: false, close: closeMock });
    rerender(<BitDetailPopup />);
    mockBitDetail(createBit({ title: "Saved" }), [], createNode({ level: 1 }));
    rerender(<BitDetailPopup />);

    expect(title().value).toBe("Saved");
  });

  it("keeps what is typed while the same Bit's other fields change", () => {
    mockBitDetail(createBit({ title: "Saved" }), [], createNode({ level: 1 }));
    const { rerender } = render(<BitDetailPopup />);
    fireEvent.change(title(), { target: { value: "Typing" } });
    mockBitDetail(createBit({ title: "Saved", priority: "high" }), [], createNode({ level: 1 }));
    rerender(<BitDetailPopup />);
    expect(title().value).toBe("Typing");
  });

  it("closes at once on Move to trash, before the server answers (Task 231)", async () => {
    mockBitDetail(createBit(), [], createNode({ level: 1 }));
    moveToTrashMock.mockImplementationOnce(() => new Promise<undefined>(() => undefined));
    closeMock.mockClear();

    render(<BitDetailPopup />);
    openMenu();
    fireEvent.click(trashRow());

    expect(closeMock).toHaveBeenCalledTimes(1);
  });

  it("stays open on Move to trash while offline: the gate stops the write, nothing changes", async () => {
    mockBitDetail(createBit(), [], createNode({ level: 1 }));
    closeMock.mockClear();
    getConnectionMonitor().setForced("offline");
    try {
      render(<BitDetailPopup />);
      openMenu();
    fireEvent.click(trashRow());
      await act(async () => {});
      expect(moveToTrashMock).toHaveBeenCalled();
      expect(closeMock).not.toHaveBeenCalled();
    } finally {
      getConnectionMonitor().setForced(null);
    }
  });

  it("Promote to Node waits for the answer: busy at once, the loader after 300 ms (group 3)", async () => {
    vi.useFakeTimers();
    try {
      mockBitDetail(createBit(), [createChunk()], createNode({ level: 1 }));
      let release!: () => void;
      promoteBitToNodeMock.mockImplementationOnce(
        () => new Promise<undefined>((resolve) => {
          release = () => resolve(undefined);
        }),
      );
      closeMock.mockClear();

      render(<BitDetailPopup />);
      openMenu();
      await act(async () => {
        fireEvent.click(promoteRow());
      });

      const trigger = more();
      expect(trigger).toHaveAttribute("aria-busy", "true");
      expect(closeMock).not.toHaveBeenCalled();
      expect(within(trigger).queryByRole("img")).not.toBeInTheDocument();

      await act(async () => {
        vi.advanceTimersByTime(300);
      });
      expect(within(trigger).getByRole("img", { name: "Promoting…" })).toBeInTheDocument();

      await act(async () => {
        release();
      });
      // The window goes with its Bit, never by itself: by now it may show another one.
      expect(trigger).not.toHaveAttribute("aria-disabled");
      expect(closeMock).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("says the Bit is still a Bit when its promotion is refused, and stays open (Task 232)", async () => {
    mockBitDetail(createBit({ title: "Plan" }), [createChunk()], createNode({ level: 1 }));
    promoteBitToNodeMock.mockRejectedValueOnce(new Error("refused"));
    closeMock.mockClear();
    showToastMock.mockClear();

    render(<BitDetailPopup />);
    openMenu();
    await act(async () => {
      fireEvent.click(promoteRow());
    });

    expect(showToastMock).toHaveBeenCalledWith("ko", expect.objectContaining({ key: "promote-failed" }), "Plan");
    expect(closeMock).not.toHaveBeenCalled();
  });

  it("shows a promotion that the Bit's card started as busy, and does not send it again", async () => {
    const bit = createBit();
    mockBitDetail(bit, [createChunk()], createNode({ level: 1 }));
    let release!: () => void;
    promoteBitToNodeMock.mockClear();
    promoteBitToNodeMock.mockImplementationOnce(() => new Promise<undefined>((resolve) => (release = () => resolve(undefined))));
    render(<BitDetailPopup />);

    let promoted!: Promise<boolean>;
    await act(async () => void (promoted = promoteBit(bit)));
    // Busy, but still where the focus can be; it opens no menu.
    expect(more()).toBeEnabled();
    expect(more()).toHaveAttribute("aria-disabled", "true");
    openMenu();
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.keyDown(more(), { key: "Enter" });
    expect(screen.queryByRole("menu")).toBeNull();
    await act(async () => {
      release();
      await promoted;
    });
    expect(promoteBitToNodeMock).toHaveBeenCalledOnce();
    openMenu();
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  describe("opened by `Enter` on its card", () => {
    const isFocused = () => document.activeElement !== null && document.activeElement === screen.queryByRole("dialog");

    it.each([true, false])("takes the focus once the Bit is read (asked for: %s)", (isAsked) => {
      const bit = createBit();
      if (isAsked) wantWindowFocus(bit.id, "window");
      mockBitDetail(null, [], null);
      const view = render(<BitDetailPopup />);
      mockBitDetail(bit, [], createNode({}));
      view.rerender(<BitDetailPopup />);
      expect(isFocused()).toBe(true);
    });

    it.each([true, false])("gives the focus back to what had it when the window closes (asked for: %s)", (isAsked) => {
      const bit = createBit();
      const popup = () => (
        <>
          <button type="button">card</button>
          <BitDetailPopup />
        </>
      );
      mockBitDetail(null, [], null);
      const { rerender } = render(popup());
      screen.getByRole("button", { name: "card" }).focus();
      if (isAsked) wantWindowFocus(bit.id, "window");
      mockBitDetail(bit, [], createNode({}));
      rerender(popup());
      expect(isFocused()).toBe(true);
      // Pressed inside meanwhile, then on nothing.
      act(() => screen.getByRole("button", { name: "날짜" }).focus());
      act(() => (document.activeElement as HTMLElement).blur());
      useBitDetailMock.mockReturnValue({ bit: null, chunks: [], parentNode: null, isOpen: false, close: closeMock });
      rerender(popup());
      expect(screen.getByRole("button", { name: "card" })).toHaveFocus();
    });

    it("makes the task's cell its Grid's stop when nothing opened it", () => {
      mockBitDetail(createBit({ parentId: "of-the-address", x: 4, y: 3 }), [], createNode({}));
      render(<BitDetailPopup />);
      expect(lastCell("of-the-address")).toMatchObject({ x: 4, y: 3 });
    });

    it("leaves no wish behind for a task that is not available, and gives the focus back (Phase 64 mi-8)", () => {
      const page = () => (<><button type="button">card</button><BitDetailPopup /></>);
      mockBitDetail(null, [], null);
      const { rerender } = render(page());
      screen.getByRole("button", { name: "card" }).focus();
      wantWindowFocus("bit-1", "window");
      (document.activeElement as HTMLElement).blur();
      useBitDetailMock.mockReturnValue({ bit: createBit({ deletedAt: 1 }), chunks: [], parentNode: null, isOpen: true, unavailable: true, close: closeMock });
      rerender(page());
      expect(isWindowFocusWanted()).toBe(false);
      expect(screen.getByRole("button", { name: "card" })).toHaveFocus();
    });

    it("takes the focus itself when it was opened by Enter, and gives it to the Grid's stop when the card is gone", () => {
      const bit = createBit();
      const page = (card: boolean) => (
        <>
          {card ? <button type="button">card</button> : <div data-grid-stop="" data-testid="cell" tabIndex={0} />}
          <BitDetailPopup />
        </>
      );
      mockBitDetail(null, [], null);
      const { rerender } = render(page(true));
      screen.getByRole("button", { name: "card" }).focus();
      wantWindowFocus(bit.id, "window");
      mockBitDetail(bit, [], createNode({}));
      rerender(page(true));
      expect(screen.getByRole("dialog")).toHaveFocus();
      useBitDetailMock.mockReturnValue({ bit: null, chunks: [], parentNode: null, isOpen: false, close: closeMock });
      rerender(page(false));
      expect(screen.getByTestId("cell")).toHaveFocus();
    });

    it("keeps the focus from what the page behind does with it, but not from a layer over it or a toast", () => {
      const page = () => (
        <>
          <input aria-label="behind" />
          <div role="menu"><button type="button">row</button></div>
          <div data-sonner-toaster=""><button type="button">undo</button></div>
          <div data-surface="window" role="dialog"><button type="button">launcher</button></div>
          <div data-slot="item-window" role="dialog"><button type="button">create</button></div>
          <BitDetailPopup />
        </>
      );
      mockBitDetail(createBit(), [], createNode({}));
      render(page());
      const today = screen.getByRole("button", { name: "날짜" });
      act(() => today.focus());
      act(() => screen.getByLabelText("behind").focus());
      expect(today).toHaveFocus();
      for (const name of ["row", "undo", "launcher", "create"]) {
        act(() => screen.getByRole("button", { name }).focus());
        expect(screen.getByRole("button", { name })).toHaveFocus();
      }
    });

    it("keeps Tab inside, both ways, and takes it in from nothing", () => {
      mockBitDetail(createBit(), [], createNode({}));
      render(<BitDetailPopup />);
      const tab = (shiftKey = false) => fireEvent.keyDown(document.activeElement!, { key: "Tab", shiftKey });
      const first = document.querySelector('[data-slot="title-rest"]');
      const last = screen.getByRole("textbox", { name: "단계 추가…" });
      tab();
      expect(first).toHaveFocus();
      tab(true);
      expect(last).toHaveFocus();
      tab();
      expect(first).toHaveFocus();
      // In between it is the browser's.
      expect(tab()).toBe(true);
      act(() => (document.activeElement as HTMLElement).blur());
      tab(true);
      expect(last).toHaveFocus();
    });

    it("forgets the wish for another Bit", () => {
      wantWindowFocus("wanted", "window");
      mockBitDetail(createBit({ id: "other" }), [], createNode({}));
      render(<BitDetailPopup />);
      expect(takeWindowFocus("wanted")).toBeNull();
    });
  });

  describe("opened from the launcher", () => {
    const step = { ...createChunk({ id: "s1", title: "First" }) };

    it("focuses the step that was found, or the window when that step is gone", () => {
      const bit = createBit();
      mockBitDetail(bit, [step], createNode({}));
      wantWindowFocus(bit.id, { stepId: "s1" });
      const { unmount } = render(<BitDetailPopup />);
      expect(document.activeElement).toHaveAttribute("data-step-id", "s1");
      unmount();
      wantWindowFocus(bit.id, { stepId: "gone" });
      render(<BitDetailPopup />);
      expect(screen.getByRole("dialog")).toHaveFocus();
    });

    it("takes the focus again while it is open, and leaves no wish behind", () => {
      const bit = createBit();
      mockBitDetail(bit, [step], createNode({}));
      render(<BitDetailPopup />);
      wantWindowFocus(bit.id, "window");
      expect(screen.getByRole("dialog")).toHaveFocus();
      wantWindowFocus(bit.id, { stepId: "s1" });
      expect(document.activeElement).toHaveAttribute("data-step-id", "s1");
      expect(takeWindowFocus(bit.id)).toBeNull();
    });

    it("gives the focus to the Grid when it closes for the project under it, however it was opened", () => {
      const page = () => (<><div data-grid-stop="" data-testid="cell" tabIndex={0} /><BitDetailPopup /></>);
      mockBitDetail(createBit(), [], createNode({}));
      const { rerender } = render(page());
      wantGridAfterWindow();
      useBitDetailMock.mockReturnValue({ bit: null, chunks: [], parentNode: null, isOpen: false, close: closeMock });
      rerender(page());
      expect(screen.getByTestId("cell")).toHaveFocus();
    });

    it("does not give the focus back when another window is on its way", () => {
      const page = () => (<><button type="button">card</button><BitDetailPopup /></>);
      mockBitDetail(null, [], null);
      const { rerender } = render(page());
      screen.getByRole("button", { name: "card" }).focus();
      wantWindowFocus("first", "window");
      mockBitDetail(createBit({ id: "first" }), [], createNode({}));
      rerender(page());
      screen.getByRole("dialog").blur();
      wantWindowFocus("second", "window");
      mockBitDetail(null, [], null);
      rerender(page());
      expect(screen.getByRole("button", { name: "card" })).not.toHaveFocus();
      expect(takeWindowFocus("second")?.at).toBe("window");
    });
  });

  describe("Esc closes one thing (mi-4)", () => {
    const escape = (from: Element = screen.getByRole("dialog"), init = {}) => fireEvent.keyDown(from, { key: "Escape", ...init });

    beforeEach(() => mockBitDetail(createBit(), [createChunk({ title: "Step one" })], createNode({ level: 1 })));

    it("closes the window, but not again and again while the key is held", () => {
      render(<BitDetailPopup />);
      escape(undefined, { repeat: true });
      expect(closeMock).not.toHaveBeenCalled();
      escape();
      expect(closeMock).toHaveBeenCalledOnce();
    });

    it("leaves one that ends a composition to the text, here or in the launcher over it", () => {
      render(<BitDetailPopup />);
      escape(title(), { keyCode: 229, isComposing: true });
      escape(document.body, { keyCode: 229, isComposing: true });
      expect(closeMock).not.toHaveBeenCalled();
    });

    it("closes the open menu alone", () => {
      render(<BitDetailPopup />);
      openMenu();
      escape(screen.getByRole("menu"));
      expect(screen.queryByRole("menu")).toBeNull();
      expect(closeMock).not.toHaveBeenCalled();
      escape();
      expect(closeMock).toHaveBeenCalledOnce();
    });

    it("leaves a press that something over the window took, whenever it listens", () => {
      render(<BitDetailPopup />);
      const take = (event: Event) => event.preventDefault();
      document.addEventListener("keydown", take);
      escape();
      document.removeEventListener("keydown", take);
      expect(closeMock).not.toHaveBeenCalled();
    });

    it("closes the window from the empty field of a new step, and drops a typed text alone", () => {
      render(<BitDetailPopup />);
      const input = screen.getByRole("textbox", { name: "단계 추가…" });
      act(() => input.focus());
      fireEvent.change(input, { target: { value: "typed" } });
      escape(input);
      expect(input).toHaveValue("");
      expect(closeMock).not.toHaveBeenCalled();
      escape(input);
      expect(closeMock).toHaveBeenCalledOnce();
    });

    it("ends a step's title edit alone, saves nothing and leaves the focus on that title", () => {
      render(<BitDetailPopup />);
      fireEvent.click(screen.getByText("Step one"));
      const input = screen.getByDisplayValue("Step one");
      fireEvent.change(input, { target: { value: "typed" } });
      escape(input);
      expect(closeMock).not.toHaveBeenCalled();
      act(() => void vi.advanceTimersByTime(10));
      expect(screen.getByText("Step one").parentElement).toHaveFocus();
      expect(updateChunkMock).not.toHaveBeenCalled();
    });

    it("closes the window after the steps vanished under a drag", async () => {
      const { rerender } = render(<BitDetailPopup />);
      await act(async () => {
        fireEvent.mouseDown(screen.getByRole("button", { name: /끌어서 순서 바꾸기$/ }), { button: 0, clientX: 5, clientY: 5 });
        fireEvent.mouseMove(document, { clientX: 5, clientY: 40 });
        vi.advanceTimersByTime(50);
      });
      mockBitDetail(createBit(), [], createNode({ level: 1 }));
      rerender(<BitDetailPopup />);
      escape(document.body, { code: "Escape" });
      expect(closeMock).toHaveBeenCalledOnce();
    });

    it("cancels a step's drag by mouse alone", async () => {
      render(<BitDetailPopup />);
      const handle = screen.getByRole("button", { name: /끌어서 순서 바꾸기$/ });
      await act(async () => {
        fireEvent.mouseDown(handle, { button: 0, clientX: 5, clientY: 5 });
        fireEvent.mouseMove(document, { clientX: 5, clientY: 40 });
        vi.advanceTimersByTime(50);
      });
      escape(document.body, { code: "Escape" });
      expect(closeMock).not.toHaveBeenCalled();
      await act(async () => void vi.advanceTimersByTime(50));
      escape(document.body, { code: "Escape" });
      expect(closeMock).toHaveBeenCalledOnce();
    });
  });

  describe("what is being typed when the window closes (mi-27)", () => {
    const saved = createBit({ title: "Saved", description: "Old" });
    const gone = (over = {}) => useBitDetailMock.mockReturnValue({ bit: null, chunks: [], parentNode: null, isOpen: false, unavailable: false, close: closeMock, ...over });
    const typed = () => {
      mockBitDetail(saved, [], createNode({ level: 1 }));
      const view = render(<BitDetailPopup />);
      fireEvent.change(title(), { target: { value: " Typed " } });
      return view;
    };

    it("is saved however it closed, once", () => {
      const { rerender } = typed();
      gone();
      rerender(<BitDetailPopup />);
      rerender(<BitDetailPopup />);
      expect(updateBitMock.mock.calls).toEqual([[saved.id, { title: "Typed" }]]);
    });

    it("is saved to its own Bit when another one opens", () => {
      const { rerender } = typed();
      mockBitDetail(createBit({ id: "other", title: "Other" }), [], createNode({ level: 1 }));
      rerender(<BitDetailPopup />);
      expect(updateBitMock).toHaveBeenCalledExactlyOnceWith(saved.id, { title: "Typed" });
    });

    it("is not saved again after the field was left", async () => {
      const { rerender } = typed();
      await leave(title());
      expect(updateBitMock).toHaveBeenCalledOnce();
      gone();
      rerender(<BitDetailPopup />);
      expect(updateBitMock).toHaveBeenCalledOnce();
    });

    it("writes nothing for a field that was left as it was, though the Bit has changed since", async () => {
      mockBitDetail(saved, [], createNode({ level: 1 }));
      const { rerender } = render(<BitDetailPopup />);
      title();
      mockBitDetail({ ...saved, title: "Newer", description: "Newer text" }, [], createNode({ level: 1 }));
      rerender(<BitDetailPopup />);
      await leave(title());
      expect(updateBitMock).not.toHaveBeenCalled();
      expect(shownTitle()).toBe("Newer");
    });

    it("is still to be saved after its save was refused", async () => {
      mockBitDetail(saved, [], createNode({ level: 1 }));
      const { rerender } = render(<BitDetailPopup />);
      updateBitMock.mockRejectedValueOnce(markReported(new Error("refused")));
      fireEvent.change(title(), { target: { value: "Typed" } });
      await leave(title());
      expect(title()).toHaveValue("Typed");
      updateBitMock.mockRejectedValueOnce(markReported(new Error("refused again")));
      await leave(title());
      expect(title()).toHaveValue("Typed");
      expect(updateBitMock).toHaveBeenCalledTimes(2);
      gone();
      rerender(<BitDetailPopup />);
      expect(updateBitMock).toHaveBeenCalledTimes(3);
    });

    it("stays open and unsaved over the limit; closed so, a toast lets it be read", async () => {
      const { rerender } = typed();
      const long = "가".repeat(201);
      fireEvent.change(title(), { target: { value: long } });
      await leave(title());
      expect(title()).toHaveValue(long);
      expect(screen.getByRole("status")).toHaveTextContent("제목은 200자까지 쓸 수 있어요");
      gone();
      rerender(<BitDetailPopup />);
      expect(updateBitMock).not.toHaveBeenCalled();
      expect(showToastMock).toHaveBeenCalledExactlyOnceWith("en", toastCopy.rolledBackEdit, long);
    });

    it("folds only once the press that left it is over, under which a button would move", async () => {
      typed();
      act(() => title().focus());
      fireEvent.pointerDown(screen.getByRole("button", { name: "날짜" }));
      await act(async () => title().blur());
      expect(document.querySelector("textarea")).not.toBeNull();
      fireEvent.pointerUp(document);
      await act(async () => void vi.advanceTimersByTime(60));
      expect(document.querySelector("textarea")).toBeNull();
    });

    it("opens again with a refused text, with the focus when that was on the title", async () => {
      typed();
      let refuse!: (error: Error) => void;
      updateBitMock.mockImplementationOnce(() => new Promise((_resolve, reject) => (refuse = reject)));
      await act(async () => void fireEvent.keyDown(title(), { key: "Enter" }));
      expect(document.activeElement).toHaveAttribute("data-slot", "title-rest");
      await act(async () => refuse(markReported(new Error("refused"))));
      expect(document.activeElement).toHaveValue(" Typed ");
    });

    describe("while a save is on its way", () => {
      const answers: { resolve: () => void; reject: (error: Error) => void }[] = [];

      const type = (value: string) => fireEvent.change(title(), { target: { value } });
      // As the store does: the new title shows at once, and the old one comes back with a refusal.
      const shows = (view: { rerender: (ui: React.ReactElement) => void }, over: Partial<Bit>) => {
        mockBitDetail({ ...saved, ...over }, [], createNode({ level: 1 }));
        view.rerender(<BitDetailPopup />);
      };
      const refused = () => markReported(new Error("refused"));
      const sent = () => updateBitMock.mock.calls.map((call) => (call as unknown[])[1]);
      const close = (view: { rerender: (ui: React.ReactElement) => void }) => {
        gone();
        view.rerender(<BitDetailPopup />);
      };
      beforeEach(() => {
        answers.length = 0;
        updateBitMock.mockImplementation(() => new Promise<undefined>((resolve, reject) => answers.push({ resolve: () => resolve(undefined), reject })));
      });
      afterEach(() => void updateBitMock.mockImplementation(async () => undefined));

      it("sends nothing twice when the field is left again or the window closes", async () => {
        const view = typed();
        await leave(title());
        shows(view, { title: "Typed" });
        await leave(title());
        close(view);
        expect(sent()).toEqual([{ title: "Typed" }]);
      });

      it("forgets an earlier text that is refused after a newer one was typed", async () => {
        const view = typed();
        await leave(title());
        shows(view, { title: "Typed" });
        type("Newer");
        await leave(title());
        shows(view, { title: "Newer" });
        await act(async () => answers[0].reject(refused()));
        await act(async () => answers[1].resolve());
        expect(title()).toHaveValue("Newer");
        close(view);
        expect(sent()).toEqual([{ title: "Typed" }, { title: "Newer" }]);
      });

      it("keeps a refused text that was typed away and back meanwhile", async () => {
        const view = typed();
        await leave(title());
        shows(view, { title: "Typed" });
        type(" Typedx");
        type(" Typed ");
        await leave(title());
        await act(async () => answers[0].reject(refused()));
        shows(view, { title: "Saved" });
        close(view);
        expect(sent()).toEqual([{ title: "Typed" }, { title: "Typed" }]);
      });

      it.each([["without its space", "Typed"], ["emptied", ""]])("keeps a refused text that was edited meanwhile with nothing new to save (%s)", async (_case, value) => {
        const view = typed();
        await leave(title());
        shows(view, { title: "Typed" });
        type(value);
        await leave(title());
        await act(async () => answers[0].reject(refused()));
        shows(view, { title: "Saved" });
        close(view);
        expect(sent()).toEqual([{ title: "Typed" }, { title: "Typed" }]);
      });

      it("sends the first title when it is typed again after another was saved", async () => {
        const view = typed();
        await leave(title());
        shows(view, { title: "Typed" });
        await act(async () => answers[0].resolve());
        type("Saved");
        close(view);
        expect(sent()).toEqual([{ title: "Typed" }, { title: "Saved" }]);
      });

      it("sends the title typed back while an earlier text may still arrive", async () => {
        const view = typed();
        await leave(title());
        // The store shows the old title again while it finds out.
        shows(view, { title: "Saved" });
        type("Saved");
        await leave(title());
        await act(async () => answers[0].reject(markReported(new WriteOutcomeUnknownError(false))));
        close(view);
        expect(sent()).toEqual([{ title: "Typed" }, { title: "Saved" }]);
      });

      it.each([
        ["after", false],
        ["before", true],
      ])("sends nothing for the old title typed back %s a refusal of another", async (_when, early) => {
        const view = typed();
        await leave(title());
        if (early) type("Other");
        await act(async () => answers[0].reject(refused()));
        if (!early) type("Other");
        type("Saved");
        await leave(title());
        close(view);
        expect(sent()).toEqual([{ title: "Typed" }]);
      });

      it("writes nothing over a newer title when what was typed was undone", () => {
        const view = typed();
        type("Saved");
        shows(view, { title: "Newer" });
        close(view);
        expect(sent()).toEqual([]);
      });

      it.each([
        ["saved", () => answers[0].resolve()],
        ["unknown", () => answers[0].reject(markReported(new WriteOutcomeUnknownError(null)))],
      ])("ends with the answer: what is %s is an untouched field again", async (_answer, give) => {
        const view = typed();
        await leave(title());
        shows(view, { title: "Typed" });
        await act(async () => give());
        shows(view, { title: "Newer" });
        await leave(title());
        expect(title()).toHaveValue("Newer");
        close(view);
        expect(sent()).toEqual([{ title: "Typed" }]);
      });

      it("sends nothing to a Bit that its own menu moves to Trash", async () => {
        const view = typed();
        await leave(title());
        await act(async () => answers[0].reject(refused()));
        await act(async () => openMenu());
        const before = sent().length;
        await act(async () => void fireEvent.click(trashRow()));
        close(view);
        expect(moveToTrashMock).toHaveBeenCalledOnce();
        expect(sent()).toHaveLength(before);
      });

      it.each([true, null])("never sends an unknown outcome again (kept: %s)", async (kept) => {
        const view = typed();
        await leave(title());
        await act(async () => answers[0].reject(markReported(new WriteOutcomeUnknownError(kept))));
        await leave(title());
        close(view);
        expect(sent()).toEqual([{ title: "Typed" }]);
      });

      it("sends a text that did not arrive when it is left again (kept: false)", async () => {
        typed();
        await leave(title());
        await act(async () => answers[0].reject(markReported(new WriteOutcomeUnknownError(false))));
        await leave(title());
        expect(sent()).toHaveLength(2);
      });

    });

    it("does not come back to another Bit's window when its save is refused late", async () => {
      const { rerender } = typed();
      let refuse!: (error: Error) => void;
      updateBitMock.mockImplementationOnce(() => new Promise((_resolve, reject) => (refuse = reject)));
      await leave(title());
      mockBitDetail(createBit({ id: "other", title: "Other" }), [], createNode({ level: 1 }));
      rerender(<BitDetailPopup />);
      await act(async () => refuse(markReported(new Error("refused"))));
      updateBitMock.mockClear();
      gone();
      rerender(<BitDetailPopup />);
      expect(updateBitMock).not.toHaveBeenCalled();
    });

    it.each([["", "an empty title"], ["Saved", "the saved title"]])("sends nothing for %j, %s", (value) => {
      const { rerender } = typed();
      fireEvent.change(title(), { target: { value } });
      gone();
      rerender(<BitDetailPopup />);
      expect(updateBitMock).not.toHaveBeenCalled();
    });

    it("sends nothing for a Bit that went away under it", () => {
      const { rerender } = typed();
      gone({ isOpen: true, unavailable: true });
      rerender(<BitDetailPopup />);
      gone();
      rerender(<BitDetailPopup />);
      expect(updateBitMock).not.toHaveBeenCalled();
    });
  });

  it("acts once for a held key on any of its buttons, but not in its fields (mi-15)", () => {
    mockBitDetail(createBit(), [createChunk({ title: "Step one" })], createNode({ level: 1 }));
    render(<BitDetailPopup />);
    const isTaken = (element: Element, key: string) => {
      fireEvent.keyDown(element, { key });
      const taken = !fireEvent.keyDown(element, { key, repeat: true });
      fireEvent.keyUp(element, { key });
      return taken;
    };
    expect(isTaken(title(), " ")).toBe(false);
    for (const name of ["완료로 표시", "Step one 완료로 표시", /^중요도/, "날짜", "더 보기"]) {
      expect(isTaken(screen.getByRole("button", { name }), "Enter")).toBe(true);
    }
  });

  it("shows how many steps are done in a ring", () => {
    mockBitDetail(createBit(), [
      createChunk({
        id: "chunk-1",
        title: "Timed step",
        status: "complete",
        time: new Date(2026, 3, 10, 9, 0).getTime(),
        order: 0,
      }),
      createChunk({
        id: "chunk-2",
        title: "Untimed step",
        status: "incomplete",
        time: null,
        order: 1,
      }),
    ]);

    render(<BitDetailPopup />);

    expect(screen.getByRole("img", { name: "단계 2개 중 1개 완료" })).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument();
    expect(screen.queryByText("1/2 steps")).not.toBeInTheDocument();
    expect(screen.getAllByText("Timed step")).toHaveLength(1);
    expect(screen.getAllByText("Untimed step")).toHaveLength(1);
  });

  it("applies a suggested date as an all-day deadline", async () => {
    mockBitDetail(createBit());

    render(<BitDetailPopup />);

    chooseDay("오늘");
    await Promise.resolve();

    expect(updateBitMock).toHaveBeenCalledWith(
      "bit-1",
      { deadline: startOfToday().getTime(), deadlineAllDay: true },
      { report: false },
    );
  });

  const conflict = () => Object.assign(new Error("Deadline conflict"), { name: "DeadlineConflictError" });
  const april = (day: number) => new Date(2026, 3, day, 9, 30).getTime();
  const extend = () => fireEvent.click(screen.getByRole("button", { name: "함께 조정" }));
  const stay = () => fireEvent.click(screen.getByRole("button", { name: "취소" }));

  it("asks about a date later than the project's before it sends anything, and saves both in one call", async () => {
    mockBitDetail(createBit({ deadline: april(10) }), [], createNode({ title: "이사", deadline: april(12) }));
    render(<BitDetailPopup />);
    chooseDay("April 13");
    await act(async () => {});
    expect(screen.getByRole("alertdialog")).toHaveTextContent("상위 프로젝트 '이사'의 마감일도 함께 조정할까요?");
    expect(updateBitMock).not.toHaveBeenCalled();
    const pressed = screen.getByRole("button", { name: "함께 조정" });
    await act(async () => void fireEvent.click(pressed));
    await act(async () => void fireEvent.click(pressed));
    expect(updateBitMock.mock.calls).toEqual([["bit-1", { deadline: april(13), deadlineAllDay: false }, { report: false, extendParent: true }]]);
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(updateNodeMock).not.toHaveBeenCalled();
  });

  it("writes nothing after 취소, and shows the old date again", async () => {
    mockBitDetail(createBit({ deadline: april(10) }), [], createNode({ deadline: april(12) }));
    render(<BitDetailPopup />);
    const date = () => document.querySelector('[data-slot="deadline-pill"]')!.textContent;
    const before = date();
    chooseDay("April 13");
    expect(date()).not.toBe(before);
    stay();
    await act(async () => {});
    expect(date()).toBe(before);
    expect(updateBitMock).not.toHaveBeenCalled();
  });

  it("saves the choice by itself when another tab moves the project's date out of its way", async () => {
    mockBitDetail(createBit({ deadline: april(10) }), [], createNode({ deadline: april(12) }));
    const { rerender } = render(<BitDetailPopup />);
    chooseDay("April 13");
    mockBitDetail(createBit({ deadline: april(10) }), [], createNode({ deadline: april(20) }));
    await act(async () => rerender(<BitDetailPopup />));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(updateBitMock.mock.calls).toEqual([["bit-1", { deadline: april(13), deadlineAllDay: false }, { report: false }]]);
  });

  it("asks with the project's new date when the server refuses, and sends nothing again by itself", async () => {
    updateBitMock.mockRejectedValueOnce(conflict());
    readParentMock.mockResolvedValueOnce(createNode({ title: "이사", deadline: april(12) }));
    // The window still has the date of before.
    mockBitDetail(createBit({ deadline: april(10) }), [], createNode({ title: "이사", deadline: april(20) }));
    const { rerender } = render(<BitDetailPopup />);
    chooseDay("April 13");
    await act(async () => {});
    rerender(<BitDetailPopup />);
    await act(async () => {});
    expect(screen.getByRole("alertdialog")).toHaveTextContent(/2026년 4월 12일 → 2026년 4월 13일/);
    expect(updateBitMock).toHaveBeenCalledOnce();
    expect(showToastMock).not.toHaveBeenCalled();
  });

  it("says that the old date is back when a refused one would fit by the time it is read", async () => {
    updateBitMock.mockRejectedValueOnce(conflict());
    readParentMock.mockResolvedValueOnce(createNode({ deadline: april(20) }));
    mockBitDetail(createBit({ title: "First", deadline: april(10) }), [], createNode({ deadline: april(20) }));
    render(<BitDetailPopup />);
    chooseDay("April 13");
    await act(async () => {});
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(updateBitMock).toHaveBeenCalledOnce();
    expect(showToastMock).toHaveBeenCalledExactlyOnceWith(toastCopy.rolledBackDeadline, "First");
  });

  it("asks nothing about a deadline that another choice has replaced meanwhile", async () => {
    let refuse!: (error: Error) => void;
    updateBitMock.mockReturnValueOnce(new Promise<undefined>((_resolve, reject) => (refuse = reject)));
    readParentMock.mockResolvedValueOnce(createNode({ deadline: april(12) }));
    mockBitDetail(createBit(), [], createNode({ deadline: null }));
    render(<BitDetailPopup />);
    chooseDay("April 13");
    chooseDay("오늘");
    await act(async () => refuse(conflict()));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(updateBitMock).toHaveBeenCalledTimes(2);
    expect(showToastMock).not.toHaveBeenCalled();
    readParentMock.mockReset().mockResolvedValue(null);
  });

  it("does not ask about a late refusal over another Bit, and tells it in a toast", async () => {
    let refuse!: (error: Error) => void;
    updateBitMock.mockReturnValueOnce(new Promise<undefined>((_resolve, reject) => (refuse = reject)));
    readParentMock.mockResolvedValueOnce(createNode({ deadline: april(12) }));
    mockBitDetail(createBit({ title: "First", deadline: april(10) }), [], createNode({ deadline: null }));
    const { rerender } = render(<BitDetailPopup />);
    chooseDay("April 13");
    mockBitDetail(createBit({ id: "bit-2", title: "Second", deadline: april(10) }), [], createNode({ deadline: april(12) }));
    rerender(<BitDetailPopup />);
    await act(async () => refuse(conflict()));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(showToastMock).toHaveBeenCalledExactlyOnceWith(toastCopy.rolledBackDeadline, "First");
  });

  it("tells of an earlier choice that is refused after a later one was asked about and taken back", async () => {
    let refuse!: (error: Error) => void;
    updateBitMock.mockReturnValueOnce(new Promise<undefined>((_resolve, reject) => (refuse = reject)));
    readParentMock.mockResolvedValueOnce(createNode({ deadline: april(1) }));
    mockBitDetail(createBit({ title: "First", deadline: april(10) }), [], createNode({ deadline: april(14) }));
    const { rerender } = render(<BitDetailPopup />);
    chooseDay("April 13");
    mockBitDetail(createBit({ title: "First", deadline: april(10) }), [], createNode({ deadline: april(12) }));
    rerender(<BitDetailPopup />);
    chooseDay("April 13");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await act(async () => refuse(conflict()));
    // It does not take the open question's place.
    expect(showToastMock).toHaveBeenCalledExactlyOnceWith(toastCopy.rolledBackDeadline, "First");
    expect(screen.getByRole("alertdialog")).toHaveTextContent("4월 12일");
  });

  it("closes no later question with the answer to an earlier one", async () => {
    let answer!: () => void;
    updateBitMock.mockReturnValueOnce(new Promise<undefined>((resolve) => (answer = () => resolve(undefined))));
    mockBitDetail(createBit({ deadline: april(9) }), [], createNode({ deadline: 1 }));
    render(<BitDetailPopup />);
    chooseDay("April 13");
    await act(async () => extend());
    expect(updateBitMock).toHaveBeenCalledOnce();
    chooseDay("오늘");
    await act(async () => answer());
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });

  it("says nothing again of a refusal that was told: no conflict modal, no unhandled rejection", async () => {
    updateBitMock.mockRejectedValueOnce(
      markReported(new WriteRejectedError("rejected", { code: "rejected" })),
    );
    mockBitDetail(
      createBit({ deadline: new Date(2026, 3, 10, 9, 30).getTime() }),
      [],
      createNode({ deadline: null }),
    );

    render(<BitDetailPopup />);

    chooseDay("April 13");
    await act(async () => {});

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("drops a refused title edit the store reported and keeps the typed draft", async () => {
    updateBitMock.mockRejectedValueOnce(
      markReported(new WriteRejectedError("rejected", { code: "rejected" })),
    );
    mockBitDetail(createBit({ title: "Saved title" }), [], createNode());

    render(<BitDetailPopup />);

    fireEvent.change(title(), { target: { value: "Typed draft" } });
    await leave(title());
    expect(updateBitMock).toHaveBeenCalledWith("bit-1", { title: "Typed draft" });
    expect(screen.getByDisplayValue("Typed draft")).toBeInTheDocument();
  });
});

describe("BitDetailPopup composition guard", () => {
  it("Bit title: Enter during IME composition does nothing; the Enter after composition acts once", async () => {
    mockBitDetail(createBit({ title: "Saved title" }), [], createNode());
    render(<BitDetailPopup />);

    const field = title();
    fireEvent.change(field, { target: { value: "Typed title" } });
    field.focus();
    expect(field).toHaveFocus();

    for (const kind of ENTER_SEQUENCE) {
      await act(async () => {
        pressEnter(field, kind);
      });
      if (kind === "plain") {
        expect(field).not.toHaveFocus();
        expect(updateBitMock).toHaveBeenCalledTimes(1);
        expect(updateBitMock).toHaveBeenCalledWith("bit-1", { title: "Typed title" });
      } else {
        expect(field).toHaveFocus();
        expect(updateBitMock).not.toHaveBeenCalled();
      }
    }
  });
});
