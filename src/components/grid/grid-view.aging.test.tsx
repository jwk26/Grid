import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Bit, Node } from "@/types";

type Observer = { next: (value: unknown) => void; error: (err: unknown) => void };
type FakeStore = {
  getAllActiveNodes: () => Promise<Node[]>;
  getAllActiveBits: () => Promise<Bit[]>;
  getChunks: () => Promise<[]>;
};

const harness = vi.hoisted(() => ({
  /** One for each account-wide read: the aging inputs, the counts. */
  reads: [] as { read: (store: unknown) => Promise<unknown>; observer: { next: (value: unknown) => void } }[],
}));

// The Grid hears of its size; jsdom has no layout.
vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
vi.mock("@/lib/db/datastore", () => ({
  liveRead: (read: (store: unknown) => Promise<unknown>) => ({
    subscribe: (observer: Observer) => {
      harness.reads.push({ read, observer });
      return { unsubscribe: vi.fn() };
    },
  }),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/", useSearchParams: () => new URLSearchParams(window.location.search),
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("motion/react", () => {
  const MOTION_PROPS = ["animate", "exit", "initial", "transition", "variants", "whileHover"];
  const strip = (props: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(props).filter(([key]) => !MOTION_PROPS.includes(key)));
  return {
    useIsPresent: () => true,
    useReducedMotion: () => false,
    AnimatePresence: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
    motion: {
      button: ({ children, ...props }: { children?: React.ReactNode }) => (
        <button {...strip(props)}>{children}</button>
      ),
      div: ({ children, ...props }: { children?: React.ReactNode }) => (
        <div {...strip(props)}>{children}</div>
      ),
    },
  };
});

vi.mock("@/hooks/use-grid-data", () => ({
  useGridData: vi.fn(),
}));

const { useGridData } = await import("@/hooks/use-grid-data");
const { GridView } = await import("./grid-view");

const DAY = 86_400_000;

function createNode(overrides: Partial<Node> & { id: string }): Node {
  return {
    title: overrides.id,
    color: "hsl(221, 83%, 53%)",
    icon: "Folder",
    deadline: null,
    deadlineAllDay: false,
    mtime: Date.now(),
    createdAt: Date.now(),
    parentId: null,
    level: 0,
    x: 0,
    y: 0,
    deletedAt: null,
    archivedAt: null,
    systemRole: null,
    hiddenFromGrid: false,
    version: 1,
    pastDeadlineDismissed: false,
    favoriteOrder: null,
    ...overrides,
  };
}

function createBit(overrides: Partial<Bit> & { id: string; parentId: string }): Bit {
  return {
    title: overrides.id,
    description: "",
    icon: "Folder",
    deadline: null,
    deadlineAllDay: false,
    priority: null,
    status: "active",
    mtime: Date.now(),
    createdAt: Date.now(),
    x: 0,
    y: 0,
    deletedAt: null,
    archivedAt: null,
    version: 1,
    pastDeadlineDismissed: false,
    ...overrides,
  };
}

afterEach(() => {
  cleanup();
  harness.reads.length = 0;
});

async function answer(store: FakeStore) {
  const answers = await Promise.all(harness.reads.map(async ({ read, observer }) => ({ observer, value: await read(store) })));
  act(() => answers.forEach(({ observer, value }) => observer.next(value)));
}

describe("GridView aging", () => {
  it("resolves every card's aging state from one account-wide pass", async () => {
    const now = Date.now();
    const old = now - 20 * DAY;
    const l0 = (id: string, x: number, overrides: Partial<Node> = {}) =>
      createNode({ id, x, mtime: old, ...overrides });

    const homeNodes = [
      l0("active-deep", 0),
      l0("all-old", 1),
      l0("all-complete", 2),
      l0("fresh-one", 3, { mtime: now }),
      l0("fresh-two", 4, { mtime: now }),
      l0("inbox", 5, { systemRole: "inbox" }),
    ];
    const allNodes = [
      ...homeNodes,
      createNode({ id: "deep-1", parentId: "active-deep", level: 1, mtime: old }),
      createNode({ id: "deep-2", parentId: "deep-1", level: 2, mtime: old }),
      createNode({ id: "old-1", parentId: "all-old", level: 1, mtime: old }),
    ];
    const allBits = [
      createBit({ id: "deep-bit", parentId: "deep-2", mtime: now }),
      createBit({ id: "old-bit", parentId: "old-1", mtime: old }),
      createBit({ id: "done-bit", parentId: "all-complete", mtime: old, status: "complete" }),
    ];
    vi.mocked(useGridData).mockReturnValue({ nodes: homeNodes, bits: [], isLoading: false });

    render(<GridView level={0} parentId={null} />);

    expect(harness.reads).toHaveLength(2);

    const store: FakeStore = {
      getAllActiveNodes: async () => allNodes,
      getAllActiveBits: async () => allBits,
      getChunks: async () => [],
    };
    await answer(store);

    const agingOf = (title: string) => screen.getByLabelText(title, { selector: "[data-triage-role=explorer-card-node]" }).dataset.aging;
    expect(agingOf("active-deep")).toBeUndefined();
    expect(agingOf("all-old")).toBe("neglected");
    expect(agingOf("all-complete")).toBe("neglected");
    expect(agingOf("fresh-one")).toBeUndefined();
    expect(agingOf("inbox")).toBeUndefined();
    expect(harness.reads).toHaveLength(2);
  });

  it("resolves Bit cards in a Node's Grid from the same pass", async () => {
    const now = Date.now();
    const parent = createNode({ id: "parent", mtime: now });
    const bits = [
      createBit({ id: "stale-bit", parentId: "parent", title: "Stale bit", x: 0, mtime: now - 8 * DAY }),
      createBit({ id: "old-bit", parentId: "parent", title: "Old bit", x: 1, mtime: now - 20 * DAY }),
      createBit({ id: "due-bit", parentId: "parent", title: "Due bit", x: 2, mtime: now - 20 * DAY, deadline: now + 3 * DAY }),
    ];
    vi.mocked(useGridData).mockReturnValue({ nodes: [], bits, isLoading: false });

    render(<GridView level={1} parentId="parent" />);
    await answer({ getAllActiveNodes: async () => [parent], getAllActiveBits: async () => bits, getChunks: async () => [] });

    const agingOf = (title: string) => screen.getByText(title).closest<HTMLElement>("[data-triage-role=explorer-card-bit]")!.dataset.aging;
    expect(agingOf("Stale bit")).toBe("stagnant");
    expect(agingOf("Old bit")).toBe("neglected");
    expect(agingOf("Due bit")).toBeUndefined();
  });
});
