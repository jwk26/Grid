import { WriteRejectedError } from "@/lib/db/write-errors";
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
import type { Bit, Chunk, Node } from "@/types";

const closeMock = vi.hoisted(() => vi.fn());
const showToastMock = vi.hoisted(() => vi.fn());
vi.mock("@/lib/feedback/toast", () => ({ showToast: showToastMock, showToastIn: showToastMock }));
const useBitDetailMock = vi.hoisted(() => vi.fn());
const updateBitMock = vi.hoisted(() => vi.fn(async () => undefined));
const updateNodeMock = vi.hoisted(() => vi.fn(async () => undefined));
const moveToTrashMock = vi.hoisted(() => vi.fn(async () => undefined));
const promoteBitToNodeMock = vi.hoisted(() => vi.fn(async () => undefined));

type DivProps = PropsWithChildren<ComponentPropsWithoutRef<"div">>;
type ButtonProps = PropsWithChildren<ComponentPropsWithoutRef<"button">>;

function MockFragment({ children }: PropsWithChildren) {
  return <>{children}</>;
}

function MockDiv({ children, ...props }: DivProps) {
  return <div {...props}>{children}</div>;
}

function MockButton({ children, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} {...props}>
      {children}
    </button>
  );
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

vi.mock("@/components/ui/dropdown-menu", () => ({
  DropdownMenu: MockFragment,
  DropdownMenuTrigger: MockFragment,
  DropdownMenuContent: MockDiv,
  DropdownMenuItem: MockButton,
  DropdownMenuSeparator: MockDiv,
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
  it("does not offer Promote to Node for an Inbox-parented Scratch with defensive Chunks", () => {
    mockBitDetail(
      createBit({ parentId: "inbox-node" }),
      [createChunk()],
      createNode({ id: "inbox-node", systemRole: "inbox", level: 0 }),
    );

    render(<BitDetailPopup />);

    expect(
      screen.queryByRole("button", { name: "Promote to Node" }),
    ).not.toBeInTheDocument();
  });

  it("does not offer Promote to Node for an Inbox-parented Scratch with no Chunks", () => {
    mockBitDetail(
      createBit({ parentId: "inbox-node" }),
      [],
      createNode({ id: "inbox-node", systemRole: "inbox", level: 0 }),
    );

    render(<BitDetailPopup />);

    expect(screen.queryByRole("button", { name: "Promote to Node" })).not.toBeInTheDocument();
  });

  it.each([0, 1])("offers Promote to Node for a Bit with no Chunks under a level-%i Node (P2)", (level) => {
    mockBitDetail(createBit(), [], createNode({ level }));

    render(<BitDetailPopup />);

    expect(screen.getByRole("button", { name: "Promote to Node" })).toBeInTheDocument();
  });

  it("does not offer Promote to Node for a Bit with no Chunks under a level-2 Node", () => {
    mockBitDetail(createBit(), [], createNode({ level: 2 }));

    render(<BitDetailPopup />);

    expect(screen.queryByRole("button", { name: "Promote to Node" })).not.toBeInTheDocument();
  });

  it("does not offer Promote to Node for a Bit with no Chunks and a 101-character title", () => {
    mockBitDetail(createBit({ title: "x".repeat(101) }), [], createNode({ level: 0 }));

    render(<BitDetailPopup />);

    expect(screen.queryByRole("button", { name: "Promote to Node" })).not.toBeInTheDocument();
  });

  it("hides Move to trash for an Inbox-parented Scratch (H21)", () => {
    mockBitDetail(
      createBit({ parentId: "inbox-node" }),
      [],
      createNode({ id: "inbox-node", systemRole: "inbox", level: 0 }),
    );

    render(<BitDetailPopup />);

    expect(screen.queryByText("Move to trash")).not.toBeInTheDocument();
  });

  it("still offers Move to trash for an ordinary Bit", () => {
    mockBitDetail(createBit(), [], createNode({ level: 1 }));

    render(<BitDetailPopup />);

    expect(screen.getByText("Move to trash")).toBeInTheDocument();
    // The menu is mocked, so the item's own props reach the DOM: the danger item part (Task 282).
    expect(screen.getByText("Move to trash").closest("button")).toHaveAttribute("variant", "danger");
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
    fireEvent.click(screen.getByText("Move to trash"));

    expect(closeMock).toHaveBeenCalledTimes(1);
  });

  it("stays open on Move to trash while offline: the gate stops the write, nothing changes", async () => {
    mockBitDetail(createBit(), [], createNode({ level: 1 }));
    closeMock.mockClear();
    getConnectionMonitor().setForced("offline");
    try {
      render(<BitDetailPopup />);
      fireEvent.click(screen.getByText("Move to trash"));
      await act(async () => {});
      expect(moveToTrashMock).toHaveBeenCalled();
      expect(closeMock).not.toHaveBeenCalled();
    } finally {
      getConnectionMonitor().setForced(null);
    }
  });

  it("continues to offer Promote to Node for an ordinary eligible Bit with Chunks", () => {
    mockBitDetail(createBit(), [createChunk()], createNode({ level: 1 }));

    render(<BitDetailPopup />);

    expect(
      screen.getByRole("button", { name: "Promote to Node" }),
    ).toBeInTheDocument();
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
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Promote to Node" }));
      });

      const trigger = screen.getByRole("button", { name: "More options" });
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
      expect(trigger).toBeEnabled();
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
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Promote to Node" }));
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
    expect(screen.getByRole("button", { name: "More options" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Promote to Node" }));
    await act(async () => {
      release();
      await promoted;
    });
    expect(promoteBitToNodeMock).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "More options" })).toBeEnabled();
  });

  describe("opened by a menu's Edit", () => {
    const focusedTitle = () => document.activeElement === screen.queryByLabelText("Bit title");

    it("focuses the title once the Bit is read, and only that time", () => {
      const bit = createBit();
      wantWindowFocus(bit.id, "title");
      mockBitDetail(null, [], null);
      const view = render(<BitDetailPopup />);
      mockBitDetail(bit, [], createNode({}));
      view.rerender(<BitDetailPopup />);
      expect(focusedTitle()).toBe(true);
      view.unmount();
      render(<BitDetailPopup />);
      expect(focusedTitle()).toBe(false);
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
      wantWindowFocus(bit.id, "title");
      mockBitDetail(bit, [], createNode({}));
      rerender(popup());
      expect(focusedTitle()).toBe(true);
      mockBitDetail(null, [], null);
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
      wantWindowFocus(bit.id, "title");
      mockBitDetail(bit, [], createNode({}));
      rerender(page());
      screen.getByLabelText("search").focus();
      mockBitDetail(null, [], null);
      rerender(page());
      expect(screen.getByLabelText("search")).toHaveFocus();
    });

    it("leaves the title of another Bit alone, and forgets the wish", () => {
      const bit = createBit({ id: "other" });
      wantWindowFocus("wanted", "title");
      mockBitDetail(bit, [], createNode({}));
      render(<BitDetailPopup />);
      expect(focusedTitle()).toBe(false);
      expect(takeWindowFocus("wanted")).toBeNull();
    });
  });

  it("does not offer Promote to Node for a Bit whose title is over the Node limit", () => {
    mockBitDetail(
      createBit({ title: "x".repeat(101) }),
      [createChunk()],
      createNode({ level: 1 }),
    );

    render(<BitDetailPopup />);

    expect(screen.queryByRole("button", { name: "Promote to Node" })).not.toBeInTheDocument();
  });

  it("offers Promote to Node for a Bit whose title is exactly at the Node limit", () => {
    mockBitDetail(
      createBit({ title: "x".repeat(100) }),
      [createChunk()],
      createNode({ level: 1 }),
    );

    render(<BitDetailPopup />);

    expect(screen.getByRole("button", { name: "Promote to Node" })).toBeInTheDocument();
  });

  it("waits for a confirmed ordinary parent identity before offering Promote to Node", () => {
    mockBitDetail(createBit({ parentId: "unresolved-parent" }), [createChunk()]);

    render(<BitDetailPopup />);

    expect(
      screen.queryByRole("button", { name: "Promote to Node" }),
    ).not.toBeInTheDocument();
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
