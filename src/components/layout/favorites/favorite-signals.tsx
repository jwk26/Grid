"use client";

import { useDroppable } from "@dnd-kit/core";
import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { getGridFavoriteDropId } from "@/lib/grid-dnd";
import { createPortal } from "react-dom";
import { HELD_GAP, railEdge } from "@/lib/rail-edge";
import type { FavoriteTarget } from "@/lib/favorite-dnd";
import type { Node } from "@/types";

// What the Favorites show while something is dragged over them (SPEC §Favorites, Dragging).

function CardPlace({ place }: { place: number }) {
  const { setNodeRef } = useDroppable({ id: getGridFavoriteDropId(place), data: { kind: "grid-favorite-drop", place } });
  return <span ref={setNodeRef} hidden />;
}

/** The places for a project's card. They belong to the Grid's drag, so they stand outside the Favorites' own. */
export const CardPlaces = ({ count }: { count: number }) => Array.from({ length: count }, (_, place) => <CardPlace key={place} place={place} />);

/** Where a place opens for what is held. */
export const Gap = () => <div aria-hidden="true" data-slot="sidebar-gap" />;

/** The gap among the rows. */
export const GAP = Symbol("gap");

/**
 * The Favorites as the drop would leave them, with a gap for what is held: the others make way, and close up when it
 * goes out. `held`: the Favorite that is dragged itself; `place`: among the others.
 */
export function makeWay(order: readonly Node[], held: string | null, place: FavoriteTarget | null): readonly (Node | typeof GAP)[] {
  const others = order.filter(({ id }) => id !== held);
  return typeof place === "number" ? [...others.slice(0, place), GAP, ...others.slice(place)] : others;
}

export const nameOf = (row: Node | typeof GAP): string => (row === GAP ? "gap" : row.id);

/** The rows with the unseen one that is dragged after the one it stood after, so that none changes its place in the page. */
export function withSource(rows: readonly (Node | typeof GAP)[], source: Node | null, order: readonly Node[]): readonly (Node | typeof GAP)[] {
  if (source === null) return rows;
  const before = order.slice(0, order.indexOf(source));
  const at = rows.findLastIndex((row) => row !== GAP && before.includes(row)) + 1;
  return [...rows.slice(0, at), source, ...rows.slice(at)];
}

/** The words beside the lit part, over the held card, and with the part as the rail scrolls. */
export function LitWords({ partRef, children }: { partRef: RefObject<HTMLElement | null>; children: ReactNode }) {
  const wordsRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const place = () => {
      const words = wordsRef.current;
      const top = partRef.current?.getBoundingClientRect().top;
      if (words === null || top === undefined) return;
      words.style.top = `${top}px`;
      words.style.left = `${(railEdge() ?? 0) + HELD_GAP + 2}px`;
    };
    place();
    window.addEventListener("scroll", place, true);
    return () => window.removeEventListener("scroll", place, true);
  }, [partRef]);
  return createPortal(
    <span ref={wordsRef} aria-hidden="true" data-beside="" data-part="drop-word">
      {children}
    </span>,
    document.body,
  );
}
