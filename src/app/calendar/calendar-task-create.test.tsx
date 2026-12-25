import { cleanup, render } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { useCalendarStore } from "@/stores/calendar-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";

const sidebar = vi.hoisted(() => ({}) as { onBitCreate?: () => void });
vi.mock("@/components/layout/sidebar", () => ({ Sidebar: (props: object) => (Object.assign(sidebar, props), null) }));
vi.mock("motion/react", () => ({ motion: { aside: "div" }, AnimatePresence: ({ children }: { children: ReactNode }) => children }));
vi.mock("@dnd-kit/core", () => ({ DndContext: ({ children }: { children: ReactNode }) => children, closestCorners: () => null }));
vi.mock("@/hooks/use-dnd", () => ({ useDnd: () => ({ conflictState: { open: false }, overTargetId: null, sensors: [] }) }));
vi.mock("@/components/calendar/items-pool", () => ({ ItemsPool: () => null }));
vi.mock("@/components/calendar/node-pool", () => ({ NodePool: () => null }));
vi.mock("@/components/shared/deadline-conflict-modal", () => ({ DeadlineConflictModal: () => null }));

const { default: CalendarLayout } = await import("@/app/calendar/layout");
afterEach(cleanup);

it("asks for a task with no parent, whatever the Pool shows (SPEC Quick Capture, Outside a Grid)", () => {
  useCalendarStore.setState({ drillDownPath: ["work"] });
  render(<CalendarLayout><div /></CalendarLayout>);
  sidebar.onBitCreate?.();
  expect(useQuickCaptureStore.getState().createDialog).toMatchObject({ kind: "bit", parentId: null, grid: { id: null, level: 0 } });
});
