"use client";

import { useDroppable } from "@dnd-kit/core";
import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { getGridFavoriteDropId, HELD_GAP } from "@/lib/grid-dnd";
import { railEdge } from "@/lib/rail-edge";

// What the Favorites show while something is dragged over them (SPEC §Favorites, Dragging).

function CardPlace({ place }: { place: number }) {
  const { setNodeRef } = useDroppable({ id: getGridFavoriteDropId(place), data: { kind: "grid-favorite-drop", place } });
  return <span ref={setNodeRef} hidden />;
}

/** The places for a project's card. They belong to the Grid's drag, so they stand outside the Favorites' own. */
export const CardPlaces = ({ count }: { count: number }) => Array.from({ length: count }, (_, place) => <CardPlace key={place} place={place} />);

/** Between two rows, without moving them. */
export const PlaceLine = () => <i aria-hidden="true" data-slot="sidebar-place-line" />;

/** The words beside the lit part. Fixed, since the rail cuts off what goes past its edge. */
export function LitWords({ partRef, children }: { partRef: RefObject<HTMLElement | null>; children: ReactNode }) {
  const wordsRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const words = wordsRef.current;
    const top = partRef.current?.getBoundingClientRect().top;
    if (words === null || top === undefined) return;
    words.style.top = `${top}px`;
    words.style.left = `${(railEdge() ?? 0) + HELD_GAP + 2}px`;
  });
  return (
    <span ref={wordsRef} aria-hidden="true" data-beside="" data-part="drop-word">
      {children}
    </span>
  );
}
