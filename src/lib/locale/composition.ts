// The composition guard (SPEC Copy and Localization "Composition guard"): in every text field, an
// Enter that belongs to IME composition never submits, commits or moves focus. Chrome marks that
// keydown `isComposing`; Safari sends it after `compositionend` with `keyCode` 229. On macOS Chrome
// one Enter press during Korean composition sends a composing keydown (dropped here) and then a
// plain one, so one press commits the syllable and acts once.

import type { KeyboardEvent as ReactKeyboardEvent } from "react";

interface KeyEventLike {
  key?: string;
  keyCode?: number;
  isComposing?: boolean;
  nativeEvent?: { isComposing?: boolean; keyCode?: number };
}

/**
 * True when the key event belongs to IME composition. `composing` is the caller's own
 * compositionstart/compositionend flag, for handlers that keep one.
 */
export function isImeComposing(event: KeyEventLike, composing = false): boolean {
  if (composing) return true;
  const native = event.nativeEvent;
  return (
    event.isComposing === true ||
    native?.isComposing === true ||
    event.keyCode === 229 ||
    native?.keyCode === 229
  );
}

/**
 * A form's `onKeyDown`: cancels the implicit submit of a composing Enter in one of its inputs.
 * A textarea's Enter types a newline and is left alone.
 */
export function preventComposingEnter(event: ReactKeyboardEvent<HTMLElement>): void {
  if (event.key !== "Enter") return;
  if (!(event.target instanceof HTMLInputElement)) return;
  if (isImeComposing(event)) event.preventDefault();
}

/**
 * `preventComposingEnter` for a form that sends something: a held Enter does not send again, such as
 * after a refusal that leaves the form open.
 */
export function guardSubmitEnter(event: ReactKeyboardEvent<HTMLElement>): void {
  if (event.key === "Enter" && event.repeat && !(event.target instanceof HTMLTextAreaElement)) event.preventDefault();
  else preventComposingEnter(event);
}
