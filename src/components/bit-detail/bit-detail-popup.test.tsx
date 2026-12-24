import { WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { getConnectionMonitor } from "@/lib/db/connection";
import { toastCopy } from "@/lib/copy/feedback";
import { markReported } from "@/lib/db/write-failure";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { startOfDay, startOfToday } from "date-fns";
import type { ComponentPropsWithoutRef, PropsWithChildren } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ENTER_SEQUENCE, pressEnter } from "@/lib/locale/ime-test-utils";
import { promoteBit } from "@/hooks/use-promote-bit";
import { takeWindowFocus, wantWindowFocus } from "@/lib/bit-window-focus";
import { wantGridAfterWindow } from "@/lib/grid-stop";
import type { Bit, Chunk, Node } from "@/types";

const closeMock = vi.hoisted(() => vi.fn());
const showToastMock = vi.hoisted(() => vi.fn());
vi.mock("@/lib/feedback/toast", () => ({ showToast: showToastMock, showToastIn: showToastMock }));
const useBitDetailMock = vi.hoisted(() => vi.fn());
const updateBitMock = vi.hoisted(() => vi.fn(async () => undefined));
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
  motion: {
    div: MockDiv,
  },
}));

vi.mock("@/hooks/use-bit-detail", () => ({
  useBitDetail: useBitDetailMock,
}));

vi.mock("@/hooks/use-bit-detail-actions", () => ({
  useBitDetailActions: () => ({
    updateBit: updateBitMock,
    updateNode: updateNodeMock,
    moveToTrash: moveToTrashMock,
  }),
}));

vi.mock("@/hooks/use-chunk-actions", () => ({ useChunkActions: () => ({ updateChunk: updateChunkMock }) }));

vi.mock("@/lib/db/datastore", () => ({
  getDataStore: async () => ({ promoteBitToNode: promoteBitToNodeMock }),
}));

vi.mock("@/components/shared/deadline-conflict-modal", () => ({
  DeadlineConflictModal: ({
    open,
    onKeepChild,
    onUpdateParent,
  }: {
    open: boolean;
    onKeepChild: () => void;
    onUpdateParent: () => void;
  }) =>
    open ? (
      <div data-testid="deadline-conflict-modal">
        <button aria-label="Cancel change" onClick={onKeepChild} type="button">
          Cancel change
        </button>
        <button aria-label="Update parent" onClick={onUpdateParent} type="button">
          Update parent
        </button>
      </div>
    ) : null,
}));

vi.mock("@/components/ui/popover", () => ({
  Popover: MockFragment,
  PopoverTrigger: MockFragment,
  PopoverContent: MockDiv,
}));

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

vi.mock("@/components/ui/scroll-area", () => ({
  ScrollArea: MockDiv,
}));


const { BitDetailPopup } = await import("@/components/bit-detail/bit-detail-popup");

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

describe("BitDetailPopup", () => {
  const more = () => screen.getByRole("button", { name: "More options", hidden: true });
  const openMenu = () => fireEvent.pointerDown(more(), { button: 0, ctrlKey: false, pointerType: "mouse" });
  const row = (name: RegExp) => screen.getByRole("menuitem", { name });
  const promoteRow = () => row(/^프로젝트로 올리기/);
  const trashRow = () => row(/^휴지통으로 이동/);
  const reason = () => document.querySelector('[data-part="reason"]')?.textContent;

  describe("the window's …", () => {
    it("does not hand an open deadline question on to the next window", async () => {
      mockBitDetail(createBit(), [], createNode({ level: 1, deadline: 1 }));
      updateBitMock.mockRejectedValueOnce(Object.assign(new Error("late"), { name: "DeadlineConflictError" }));
      const { rerender } = render(<BitDetailPopup />);
      await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Today" })));
      expect(screen.getByTestId("deadline-conflict-modal")).toBeInTheDocument();
      useBitDetailMock.mockReturnValue({ bit: null, chunks: [], parentNode: null, isOpen: true, unavailable: false, close: closeMock });
      rerender(<BitDetailPopup />);
      expect(screen.queryByTestId("deadline-conflict-modal")).toBeNull();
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
      await act(async () => void fireEvent.blur(field));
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
      expect(screen.queryByRole("button", { name: "More options" })).not.toBeInTheDocument();
    });

    it("waits for the parent, which says what the Bit is", () => {
      mockBitDetail(createBit({ parentId: "unresolved-parent" }), [createChunk()]);
      render(<BitDetailPopup />);
      expect(screen.queryByRole("button", { name: "More options" })).not.toBeInTheDocument();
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
    const title = () => screen.getByLabelText<HTMLInputElement>("Bit title");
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
    fireEvent.change(screen.getByLabelText("Bit title"), { target: { value: "Typing" } });
    mockBitDetail(createBit({ title: "Saved", priority: "high" }), [], createNode({ level: 1 }));
    rerender(<BitDetailPopup />);
    expect(screen.getByLabelText<HTMLInputElement>("Bit title").value).toBe("Typing");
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

    it("takes the focus once the Bit is read, and only that time", () => {
      const bit = createBit();
      wantWindowFocus(bit.id, "window");
      mockBitDetail(null, [], null);
      const view = render(<BitDetailPopup />);
      mockBitDetail(bit, [], createNode({}));
      view.rerender(<BitDetailPopup />);
      expect(isFocused()).toBe(true);
      view.unmount();
      render(<BitDetailPopup />);
      expect(isFocused()).toBe(false);
    });

    it("gives the focus back to what had it when the window closes", () => {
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
      wantWindowFocus(bit.id, "window");
      mockBitDetail(bit, [], createNode({}));
      rerender(popup());
      expect(isFocused()).toBe(true);
      useBitDetailMock.mockReturnValue({ bit: null, chunks: [], parentNode: null, isOpen: false, close: closeMock });
      rerender(popup());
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

    it("leaves the focus where the user has moved it when the window closes by itself", () => {
      const bit = createBit();
      const page = () => (
        <>
          <button type="button">card</button>
          <input aria-label="search" />
          <BitDetailPopup />
        </>
      );
      mockBitDetail(null, [], null);
      const { rerender } = render(page());
      screen.getByRole("button", { name: "card" }).focus();
      wantWindowFocus(bit.id, "window");
      mockBitDetail(bit, [], createNode({}));
      rerender(page());
      screen.getByLabelText("search").focus();
      mockBitDetail(null, [], null);
      rerender(page());
      expect(screen.getByLabelText("search")).toHaveFocus();
    });

    it("does not focus the window of another Bit, and forgets the wish", () => {
      const bit = createBit({ id: "other" });
      wantWindowFocus("wanted", "window");
      mockBitDetail(bit, [], createNode({}));
      render(<BitDetailPopup />);
      expect(isFocused()).toBe(false);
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
      escape(screen.getByLabelText("Bit title"), { keyCode: 229, isComposing: true });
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

    it.each([
      ["the Add step field", () => fireEvent.click(screen.getByRole("button", { name: "New" })), () => screen.getByPlaceholderText("Step name...")],
      ["a step's title edit", () => fireEvent.click(screen.getByText("Step one")), () => screen.getByDisplayValue("Step one")],
    ])("ends %s alone, saves nothing and puts the focus on the window", (_name, begin, field) => {
      render(<BitDetailPopup />);
      begin();
      const input = field();
      fireEvent.change(input, { target: { value: "typed" } });
      escape(input);
      expect(screen.queryByDisplayValue("typed")).toBeNull();
      expect(closeMock).not.toHaveBeenCalled();
      act(() => void vi.advanceTimersByTime(10));
      expect(screen.getByRole("dialog")).toHaveFocus();
    });

    it("closes the window after the steps vanished under a drag", async () => {
      const { rerender } = render(<BitDetailPopup />);
      await act(async () => {
        fireEvent.pointerDown(screen.getByRole("button", { name: "Drag to reorder" }), { button: 0, isPrimary: true, clientX: 5, clientY: 5 });
        fireEvent.pointerMove(document, { clientX: 5, clientY: 40 });
        vi.advanceTimersByTime(50);
      });
      mockBitDetail(createBit(), [], createNode({ level: 1 }));
      rerender(<BitDetailPopup />);
      escape(document.body, { code: "Escape" });
      expect(closeMock).toHaveBeenCalledOnce();
    });

    it("cancels a step's drag by mouse alone", async () => {
      render(<BitDetailPopup />);
      const handle = screen.getByRole("button", { name: "Drag to reorder" });
      await act(async () => {
        fireEvent.pointerDown(handle, { button: 0, isPrimary: true, clientX: 5, clientY: 5 });
        fireEvent.pointerMove(document, { clientX: 5, clientY: 40 });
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
      fireEvent.change(screen.getByLabelText("Bit title"), { target: { value: " Typed " } });
      return view;
    };

    it("is saved however it closed, once", () => {
      const { rerender } = typed();
      fireEvent.change(screen.getByLabelText("Description"), { target: { value: "New" } });
      gone();
      rerender(<BitDetailPopup />);
      rerender(<BitDetailPopup />);
      expect(updateBitMock.mock.calls).toEqual([[saved.id, { title: "Typed" }], [saved.id, { description: "New" }]]);
    });

    it("is saved to its own Bit when another one opens", () => {
      const { rerender } = typed();
      mockBitDetail(createBit({ id: "other", title: "Other" }), [], createNode({ level: 1 }));
      rerender(<BitDetailPopup />);
      expect(updateBitMock).toHaveBeenCalledExactlyOnceWith(saved.id, { title: "Typed" });
    });

    it("is not saved again after the field was left", () => {
      const { rerender } = typed();
      fireEvent.blur(screen.getByLabelText("Bit title"));
      expect(updateBitMock).toHaveBeenCalledOnce();
      gone();
      rerender(<BitDetailPopup />);
      expect(updateBitMock).toHaveBeenCalledOnce();
    });

    it("is not saved again after the description was left", () => {
      const { rerender } = typed();
      const field = screen.getByLabelText("Description");
      fireEvent.change(field, { target: { value: "New" } });
      fireEvent.blur(field);
      fireEvent.blur(screen.getByLabelText("Bit title"));
      updateBitMock.mockClear();
      gone();
      rerender(<BitDetailPopup />);
      expect(updateBitMock).not.toHaveBeenCalled();
    });

    it("writes nothing for a field that was left as it was, though the Bit has changed since", () => {
      mockBitDetail(saved, [], createNode({ level: 1 }));
      const { rerender } = render(<BitDetailPopup />);
      mockBitDetail({ ...saved, title: "Newer", description: "Newer text" }, [], createNode({ level: 1 }));
      rerender(<BitDetailPopup />);
      fireEvent.blur(screen.getByLabelText("Bit title"));
      fireEvent.blur(screen.getByLabelText("Description"));
      expect(updateBitMock).not.toHaveBeenCalled();
      expect(screen.getByLabelText("Bit title")).toHaveValue("Newer");
      expect(screen.getByLabelText("Description")).toHaveValue("Newer text");
    });

    it.each([["Bit title", "Typed"], ["Description", "Typed text"]])("is still to be saved after its save was refused (%s)", async (label, value) => {
      mockBitDetail(saved, [], createNode({ level: 1 }));
      const { rerender } = render(<BitDetailPopup />);
      const field = screen.getByLabelText(label);
      updateBitMock.mockRejectedValueOnce(markReported(new Error("refused")));
      fireEvent.change(field, { target: { value } });
      await act(async () => void fireEvent.blur(field));
      expect(field).toHaveValue(value);
      updateBitMock.mockClear();
      updateBitMock.mockRejectedValueOnce(markReported(new Error("refused again")));
      await act(async () => void fireEvent.blur(field));
      expect(field).toHaveValue(value);
      expect(updateBitMock).toHaveBeenCalledOnce();
      updateBitMock.mockClear();
      gone();
      rerender(<BitDetailPopup />);
      expect(updateBitMock).toHaveBeenCalledOnce();
    });

    describe("while a save is on its way", () => {
      const answers: { resolve: () => void; reject: (error: Error) => void }[] = [];
      const title = () => screen.getByLabelText("Bit title");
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

      it("sends nothing twice when the field is left again or the window closes", () => {
        const view = typed();
        fireEvent.blur(title());
        shows(view, { title: "Typed" });
        fireEvent.blur(title());
        close(view);
        expect(sent()).toEqual([{ title: "Typed" }]);
      });

      it("forgets an earlier text that is refused after a newer one was typed", async () => {
        const view = typed();
        fireEvent.blur(title());
        shows(view, { title: "Typed" });
        type("Newer");
        fireEvent.blur(title());
        shows(view, { title: "Newer" });
        await act(async () => answers[0].reject(refused()));
        await act(async () => answers[1].resolve());
        expect(title()).toHaveValue("Newer");
        close(view);
        expect(sent()).toEqual([{ title: "Typed" }, { title: "Newer" }]);
      });

      it("keeps a refused text that was typed away and back meanwhile", async () => {
        const view = typed();
        fireEvent.blur(title());
        shows(view, { title: "Typed" });
        type(" Typedx");
        type(" Typed ");
        fireEvent.blur(title());
        await act(async () => answers[0].reject(refused()));
        shows(view, { title: "Saved" });
        close(view);
        expect(sent()).toEqual([{ title: "Typed" }, { title: "Typed" }]);
      });

      it.each([["without its space", "Typed"], ["emptied", ""]])("keeps a refused text that was edited meanwhile with nothing new to save (%s)", async (_case, value) => {
        const view = typed();
        fireEvent.blur(title());
        shows(view, { title: "Typed" });
        type(value);
        fireEvent.blur(title());
        await act(async () => answers[0].reject(refused()));
        shows(view, { title: "Saved" });
        close(view);
        expect(sent()).toEqual([{ title: "Typed" }, { title: "Typed" }]);
      });

      it("sends the first title when it is typed again after another was saved", async () => {
        const view = typed();
        fireEvent.blur(title());
        shows(view, { title: "Typed" });
        await act(async () => answers[0].resolve());
        type("Saved");
        close(view);
        expect(sent()).toEqual([{ title: "Typed" }, { title: "Saved" }]);
      });

      it("sends the title typed back while an earlier text may still arrive", async () => {
        const view = typed();
        fireEvent.blur(title());
        // The store shows the old title again while it finds out.
        shows(view, { title: "Saved" });
        type("Saved");
        fireEvent.blur(title());
        await act(async () => answers[0].reject(markReported(new WriteOutcomeUnknownError(false))));
        close(view);
        expect(sent()).toEqual([{ title: "Typed" }, { title: "Saved" }]);
      });

      it.each([
        ["after", false],
        ["before", true],
      ])("sends nothing for the old title typed back %s a refusal of another", async (_when, early) => {
        const view = typed();
        fireEvent.blur(title());
        if (early) type("Other");
        await act(async () => answers[0].reject(refused()));
        if (!early) type("Other");
        type("Saved");
        fireEvent.blur(title());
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
        fireEvent.blur(title());
        shows(view, { title: "Typed" });
        await act(async () => give());
        shows(view, { title: "Newer" });
        fireEvent.blur(title());
        expect(title()).toHaveValue("Newer");
        close(view);
        expect(sent()).toEqual([{ title: "Typed" }]);
      });

      it("sends nothing to a Bit that its own menu moves to Trash", async () => {
        const view = typed();
        openMenu();
        await act(async () => void fireEvent.click(trashRow()));
        close(view);
        expect(moveToTrashMock).toHaveBeenCalledOnce();
        expect(sent()).toEqual([]);
      });

      it.each([true, null])("never sends an unknown outcome again (kept: %s)", async (kept) => {
        const view = typed();
        fireEvent.blur(title());
        await act(async () => answers[0].reject(markReported(new WriteOutcomeUnknownError(kept))));
        fireEvent.blur(title());
        close(view);
        expect(sent()).toEqual([{ title: "Typed" }]);
      });

      it("sends a text that did not arrive when it is left again (kept: false)", async () => {
        typed();
        fireEvent.blur(title());
        await act(async () => answers[0].reject(markReported(new WriteOutcomeUnknownError(false))));
        fireEvent.blur(title());
        expect(sent()).toHaveLength(2);
      });

      it("closes an emptied description at once, not under what is typed there later", async () => {
        typed();
        fireEvent.change(screen.getByLabelText("Description"), { target: { value: "" } });
        fireEvent.blur(screen.getByLabelText("Description"));
        fireEvent.click(screen.getByRole("button", { name: "Add description" }));
        fireEvent.change(screen.getByLabelText("Description"), { target: { value: "Again" } });
        await act(async () => answers.at(-1)!.resolve());
        expect(screen.getByLabelText("Description")).toHaveValue("Again");
      });
    });

    it("does not come back to another Bit's window when its save is refused late", async () => {
      const { rerender } = typed();
      let refuse!: (error: Error) => void;
      updateBitMock.mockImplementationOnce(() => new Promise((_resolve, reject) => (refuse = reject)));
      fireEvent.blur(screen.getByLabelText("Bit title"));
      mockBitDetail(createBit({ id: "other", title: "Other" }), [], createNode({ level: 1 }));
      rerender(<BitDetailPopup />);
      await act(async () => refuse(markReported(new Error("refused"))));
      updateBitMock.mockClear();
      gone();
      rerender(<BitDetailPopup />);
      expect(updateBitMock).not.toHaveBeenCalled();
    });

    it("cannot be a description too long to save", () => {
      typed();
      expect(screen.getByLabelText("Description")).toHaveAttribute("maxlength", "1000");
    });

    it.each([["", "an empty title"], ["Saved", "the saved title"]])("sends nothing for %j, %s", (value) => {
      const { rerender } = typed();
      fireEvent.change(screen.getByLabelText("Bit title"), { target: { value } });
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
    // The checkbox handles the key itself, so count what it does.
    const step = screen.getByRole("checkbox");
    fireEvent.keyDown(step, { key: " " });
    fireEvent.keyDown(step, { key: " ", repeat: true });
    fireEvent.keyDown(step, { key: " ", repeat: true });
    fireEvent.keyUp(step, { key: " " });
    expect(updateChunkMock).toHaveBeenCalledOnce();
    expect(isTaken(screen.getByLabelText("Bit title"), " ")).toBe(false);
    for (const name of [/^Mark as complete/, /^Priority/, "Today", "New", "More options"]) {
      expect(isTaken(screen.getByRole("button", { name }), "Enter")).toBe(true);
    }
  });

  it("keeps a stable description shell while the description is edited", () => {
    mockBitDetail(createBit({ description: "" }));

    render(<BitDetailPopup />);

    const shell = screen.getByTestId("description-shell");
    expect(within(shell).getByRole("button", { name: "Add description" })).toBeInTheDocument();

    fireEvent.click(within(shell).getByRole("button", { name: "Add description" }));

    const sameShell = screen.getByTestId("description-shell");
    expect(sameShell).toBe(shell);
    expect(within(sameShell).getByLabelText("Description")).toBeInTheDocument();
  });

  it("starts collapsed for an empty description and collapses again on blur", () => {
    mockBitDetail(createBit({ description: "" }));

    render(<BitDetailPopup />);

    fireEvent.click(screen.getByRole("button", { name: "Add description" }));

    const textarea = screen.getByLabelText("Description");
    expect(textarea).toBeInTheDocument();

    fireEvent.blur(textarea);

    expect(screen.getByRole("button", { name: "Add description" })).toBeInTheDocument();
    expect(updateBitMock).not.toHaveBeenCalled();
  });

  it("shows the completion ring in the steps header row instead of the timeline step counter", () => {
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

    expect(screen.getByRole("img", { name: "1 of 2 steps complete" })).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument();
    expect(screen.queryByText("1/2 steps")).not.toBeInTheDocument();
    expect(screen.getAllByText("Timed step")).toHaveLength(1);
    expect(screen.getAllByText("Untimed step")).toHaveLength(1);
  });

  it("applies the Today shortcut as an all-day deadline", async () => {
    mockBitDetail(createBit());

    render(<BitDetailPopup />);

    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    await Promise.resolve();

    expect(updateBitMock).toHaveBeenCalledWith(
      "bit-1",
      { deadline: startOfToday().getTime(), deadlineAllDay: true },
      { conflictDialog: true },
    );
  });

  it("keeps the bit deadline urgency styling while omitting the year for current-year dates", () => {
    mockBitDetail(
      createBit({
        deadline: new Date(2026, 3, 16, 9, 30).getTime(),
        deadlineAllDay: false,
      }),
      [],
      createNode({
        deadline: new Date(2026, 3, 18).getTime(),
        deadlineAllDay: true,
      }),
    );

    render(<BitDetailPopup />);

    const bitDeadline = screen.getByText("Apr 16, 9:30 AM");
    expect(bitDeadline).toHaveClass("text-sm", "text-destructive");
    expect(bitDeadline).not.toHaveClass("font-medium");

    const clockIcon = bitDeadline.parentElement?.querySelector("svg");
    expect(clockIcon).not.toBeNull();
    expect(clockIcon).toHaveClass("relative", "z-10", "bg-popover", "text-destructive");
  });

  it("shows the parent deadline date (Calendar icon) even when the bit has no deadline", () => {
    mockBitDetail(
      createBit({ deadline: null }),
      [],
      createNode({
        deadline: new Date(2026, 3, 15).getTime(),
        deadlineAllDay: true,
      }),
    );

    render(<BitDetailPopup />);

    expect(screen.getByText("Apr 15")).toBeInTheDocument();
    expect(screen.getByTestId("parent-deadline")).toBeInTheDocument();
  });

  it("hides the parent deadline row when the parent node has no deadline", () => {
    mockBitDetail(createBit(), [], createNode({ deadline: null }));

    render(<BitDetailPopup />);

    expect(screen.queryByTestId("parent-deadline")).not.toBeInTheDocument();
  });

  it("surfaces a deadline conflict modal and can update the parent deadline", async () => {
    const parentDeadline = new Date(2026, 3, 12, 9, 30).getTime();
    const nextDeadline = startOfDay(new Date(2026, 3, 13)).getTime();
    const conflict = Object.assign(new Error("Deadline conflict"), {
      name: "DeadlineConflictError",
    });

    updateBitMock.mockRejectedValueOnce(conflict).mockResolvedValueOnce(undefined);
    mockBitDetail(
      createBit({ deadline: new Date(2026, 3, 10, 9, 30).getTime() }),
      [],
      createNode({ deadline: parentDeadline }),
    );

    render(<BitDetailPopup />);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Choose April 13" }));
    });

    expect(screen.getByTestId("deadline-conflict-modal")).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Update parent" }));
    });

    // One call: the store extends the parent Node in the same write (SCHEMA Hook 2).
    expect(updateNodeMock).not.toHaveBeenCalled();
    expect(updateBitMock).toHaveBeenCalledTimes(2);
    expect(updateBitMock).toHaveBeenLastCalledWith(
      "bit-1",
      { deadline: nextDeadline, deadlineAllDay: true },
      { extendParent: true },
    );
  });

  it("does not ask about a late refusal over another Bit, and tells it in a toast", async () => {
    let refuse!: (error: Error) => void;
    updateBitMock.mockReturnValueOnce(new Promise<undefined>((_resolve, reject) => (refuse = reject)));
    const parent = createNode({ deadline: new Date(2026, 3, 12, 9, 30).getTime() });
    const deadline = new Date(2026, 3, 10, 9, 30).getTime();
    mockBitDetail(createBit({ title: "First", deadline }), [], parent);
    const { rerender } = render(<BitDetailPopup />);
    fireEvent.click(screen.getByRole("button", { name: "Choose April 13" }));
    mockBitDetail(createBit({ id: "bit-2", title: "Second", deadline }), [], parent);
    rerender(<BitDetailPopup />);
    await act(async () => refuse(Object.assign(new Error("Deadline conflict"), { name: "DeadlineConflictError" })));

    expect(screen.queryByTestId("deadline-conflict-modal")).not.toBeInTheDocument();
    expect(showToastMock).toHaveBeenCalledExactlyOnceWith(toastCopy.rolledBackDeadline, "First");
  });

  it("sends the answer to its deadline question once, again after a refusal, and closes no later question", async () => {
    const conflict = () => Object.assign(new Error("Deadline conflict"), { name: "DeadlineConflictError" });
    const parent = createNode({ deadline: new Date(2026, 3, 12, 9, 30).getTime() });
    mockBitDetail(createBit({ deadline: new Date(2026, 3, 10, 9, 30).getTime() }), [], parent);
    render(<BitDetailPopup />);
    const ask = async () => {
      updateBitMock.mockRejectedValueOnce(conflict());
      await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Choose April 13" })));
      updateBitMock.mockClear();
    };
    const update = () => fireEvent.click(screen.getByRole("button", { name: "Update parent" }));

    await ask();
    updateBitMock.mockRejectedValueOnce(markReported(new WriteRejectedError("rejected", { code: "rejected" })));
    await act(async () => void update());
    let answer!: () => void;
    updateBitMock.mockReturnValueOnce(new Promise<undefined>((resolve) => (answer = () => resolve(undefined))));
    update();
    update();
    expect(updateBitMock).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button", { name: "Cancel change" }));
    await ask();
    await act(async () => answer());
    expect(screen.getByTestId("deadline-conflict-modal")).toBeInTheDocument();
  });

  it("lets an earlier Bit's refusal send the answer about this one no second time", async () => {
    const parent = createNode({ deadline: new Date(2026, 3, 12, 9, 30).getTime() });
    const deadline = new Date(2026, 3, 10, 9, 30).getTime();
    const update = () => fireEvent.click(screen.getByRole("button", { name: "Update parent" }));
    const ask = async () => {
      updateBitMock.mockRejectedValueOnce(Object.assign(new Error("Deadline conflict"), { name: "DeadlineConflictError" }));
      await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Choose April 13" })));
    };
    mockBitDetail(createBit({ deadline }), [], parent);
    const { rerender } = render(<BitDetailPopup />);
    await ask();
    let refuse!: (error: Error) => void;
    updateBitMock.mockReturnValueOnce(new Promise<undefined>((_resolve, reject) => (refuse = reject)));
    update();
    mockBitDetail(createBit({ id: "bit-2", deadline }), [], parent);
    rerender(<BitDetailPopup />);
    await ask();
    updateBitMock.mockClear();
    updateBitMock.mockReturnValue(new Promise<undefined>(() => undefined));
    update();
    await act(async () => refuse(markReported(new WriteRejectedError("rejected", { code: "rejected" }))));
    update();
    expect(updateBitMock).toHaveBeenCalledTimes(1);
    updateBitMock.mockReset().mockResolvedValue(undefined);
  });

  it("leaves a refused deadline change to the store's toast: no conflict modal, no unhandled rejection", async () => {
    updateBitMock.mockRejectedValueOnce(
      markReported(new WriteRejectedError("rejected", { code: "rejected" })),
    );
    mockBitDetail(
      createBit({ deadline: new Date(2026, 3, 10, 9, 30).getTime() }),
      [],
      createNode({ deadline: new Date(2026, 3, 12, 9, 30).getTime() }),
    );

    render(<BitDetailPopup />);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Choose April 13" }));
    });

    expect(screen.queryByTestId("deadline-conflict-modal")).not.toBeInTheDocument();
  });

  it("drops a refused title edit the store reported and keeps the typed draft", async () => {
    updateBitMock.mockRejectedValueOnce(
      markReported(new WriteRejectedError("rejected", { code: "rejected" })),
    );
    mockBitDetail(createBit({ title: "Saved title" }), [], createNode());

    render(<BitDetailPopup />);

    const field = screen.getByDisplayValue("Saved title");
    fireEvent.change(field, { target: { value: "Typed draft" } });
    await act(async () => {
      fireEvent.blur(field);
    });

    expect(updateBitMock).toHaveBeenCalledWith("bit-1", { title: "Typed draft" });
    expect(screen.getByDisplayValue("Typed draft")).toBeInTheDocument();
  });
});

describe("BitDetailPopup composition guard", () => {
  it("Bit title: Enter during IME composition does nothing; the Enter after composition acts once", async () => {
    mockBitDetail(createBit({ title: "Saved title" }), [], createNode());
    render(<BitDetailPopup />);

    const field = screen.getByLabelText("Bit title");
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
