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

/** A click follows its release at once by mouse, and a moment later by touch. */
const CLICK_MS = 50;

/** A menu too: the browser's own may take the `pointerup`. */
export const PRESS_ENDS = ["pointerup", "pointercancel", "contextmenu"] as const;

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
