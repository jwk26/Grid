"use client";

import { useId, useLayoutEffect, useRef, type FocusEvent, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject } from "react";
import { oneLine, titleState } from "@/components/item-window/item-form";
import { useScreenCopy } from "@/components/layout/redrawn-screen";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { fill } from "@/lib/copy/resource";
import { isFocusFree } from "@/lib/grid-stop";
import { isImeComposing } from "@/lib/locale/composition";
import { dropKeyRepeats } from "@/components/ui/menu-part";

type EditableTitleProps = {
  /** At rest. */
  children: ReactNode;
  /** In the field. */
  text: string;
  isEditing: boolean;
  /** The field's name. */
  label: string;
  fieldRef: RefObject<HTMLTextAreaElement | null>;
  describedBy?: string;
  onEdit: () => void;
  onType: (text: string) => void;
  /** The field was left; `isAway`: only for another window of the system, so it is the focus of the page still. */
  onLeave: (isAway: boolean) => void;
  /** `Esc` in the field; without it the key is the window's. */
  onEscape?: () => void;
  onRestFocus?: (event: FocusEvent<HTMLElement>) => void;
  onRestBlur?: (event: FocusEvent<HTMLElement>) => void;
};

/** Where in the text a press at this point puts the caret; the end when the browser does not tell. */
function caretAt({ clientX, clientY, detail }: MouseEvent, end: number): number {
  if (detail === 0) return end;
  const page = document as Document & { caretRangeFromPoint?: (x: number, y: number) => Range | null };
  const position = page.caretPositionFromPoint?.(clientX, clientY);
  if (position?.offsetNode.nodeType === Node.TEXT_NODE) return position.offset;
  const range = page.caretRangeFromPoint?.(clientX, clientY);
  return range?.startContainer.nodeType === Node.TEXT_NODE ? range.startOffset : end;
}

/**
 * The title of a task or of a step in the task window (SPEC Bit Detail Popup, Title): at rest a button, so that a
 * key reaches it; pressed, a field that grows with its text and takes no line break. What becomes of the text is
 * the caller's: this one tells what was typed and that the field was left.
 */
export function EditableTitle({
  children,
  text,
  isEditing,
  label,
  fieldRef,
  describedBy,
  onEdit,
  onType,
  onLeave,
  onEscape,
  onRestFocus,
  onRestBlur,
}: EditableTitleProps) {
  const copy = useScreenCopy(ITEM_WINDOW_COPY);
  const reason = useId();
  const { limit, length, over } = titleState("bit", text);
  const rest = useRef<HTMLButtonElement>(null);
  /** The caret of the press that began the edit. */
  const caret = useRef<number | null>(null);
  /** A key ended the edit, so the focus stays on the title. */
  const isEndedByKey = useRef(false);

  useLayoutEffect(() => {
    if (isEditing) {
      const at = caret.current;
      caret.current = null;
      isEndedByKey.current = false;
      // Opened again with a refused text, it takes the focus only when that was on the title, which is gone now.
      if (at === null && !isFocusFree()) return;
      fieldRef.current?.focus({ preventScroll: true });
      fieldRef.current?.setSelectionRange(at ?? fieldRef.current.value.length, at ?? fieldRef.current.value.length);
    } else if (isEndedByKey.current) {
      isEndedByKey.current = false;
      if (isFocusFree()) rest.current?.focus({ preventScroll: true });
    }
  }, [isEditing, fieldRef]);

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (isImeComposing(event)) return;
    if (event.key === "Escape" && onEscape) {
      // Taken: the window stays.
      event.preventDefault();
      isEndedByKey.current = true;
      onEscape();
      return;
    }
    if (event.key !== "Enter") return;
    // It never types a line break.
    event.preventDefault();
    if (event.repeat || over > 0) return;
    // Held on, it would press the title, which has the focus next.
    dropKeyRepeats(event, (key) => key === "Enter");
    isEndedByKey.current = true;
    event.currentTarget.blur();
  }

  if (!isEditing) {
    return (
      <button
        ref={rest}
        aria-describedby={describedBy}
        data-slot="title-rest"
        onBlur={onRestBlur}
        onClick={(event) => {
          caret.current = caretAt(event, text.length);
          onEdit();
        }}
        onFocus={onRestFocus}
        type="button"
      >
        {children}
      </button>
    );
  }
  return (
    <div data-slot="title-edit">
      <div data-slot="title-grow" data-value={text}>
        <textarea
          ref={fieldRef}
          aria-describedby={over > 0 ? reason : undefined}
          aria-invalid={over > 0 ? true : undefined}
          aria-label={label}
          autoComplete="off"
          enterKeyHint="done"
          onBlur={() => onLeave(document.activeElement === fieldRef.current)}
          onChange={(event) => onType(oneLine(event.target.value))}
          onKeyDown={handleKeyDown}
          onPaste={(event) => {
            const pasted = event.clipboardData.getData("text/plain");
            // Put in as typed, so the caret and the undo stay right; what the browser refuses goes by `onChange`.
            if (oneLine(pasted) !== pasted && document.execCommand?.("insertText", false, oneLine(pasted))) event.preventDefault();
          }}
          rows={1}
          spellCheck={false}
          value={text}
        />
      </div>
      {over > 0 ? (
        <div id={reason} data-slot="title-count" data-invalid="">
          <span role="status">{fill(copy.tooLong, { n: limit })}</span>
          <span>
            {length} / {limit}
          </span>
        </div>
      ) : null}
    </div>
  );
}
