"use client";

import { useDroppable } from "@dnd-kit/core";
import { Archive, Calendar, Inbox, Plus, Search, Trash2, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { MouseEvent, ReactNode } from "react";
import { AccountButton } from "@/components/layout/account-button";
import { LIGHT_ONLY } from "@/components/layout/app-theme-provider";
import { BackupButton } from "@/components/layout/backup-button";
import { CalendarAddButton } from "@/components/layout/calendar-add-button";
import { ColorThemeToggle } from "@/components/layout/color-theme-toggle";
import { HomeButton } from "@/components/layout/home-button";
import { SidebarEntry } from "@/components/layout/sidebar-entry";
import { SidebarPageEntry } from "@/components/layout/sidebar-page-entry";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import type { UseBackup } from "@/hooks/use-backup";
import type { RevealHandlers } from "@/hooks/use-breadcrumb-reveal";
import type { DragActiveItem } from "@/hooks/use-dnd";
import { INBOX_BADGE_HIGH_THRESHOLD, INBOX_BADGE_WARM_THRESHOLD } from "@/lib/constants";
import { LAUNCHER_KEY_ELSEWHERE, useSidebarCopy } from "@/lib/copy/sidebar";
import { getGridDeleteDropId } from "@/lib/grid-dnd";
import { openLauncher } from "@/lib/launcher-open";
import { isMac } from "@/lib/platform";
import { cn } from "@/lib/utils";
import type { UrgencyLevel } from "@/types";

/** What a page tells the rail beside it. */
export type SidebarProps = {
  // While set, the `+` is a real disabled button with this reason as its wrapper's title (the
  // unavailable Grid, ST30).
  addDisabledReason?: string;
  onAddClick?: () => void;
  dragActiveItem?: DragActiveItem;
  isAddActive?: boolean;
  onNodeCreate?: () => void;
  onBitCreate?: () => void;
  // Hover and focus on Home reveal the breadcrumb (Grid pages only).
  homeRevealHandlers?: RevealHandlers;
  homeLanding?: boolean;
  // The revealed breadcrumb, rendered right after Home so its segments follow it in Tab order.
  breadcrumbSlot?: ReactNode;
};

// Until Phase 70 Task 332 takes it away.
function DeleteDropTarget() {
  const { isOver, setNodeRef } = useDroppable({
    id: getGridDeleteDropId(),
    data: { kind: "grid-delete-drop" },
  });

  return (
    <div
      ref={setNodeRef}
      aria-label="Drop here to delete"
      data-slot="sidebar-delete-target"
      className={cn("flex items-center justify-center rounded-lg text-destructive motion-safe:animate-jiggle", isOver && "bg-destructive/10")}
    >
      <X className="h-5 w-5" />
    </div>
  );
}

function getInboxBadgeTone(count: number): string {
  if (count >= INBOX_BADGE_HIGH_THRESHOLD) {
    return "bg-destructive text-destructive-foreground";
  }

  if (count >= INBOX_BADGE_WARM_THRESHOLD) {
    return "bg-priority-mid-bg text-priority-mid";
  }

  return "bg-muted text-muted-foreground";
}

function InboxBadge({ count }: { count: number }) {
  const shouldReduceMotion = useReducedMotion();

  if (count <= 0) {
    return null;
  }

  return (
    <motion.span
      animate={shouldReduceMotion ? false : undefined}
      className={cn(
        "absolute -top-1 -right-1 z-10 flex h-4 min-w-4 translate-x-[25%] -translate-y-[25%] items-center justify-center rounded-full px-1 font-mono text-[10px] font-bold leading-none tracking-tighter ring-2 ring-[hsl(var(--sidebar-bg))]",
        shouldReduceMotion ? "transition-none" : "transition-colors duration-150",
        getInboxBadgeTone(count),
      )}
      data-testid="inbox-badge"
      layout={shouldReduceMotion ? false : true}
      layoutId={shouldReduceMotion ? undefined : "inbox-badge"}
      transition={shouldReduceMotion ? undefined : { type: "spring", stiffness: 500, damping: 30 }}
    >
      {count >= 100 ? "99+" : count}
    </motion.span>
  );
}

/** The browser's own menu has no place on the rail; the path beside it and the windows it opens keep theirs. */
function refuseBrowserMenuOnRail(event: MouseEvent<HTMLElement>) {
  const { target, currentTarget } = event;
  // React hands up what happens in a window that an entry opened, though that lies elsewhere in the page.
  if (!(target instanceof Element) || !currentTarget.contains(target)) return;
  if (target.closest('[data-app-role="breadcrumb-slot"]') === null) event.preventDefault();
}

/**
 * The rail as it is drawn (SPEC §Sidebar): three zones in one part that scrolls in a window too low for it. The path
 * comes after Home in the document but is fixed, so the scrolling part does not cut it off; no zone may carry a
 * `filter`, `transform` or `opacity`, which would hold it there or fade it, so what dims is each entry.
 */
export function SidebarRail({
  addDisabledReason,
  backup,
  breadcrumbSlot,
  dragActiveItem,
  globalUrgency,
  homeLanding,
  homeRevealHandlers,
  isAddActive,
  onAddClick,
  onBitCreate,
  onNavigate,
  onNodeCreate,
  pageHrefs,
  pathname,
  scratchCount,
  sessionVariant,
}: SidebarProps & {
  /** The catalog's; the app reads its own. */
  backup?: UseBackup;
  globalUrgency: UrgencyLevel;
  onNavigate: (href: string) => void;
  /** `null` until the account's Nodes are read. */
  pageHrefs: { inbox: string | null; archive: string | null };
  pathname: string;
  scratchCount: number;
  sessionVariant: "guest" | "account";
}) {
  const copy = useSidebarCopy();
  const isDragging = Boolean(dragActiveItem);
  const isGridItemDrag = dragActiveItem?.type === "node" || dragActiveItem?.type === "bit";
  const isCalendarRoute = pathname.startsWith("/calendar/");

  return (
    <aside className="fixed left-0 top-0 z-[45] h-full" data-part="sidebar" onContextMenu={refuseBrowserMenuOnRail}>
      <div data-slot="sidebar-scroll">
        <div data-sidebar-zone="a">
          <HomeButton isCurrent={pathname === "/"} landing={homeLanding} onNavigate={onNavigate} revealHandlers={homeRevealHandlers} />
          {breadcrumbSlot ? (
            <div
              className="pointer-events-none fixed left-[calc(var(--sidebar-width)+0.75rem)] top-3 w-max max-w-[calc(100vw-var(--sidebar-width)-1.5rem)]"
              data-app-role="breadcrumb-slot"
            >
              {breadcrumbSlot}
            </div>
          ) : null}
          {isCalendarRoute ? (
            <CalendarAddButton onBitCreate={onBitCreate} onNodeCreate={onNodeCreate} />
          ) : addDisabledReason !== undefined ? (
            <div className="cursor-not-allowed" title={addDisabledReason}>
              <SidebarEntry className="pointer-events-none" disabled icon={Plus} isDim label={copy.add} sidebarKey="add" />
            </div>
          ) : (
            <div className={cn(!onAddClick && "pointer-events-none")}>
              <SidebarEntry
                aria-expanded={onAddClick ? isAddActive === true : undefined}
                data-app-role="add-button"
                icon={Plus}
                isDim={!onAddClick}
                isOpen={isAddActive}
                label={copy.add}
                onClick={onAddClick}
                sidebarKey="add"
              />
            </div>
          )}
          {isGridItemDrag && !dragActiveItem?.builtIn ? (
            <DeleteDropTarget />
          ) : (
            <SidebarEntry
              aria-keyshortcuts={isMac() ? "Meta+K" : "Control+K"}
              balloon={
                <span className="flex items-center gap-2.5">
                  {copy.launcher}
                  <kbd className="font-sans font-medium opacity-70">{isMac() ? copy.launcherKey : LAUNCHER_KEY_ELSEWHERE}</kbd>
                </span>
              }
              icon={Search}
              isDim={isDragging}
              label={copy.launcher}
              onClick={openLauncher}
              sidebarKey="launcher"
            />
          )}
        </div>
        <div aria-hidden="true" data-slot="sidebar-line" />
        <div data-sidebar-zone="b">
          <SidebarPageEntry
            href={pageHrefs.inbox}
            icon={Inbox}
            isCurrent={pathname === pageHrefs.inbox}
            isDim={isDragging}
            label={copy.ideas}
            onNavigate={onNavigate}
            sidebarKey="inbox"
          >
            <InboxBadge count={scratchCount} />
          </SidebarPageEntry>
          <SidebarPageEntry
            href="/calendar/weekly"
            icon={Calendar}
            isCurrent={isCalendarRoute}
            isDim={isDragging}
            label={copy.calendar}
            onNavigate={onNavigate}
            sidebarKey="calendar"
          >
            {globalUrgency ? (
              <span
                aria-hidden="true"
                data-slot="calendar-dot"
                className={cn(
                  "absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full ring-2 ring-[hsl(var(--sidebar-bg))]",
                  // Overdue takes the upper level's colour until the marks are drawn anew (Task 325).
                  globalUrgency === "near" ? "bg-urgency-near" : "bg-urgency-soon",
                )}
              />
            ) : null}
          </SidebarPageEntry>
          <SidebarPageEntry
            href={pageHrefs.archive}
            icon={Archive}
            isCurrent={pathname === pageHrefs.archive}
            isDim={isDragging}
            label={copy.archive}
            onNavigate={onNavigate}
            sidebarKey="archive"
          />
        </div>
        <div data-sidebar-zone="c">
          <SidebarEntry
            icon={Trash2}
            isCurrent={pathname === "/trash"}
            isDim={isDragging}
            label={copy.trash}
            onClick={() => onNavigate("/trash")}
            sidebarKey="trash"
          />
          <ColorThemeToggle isDim={isDragging} />
          {LIGHT_ONLY ? null : <ThemeToggle className="hover:bg-accent hover:text-foreground" />}
          <BackupButton backup={backup} variant={sessionVariant} />
          <AccountButton variant={sessionVariant} />
        </div>
      </div>
    </aside>
  );
}
