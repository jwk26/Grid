"use client";

import { RailMenu } from "@/components/layout/rail-menu";
import { SidebarEntry, type SidebarEntryProps } from "@/components/layout/sidebar-entry";

/** A built-in entry: a click or `Enter` goes to its page, and its menu holds Open alone. */
export function SidebarPageEntry({
  href,
  onNavigate,
  ...entry
}: Pick<SidebarEntryProps, "sidebarKey" | "icon" | "label" | "markedName" | "isCurrent" | "children"> & {
  /** `null` until the account's Nodes are read: the entry holds its place and does nothing. */
  href: string | null;
  onNavigate: (href: string) => void;
}) {
  const open = () => {
    if (href !== null) onNavigate(href);
  };
  return (
    <RailMenu isReady={href !== null} label={entry.label} onRun={open} subject={{ kind: "node", builtIn: true }}>
      {(menu) => <SidebarEntry {...entry} {...menu} onClick={open} />}
    </RailMenu>
  );
}
