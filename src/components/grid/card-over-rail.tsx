"use client";

import { useDndContext } from "@dnd-kit/core";
import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { KIND_ICONS } from "@/components/icons/kind-icons";
import { ProjectIcon } from "@/components/icons/project-icons";
import { canMove } from "@/hooks/use-favorite-motion";
import { useFavoriteCard } from "@/hooks/use-drop-answer";
import { isBesideGrid } from "@/lib/favorite-places";
import { followPointer, type Point } from "@/lib/follow-pointer";
import { railEdge } from "@/lib/rail-edge";
import type { Node } from "@/types";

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

const SHRINK: KeyframeAnimationOptions = { duration: 180, easing: "cubic-bezier(0.2, 0, 0, 1)" };

/** From the card's place and size to the icon at the pointer. */
function shrink(icon: HTMLElement, card: DOMRect, { x, y }: Point) {
  const by = `translate(${card.left + card.width / 2 - x}px, ${card.top + card.height / 2 - y}px)`;
  icon.animate([{ transform: `${by} scale(${card.width / icon.offsetWidth}, ${card.height / icon.offsetHeight})` }, { transform: "none" }], SHRINK);
}

/** And back: the card grows from the icon's size, and its picture over the rail with it. */
const grow = (face: Element, size: number) => face.animate([{ scale: size / face.getBoundingClientRect().width }, { scale: 1 }], SHRINK);

/**
 * Once the pointer is on the rail a card goes on as its icon, at the pointer (user, 2027-01-01): what is held never
 * parts from it, and the card would cover the rail. One that the Favorites cannot take is pale there.
 */
function CardAsIcon({ project }: { project: Node | null }) {
  const isTaken = useFavoriteCard() !== null;
  const iconRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(
    () =>
      followPointer((point) => {
        const icon = iconRef.current;
        if (icon === null) return;
        const wasHidden = icon.hidden;
        const size = icon.offsetWidth;
        icon.hidden = !isBesideGrid(point);
        icon.style.left = `${point.x - icon.offsetWidth / 2}px`;
        icon.style.top = `${point.y - icon.offsetHeight / 2}px`;
        const face = document.querySelector(`[data-drag-active="true"] ${FACE}`);
        if (wasHidden === icon.hidden || face === null || !canMove(icon)) return;
        if (wasHidden) shrink(icon, face.getBoundingClientRect(), point);
        else grow(face, size);
      }),
    [],
  );
  const Task = KIND_ICONS.bit;
  return createPortal(
    <div ref={iconRef} aria-hidden="true" data-card="" data-refusing={isTaken ? undefined : ""} data-slot="sidebar-held" hidden>
      {project ? <ProjectIcon color={project.color} name={project.icon} /> : <Task data-slot="sidebar-icon" strokeWidth={1.5} />}
    </div>,
    document.body,
  );
}

/**
 * A card that is dragged by pointer, where it begins to lie over the rail (Task 328): the Grid ends there and cuts off
 * its own. The picture lies exactly over the card, until the pointer is on the rail too. `project`: null for a task.
 */
export function CardOverRail({ project }: { project: Node | null }) {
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
      const own = card?.querySelector(FACE);
      const face = own?.getBoundingClientRect();
      const isIcon = document.querySelector('[data-slot="sidebar-held"][data-card]:not([hidden])') !== null;
      layer.hidden = !card || !face || isIcon || face.left >= (railEdge() ?? 0);
      if (layer.hidden || !card || !own || !face) return;
      if (layer.firstChild === null) {
        const boxes = pictureOf(card);
        if (boxes !== null) layer.append(boxes);
      }
      const place = layer.querySelector<HTMLElement>(".grid-cell-container");
      const cell = card.closest(".grid-cell-container")?.getBoundingClientRect();
      if (!place || !cell) return;
      Object.assign(place.style, { position: "fixed", width: `${cell.width}px`, height: `${cell.height}px` });
      // By the middle of its own face, whatever box around it the drag moves and while it grows.
      const picture = place.querySelector<HTMLElement>(FACE);
      if (picture === null) return;
      picture.style.scale = getComputedStyle(own).scale;
      const drawn = picture.getBoundingClientRect();
      place.style.left = `${(parseFloat(place.style.left) || 0) + face.left + face.width / 2 - drawn.left - drawn.width / 2}px`;
      place.style.top = `${(parseFloat(place.style.top) || 0) + face.top + face.height / 2 - drawn.top - drawn.height / 2}px`;
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [isByPointer]);
  if (!isByPointer) return null;
  return (
    <>
      {createPortal(<div ref={layerRef} aria-hidden="true" data-slot="sidebar-card-over" hidden inert />, document.body)}
      <CardAsIcon project={project} />
    </>
  );
}
