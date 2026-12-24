"use client";

import type { KeyboardEvent, Ref } from "react";
import type { ItemWindowCopy } from "@/lib/copy/item-window";
import { countText, fill, type CopyText } from "@/lib/copy/resource";
import { isImeComposing } from "@/lib/locale/composition";
import { oneLine, titleState, type ItemKind } from "./item-form";

type TitleFieldProps = {
  ref: Ref<HTMLTextAreaElement>;
  id: string;
  kind: ItemKind;
  value: string;
  label: string;
  copy: ItemWindowCopy;
  /** What the line over the limit says. */
  tooLong: CopyText;
  /** `Enter` would create; an edit shows no hint. */
  isReady: boolean;
  readOnly: boolean;
  onChange: (value: string) => void;
  onEnter: (event: KeyboardEvent) => void;
};

export function TitleField({ ref, id, kind, value, label, copy, tooLong, isReady, readOnly, onChange, onEnter }: TitleFieldProps) {
  const { length, limit, over, isCounted } = titleState(kind, value);
  const reason = `${id}-count`;
  return (
    <div data-slot="item-field">
      <label data-slot="item-label" htmlFor={id}>
        {label}
      </label>
      <div data-slot="title-box" data-invalid={over > 0 ? "" : undefined}>
        {/* The copy under the field grows with the text, and the field with it. */}
        <div data-slot="title-grow" data-value={value}>
          <textarea
            ref={ref}
            id={id}
            aria-describedby={isCounted ? reason : undefined}
            aria-invalid={over > 0 ? true : undefined}
            autoComplete="off"
            enterKeyHint="done"
            onPaste={(event) => {
              const text = event.clipboardData.getData("text/plain");
              // Put in as typed, so the caret and the undo stay right; what the browser refuses goes by `onChange`.
              if (!readOnly && oneLine(text) !== text && document.execCommand?.("insertText", false, oneLine(text))) event.preventDefault();
            }}
            onChange={(event) => onChange(oneLine(event.target.value))}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || isImeComposing(event) || event.metaKey || event.ctrlKey) return;
              // It never types a line break.
              event.preventDefault();
              if (!event.shiftKey && !event.altKey) onEnter(event);
            }}
            placeholder={kind === "node" ? copy.projectTitle : copy.taskTitle}
            readOnly={readOnly}
            rows={1}
            spellCheck={false}
            value={value}
          />
        </div>
        {isReady ? (
          <kbd aria-hidden="true" data-slot="title-enter">
            {copy.enterCreates}
          </kbd>
        ) : null}
      </div>
      {isCounted ? (
        <div id={reason} data-slot="title-count" data-invalid={over > 0 ? "" : undefined}>
          <span role="status">{over > 0 ? fill(countText(tooLong, over), { n: over }) : null}</span>
          <span>
            {length} / {limit}
          </span>
        </div>
      ) : null}
    </div>
  );
}
