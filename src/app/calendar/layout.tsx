"use client";

import { DndContext } from "@dnd-kit/core";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { ItemsPool } from "@/components/calendar/items-pool";
import { NodePool } from "@/components/calendar/node-pool";
import { Sidebar } from "@/components/layout/sidebar";
import { DeadlineConflictModal } from "@/components/shared/deadline-conflict-modal";
import { CalendarDataProvider } from "@/hooks/use-calendar-data";
import { useDnd } from "@/hooks/use-dnd";
import { calendarCollisionDetection } from "@/lib/calendar-dnd";
import { cn } from "@/lib/utils";
import { useCalendarStore } from "@/stores/calendar-store";
import { useToastAnchorStore } from "@/stores/toast-anchor-store";

export default function CalendarLayout({ children }: { children: ReactNode }) {
  return (
    <CalendarDataProvider>
      <CalendarFrame>{children}</CalendarFrame>
    </CalendarDataProvider>
  );
}

function CalendarFrame({ children }: { children: ReactNode }) {
  const {
    conflictState,
    handleConflictKeepChild,
    handleConflictUpdateParent,
    handleDragCancel,
    handleDragEnd,
    handleDragOver,
    handleDragStart,
    overTargetId,
    sensors,
  } = useDnd();
  const isMonth = usePathname() === "/calendar/monthly";
  const setToastDragActive = useToastAnchorStore((state) => state.setDragActive);
  const resetToastAnchor = useToastAnchorStore((state) => state.reset);
  const isPoolCollapsed = useCalendarStore((state) => state.isPoolCollapsed);
  const togglePool = useCalendarStore((state) => state.togglePool);

  // The toast stack is translucent and pointer-transparent while a Node or Bit is
  // dragged (F12); leaving the Calendar must not keep the flag.
  useEffect(() => resetToastAnchor, [resetToastAnchor]);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <main className="ml-sidebar flex min-w-0 flex-1 flex-col overflow-hidden">
        <DndContext
          // In a low window the month scrolled under a pointer held near its edge, and another week took the drop.
          // The week keeps it: a day out of sight is reached by it (Phase 75 mi-1).
          autoScroll={!isMonth}
          collisionDetection={calendarCollisionDetection}
          onDragCancel={() => {
            setToastDragActive(false);
            handleDragCancel();
          }}
          onDragEnd={(event) => {
            setToastDragActive(false);
            return handleDragEnd(event);
          }}
          onDragOver={handleDragOver}
          onDragStart={(event) => {
            setToastDragActive(true);
            handleDragStart(event);
          }}
          sensors={sensors}
        >
          <div className="flex min-h-0 flex-1">
            <motion.aside
              initial={{ width: "18rem" }}
              animate={{ width: isPoolCollapsed ? "3rem" : "18rem" }}
              transition={{ type: "tween", ease: "circOut", duration: 0.25 }}
              className="flex shrink-0 flex-col overflow-hidden border-r border-border bg-card"
            >
              <div
                className={cn(
                  "flex h-12 shrink-0 items-center border-b border-border px-2",
                  isPoolCollapsed ? "justify-center" : "justify-between",
                )}
              >
                {!isPoolCollapsed && (
                  <span className="text-sm font-semibold text-foreground">Pool</span>
                )}
                <button
                  type="button"
                  aria-label={isPoolCollapsed ? "Expand pool" : "Collapse pool"}
                  aria-expanded={!isPoolCollapsed}
                  aria-controls={isPoolCollapsed ? undefined : "calendar-pool-content"}
                  className="flex h-8 w-8 items-center justify-center rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
                  onClick={togglePool}
                >
                  {isPoolCollapsed ? (
                    <PanelLeftOpen className="h-4 w-4" />
                  ) : (
                    <PanelLeftClose className="h-4 w-4" />
                  )}
                </button>
              </div>

              <AnimatePresence>
                {!isPoolCollapsed && (
                  <div
                    id="calendar-pool-content"
                    className="flex min-h-0 flex-1 flex-col"
                  >
                    <div
                      className={cn(
                        "min-h-0 border-b border-border transition-colors",
                        overTargetId === "calendar-unschedule:nodes" && "bg-accent/60",
                      )}
                      style={{
                        flex: "0 0 calc(var(--calendar-node-pool-ratio) * 100%)",
                      }}
                    >
                      <NodePool />
                    </div>
                    <div
                      className={cn(
                        "min-h-0 flex-1 transition-colors",
                        overTargetId === "calendar-unschedule:items" && "bg-accent/60",
                      )}
                    >
                      <ItemsPool />
                    </div>
                  </div>
                )}
              </AnimatePresence>

              {isPoolCollapsed && (
                <div className="flex flex-1 items-start justify-center pt-4">
                  <span
                    className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/40"
                    style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                  >
                    POOL
                  </span>
                </div>
              )}
            </motion.aside>

            <section className="min-w-0 flex-1 overflow-hidden">{children}</section>
          </div>
        </DndContext>

        <DeadlineConflictModal
          open={conflictState.open}
          parentDeadline={conflictState.parentDeadline}
          parentDeadlineAllDay={conflictState.parentDeadlineAllDay}
          onKeepChild={handleConflictKeepChild}
          onUpdateParent={handleConflictUpdateParent}
        />
      </main>
    </div>
  );
}
