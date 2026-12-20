"use client";

import { Check, WifiOff, X } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { COMMON_COPY } from "@/lib/copy/common";
import type { ToastTone } from "@/lib/copy/feedback";
import { pickCopy } from "@/lib/copy/resource";
import type { Language } from "@/lib/locale/language";

// The toast part (DESIGN_TOKENS Visual Stage Contract "Fixed `data-*` slots"; Task 282). sonner
// passes no `data-*` to its own toast, so the toast helper raises every toast as this part through
// `toast.custom()`; sonner keeps the stack (place, gap, at most three, swipe). `data-tone="fail"`
// marks a failure, the only toast tone of the slot vocabulary; the kind shows in the icon colour
// (`parts.css`). Warnings and failures carry the close part, as before (DP-FB-01 FB-9).

export type ToastGlyph = "check" | "exclamation" | "wifi-off";

function glyphOf(tone: ToastTone, glyph: "wifi-off" | undefined): ToastGlyph {
  if (glyph === "wifi-off") return "wifi-off";
  return tone === "success" ? "check" : "exclamation";
}

const ICONS: Record<ToastGlyph, ReactNode> = {
  check: <Check strokeWidth={3} />,
  exclamation: "!",
  "wifi-off": <WifiOff strokeWidth={2.2} />,
};

export type ToastPartProps = {
  tone: ToastTone;
  text: string;
  glyph?: "wifi-off";
  /** The language the toast was raised in: its caller's screen language. */
  language: Language;
  onClose?: () => void;
  /** Forced catalog states for the close part (`data-hot`, `data-focus`). */
  closeProps?: HTMLAttributes<HTMLButtonElement> & Record<`data-${string}`, string | undefined>;
};

export function ToastPart({ tone, text, glyph, language, onClose, closeProps }: ToastPartProps) {
  const icon = glyphOf(tone, glyph);
  const copy = pickCopy(COMMON_COPY, language);
  return (
    <div data-surface="toast" data-tone={tone === "failure" ? "fail" : undefined}>
      <span aria-hidden="true" data-slot="toast-icon" data-toast-icon={icon}>
        {ICONS[icon]}
      </span>
      <span data-slot="toast-text">{text}</span>
      {tone === "success" ? null : (
        <button aria-label={copy.close} data-part="close" onClick={onClose} type="button" {...closeProps}>
          <X aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
