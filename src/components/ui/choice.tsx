"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";

// The parts that choose one of a few (DESIGN_TOKENS Visual Stage Contract, "Parts (Phases 64 and 65)"): the
// kind toggle (`seg`), the priority row (`radio`) and the colour swatches (`swatch`). Each is a radio group with
// one Tab stop, where an arrow key chooses.

export type Choice<Value> = {
  value: Value;
  /** The name a screen reader says, when what is drawn is no text. */
  name?: string;
  content?: ReactNode;
  /** It cannot be chosen; the arrows pass over it. */
  isDim?: boolean;
  color?: number;
  /** Chosen, it takes this priority's colour. */
  priority?: "high" | "mid" | "low";
};

type ChoiceGroupProps<Value> = {
  part: "seg" | "radio" | "swatch";
  options: readonly Choice<Value>[];
  value: Value;
  onChoose: (value: Value) => void;
  /** Nothing can be chosen now; the focus stays too. */
  readOnly?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
};

const STEPS: Readonly<Record<string, number>> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };

export function ChoiceGroup<Value extends string | number | null>({ part, options, value, onChoose, readOnly = false, className, ...label }: ChoiceGroupProps<Value>) {
  const free = options.filter(({ isDim }) => !isDim);
  // The one Tab stop: the chosen one, or the first while none is.
  const stop = options.some((option) => option.value === value) ? value : free[0]?.value;

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = STEPS[event.key];
    if (step === undefined || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (readOnly) return;
    const at = free.findIndex((option) => option.value === stop);
    const next = free[(at + step + free.length) % free.length];
    if (next === undefined || next.value === stop) return;
    onChoose(next.value);
    (event.currentTarget.children[options.indexOf(next)] as HTMLElement).focus();
  }

  return (
    <div {...label} role="radiogroup" aria-readonly={readOnly ? true : undefined} data-slot="choice-group" data-kind={part} className={cn(className)} onKeyDown={onKeyDown}>
      {options.map(({ value: own, name, content, isDim, color, priority }) => (
        <button
          key={String(own)}
          type="button"
          role="radio"
          aria-checked={own === value}
          aria-disabled={isDim ? true : undefined}
          aria-label={name}
          data-part={part}
          data-c={color}
          data-priority={priority}
          data-checked={own === value ? "" : undefined}
          data-dim={isDim ? "" : undefined}
          tabIndex={own === stop ? 0 : -1}
          onClick={() => !isDim && !readOnly && own !== value && onChoose(own)}
        >
          {content}
        </button>
      ))}
    </div>
  );
}
