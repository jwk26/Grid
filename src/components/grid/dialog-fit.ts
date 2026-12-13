/**
 * R24 interim fit (SPEC Quick Capture Create, Fit) for the Node and Bit create
 * and edit dialogs: the dialog is capped by the viewport, its title and its
 * buttons stay in view, and only the fields between them scroll, with the
 * scrollbar chrome hidden. The P4 dialog phase replaces this with the redesign.
 */

/** `DialogContent`: a flex column capped by the viewport (`flex` replaces the primitive's `grid`). */
export const DIALOG_FIT_CONTENT_CLASS =
  "flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden";

/** The `<form>`: holds the field region, the inline error line and the footer. */
export const DIALOG_FIT_FORM_CLASS = "flex min-h-0 flex-col gap-4";

/**
 * The field region. A 4px inset, taken back by a negative margin, keeps focus
 * rings at its edges inside the scroll box without moving the fields;
 * `scroll-py-1` keeps that inset when Tab scrolls a field into view.
 */
export const DIALOG_FIT_FIELDS_CLASS =
  "-m-1 min-h-0 flex-1 space-y-4 overflow-y-auto p-1 scroll-py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
