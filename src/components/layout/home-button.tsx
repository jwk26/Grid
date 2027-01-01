"use client";

import { Home } from "lucide-react";
import type { RevealHandlers } from "@/hooks/use-breadcrumb-reveal";
import { useSidebarCopy } from "@/lib/copy/sidebar";
import { SidebarEntry } from "./sidebar-entry";

/**
 * The sidebar Home button (feedback F21): top-most on every route. It navigates
 * through the sidebar's departure-guarded `onNavigate`, so an Add draft or a
 * pending Inbox operation keeps its guard. On L0 it shows as the current page.
 * Hover or focus on it reveals the breadcrumb (`revealHandlers`), and it is briefly
 * emphasized when the breadcrumb folds into it (`landing`, F23).
 */
export function HomeButton({
  isCurrent,
  onNavigate,
  revealHandlers,
  landing = false,
}: {
  isCurrent: boolean;
  onNavigate: (href: string) => void;
  revealHandlers?: RevealHandlers;
  landing?: boolean;
}) {
  const copy = useSidebarCopy();

  return (
    <SidebarEntry
      // Where it reveals the path, that unfolds in the balloon's place.
      balloon={revealHandlers ? null : undefined}
      className="home-button"
      data-app-role="home-button"
      data-landing={landing ? "true" : undefined}
      icon={Home}
      isCurrent={isCurrent}
      label={copy.home}
      onBlur={revealHandlers?.onBlur}
      onClick={() => onNavigate("/")}
      onFocus={revealHandlers?.onFocus}
      onPointerEnter={revealHandlers?.onPointerEnter}
      onPointerLeave={revealHandlers?.onPointerLeave}
      onPointerMove={revealHandlers?.onPointerMove}
      sidebarKey="home"
    />
  );
}
