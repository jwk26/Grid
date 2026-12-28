// A press by pointer as a whole: from its `pointerdown` to the click or the menu that ends it.

const REST = ["mousedown", "mouseup", "pointerup", "touchstart", "touchend", "click", "dblclick", "auxclick", "contextmenu"];

/**
 * Call it with a `pointerdown` heard on `window` in the capture phase: the page hears nothing of this press, and
 * the focus stays where it is. It ends with its click; a right-click, or a press released elsewhere, has none, so
 * the next press or, once it is released, the next key ends it too.
 */
export function swallowPress(press: PointerEvent): void {
  press.stopPropagation();
  const until = new AbortController();
  const during = { capture: true, passive: false, signal: until.signal };
  let isDown = true;
  for (const type of REST) {
    window.addEventListener(
      type,
      (event) => {
        // One without a press, by assistive technology, is not this press's.
        if (type === "click" && (event as MouseEvent).detail === 0) return;
        if (event.cancelable) event.preventDefault();
        event.stopPropagation();
        if (type === "click") until.abort();
      },
      during,
    );
  }
  for (const type of ["pointerup", "pointercancel"]) window.addEventListener(type, () => (isDown = false), during);
  window.addEventListener("pointerdown", () => until.abort(), during);
  // A key held or typed while the button is down does not let its click through.
  window.addEventListener("keydown", () => !isDown && until.abort(), during);
}

/** How soon and how near the second press of a double click comes, by the usual setting of a system. */
const DOUBLE_CLICK_MS = 500;
const DOUBLE_CLICK_PX = 6;
/** A finger lands further from where it was. */
const DOUBLE_TAP_PX = 32;

/**
 * Call it with a click that may close what it was made in: the second press of a double click there reaches
 * nothing that lies behind, nor does a third. A right-click is a press of its own.
 */
export function swallowSecondPress(click: { clientX: number; clientY: number }): void {
  const until = new AbortController();
  window.addEventListener(
    "pointerdown",
    (press) => {
      until.abort();
      const isNear = Math.hypot(press.clientX - click.clientX, press.clientY - click.clientY) <= (press.pointerType === "touch" ? DOUBLE_TAP_PX : DOUBLE_CLICK_PX);
      if (!isNear || press.button !== 0) return;
      swallowPress(press);
      swallowSecondPress(click);
    },
    { capture: true, signal: until.signal },
  );
  setTimeout(() => until.abort(), DOUBLE_CLICK_MS);
}

/** A click follows its release at once by mouse, and a moment later by touch. */
const CLICK_MS = 50;

/**
 * Call it while a button is held whose release would click what lies under it, as after a drag that was
 * cancelled: that click reaches nothing. It ends with the release, or, when that was not heard, with the next press.
 */
export function swallowNextClick(): void {
  const until = new AbortController();
  const during = { capture: true, signal: until.signal };
  window.addEventListener(
    "click",
    (event) => {
      // One without a press, by a key or by assistive technology, is not this press's.
      if (event.detail === 0) return;
      event.preventDefault();
      event.stopPropagation();
      until.abort();
    },
    during,
  );
  window.addEventListener("pointerup", () => setTimeout(() => until.abort(), CLICK_MS), during);
  window.addEventListener("pointerdown", () => until.abort(), during);
}

/** A menu too: the browser's own may take the `pointerup`. */
export const PRESS_ENDS = ["pointerup", "pointercancel", "contextmenu"] as const;

let over: Promise<void> | null = null;

/** Follows the presses anywhere on the page until `signal` ends it. */
export function watchPresses(signal: AbortSignal): void {
  const follow = () => {
    const mine = whenPressEnds(() => true).then(() => {
      if (over === mine) over = null;
    });
    over = mine;
  };
  window.addEventListener("pointerdown", follow, { capture: true, signal });
  signal.addEventListener("abort", () => (over = null));
}

/** Waits for the press in progress and what its click does; where presses are not watched, for nothing. */
export const whenPressIsOver = (): Promise<void> => over ?? Promise.resolve();

/** Waits until no press is in progress, its click included. */
export function whenPressEnds(isPressed: () => boolean): Promise<void> {
  return new Promise((resolve) => {
    if (!isPressed()) return resolve();
    const until = new AbortController();
    const end = () => {
      until.abort();
      setTimeout(resolve, CLICK_MS);
    };
    for (const type of PRESS_ENDS) window.addEventListener(type, end, { capture: true, signal: until.signal });
  });
}
