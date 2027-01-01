"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { favoriteStop } from "@/lib/utils/favorites";

const TIMING: KeyframeAnimationOptions = { duration: 200, easing: "ease-out" };
const SMALL = { opacity: 0, transform: "scale(0.4)" };
const WHOLE = { opacity: 1, transform: "none" };

/** A Favorite that was dragged, and the middle of where it was let go. */
export type LetGo = { id: string; x: number; y: number };

/** Not under reduced motion. */
export const canMove = (element: HTMLElement): boolean =>
  typeof element.animate === "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A picture of it shrinks away where it is, when it is gone itself. */
export function shrinkAway(element: HTMLElement) {
  if (!canMove(element)) return;
  const picture = element.cloneNode(true) as HTMLElement;
  picture.replaceChildren(...[...picture.children].filter((child) => child.tagName === "svg"));
  document.body.append(picture);
  const motion = picture.animate([WHOLE, SMALL], TIMING);
  motion.onfinish = motion.oncancel = () => picture.remove();
}

/** From where it was let go to its place, on the rail or in the open drawer. */
function glide({ id, x, y }: LetGo) {
  const element = [...document.querySelectorAll<HTMLElement>('[data-slot="sidebar-favorites"] [data-rail-stop], [data-slot="sidebar-drawer-rows"] [data-rail-stop]')].find(
    ({ dataset }) => dataset.railStop === favoriteStop(id) || dataset.railStop === id,
  );
  const drawing = element?.querySelector<HTMLElement>('[data-slot="project-icon"]');
  if (!drawing || !canMove(element!)) return;
  const box = drawing.getBoundingClientRect();
  const from = `translate(${x - box.left - box.width / 2}px, ${y - box.top - box.height / 2}px)`;
  drawing.animate([{ transform: from }, { transform: "none" }], TIMING);
}

type Place = { element: HTMLElement; top: number; left: number };
type Seen = { page: string; places: number; ids: readonly string[]; drawn: Map<string, Place> };

/** Each child of the part by its stop, and where it lies. */
function read(part: HTMLElement): Map<string, Place> {
  const drawn = new Map<string, Place>();
  for (const element of part.children) {
    const { railStop: stop, origin } = element.querySelector<HTMLElement>("[data-rail-stop]")?.dataset ?? {};
    // The one that is dragged is seen at the pointer.
    if (stop !== undefined && origin === undefined && element instanceof HTMLElement) drawn.set(stop, { element, top: element.offsetTop, left: element.offsetLeft });
  }
  return drawn;
}

/** A copy of one that went, which shrinks away in its place, the disc of the page in view with it, and is nothing but a picture. */
function leave(part: HTMLElement, { element, top, left }: Place) {
  const picture = element.cloneNode(true) as HTMLElement;
  picture.inert = true;
  picture.ariaHidden = "true";
  for (const name of ["data-rail-stop", "data-hot", "aria-label"]) {
    for (const named of picture.querySelectorAll(`[${name}]`)) named.removeAttribute(name);
  }
  Object.assign(picture.style, { position: "absolute", top: `${top}px`, left: `${left}px`, pointerEvents: "none" });
  part.append(picture);
  const motion = picture.animate([WHOLE, SMALL], TIMING);
  motion.onfinish = motion.oncancel = () => picture.remove();
}

/**
 * The motion of the Favorites on the rail, and of the drawer's rows as they make way (SPEC §Favorites, Motion): one that came grows into its place, one that went
 * shrinks away, and the others slide. Not at the first drawing, with another page or as the window's height changes.
 * `ids`: those that show, in their order, with the gap among them; `null` until they are read. One that was dragged (`letGo`) goes from where
 * it was let go, once its place is known (`isUnsettled`: held, or on its way).
 */
export function useFavoriteMotion(partRef: RefObject<HTMLElement | null>, ids: readonly string[] | null, page: string, places: number, letGoRef?: RefObject<LetGo | null>, isUnsettled = false) {
  const seen = useRef<Seen | null>(null);
  useLayoutEffect(() => {
    const part = partRef.current;
    if (part === null || ids === null) return;
    const before = seen.current;
    const drawn = read(part);
    seen.current = { page, places, ids, drawn };
    const dropped = isUnsettled || letGoRef === undefined ? null : letGoRef.current;
    const isNewOrder = before !== null && before.ids.join() !== ids.join();
    if (dropped !== null) {
      if (letGoRef) letGoRef.current = null;
      if (before?.page === page) glide(dropped);
    }
    if (before === null || before.page !== page || before.places !== places || !isNewOrder) return;
    if (!canMove(part)) return;

    const own = dropped === null ? null : favoriteStop(dropped.id);
    for (const [stop, place] of before.drawn) {
      // A slot that is filled is covered by what fills it.
      if (!drawn.has(stop) && !stop.startsWith("slot:") && stop !== own) leave(part, place);
    }
    for (const [stop, { element, top }] of drawn) {
      if (stop === own) continue;
      const from = before.drawn.get(stop);
      if (from === undefined) element.animate([SMALL, WHOLE], TIMING);
      // Added to a slide that still runs, so that two in a row do not jump.
      else if (from.top !== top) element.animate([{ transform: `translateY(${from.top - top}px)` }, { transform: "translateY(0)" }], { ...TIMING, composite: "add" });
    }
  });
}
