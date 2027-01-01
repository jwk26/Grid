"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

const TIMING: KeyframeAnimationOptions = { duration: 200, easing: "ease-out" };
const SMALL = { opacity: 0, transform: "scale(0.4)" };
const WHOLE = { opacity: 1, transform: "none" };

type Place = { element: HTMLElement; top: number; left: number };
type Seen = { page: string; places: number; ids: readonly string[]; drawn: Map<string, Place> };

/** Each child of the part by its stop, and where it lies. */
function read(part: HTMLElement): Map<string, Place> {
  const drawn = new Map<string, Place>();
  for (const element of part.children) {
    const stop = element.querySelector<HTMLElement>("[data-rail-stop]")?.dataset.railStop;
    if (stop !== undefined && element instanceof HTMLElement) drawn.set(stop, { element, top: element.offsetTop, left: element.offsetLeft });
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
 * The motion of the Favorites on the rail (SPEC §Favorites, Motion): one that came grows into its place, one that went
 * shrinks away, and the others slide. Not at the first drawing, with another page or as the window's height changes.
 * `ids`: those that show, in their order; `null` until they are read.
 */
export function useFavoriteMotion(partRef: RefObject<HTMLElement | null>, ids: readonly string[] | null, page: string, places: number) {
  const seen = useRef<Seen | null>(null);
  useLayoutEffect(() => {
    const part = partRef.current;
    if (part === null || ids === null) return;
    const before = seen.current;
    const drawn = read(part);
    seen.current = { page, places, ids, drawn };
    if (before === null || before.page !== page || before.places !== places || before.ids.join() === ids.join()) return;
    if (typeof part.animate !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    for (const [stop, place] of before.drawn) {
      // A slot that is filled is covered by what fills it.
      if (!drawn.has(stop) && !stop.startsWith("slot:")) leave(part, place);
    }
    for (const [stop, { element, top }] of drawn) {
      const from = before.drawn.get(stop);
      if (from === undefined) element.animate([SMALL, WHOLE], TIMING);
      // Added to a slide that still runs, so that two in a row do not jump.
      else if (from.top !== top) element.animate([{ transform: `translateY(${from.top - top}px)` }, { transform: "translateY(0)" }], { ...TIMING, composite: "add" });
    }
  });
}
