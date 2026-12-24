"use client";

import { useState, type CSSProperties, type KeyboardEvent } from "react";
import { ProjectIcon } from "@/components/icons/project-icons";
import { useScreenCopy } from "@/components/layout/redrawn-screen";
import { DEFAULT_ICON, isProjectIconName, PROJECT_ICON_NAMES, type ProjectIconName } from "@/lib/constants/node-icons";
import { ICON_NAME_COPY } from "@/lib/copy/icon-names";

const COLUMNS = 8;
const LAST = PROJECT_ICON_NAMES.length - 1;
const KEYS = ["←", "→", "↵"];

/** Where a key goes from a cell; `null` for a key that moves nothing. */
function cellAfter(key: string, at: number): number | null {
  switch (key) {
    case "ArrowLeft":
      return Math.max(at - 1, 0);
    case "ArrowRight":
      return Math.min(at + 1, LAST);
    case "ArrowUp":
      return at < COLUMNS ? at : at - COLUMNS;
    case "ArrowDown":
      // Over the gap of the short last row, to its last icon.
      return Math.floor(at / COLUMNS) === Math.floor(LAST / COLUMNS) ? at : Math.min(at + COLUMNS, LAST);
    case "Home":
      return 0;
    case "End":
      return LAST;
    default:
      return null;
  }
}

type IconPickerProps = {
  /** The stored name. One without a drawing shows as Folder. */
  value: string;
  onChoose: (name: ProjectIconName) => void;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

/**
 * The content of the small window that chooses a project's icon (SPEC Create and edit windows, Icon). One Tab
 * stop: the arrows only move, and `Enter`, `Space` or a click chooses. It opens, saves and closes nothing.
 */
export function IconPicker({ value, onChoose, ...label }: IconPickerProps) {
  const names = useScreenCopy(ICON_NAME_COPY);
  const chosen = isProjectIconName(value) ? value : DEFAULT_ICON;
  const [focused, setFocused] = useState<ProjectIconName | null>(null);
  // The foot names what moved last, the pointer or the focus; a pointer that only rests names nothing.
  const [pointed, setPointed] = useState<ProjectIconName | null>(null);
  const stop = focused ?? chosen;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // A held key, such as the one that opened the window, chooses nothing.
    if (event.repeat && (event.key === "Enter" || event.key === " ")) return event.preventDefault();
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const next = cellAfter(event.key, PROJECT_ICON_NAMES.indexOf(stop));
    if (next === null) return;
    event.preventDefault();
    // At an edge the focus stays, and the key still takes the foot from the pointer.
    setPointed(null);
    (event.currentTarget.children[next] as HTMLElement).focus();
  };

  return (
    <div data-slot="icon-picker">
      <div
        {...label}
        role="radiogroup"
        data-slot="icon-picker-grid"
        style={{ "--picker-columns": COLUMNS } as CSSProperties}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null);
        }}
        onKeyDown={onKeyDown}
        onPointerLeave={() => setPointed(null)}
      >
        {PROJECT_ICON_NAMES.map((name) => (
          <button
            key={name}
            type="button"
            role="radio"
            aria-checked={name === chosen}
            aria-label={names[name]}
            data-part="glyph"
            data-checked={name === chosen ? "" : undefined}
            tabIndex={name === stop ? 0 : -1}
            onClick={() => onChoose(name)}
            onFocus={() => {
              setFocused(name);
              setPointed(null);
            }}
            onPointerMove={() => setPointed(name)}
          >
            <ProjectIcon name={name} />
          </button>
        ))}
      </div>
      {/* Each cell says its own name to a screen reader. */}
      <div aria-hidden="true" data-slot="icon-picker-foot">
        <span>{names[pointed ?? stop]}</span>
        <span>
          {KEYS.map((key) => (
            <kbd key={key} data-part="key">
              {key}
            </kbd>
          ))}
        </span>
      </div>
    </div>
  );
}
