"use client";

import { useDndContext } from "@dnd-kit/core";
import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { railEdge } from "@/lib/rail-edge";

/** What tells the page one card from another; its picture has none of it. */
const NAMES = ["id", "data-grid-stop", "data-grid-item", "data-grid-cell", "data-item-id", "data-drag-active", "data-testid", "tabindex", "aria-describedby"];

const FACE = '[data-slot$="card-face"]';

/** The boxes around the card that its look depends on, without what else is in them. */
function pictureOf(card: HTMLElement): HTMLElement | null {
  const cell = card.closest<HTMLElement>(".grid-cell-container");
  const boxes = ["[data-slot=grid-frame]", "[data-grid-host]", "[data-grid-page]"].map((box) => card.closest<HTMLElement>(box));
  if (cell === null || boxes.includes(null)) return null;
  const around = boxes.map((box) => {
    const copy = box!.cloneNode(false) as HTMLElement;
    copy.style.display = "contents";
    return copy;
  });
  around.push(cell.cloneNode(true) as HTMLElement);
  around.reduce((outer, inner) => (outer.append(inner), inner));
  for (const copy of [around[0], ...around[0].querySelectorAll("*")]) for (const name of NAMES) copy.removeAttribute(name);
  return around[0];
}

/**
 * A card that is dragged by pointer, where it lies over the rail (Task 328): the Grid ends there and cuts off its
 * own. The picture lies exactly over the card, until one that can become a Favorite goes on as its icon.
 */
export function CardOverRail() {
  const { active, activatorEvent } = useDndContext();
  const layerRef = useRef<HTMLDivElement>(null);
  const isByPointer = active !== null && activatorEvent?.type !== "keydown";
  useLayoutEffect(() => {
    const layer = layerRef.current;
    if (layer === null) return;
    let frame = 0;
    const follow = () => {
      frame = requestAnimationFrame(follow);
      const card = document.querySelector<HTMLElement>('[data-drag-active="true"]');
      const face = card?.querySelector(FACE)?.getBoundingClientRect();
      const isIcon = document.querySelector('[data-slot="sidebar-held"][data-card]:not([hidden])') !== null;
      layer.hidden = !card || !face || isIcon || face.left >= (railEdge() ?? 0);
      if (layer.hidden || !card || !face) return;
      if (layer.firstChild === null) {
        const picture = pictureOf(card);
        if (picture !== null) layer.append(picture);
      }
      const place = layer.querySelector<HTMLElement>(".grid-cell-container");
      const cell = card.closest(".grid-cell-container")?.getBoundingClientRect();
      if (!place || !cell) return;
      Object.assign(place.style, { position: "fixed", width: `${cell.width}px`, height: `${cell.height}px` });
      // By its own face, whatever box around it the drag moves.
      const drawn = place.querySelector(FACE)?.getBoundingClientRect();
      if (drawn === undefined) return;
      place.style.left = `${(parseFloat(place.style.left) || 0) + face.left - drawn.left}px`;
      place.style.top = `${(parseFloat(place.style.top) || 0) + face.top - drawn.top}px`;
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [isByPointer]);
  return isByPointer ? createPortal(<div ref={layerRef} aria-hidden="true" data-slot="sidebar-card-over" hidden inert />, document.body) : null;
}
