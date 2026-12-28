import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GRID_COLS, GRID_ROWS } from "@/lib/constants";
import type { Bit } from "@/types";
import { GridView } from "./grid-view";

const push = vi.fn();

// The Grid hears of its size; jsdom has no layout.
vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
vi.mock("next/navigation", () => ({
  usePathname: () => "/grid/parent-node", useSearchParams: () => new URLSearchParams(window.location.search),
  useRouter: () => ({ push }),
}));

vi.mock("motion/react", () => ({
  useIsPresent: () => true,
  useReducedMotion: () => false,
  AnimatePresence: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
  motion: {
    button: ({
      animate,
      children,
      transition,
      variants,
      whileHover,
      ...props
    }: {
      animate?: string;
      children?: React.ReactNode;
      className?: string;
      style?: React.CSSProperties;
      transition?: unknown;
      variants?: unknown;
      whileHover?: string;
    }) => (
      <button
        data-motion-animate={animate}
        data-motion-transition={JSON.stringify(transition)}
        data-motion-variants={JSON.stringify(variants)}
        data-motion-while-hover={whileHover}
        {...props}
      >
        {children}
      </button>
    ),
    div: ({
      animate,
      children,
      ...props
    }: {
      animate?: string;
      children?: React.ReactNode;
      className?: string;
      style?: React.CSSProperties;
    }) => (
      <div data-motion-animate={animate} {...props}>
        {children}
      </div>
    ),
  },
}));

vi.mock("@/hooks/use-card-counts", async () => {
  const { readCounts } = await import("@/hooks/card-counts-test-utils");
  return { useCardCounts: () => readCounts };
});
vi.mock("@/hooks/use-aging-inputs", () => ({
  useAgingInputs: vi.fn(() => new Map()),
}));

vi.mock("@/hooks/use-grid-data", () => ({
  useGridData: vi.fn(),
}));

const { useGridData } = await import("@/hooks/use-grid-data");

function createBit(overrides: Partial<Bit>): Bit {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    title: overrides.title ?? "Bit",
    description: overrides.description ?? "",
    icon: overrides.icon ?? "Folder",
    deadline: overrides.deadline ?? null,
    deadlineAllDay: overrides.deadlineAllDay ?? false,
    priority: overrides.priority ?? null,
    status: overrides.status ?? "active",
    mtime: overrides.mtime ?? Date.now(),
    createdAt: overrides.createdAt ?? Date.now(),
    parentId: overrides.parentId ?? "parent-node",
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

describe("GridView", () => {
  it("renders bits as clickable bit cards and applies the level background token", () => {
    vi.mocked(useGridData).mockReturnValue({
      nodes: [],
      bits: [
        createBit({
          id: "bit-1",
          title: "Ship Phase 4",
          deadline: new Date("2027-01-01T00:00:00.000Z").getTime(),
        }),
      ],
      isLoading: false,
    });
    const { container } = render(
      <GridView
        level={2}
        onAddAtCell={vi.fn()}
        parentId="parent-node"
      />,
    );

    fireEvent.click(screen.getByText("Ship Phase 4").closest('[role="button"]')!);

    expect(push).toHaveBeenCalledWith("/grid/parent-node?bit=bit-1");
    expect((container.firstChild as HTMLElement).style.getPropertyValue("--card-ground")).toBe("hsl(var(--grid-bg-l2))");
  });

  it("renders grid-cell-container class on every cell wrapper", () => {
    vi.mocked(useGridData).mockReturnValue({
      nodes: [],
      bits: [],
      isLoading: false,
    });

    const { container } = render(
      <GridView
        level={0}
        onAddAtCell={vi.fn()}
        parentId={null}
      />,
    );

    const cellWrappers = container.querySelectorAll(".grid-cell-container");
    expect(cellWrappers).toHaveLength(GRID_COLS * GRID_ROWS);
  });

  it("puts the draggable contract on the visible bit-card surface", () => {
    vi.mocked(useGridData).mockReturnValue({
      nodes: [],
      bits: [
        createBit({
          id: "bit-1",
          title: "Ship Phase 4",
        }),
      ],
      isLoading: false,
    });

    render(
      <GridView
        level={1}
        onAddAtCell={vi.fn()}
        parentId="parent-node"
      />,
    );

    const bitCard = screen.getByText("Ship Phase 4").closest('[role="button"]');

    expect(bitCard).not.toBeNull();
    expect(bitCard).toHaveAttribute("data-grid-item", "true");
    expect(bitCard).toHaveClass("cursor-grab", "active:cursor-grabbing", "select-none");
  });
});
