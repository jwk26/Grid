// Test helpers for the composition guard (Task 280). jsdom never submits a form from a scripted
// Enter, so `pressEnter` emulates the browser: it dispatches the keydown and, when nothing
// prevented it and the target is an implicit-submission input inside a form, submits that form.
// Only tests import this module.

import { fireEvent } from "@testing-library/react";

export type EnterKind =
  // Chrome: the Enter that commits a composition is marked isComposing (keyCode 229).
  | "composing"
  // Safari: compositionend first, then a keydown with keyCode 229 and isComposing false.
  | "after-compositionend"
  // A plain Enter after composition has ended.
  | "plain";

const IMPLICIT_SUBMIT_TYPES = new Set([
  "text",
  "search",
  "url",
  "tel",
  "email",
  "password",
  "date",
  "month",
  "week",
  "time",
  "datetime-local",
  "number",
]);

/** Presses Enter on `target` as `kind`; returns true when the keydown's default was prevented. */
export function pressEnter(target: Element, kind: EnterKind): boolean {
  if (kind === "after-compositionend") {
    fireEvent.compositionStart(target);
    fireEvent.compositionEnd(target);
  }
  const init =
    kind === "composing"
      ? { key: "Enter", code: "Enter", keyCode: 229, isComposing: true }
      : kind === "after-compositionend"
        ? { key: "Enter", code: "Enter", keyCode: 229, isComposing: false }
        : { key: "Enter", code: "Enter", keyCode: 13, isComposing: false };
  const notPrevented = fireEvent.keyDown(target, init);
  if (
    notPrevented &&
    target instanceof HTMLInputElement &&
    target.form !== null &&
    IMPLICIT_SUBMIT_TYPES.has(target.type)
  ) {
    fireEvent.submit(target.form);
  }
  return !notPrevented;
}

/** Composing Enter, then Safari's after-compositionend Enter, then a plain Enter. */
export const ENTER_SEQUENCE: readonly EnterKind[] = ["composing", "after-compositionend", "plain"];
