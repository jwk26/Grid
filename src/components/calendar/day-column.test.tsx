import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Bit, Node } from "@/types";
import { DayColumn } from "./day-column";

const pushMock = vi.hoisted(() => vi.fn());
const setNodeRefMock = vi.hoisted(() => vi.fn());
const unscheduleBitMock = vi.hoisted(() => vi.fn());
const unscheduleChunkMock = vi.hoisted(() => vi.fn());
const unscheduleNodeMock = vi.hoisted(() => vi.fn());
const useDraggableMock = vi.hoisted(() => vi.fn());

type MotionDivProps = React.ComponentProps<"div"> & {
  animate?: unknown;
  initial?: unknown;
  layout?: unknown;
  transition?: unknown;
  variants?: unknown;
};

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

vi.mock("motion/react", () => ({
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
  motion: {
    div: ({ children, ...props }: MotionDivProps) => {
      const divProps = { ...props };
      delete divProps.animate;
      delete divProps.initial;
      delete divProps.layout;
      delete divProps.transition;
      delete divProps.variants;
      return <div {...divProps}>{children}</div>;
    },
  },
  useReducedMotion: () => false,
}));

vi.mock("@dnd-kit/core", () => ({
  useDroppable: () => ({ isOver: false, setNodeRef: vi.fn() }),
  useDraggable: useDraggableMock,
}));

vi.mock("@/hooks/use-calendar-actions", () => ({
  useCalendarActions: () => ({
    unscheduleBit: unscheduleBitMock,
    unscheduleChunk: unscheduleChunkMock,
    unscheduleNode: unscheduleNodeMock,
  }),
}));

vi.mock("./compact-bit-item", () => ({
  CompactBitItem: ({ item }: { item: { title: string } }) => <div>{item.title}</div>,
}));

function createNode(overrides: Partial<Node> = {}): Node {
  const timestamp = overrides.createdAt ?? 1_700_000_000_000;

  return {
    id: overrides.id ?? crypto.randomUUID(),
    title: overrides.title ?? "Node",
    color: overrides.color ?? "hsl(221, 83%, 53%)",
    icon: overrides.icon ?? "Folder",
    deadline: overrides.deadline ?? null,
    deadlineAllDay: overrides.deadlineAllDay ?? false,
    mtime: overrides.mtime ?? timestamp,
    createdAt: timestamp,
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

function createBit(overrides: Partial<Bit> = {}): Bit {
  const timestamp = overrides.createdAt ?? 1_700_000_000_000;

  return {
    id: overrides.id ?? crypto.randomUUID(),
    title: overrides.title ?? "Bit",
    description: overrides.description ?? "",
    icon: overrides.icon ?? "Box",
    deadline: overrides.deadline ?? null,
    deadlineAllDay: overrides.deadlineAllDay ?? false,
    priority: overrides.priority ?? null,
    status: overrides.status ?? "active",
    mtime: overrides.mtime ?? timestamp,
    createdAt: timestamp,
    parentId: overrides.parentId ?? "node-1",
    x: overrides.x ?? 0,
    y: overrides.y ?? 0,
    deletedAt: overrides.deletedAt ?? null,
    archivedAt: overrides.archivedAt ?? null,
    version: overrides.version ?? 1,
    pastDeadlineDismissed: overrides.pastDeadlineDismissed ?? false,
  };
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

beforeEach(() => {
  useDraggableMock.mockReturnValue({
    attributes: { "data-drag-source": "true" },
    listeners: {},
    setNodeRef: setNodeRefMock,
    transform: null,
    isDragging: false,
  });
});

describe("DayColumn", () => {
  it("renders every item in collapsed mode and uses the header button to expand", () => {
    const onExpand = vi.fn();
    const items = [
      createNode({ title: "Node A" }),
      createNode({ title: "Node B" }),
      createNode({ title: "Node C" }),
      createNode({ title: "Node D" }),
      createNode({ title: "Node E" }),
      createBit({ title: "Bit F", priority: "high" }),
    ];

    render(
      <DayColumn
        date={new Date(2026, 3, 15)}
        isExpanded={false}
        isToday={false}
        items={items}
        onExpand={onExpand}
        parentColorMap={new Map()}
      />,
    );

    expect(screen.queryByText(/\+\d+ more/i)).not.toBeInTheDocument();
    expect(screen.getByText("Node E")).toBeInTheDocument();
    expect(screen.getByText("Bit F")).toBeInTheDocument();

    const headerButton = screen.getByRole("button", { name: /wed 15 6 items/i });
    expect(headerButton.parentElement).toHaveAttribute(
      "style",
      expect.stringContaining("var(--calendar-cell-bg)"),
    );

    fireEvent.click(headerButton);

    expect(onExpand).toHaveBeenCalledTimes(1);
  });

  it("keeps today emphasized in both expanded and collapsed states", () => {
    const { rerender } = render(
      <DayColumn
        date={new Date(2026, 3, 15)}
        isExpanded={false}
        isToday
        items={[]}
        onExpand={vi.fn()}
        parentColorMap={new Map()}
      />,
    );

    expect(screen.getByText("15")).toHaveClass("text-primary");
    expect(
      screen.getByRole("button", { name: /wed 15 0 items/i }).parentElement,
    ).toHaveAttribute(
      "style",
      expect.stringContaining("var(--calendar-today-shadow)"),
    );

    rerender(
      <DayColumn
        date={new Date(2026, 3, 15)}
        isExpanded
        isToday
        items={[]}
        onExpand={vi.fn()}
        parentColorMap={new Map()}
      />,
    );

    expect(screen.getByText("15")).toHaveClass("text-primary");
    expect(
      screen.getByRole("button", { name: /wed 15 0 items/i }).parentElement,
    ).toHaveAttribute(
      "style",
      expect.stringContaining("var(--calendar-today-shadow)"),
    );
  });

  it("renders the single node card as a draggable placed surface", () => {
    useDraggableMock.mockReturnValue({
      attributes: { "data-drag-source": "true" },
      listeners: {},
      setNodeRef: setNodeRefMock,
      transform: { x: 6, y: 4 },
      isDragging: true,
    });

    const node = createNode({ id: "node-1", title: "Roadmap" });

    render(
      <DayColumn
        date={new Date(2026, 3, 15)}
        isExpanded
        isToday={false}
        items={[node]}
        onExpand={vi.fn()}
        parentColorMap={new Map()}
      />,
    );

    const openButton = screen.getByRole("button", { name: "Open Roadmap" });
    const root = openButton.closest('[data-drag-source="true"]');
    const unscheduleButton = screen.getByRole("button", { name: "Unschedule Roadmap" });

    expect(useDraggableMock).toHaveBeenCalledWith({
      id: "placed:node-1",
      data: { id: "node-1", type: "node", title: "Roadmap" },
    });
    expect(root).toHaveAttribute("data-drag-source", "true");
    expect(root).toHaveClass("cursor-grabbing", "opacity-40");
    expect(root).toHaveStyle({ transform: "translate3d(6px, 4px, 0)" });
    expect(openButton).toHaveClass("cursor-pointer");
    expect(openButton).toHaveClass("focus-visible:ring-2", "focus-visible:ring-ring");
    expect(unscheduleButton).toHaveClass("h-8", "w-8", "rounded-md", "cursor-pointer");
    expect(unscheduleButton).toHaveClass("focus-visible:ring-2", "focus-visible:ring-ring");

    fireEvent.click(unscheduleButton);

    expect(unscheduleNodeMock).toHaveBeenCalledWith("node-1");
  });

  it.each([1, 2])("opens a project of Home and takes its date away, with %i on the day", (count) => {
    useDraggableMock.mockReturnValue({ attributes: {}, listeners: {}, setNodeRef: setNodeRefMock, transform: null, isDragging: false });
    const items = ["캠핑", "여행"].slice(0, count).map((title) => createNode({ id: title, title, level: 0, parentId: null }));
    render(<DayColumn date={new Date(2026, 3, 15)} isExpanded isToday={false} items={items} onExpand={vi.fn()} parentColorMap={new Map()} />);
    fireEvent.click(screen.getByRole("button", { name: "Open 캠핑" }));
    expect(pushMock).toHaveBeenCalledWith("/grid/캠핑");
    fireEvent.click(screen.getByRole("button", { name: "Unschedule 캠핑" }));
    expect(unscheduleNodeMock).toHaveBeenCalledWith("캠핑");
  });

  it("renders the single bit card as a draggable placed surface", () => {
    const bit = createBit({
      id: "bit-1",
      title: "Ship Phase 4",
      deadline: new Date("2026-04-15T09:00:00.000Z").getTime(),
    });

    render(
      <DayColumn
        date={new Date(2026, 3, 15)}
        isExpanded
        isToday={false}
        items={[bit]}
        onExpand={vi.fn()}
        parentColorMap={new Map([["bit-1", "hsl(12, 78%, 55%)"]])}
      />,
    );

    const openButton = screen.getByRole("button", { name: "Open Ship Phase 4" });
    const root = openButton.closest('[data-drag-source="true"]');
    const unscheduleButton = screen.getByRole("button", {
      name: "Unschedule Ship Phase 4",
    });

    expect(useDraggableMock).toHaveBeenCalledWith({
      id: "placed:bit-1",
      data: {
        id: "bit-1",
        type: "bit",
        title: "Ship Phase 4",
        parentId: "node-1",
      },
    });
    expect(root).toHaveAttribute("data-drag-source", "true");
    expect(root).toHaveClass("cursor-grab");
    expect(openButton).toHaveClass("cursor-pointer");
    expect(openButton).toHaveClass("focus-visible:ring-2", "focus-visible:ring-ring");
    expect(unscheduleButton).toHaveClass("h-8", "w-8", "rounded-md", "cursor-pointer");
    expect(unscheduleButton).toHaveClass("focus-visible:ring-2", "focus-visible:ring-ring");

    fireEvent.click(unscheduleButton);

    expect(unscheduleBitMock).toHaveBeenCalledWith("bit-1");
  });

  it("renders compact node rows as draggable placed surfaces when the day has multiple nodes", () => {
    render(
      <DayColumn
        date={new Date(2026, 3, 15)}
        isExpanded
        isToday={false}
        items={[
          createNode({ id: "node-1", title: "Roadmap" }),
          createNode({ id: "node-2", title: "Marketing" }),
        ]}
        onExpand={vi.fn()}
        parentColorMap={new Map()}
      />,
    );

    const openButton = screen.getByRole("button", { name: "Open Roadmap" });
    const root = openButton.closest('[data-drag-source="true"]');
    const unscheduleButton = screen.getByRole("button", { name: "Unschedule Roadmap" });

    expect(useDraggableMock).toHaveBeenCalledWith({
      id: "placed:node-1",
      data: { id: "node-1", type: "node", title: "Roadmap" },
    });
    expect(useDraggableMock).toHaveBeenCalledWith({
      id: "placed:node-2",
      data: { id: "node-2", type: "node", title: "Marketing" },
    });
    expect(root).toHaveAttribute("data-drag-source", "true");
    expect(root).toHaveClass("cursor-grab");
    expect(openButton).toHaveClass("focus-visible:ring-2", "focus-visible:ring-ring");
    expect(unscheduleButton).toHaveClass("focus-visible:ring-2", "focus-visible:ring-ring");
  });
});
