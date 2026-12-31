"use client";

import { Archive, Calendar, Lightbulb, Plus, Search, Trash2 } from "lucide-react";
import type { MouseEvent, ReactNode } from "react";
import { AccountButton } from "@/components/layout/account-button";
import { LIGHT_ONLY } from "@/components/layout/app-theme-provider";
import { BackupButton } from "@/components/layout/backup-button";
import { CalendarAddButton } from "@/components/layout/calendar-add-button";
import { ColorThemeToggle } from "@/components/layout/color-theme-toggle";
import { HomeButton } from "@/components/layout/home-button";
import { SidebarEntry, type SidebarKey } from "@/components/layout/sidebar-entry";
import { SidebarPageEntry } from "@/components/layout/sidebar-page-entry";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Count } from "@/components/ui/count";
import { Signal } from "@/components/ui/signal";
import { useArrival } from "@/hooks/use-arrival";
import { RailProvider, useRailFocus } from "@/hooks/use-rail-focus";
import type { UseBackup } from "@/hooks/use-backup";
import type { RevealHandlers } from "@/hooks/use-breadcrumb-reveal";
import { fill } from "@/lib/copy/resource";
import { LAUNCHER_KEY_ELSEWHERE, useSidebarCopy } from "@/lib/copy/sidebar";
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
  isAddActive?: boolean;
  onNodeCreate?: () => void;
  onBitCreate?: () => void;
  // Hover and focus on Home reveal the breadcrumb (Grid pages only).
  homeRevealHandlers?: RevealHandlers;
  homeLanding?: boolean;
  // The revealed breadcrumb, rendered right after Home so its segments follow it in Tab order.
  breadcrumbSlot?: ReactNode;
};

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
 * `filter`, `transform` or `opacity`, which would hold it there or fade it, so what dims is each entry. The part is
 * one Tab stop, a toolbar, and the path its own stops after or before it (`use-rail-focus.ts`).
 */
export function SidebarRail({
  addDisabledReason,
  backup,
  breadcrumbSlot,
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
  const isCalendarRoute = pathname.startsWith("/calendar/");
  // The entry whose page is in view.
  const currentKey: SidebarKey | null =
    pathname === "/" ? "home"
    : pathname === pageHrefs.inbox ? "inbox"
    : isCalendarRoute ? "calendar"
    : pathname === pageHrefs.archive ? "archive"
    : pathname === "/trash" ? "trash"
    : null;
  const { rail, railProps } = useRailFocus<HTMLDivElement>(pathname, currentKey, "home");
  const isArriving = useArrival(pathname, currentKey);

  return (
    <aside className="fixed left-0 top-0 z-[45] h-full" data-part="sidebar" onContextMenu={refuseBrowserMenuOnRail}>
      <RailProvider value={rail}>
        <div aria-orientation="vertical" data-arriving={isArriving ? "" : undefined} data-slot="sidebar-scroll" role="toolbar" {...railProps}>
          <div data-sidebar-zone="a">
            <HomeButton isCurrent={currentKey === "home"} landing={homeLanding} onNavigate={onNavigate} revealHandlers={homeRevealHandlers} />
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
            <SidebarEntry
              aria-keyshortcuts={isMac() ? "Meta+K" : "Control+K"}
              balloon={
                <span className="flex items-center gap-2.5">
                  {copy.launcher}
                  <kbd className="font-sans font-medium opacity-70">{isMac() ? copy.launcherKey : LAUNCHER_KEY_ELSEWHERE}</kbd>
                </span>
              }
              icon={Search}
              label={copy.launcher}
              onClick={openLauncher}
              sidebarKey="launcher"
            />
          </div>
          <div aria-hidden="true" data-slot="sidebar-line" />
          <div data-sidebar-zone="b">
            <SidebarPageEntry
              href={pageHrefs.inbox}
              icon={Lightbulb}
              isCurrent={currentKey === "inbox"}
              label={copy.ideas}
              markedName={scratchCount > 0 ? fill(copy.ideasMarked, { n: scratchCount }) : undefined}
              onNavigate={onNavigate}
              sidebarKey="inbox"
            >
              <Count value={scratchCount} />
            </SidebarPageEntry>
            <SidebarPageEntry
              href="/calendar/weekly"
              icon={Calendar}
              isCurrent={currentKey === "calendar"}
              label={copy.calendar}
              markedName={globalUrgency === null ? undefined : globalUrgency === "overdue" ? copy.calendarOverdue : copy.calendarNear}
              onNavigate={onNavigate}
              sidebarKey="calendar"
            >
              <Signal urgency={globalUrgency} />
            </SidebarPageEntry>
            <SidebarPageEntry
              href={pageHrefs.archive}
              icon={Archive}
              isCurrent={currentKey === "archive"}
              label={copy.archive}
              onNavigate={onNavigate}
              sidebarKey="archive"
            />
          </div>
          <div data-sidebar-zone="c">
            <SidebarEntry
              icon={Trash2}
              isCurrent={currentKey === "trash"}
              label={copy.trash}
              onClick={() => onNavigate("/trash")}
              sidebarKey="trash"
            />
            <ColorThemeToggle />
            {/* No entry yet: with dark back it would be a second Tab stop. */}
            {LIGHT_ONLY ? null : <ThemeToggle className="hover:bg-accent hover:text-foreground" />}
            <BackupButton backup={backup} variant={sessionVariant} />
            <AccountButton variant={sessionVariant} />
          </div>
        </div>
      </RailProvider>
    </aside>
  );
}
