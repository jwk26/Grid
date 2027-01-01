// A menu that hangs from the rail starts on the first line of the Grid beside it, on every page (user, 2026-12-31).

/** From the rail's edge to that line: the left of `--grid-frame-padding`. */
export const RAIL_MENU_GAP = 14;

/** What is moved by key, and the words about a drag, stand this far from the rail. */
export const HELD_GAP = 9;

export const railEdge = (): number | undefined => document.querySelector('[data-part="sidebar"]')?.getBoundingClientRect().right;

/** The unseen box that a menu hangs from: `place` lays it out now and as the window changes its size. */
export function keepPlaced(place: () => void): () => void {
  place();
  window.addEventListener("resize", place);
  return () => window.removeEventListener("resize", place);
}

/** For the box inside an entry: it reaches from the entry to the rail's edge. */
export function reachRailEdge(box: HTMLElement | null) {
  if (box === null) return;
  return keepPlaced(() => {
    const entry = box.parentElement?.getBoundingClientRect();
    const edge = box.closest('[data-part="sidebar"]')?.getBoundingClientRect().right;
    if (entry && edge !== undefined) box.style.right = `${entry.right - edge}px`;
  });
}
