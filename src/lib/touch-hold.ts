import { TOUCH_HOLD } from "@/lib/dnd-sensors";

/** How long a finger or a pen rests on an empty cell before its menu opens; about a browser's own long press. */
const HOLD_MS = 500;

/**
 * The long press of an empty cell (SPEC §Item menus and Grid keyboard, "Touch"): it sends the pressed
 * element a `contextmenu` event at the press, as a card's lifted press does. Radix's own hold ends with the
 * first move, however small; this one allows the drift that a card's does. Call it with the press.
 */
export function holdToOpenMenu({ pointerType, target, clientX, clientY }: PointerEvent): void {
  if (pointerType === "mouse") return;
  const press = new AbortController();
  const during = { capture: true, signal: press.signal };
  const timer = setTimeout(() => {
    target?.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX, clientY }));
    if (pointerType !== "touch") return;
    // No click follows the hold: it could land on the menu's first row.
    const release = new AbortController();
    const until = { capture: true, passive: false, signal: release.signal };
    // The next press too: the end of a touch whose element has gone reaches no one here.
    for (const type of ["touchcancel", "pointerdown"]) window.addEventListener(type, () => release.abort(), until);
    window.addEventListener(
      "touchend",
      (event) => {
        release.abort();
        if (event.cancelable) event.preventDefault();
      },
      until,
    );
  }, HOLD_MS);
  press.signal.addEventListener("abort", () => clearTimeout(timer));
  const end = () => press.abort();
  // `contextmenu`: the browser's own long press came first, or this one did.
  for (const type of ["pointerup", "pointercancel", "pointerdown", "contextmenu"]) window.addEventListener(type, end, during);
  // Without `capture`, which would hear every element that loses the focus to this press.
  window.addEventListener("blur", end, { signal: press.signal });
  window.addEventListener(
    "pointermove",
    (event) => Math.hypot(event.clientX - clientX, event.clientY - clientY) > TOUCH_HOLD.tolerance && end(),
    during,
  );
}
