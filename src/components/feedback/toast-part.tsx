"use client";

import { Check, Trash2, WifiOff, X } from "lucide-react";
import type { HTMLAttributes, MouseEvent, ReactNode, Ref } from "react";
import { LineTimer } from "@/components/feedback/line-timer";
import { StatusIcon } from "@/components/feedback/status-icon";
import { COMMON_COPY } from "@/lib/copy/common";
import { TOAST_PART_COPY, type ToastRowGlyph, type ToastTone } from "@/lib/copy/feedback";
import { pickCopy } from "@/lib/copy/resource";
import { useToastPaused } from "@/lib/feedback/toast-pause";
import type { Language } from "@/lib/locale/language";

// The toast part (DESIGN_TOKENS Visual Stage Contract "Fixed `data-*` slots"; Tasks 282 and 285).
// sonner passes no `data-*` to its own toast, so the toast helper raises every toast as this part
// through `toast.custom()`; sonner keeps the stack (place, gap, at most three, swipe).
// `data-tone="fail"` marks a failure, the only toast tone of the slot vocabulary; the kind shows in
// the icon colour (`parts.css`). Every toast carries the close part, except while it undoes; one
// with an action (Undo, Retry) also carries the button and the line timer.

export type ToastGlyph = "check" | "exclamation" | "wifi-off" | "trash";

const ICONS: Record<ToastGlyph, ReactNode> = {
  check: <Check strokeWidth={3} />,
  exclamation: "!",
  "wifi-off": <WifiOff strokeWidth={2.2} />,
  trash: <Trash2 />,
};

type ForcedStateProps = HTMLAttributes<HTMLButtonElement> & Record<`data-${string}`, string | undefined>;

export type ToastPartProps = {
  tone: ToastTone;
  text: string;
  glyph?: ToastRowGlyph;
  /** The language the toast was raised in: its caller's screen language. */
  language: Language;
  onClose?: () => void;
  action?: { label: string; onPress: () => void };
  /** The line timer; `run` changes when the clock starts over, `value` holds it still (catalog). */
  timer?: { duration: number; run: number; remaining?: () => number; value?: number };
  /** The restore is on its way: the loader and "Undoing…", nothing to press, no line. */
  undoing?: boolean;
  /** Forced catalog states (`data-hot`, `data-focus`). */
  closeProps?: ForcedStateProps;
  ref?: Ref<HTMLDivElement>;
  actionProps?: ForcedStateProps;
};

// The pressed button leaves with the next drawing, so the focus goes back to where it was before the
// toast: `sonner` puts it there on the blur. After a Move to Trash by key that is the Grid's cell, which
// hands it to the card that comes back. When that place is gone, a key press keeps the focus in the
// toast; a pointer press does not, or the focus alone would keep every toast's time standing still.
function handOverFocus(event: MouseEvent<HTMLButtonElement>) {
  const item = event.currentTarget.closest<HTMLElement>("[data-sonner-toast]");
  const focused = document.activeElement;
  if (focused instanceof HTMLElement && item?.contains(focused)) focused.blur();
  if (event.detail === 0 && (document.activeElement === null || document.activeElement === document.body)) item?.focus();
}

export function ToastPart({
  tone,
  text,
  glyph,
  language,
  onClose,
  action,
  timer,
  undoing = false,
  closeProps,
  actionProps,
  ref,
}: ToastPartProps) {
  const paused = useToastPaused();
  const { close } = pickCopy(COMMON_COPY, language);
  const { undoing: undoingText } = pickCopy(TOAST_PART_COPY, language);

  if (undoing) {
    return (
      <div data-surface="toast" ref={ref}>
        <span aria-hidden="true" data-slot="toast-icon" data-toast-icon="loader">
          <StatusIcon sentence={undoingText} status="pending" />
        </span>
        <span data-slot="toast-text">{undoingText}</span>
      </div>
    );
  }

  const icon: ToastGlyph = glyph ?? (tone === "success" ? "check" : "exclamation");
  return (
    <div data-surface="toast" data-tone={tone === "failure" ? "fail" : undefined} ref={ref}>
      <span aria-hidden="true" data-slot="toast-icon" data-toast-icon={icon}>
        {ICONS[icon]}
      </span>
      <span data-slot="toast-text">{text}</span>
      {action ? (
        <button
          data-part="button"
          data-variant="default"
          onClick={(event) => {
            handOverFocus(event);
            action.onPress();
          }}
          type="button"
          {...actionProps}
        >
          {action.label}
        </button>
      ) : null}
      <button aria-label={close} data-part="close" onClick={onClose} type="button" {...closeProps}>
        <X aria-hidden="true" />
      </button>
      {timer ? (
        <LineTimer key={timer.run} duration={timer.duration} paused={paused} remaining={timer.remaining} value={timer.value} />
      ) : null}
    </div>
  );
}
