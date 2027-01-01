import { cleanup, render } from "@testing-library/react";
import type { Collision, CollisionDetection, DndContextProps } from "@dnd-kit/core";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";

const context = vi.hoisted(() => ({}) as Pick<DndContextProps, "collisionDetection" | "autoScroll">);
const route = vi.hoisted(() => ({ path: "/calendar/weekly" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.path }));
// All of dnd-kit is real but the context, which hands over the rule the page gives it.
vi.mock("@dnd-kit/core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@dnd-kit/core")>()),
  DndContext: ({ children, collisionDetection, autoScroll }: DndContextProps) => {
    Object.assign(context, { collisionDetection, autoScroll });
    return children;
  },
}));
vi.mock("motion/react", () => ({ motion: { aside: "div" }, AnimatePresence: ({ children }: { children: ReactNode }) => children }));
vi.mock("@/hooks/use-calendar-drop", () => ({ useCalendarDrop: () => ({ conflictState: { open: false }, overTargetId: null, sensors: [] }) }));
vi.mock("@/components/layout/sidebar", () => ({ Sidebar: () => null }));
vi.mock("@/hooks/use-calendar-data", () => ({ CalendarDataProvider: ({ children }: { children: ReactNode }) => children }));
vi.mock("@/components/calendar/items-pool", () => ({ ItemsPool: () => null }));
vi.mock("@/components/calendar/node-pool", () => ({ NodePool: () => null }));
vi.mock("@/components/shared/deadline-conflict-modal", () => ({ DeadlineConflictModal: () => null }));

const { default: CalendarLayout } = await import("@/app/calendar/layout");

afterEach(cleanup);

const box = (left: number, top: number, width: number, height: number) => ({ left, top, width, height, right: left + width, bottom: top + height });

// The rule itself is tested in `calendar-dnd.test.ts`; this holds that the page uses it (Phase 67 mi-9).
it("lets a card on a narrow Monday go on Monday, not on the pool whose corners are nearer", () => {
  render(<CalendarLayout>{null}</CalendarLayout>);
  const targets = { items: box(48, 595, 287, 365), monday: box(360, 90, 140, 846) };
  const args = {
    active: { id: "placed:card" },
    collisionRect: box(377, 800, 106, 40),
    droppableRects: new Map(Object.entries(targets)),
    droppableContainers: Object.keys(targets).map((id) => ({ id, node: { current: null } })),
    pointerCoordinates: { x: 420, y: 820 },
  } as unknown as Parameters<CollisionDetection>[0];

  expect((context.collisionDetection?.(args) as Collision[])[0]?.id).toBe("monday");
});

// The library scrolled the month under a pointer that had come back, and another week took the drop (Task 360).
it.each([
  ["/calendar/monthly", false],
  ["/calendar/weekly", true],
])("lets the library scroll during a drag on %s: %s", (path, isOn) => {
  route.path = path;
  render(<CalendarLayout>{null}</CalendarLayout>);
  expect(context.autoScroll).toBe(isOn);
});
