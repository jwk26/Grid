"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import { DragKeys } from "@/components/grid/drag-signals";
import { ProjectIcon } from "@/components/icons/project-icons";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import type { HeldFavorite } from "@/hooks/use-favorite-drag";
import { MOVE_COPY } from "@/lib/copy/move";
import { pickCopy } from "@/lib/copy/resource";
import { SIDEBAR_COPY } from "@/lib/copy/sidebar";
import { favoriteDropId, type FavoriteTarget } from "@/lib/favorite-dnd";
import { drawerBox, DRAWER_ROWS, isBesideGrid } from "@/lib/favorite-places";
import { HELD_GAP, railEdge } from "@/lib/rail-edge";
import { useLanguage } from "@/stores/locale-store";
import type { Node } from "@/types";

/** What makes an entry or a row movable. */
export function useFavoriteHandle({ id, title }: Node, place: number) {
  const { attributes, listeners, setNodeRef } = useDraggable({ id: `favorite:${id}`, data: { id, title, place } });
  return {
    setNodeRef,
    listeners,
    describedBy: attributes["aria-describedby"],
    roleDescription: pickCopy(MOVE_COPY, useLanguage()).favorite,
  };
}

/** `isInDrawer`: its node is the drawer's list, which then scrolls as the pointer comes near its edge. */
function Target({ target, isInDrawer }: { target: FavoriteTarget; isInDrawer: boolean }) {
  const { setNodeRef } = useDroppable({ id: favoriteDropId(target), data: { place: target } });
  const unseenRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    setNodeRef((isInDrawer && document.querySelector<HTMLElement>(DRAWER_ROWS)) || unseenRef.current);
  });
  return <span ref={unseenRef} hidden />;
}

export function FavoriteTargets({ count, places, isDrawerOpen }: { count: number; places: number; isDrawerOpen: boolean }) {
  return (
    <>
      {Array.from({ length: count }, (_, place) => (
        <Target key={place} isInDrawer={isDrawerOpen && place >= places} target={place} />
      ))}
      <Target isInDrawer={false} target="out" />
    </>
  );
}

const GAP_IN_VIEW = `[data-slot="sidebar-gap"]`;

type Point = { x: number; y: number };

/** Tells where the mouse or the finger is, until the returned function is called. */
function followPointer(tell: (point: Point) => void) {
  const until = new AbortController();
  const during = { capture: true, signal: until.signal };
  window.addEventListener("mousemove", ({ clientX, clientY }) => tell({ x: clientX, y: clientY }), during);
  window.addEventListener("touchmove", ({ touches }) => touches[0] && tell({ x: touches[0].clientX, y: touches[0].clientY }), during);
  return () => until.abort();
}

/** A project's card over the rail or the open drawer, which would cover it: it goes on as a Favorite, at the pointer (user, 2027-01-01). */
export function CardOnRail({ card: { icon, color } }: { card: Node }) {
  const chipRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(
    () =>
      followPointer(({ x, y }) => {
        const chip = chipRef.current;
        if (chip === null) return;
        chip.hidden = !isBesideGrid({ x, y });
        chip.style.left = `${x - chip.offsetWidth / 2}px`;
        chip.style.top = `${y - chip.offsetHeight / 2}px`;
      }),
    [],
  );
  return createPortal(
    <div ref={chipRef} aria-hidden="true" data-card="" data-slot="sidebar-held" hidden>
      <ProjectIcon color={color} name={icon} />
    </div>,
    document.body,
  );
}

/** The held Favorite: by pointer at the pointer, by key beside its place, with the keys. */
export function HeldOne({ held, isOut, heldRef }: { held: HeldFavorite; isOut: boolean; heldRef: RefObject<HTMLDivElement | null> }) {
  const { releaseToRemove } = pickCopy(SIDEBAR_COPY, useLanguage());
  const { press, favorite } = held;
  const { icon, color } = favorite;

  useLayoutEffect(() => {
    const chip = heldRef.current;
    if (chip === null) return;
    const edge = () => (railEdge() ?? 0) + HELD_GAP;
    const put = (middle: number, left: number) => {
      chip.style.top = `${middle - chip.offsetHeight / 2}px`;
      chip.style.left = `${left}px`;
      // With no room at its right the words stand at its left.
      const words = chip.querySelector<HTMLElement>('[data-part="drop-word"]');
      chip.toggleAttribute("data-flip", words !== null && left + chip.offsetWidth + 10 + words.offsetWidth > window.innerWidth);
    };
    if (press !== null) {
      const follow = ({ x, y }: Point) => put(y, x - chip.offsetWidth / 2);
      follow(press);
      return followPointer(follow);
    }
    // At each frame: the lists scroll, and the drawer takes its place a moment after it opens.
    let frame = 0;
    const beside = () => {
      const sign = document.querySelector(GAP_IN_VIEW);
      if (sign) {
        const box = sign.getBoundingClientRect();
        const drawer = sign.closest(DRAWER_ROWS) ? drawerBox() : null;
        // In a low window the drawer's end is the window's.
        put(Math.min((box.top + box.bottom) / 2, window.innerHeight - chip.offsetHeight / 2 - HELD_GAP), drawer ? drawer.right + HELD_GAP : edge());
      }
      frame = requestAnimationFrame(beside);
    };
    beside();
    return () => cancelAnimationFrame(frame);
  }, [heldRef, press]);

  // The place of a move by key is always in view.
  useEffect(() => {
    if (press !== null) return;
    document.querySelector(GAP_IN_VIEW)?.scrollIntoView({ block: "nearest" });
  });
  // Put back, its own place is.
  useEffect(
    () => () => {
      if (press === null) document.activeElement?.closest("[data-rail-stop]")?.scrollIntoView({ block: "nearest" });
    },
    [press],
  );

  return createPortal(
    <RedrawnScreen>
      {/* What lies under the pointer hears nothing of it. */}
      {press !== null ? <div data-slot="sidebar-held-over" onContextMenu={(event) => event.preventDefault()} /> : null}
      <div ref={heldRef} aria-hidden="true" data-slot="sidebar-held">
        <ProjectIcon color={color} name={icon} />
        {isOut ? (
          <>
            <i data-slot="sidebar-minus" />
            <span data-part="drop-word" data-removing="">{releaseToRemove}</span>
          </>
        ) : null}
        {press === null ? <DragKeys arrows={["↑", "↓"]} /> : null}
      </div>
    </RedrawnScreen>,
    document.body,
  );
}
