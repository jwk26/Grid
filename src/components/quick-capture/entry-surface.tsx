"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { KIND_ICONS } from "@/components/icons/kind-icons";
import { launcherText } from "@/components/launcher/launcher-row";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MenuGroup } from "@/components/ui/menu-part";
import { useLauncherPage } from "@/hooks/use-launcher-page";
import { isWindowFocusWanted } from "@/lib/bit-window-focus";
import { useSidebarCopy } from "@/lib/copy/sidebar";
import { ADD_BUTTON, focusAddButton, isFocusFree, isGridEntryWanted } from "@/lib/grid-stop";
import { swallowSecondPress } from "@/lib/press";
import { keepPlaced, RAIL_MENU_GAP, railEdge } from "@/lib/rail-edge";
import { createRequest, type CreateKind, type DimReason } from "@/lib/utils/launcher-results";
import { useLanguage } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";

// The `+` menu (SPEC §Quick Capture): the same over every page, hung from the rail's `+`. What each page allows and
// what a row opens is the launcher's answer.

/** The menu's own, never another overlay that took its place. */
function close() {
  const { activeOverlay, closeAll } = useQuickCaptureStore.getState();
  if (activeOverlay === "entry") closeAll();
}

/** Lays the box over the `+` and on to the edge of the rail, which change with the window. */
function followAddButton(box: HTMLElement | null) {
  if (box === null) return;
  return keepPlaced(() => {
    const at = document.querySelector(ADD_BUTTON)?.getBoundingClientRect();
    if (at) Object.assign(box.style, { left: `${at.left}px`, top: `${at.top}px`, width: `${(railEdge() ?? at.right) - at.left}px`, height: `${at.height}px` });
  });
}

/** The rows, in their two groups. */
export function EntryRows({ dims, onRun }: { dims: Readonly<Record<"node" | "bit", DimReason | null>>; onRun: (kind: CreateKind) => void }) {
  const text = launcherText(useLanguage());
  const copy = useSidebarCopy();
  const row = (kind: CreateKind, dim: DimReason | null) => {
    const Icon = KIND_ICONS[kind];
    return (
      <DropdownMenuItem
        dim={dim !== null}
        // The second press of a double click would close the window that opens.
        onClick={(event) => event.detail > 0 && swallowSecondPress(event)}
        onSelect={() => onRun(kind)}
        // An unavailable Grid says so itself, right beside the menu (user, 2026-12-31).
        reason={dim === null || dim === "unavailable" ? undefined : text.reason(dim, kind)}
      >
        <Icon />
        {text.kinds[kind]}
      </DropdownMenuItem>
    );
  };
  return (
    <>
      <MenuGroup head={copy.addLater}>{row("idea", null)}</MenuGroup>
      <DropdownMenuSeparator />
      <MenuGroup head={copy.addNow}>
        {row("node", dims.node)}
        {row("bit", dims.bit)}
      </MenuGroup>
    </>
  );
}

function EntryMenu() {
  const copy = useSidebarCopy();
  const page = useLauncherPage();
  const isByKey = useQuickCaptureStore((state) => state.isEntryByKey);
  // A row runs once the menu has closed and the `+` has the focus, which gets it back from what opened.
  const chosen = useRef<(() => void) | null>(null);

  function run(kind: CreateKind) {
    if (page === null) return;
    const { openIdeaWindow, openCreateDialog } = useQuickCaptureStore.getState();
    const { targets } = page;
    chosen.current = () => {
      const add = document.querySelector(ADD_BUTTON);
      if (kind === "idea") openIdeaWindow(add);
      else openCreateDialog(createRequest(targets, kind), add);
    };
  }

  function closed(event: Event) {
    event.preventDefault();
    // A page or a window that came meanwhile has it, or will take it.
    if (isFocusFree() && !isGridEntryWanted() && !isWindowFocusWanted()) focusAddButton();
    chosen.current?.();
    chosen.current = null;
  }

  // Not drawn until the page is read: a row would dim under the pointer.
  return (
    <DropdownMenu open={page !== null} onOpenChange={(isOpen) => isOpen || close()}>
      <DropdownMenuTrigger asChild>
        <span ref={followAddButton} aria-hidden="true" aria-label={copy.add} className="pointer-events-none fixed" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" onCloseAutoFocus={closed} openedByKey={isByKey} side="right" sideOffset={RAIL_MENU_GAP}>
        {page === null ? null : <EntryRows dims={{ node: page.targets.node.dim, bit: page.targets.bit.dim }} onRun={run} />}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function EntrySurface() {
  const isAsked = useQuickCaptureStore((state) => state.activeOverlay === "entry");
  const here = `${usePathname()}?${useSearchParams()?.get("bit") ?? ""}`;
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  if (isAsked && openedOn === null) setOpenedOn(here);
  if (!isAsked && openedOn !== null) setOpenedOn(null);
  // It goes in the same drawing as its page, so that the new page can take the focus.
  const isLeft = openedOn !== null && openedOn !== here;
  useEffect(() => {
    if (isLeft) close();
  }, [isLeft]);
  // The app is replaced (a sign-out, an expired session): the next one does not open with it.
  useEffect(() => close, []);
  return isAsked && !isLeft ? <EntryMenu /> : null;
}
