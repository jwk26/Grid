"use client";

import { Fragment, useState, type KeyboardEvent, type ReactNode } from "react";
import { swallowSecondPress } from "@/lib/press";

export type SuggestionRow = {
  id: string;
  label: ReactNode;
  /** At the right end, the day that a name stands for. */
  note?: string;
  /** Whether it is what is set; a row that only leads on has none. */
  isChosen?: boolean;
  onPress: () => void;
};

/**
 * The suggested days and times of the deadline row (SPEC Create and edit windows, Deadline): the menu part's rows
 * without its surface, since the small window has its own. One Tab stop, on the chosen row or else the first; what
 * leads on stands under a line.
 */
export function SuggestionRows({ label, rows }: { label: string; rows: readonly SuggestionRow[] }) {
  const chosen = rows.findIndex(({ isChosen }) => isChosen);
  // Where the arrows went, until another row is the chosen one: a time can be typed beside them.
  const [moved, setMoved] = useState<{ at: number; chosen: number } | null>(null);
  const stop = moved?.chosen === chosen ? moved.at : Math.max(0, chosen);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const last = rows.length - 1;
    const next = { ArrowDown: Math.min(last, stop + 1), ArrowUp: Math.max(0, stop - 1), Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    event.currentTarget.querySelectorAll<HTMLElement>('[data-part="item"]')[next]?.focus();
  }

  return (
    <div aria-label={label} data-slot="suggestion-rows" onKeyDown={handleKeyDown} role="menu">
      {rows.map(({ id, label: name, note, isChosen, onPress }, at) => (
        <Fragment key={id}>
          {isChosen === undefined && at > 0 ? <div role="separator" /> : null}
          <button
            aria-checked={isChosen}
            data-checked={isChosen ? "" : undefined}
            data-part="item"
            onClick={(event) => {
              // The row goes with the press: the second one of a double click would choose a day of the calendar that
              // takes its place, answer the question that comes, or press what lies behind.
              if (event.detail > 0) swallowSecondPress(event);
              onPress();
            }}
            onFocus={() => setMoved({ at, chosen })}
            role={isChosen === undefined ? "menuitem" : "menuitemradio"}
            tabIndex={at === stop ? 0 : -1}
            type="button"
          >
            <span>{name}</span>
            {note === undefined ? null : <span data-slot="suggestion-note">{note}</span>}
          </button>
        </Fragment>
      ))}
    </div>
  );
}
