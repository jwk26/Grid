import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  type ComponentPropsWithoutRef,
  type PropsWithChildren,
  type ReactElement,
} from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Node } from "@/types";

const useNodeMock = vi.hoisted(() => vi.fn());
const updateNodeMock = vi.hoisted(() => vi.fn(async () => undefined));
const saveDeadlineLeftMock = vi.hoisted(() => vi.fn(async () => undefined));
const getDataStoreMock = vi.hoisted(() => vi.fn());
const getChildDeadlineConflictsMock = vi.hoisted(
  () => vi.fn(async (): Promise<Array<{ id: string }>> => []),
);

type DeadlineValue = { deadline: number | null; deadlineAllDay: boolean };
type DivProps = PropsWithChildren<ComponentPropsWithoutRef<"div">>;
type ButtonProps = PropsWithChildren<ComponentPropsWithoutRef<"button">>;

type PopoverContextValue = {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
};

const PopoverContext = createContext<PopoverContextValue | null>(null);

function MockPopover({
  children,
  open = false,
  onOpenChange,
}: PropsWithChildren<{ open?: boolean; onOpenChange?: (open: boolean) => void }>) {
  return (
    <PopoverContext.Provider value={{ open, onOpenChange }}>
      {children}
    </PopoverContext.Provider>
  );
}

function MockPopoverTrigger({
  children,
  asChild,
}: PropsWithChildren<{ asChild?: boolean }>) {
  const context = useContext(PopoverContext);
  const child = Children.only(children);

  if (asChild && isValidElement(child)) {
    const element = child as ReactElement<ComponentPropsWithoutRef<"button">>;
    return cloneElement(element, {
      ...element.props,
      onClick: (event) => {
        element.props.onClick?.(event);
        context?.onOpenChange?.(!context.open);
      },
    });
  }

  return <>{children}</>;
}

function MockPopoverContent({ children, ...props }: DivProps) {
  const context = useContext(PopoverContext);

  if (!context?.open) {
    return null;
  }

  return (
    <div data-testid="popover-content" {...props}>
      {children}
    </div>
  );
}

function MockButton({ children, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} {...props}>
      {children}
    </button>
  );
}

vi.mock("@/components/ui/popover", () => ({
  Popover: MockPopover,
  PopoverTrigger: MockPopoverTrigger,
  PopoverContent: MockPopoverContent,
}));

vi.mock("@/hooks/use-node", () => ({
  useNode: useNodeMock,
}));

vi.mock("@/hooks/use-node-actions", () => ({
  useNodeActions: () => ({
    updateNode: updateNodeMock,
    getChildDeadlineConflicts: getChildDeadlineConflictsMock,
    saveDeadlineLeft: saveDeadlineLeftMock,
  }),
}));

vi.mock("@/lib/db/datastore", () => ({
  getDataStore: getDataStoreMock,
}));

vi.mock("@/components/shared/date-first-deadline-picker", () => ({
  DateFirstDeadlinePicker: ({
    onChange,
    onTimeDone,
    value,
  }: {
    value: DeadlineValue;
    onChange: (value: DeadlineValue, isTyping?: boolean) => void;
    onTimeDone?: () => void;
  }) => (
    <div data-testid="deadline-picker">
      <div data-testid="picker-value">
        {JSON.stringify(value)}
      </div>
      <MockButton
        aria-label="Set all-day deadline"
        onClick={() => onChange({
          deadline: new Date(2026, 3, 15, 0, 0).getTime(),
          deadlineAllDay: true,
        })}
      >
        Set all-day deadline
      </MockButton>
      <MockButton
        aria-label="Set timed deadline"
        onClick={() => onChange({
          deadline: new Date(2026, 3, 15, 16, 0).getTime(),
          deadlineAllDay: false,
        })}
      >
        Set timed deadline
      </MockButton>
      <MockButton aria-label="Clear deadline" onClick={() => onChange({ deadline: null, deadlineAllDay: false })}>
        Clear deadline
      </MockButton>
      <MockButton onClick={() => onChange(TYPED, true)}>Type 9</MockButton>
      <MockButton onClick={() => onTimeDone?.()}>Close time</MockButton>
    </div>
  ),
}));

vi.mock("@/components/shared/deadline-conflict-modal", () => ({
  DeadlineConflictModal: ({
    open,
    onKeepChild,
    onUpdateParent,
    parentDeadline,
    parentDeadlineAllDay,
  }: {
    open: boolean;
    parentDeadline: number;
    parentDeadlineAllDay?: boolean;
    onUpdateParent: () => void | Promise<void>;
    onKeepChild: () => void;
  }) =>
    open ? (
      <div
        data-all-day={String(parentDeadlineAllDay ?? false)}
        data-parent-deadline={String(parentDeadline)}
        data-testid="deadline-conflict-modal"
      >
        <MockButton aria-label="Cancel change" onClick={onKeepChild}>
          Cancel change
        </MockButton>
        <MockButton aria-label="Update parent" onClick={() => void onUpdateParent()}>
          Update parent
        </MockButton>
      </div>
    ) : null,
}));

const TYPED = { deadline: new Date(2026, 3, 15, 9).getTime(), deadlineAllDay: false };

const { BreadcrumbDeadline } = await import("@/components/layout/breadcrumb-deadline");

function createNode(overrides: Partial<Node> = {}): Node {
  return {
    id: overrides.id ?? "node-1",
    title: overrides.title ?? "Roadmap",
    color: overrides.color ?? "hsl(221, 83%, 53%)",
    icon: overrides.icon ?? "Folder",
    deadline: overrides.deadline !== undefined
      ? overrides.deadline
      : new Date(2026, 3, 15, 15, 0).getTime(),
    deadlineAllDay: overrides.deadlineAllDay ?? false,
    mtime: overrides.mtime ?? 1,
    createdAt: overrides.createdAt ?? 1,
    parentId: overrides.parentId ?? null,
    level: overrides.level ?? 1,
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

beforeEach(() => {
  getDataStoreMock.mockResolvedValue({
    getChildDeadlineConflicts: getChildDeadlineConflictsMock,
  });
  getChildDeadlineConflictsMock.mockResolvedValue([]);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("BreadcrumbDeadline", () => {
  it("renders nothing when the node has no deadline", () => {
    useNodeMock.mockReturnValue(createNode({ deadline: null }));

    const { container } = render(<BreadcrumbDeadline nodeId="node-1" />);

    expect(container).toBeEmptyDOMElement();
  });

  it("renders the formatted deadline text when a deadline exists", () => {
    useNodeMock.mockReturnValue(createNode({
      deadline: new Date(2026, 3, 15, 15, 0).getTime(),
      deadlineAllDay: false,
    }));

    render(<BreadcrumbDeadline nodeId="node-1" />);

    expect(screen.getByRole("button", { name: "Due Apr 15, 3:00 PM" })).toHaveClass(
      "pointer-events-auto",
      "text-[11px]",
      "font-medium",
      "text-muted-foreground",
      "cursor-pointer",
    );
  });

  it("opens the popover when the trigger is clicked", () => {
    useNodeMock.mockReturnValue(createNode());

    render(<BreadcrumbDeadline nodeId="node-1" />);

    expect(screen.queryByTestId("deadline-picker")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Due Apr 15, 3:00 PM" }));

    expect(screen.getByTestId("popover-content")).toHaveClass(
      "w-auto",
      "rounded-xl",
      "border",
      "border-border",
      "bg-popover",
      "p-1.5",
      "shadow-xl",
    );
    expect(screen.getByTestId("deadline-picker")).toBeInTheDocument();
  });

  it("holds the breadcrumb while the picker or the conflict dialog is open", async () => {
    useNodeMock.mockReturnValue(createNode());
    getChildDeadlineConflictsMock.mockResolvedValue([{ id: "bit-1" }]);
    const onHeldChange = vi.fn();

    const { unmount } = render(<BreadcrumbDeadline nodeId="node-1" onHeldChange={onHeldChange} />);
    expect(onHeldChange).toHaveBeenLastCalledWith(false);

    fireEvent.click(screen.getByRole("button", { name: "Due Apr 15, 3:00 PM" }));
    expect(onHeldChange).toHaveBeenLastCalledWith(true);

    fireEvent.click(screen.getByRole("button", { name: "Set all-day deadline" }));
    await waitFor(() => {
      expect(screen.getByTestId("deadline-conflict-modal")).toBeInTheDocument();
      expect(onHeldChange).toHaveBeenLastCalledWith(true);
    });

    unmount();
    expect(onHeldChange).toHaveBeenLastCalledWith(false);
  });

  it("holds nothing once the Node has no deadline any more", async () => {
    useNodeMock.mockReturnValue(createNode());
    const onHeldChange = vi.fn();
    const { rerender } = render(<BreadcrumbDeadline nodeId="node-1" onHeldChange={onHeldChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Due Apr 15, 3:00 PM" }));
    expect(onHeldChange).toHaveBeenLastCalledWith(true);
    useNodeMock.mockReturnValue(createNode({ deadline: null }));
    rerender(<BreadcrumbDeadline nodeId="node-1" onHeldChange={onHeldChange} />);
    expect(onHeldChange).toHaveBeenLastCalledWith(false);
  });

  it("puts the chip in the reveal row with its own surface", () => {
    useNodeMock.mockReturnValue(createNode());

    render(<BreadcrumbDeadline nodeId="node-1" />);

    expect(screen.getByRole("button", { name: "Due Apr 15, 3:00 PM" })).toHaveClass(
      "breadcrumb-reveal__surface",
      "breadcrumb-reveal__chip",
      "pointer-events-auto",
    );
  });

  it("updates the node deadline immediately when there is no child conflict", async () => {
    useNodeMock.mockReturnValue(createNode());

    render(<BreadcrumbDeadline nodeId="node-1" />);

    fireEvent.click(screen.getByRole("button", { name: "Due Apr 15, 3:00 PM" }));
    fireEvent.click(screen.getByRole("button", { name: "Set all-day deadline" }));

    await waitFor(() => {
      expect(getChildDeadlineConflictsMock).toHaveBeenCalledWith(
        "node-1",
        new Date(2026, 3, 15, 0, 0).getTime(),
        true,
      );
    });
    await waitFor(() => {
      expect(updateNodeMock).toHaveBeenCalledWith("node-1", {
        deadline: new Date(2026, 3, 15, 0, 0).getTime(),
        deadlineAllDay: true,
      });
    });
  });

  it("sends an answer once, and its late answer closes no later question", async () => {
    useNodeMock.mockReturnValue(createNode());
    getChildDeadlineConflictsMock.mockResolvedValue([{ id: "bit-1" }]);
    let answer!: () => void;
    updateNodeMock.mockReturnValueOnce(new Promise<undefined>((resolve) => (answer = () => resolve(undefined))));
    render(<BreadcrumbDeadline nodeId="node-1" />);
    const ask = async (name: string) => {
      fireEvent.click(screen.getByRole("button", { name: "Due Apr 15, 3:00 PM" }));
      fireEvent.click(screen.getByRole("button", { name }));
      return screen.findByTestId("deadline-conflict-modal");
    };

    await ask("Set all-day deadline");
    fireEvent.click(screen.getByRole("button", { name: "Update parent" }));
    fireEvent.click(screen.getByRole("button", { name: "Update parent" }));
    expect(updateNodeMock).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Cancel change" }));
    await ask("Set timed deadline");
    await act(async () => answer());
    expect(screen.getByTestId("deadline-conflict-modal")).toHaveAttribute("data-all-day", "false");
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Update parent" })));
    expect(updateNodeMock).toHaveBeenCalledTimes(2);
    expect(screen.queryByTestId("deadline-conflict-modal")).not.toBeInTheDocument();
  });

  it("opens the conflict modal when the new deadline conflicts with child bits", async () => {
    useNodeMock.mockReturnValue(createNode());
    getChildDeadlineConflictsMock.mockResolvedValue([{ id: "bit-1" }]);

    render(<BreadcrumbDeadline nodeId="node-1" />);

    fireEvent.click(screen.getByRole("button", { name: "Due Apr 15, 3:00 PM" }));
    fireEvent.click(screen.getByRole("button", { name: "Set all-day deadline" }));

    await waitFor(() => {
      expect(screen.getByTestId("deadline-conflict-modal")).toHaveAttribute(
        "data-all-day",
        "true",
      );
    });
    expect(updateNodeMock).not.toHaveBeenCalled();
  });

  it("applies the pending deadline when the conflict modal is confirmed", async () => {
    useNodeMock.mockReturnValue(createNode());
    getChildDeadlineConflictsMock.mockResolvedValue([{ id: "bit-1" }]);

    render(<BreadcrumbDeadline nodeId="node-1" />);

    fireEvent.click(screen.getByRole("button", { name: "Due Apr 15, 3:00 PM" }));
    fireEvent.click(screen.getByRole("button", { name: "Set timed deadline" }));

    await waitFor(() => {
      expect(screen.getByTestId("deadline-conflict-modal")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Update parent" }));

    await waitFor(() => {
      expect(updateNodeMock).toHaveBeenCalledWith("node-1", {
        deadline: new Date(2026, 3, 15, 16, 0).getTime(),
        deadlineAllDay: false,
      });
    });
    await waitFor(() => {
      expect(screen.queryByTestId("deadline-conflict-modal")).not.toBeInTheDocument();
    });
  });

  it("discards the pending deadline when the conflict modal is cancelled", async () => {
    useNodeMock.mockReturnValue(createNode());
    getChildDeadlineConflictsMock.mockResolvedValue([{ id: "bit-1" }]);

    render(<BreadcrumbDeadline nodeId="node-1" />);

    fireEvent.click(screen.getByRole("button", { name: "Due Apr 15, 3:00 PM" }));
    fireEvent.click(screen.getByRole("button", { name: "Set timed deadline" }));

    await waitFor(() => {
      expect(screen.getByTestId("deadline-conflict-modal")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Cancel change" }));

    await waitFor(() => {
      expect(screen.queryByTestId("deadline-conflict-modal")).not.toBeInTheDocument();
    });
    expect(updateNodeMock).not.toHaveBeenCalled();
  });

  it("clears the deadline from the popover", async () => {
    useNodeMock.mockReturnValue(createNode());

    render(<BreadcrumbDeadline nodeId="node-1" />);

    fireEvent.click(screen.getByRole("button", { name: "Due Apr 15, 3:00 PM" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Clear deadline" })[0]);

    await waitFor(() => {
      expect(updateNodeMock).toHaveBeenCalledWith("node-1", {
        deadline: null,
        deadlineAllDay: false,
      });
    });
  });

  describe("a small window that stays", () => {
    const click = (name: string) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));
    const openChip = () => fireEvent.click(screen.getByRole("button", { name: /^Due/ }));
    const isOpen = () => screen.queryByTestId("deadline-picker") !== null;
    const show = (over: Partial<Node> = {}) => {
      useNodeMock.mockReturnValue(createNode(over));
      const { rerender, unmount } = render(<BreadcrumbDeadline nodeId="node-1" />);
      openChip();
      return { unmount, now: (next: Partial<Node> | null) => { useNodeMock.mockReturnValue(next && createNode(next)); act(() => rerender(<BreadcrumbDeadline nodeId="node-1" />)); } };
    };
    const conflict = () => getChildDeadlineConflictsMock.mockResolvedValue([{ id: "bit-1" }]);

    it("stays open after a date, so that a time can follow", async () => {
      show();
      await click("Set all-day deadline");
      expect(updateNodeMock).toHaveBeenCalledOnce();
      expect(isOpen()).toBe(true);
      await click("Set timed deadline");
      expect(updateNodeMock).toHaveBeenCalledTimes(2);
    });

    it("shows a typed time, writes it once as its small window closes, and not at the digit", async () => {
      show();
      await click("Type 9");
      expect(screen.getByTestId("picker-value")).toHaveTextContent(JSON.stringify(TYPED));
      expect(updateNodeMock).not.toHaveBeenCalled();
      // Both small windows close by one press.
      act(() => { fireEvent.click(screen.getByRole("button", { name: "Close time" })); openChip(); });
      await act(async () => {});
      expect(updateNodeMock.mock.calls).toEqual([["node-1", TYPED]]);
    });

    it("writes and asks nothing for what is stored", async () => {
      conflict();
      show(TYPED);
      await click("Type 9");
      await click("Close time");
      expect(getChildDeadlineConflictsMock).not.toHaveBeenCalled();
      expect(updateNodeMock).not.toHaveBeenCalled();
    });

    it("saves a typed time as the Grid is left: at once, while it is checked and while it is asked about", async () => {
      const steps = [async () => {}, async () => { getChildDeadlineConflictsMock.mockReturnValue(new Promise(() => {})); await click("Close time"); }, async () => { conflict(); await click("Close time"); expect(screen.getByTestId("deadline-conflict-modal")).toBeInTheDocument(); }];
      for (const step of steps) {
        saveDeadlineLeftMock.mockClear();
        const { unmount } = show();
        await click("Type 9");
        await step();
        unmount();
        expect(saveDeadlineLeftMock.mock.calls).toEqual([["node-1", TYPED]]);
      }
      expect(updateNodeMock).not.toHaveBeenCalled();
    });

    it("asks about a typed time that a press outside closed only when the Grid is still there after it", async () => {
      vi.useFakeTimers();
      try {
        for (const isLeft of [true, false]) {
          conflict();
          const { unmount } = show();
          await click("Type 9");
          await act(async () => openChip());
          await act(async () => vi.advanceTimersByTimeAsync(300));
          expect(screen.queryByTestId("deadline-conflict-modal")).toBeNull();
          if (isLeft) unmount();
          await act(async () => vi.advanceTimersByTimeAsync(300));
          expect(screen.queryByTestId("deadline-conflict-modal") !== null).toBe(!isLeft);
        }
        expect(saveDeadlineLeftMock.mock.calls).toEqual([["node-1", TYPED]]);
      } finally {
        vi.useRealTimers();
      }
    });

    it("saves none that was taken back, written or replaced by a choice", async () => {
      conflict();
      const { unmount } = show();
      await click("Type 9");
      await click("Close time");
      await click("Cancel change");
      unmount();
      getChildDeadlineConflictsMock.mockResolvedValue([]);
      const next = show();
      await click("Type 9");
      await click("Set timed deadline");
      next.unmount();
      expect(saveDeadlineLeftMock).not.toHaveBeenCalled();
      expect(updateNodeMock).toHaveBeenCalledOnce();
    });

    it("lets the later of two choices win over a check that answers late", async () => {
      let late!: (found: { id: string }[]) => void;
      getChildDeadlineConflictsMock.mockReturnValueOnce(new Promise((resolve) => (late = resolve)));
      show();
      await click("Set all-day deadline");
      await click("Set timed deadline");
      await act(async () => late([{ id: "bit-1" }]));
      expect(screen.queryByTestId("deadline-conflict-modal")).toBeNull();
      expect(updateNodeMock.mock.calls).toMatchObject([["node-1", { deadlineAllDay: false }]]);
    });

    it("closes for a clear, and a deadline that comes back opens nothing", async () => {
      const { now } = show();
      await click("Clear deadline");
      now({ deadline: null });
      now({});
      expect(isOpen()).toBe(false);
    });

    it.each(["while it is typed", "while it is checked", "while it is asked about"])("a deadline cleared in another tab ends all of it, %s", async (when) => {
      let late!: (found: { id: string }[]) => void;
      if (when.includes("checked")) getChildDeadlineConflictsMock.mockReturnValueOnce(new Promise((resolve) => (late = resolve)));
      else conflict();
      const { now, unmount } = show();
      await click("Type 9");
      if (!when.includes("typed")) await click("Close time");
      now({ deadline: null });
      now({});
      await act(async () => late?.([{ id: "bit-1" }]));
      expect(isOpen()).toBe(false);
      expect(screen.queryByTestId("deadline-conflict-modal")).toBeNull();
      unmount();
      expect(saveDeadlineLeftMock).not.toHaveBeenCalled();
      expect(updateNodeMock).not.toHaveBeenCalled();
    });
  });
});
