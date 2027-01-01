"use client";

import { Search } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, type KeyboardEvent, type Ref, type RefObject } from "react";
import { ProjectIcon } from "@/components/icons/project-icons";
import { LauncherFooter } from "@/components/launcher/launcher-footer";
import { launcherText } from "@/components/launcher/launcher-row";
import { ParentList, parentRowId } from "@/components/launcher/parent-list";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { ScrollWithCue } from "@/components/ui/overflow-cue";
import { ReasonLine } from "@/components/ui/reason-line";
import { useParentList } from "@/hooks/use-parent-list";
import type { ItemWindowCopy } from "@/lib/copy/item-window";
import { isImeComposing } from "@/lib/locale/composition";
import type { Language } from "@/lib/locale/language";
import { swallowSecondPress } from "@/lib/press";
import { projectColorNumber } from "@/lib/utils/project-color";
import type { Node } from "@/types";

type ParentLineProps = {
  /** The parent as it was last read. */
  parent: Pick<Node, "title" | "icon" | "color"> | null;
  isFull: boolean;
  copy: ItemWindowCopy;
  labelId: string;
  buttonRef: Ref<HTMLButtonElement>;
  onChange: () => void;
};

/** The parent of a task, with 변경 (SPEC Create and edit windows, Parent). */
export function ParentLine({ parent, isFull, copy, labelId, buttonRef, onChange }: ParentLineProps) {
  const id = useId();
  return (
    <>
      <div data-slot="item-parent" data-invalid={isFull ? "" : undefined}>
        <span data-slot="item-tile" data-c={parent ? projectColorNumber(parent.color) : undefined}>
          <ProjectIcon name={parent?.icon ?? ""} />
        </span>
        <strong id={`${id}-name`}>{parent?.title ?? ""}</strong>
        <span aria-hidden="true" data-slot="parent-dot">
          ·
        </span>
        <button
          ref={buttonRef}
          aria-describedby={isFull ? `${labelId} ${id}-name ${id}-full` : `${labelId} ${id}-name`}
          data-slot="parent-change"
          onClick={onChange}
          onKeyDown={(event) => dropKeyRepeats(event)}
          type="button"
        >
          {copy.change}
        </button>
      </div>
      {isFull ? <ReasonLine id={`${id}-full`}>{copy.parentFull}</ReasonLine> : null}
    </>
  );
}

type ParentPickerProps = {
  text: string;
  onTextChange: (text: string) => void;
  /** Its row has the tag 현재. */
  currentId?: string | null;
  /** The project of a task that is edited, which can be chosen again though it is full. */
  ownId?: string | null;
  /** The projects that can become Favorites, without the strip of keys; `noneLeft` says that all of them are. */
  forFavorites?: { noneLeft: string };
  readOnly?: boolean;
  copy: ItemWindowCopy;
  language: Language;
  inputRef?: RefObject<HTMLInputElement | null>;
  /** Another project is looked at: one is searched for, or the list went into one. */
  isElsewhereRef?: RefObject<boolean>;
  onChoose: (id: string) => void;
};

/** The launcher's parent list in the field's place, under a search field that keeps the focus. */
export function ParentPicker({ text, onTextChange, currentId = null, ownId = null, forFavorites, readOnly = false, copy, language, inputRef: givenRef, isElsewhereRef, onChoose }: ParentPickerProps) {
  const ownRef = useRef<HTMLInputElement>(null);
  const inputRef = givenRef ?? ownRef;
  const words = launcherText(language);
  const id = `${useId()}-list`;
  const isComposing = useRef(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const list = useParentList({
    isOpen: true,
    text,
    ownId,
    isForFavorites: forFavorites !== undefined,
    onTextChange: (next) => {
      // A syllable still open would come back into the text put in its place, so it ends first.
      if (isComposing.current) {
        inputRef.current?.blur();
        inputRef.current?.focus({ preventScroll: true });
      }
      onTextChange(next);
    },
  });
  const activeRowId = list.selected && parentRowId(id, list.selected);

  const isElsewhere = text.trim() !== "" || list.canGoBack;
  useEffect(() => {
    if (isElsewhereRef === undefined) return;
    isElsewhereRef.current = isElsewhere;
    return () => {
      isElsewhereRef.current = false;
    };
  }, [isElsewhere, isElsewhereRef]);

  // A new list starts at its top; a selection moved by key is brought into view, in the window's fields too.
  useLayoutEffect(() => {
    if (viewportRef.current) viewportRef.current.scrollTop = 0;
  }, [list.listId]);
  const rowToShow = list.isMovedByKey ? activeRowId : undefined;
  useLayoutEffect(() => {
    if (rowToShow !== undefined) document.getElementById(rowToShow)?.scrollIntoView?.({ block: "nearest" });
  }, [rowToShow, list.listId]);

  function choose(projectId: string) {
    if (!readOnly) onChoose(projectId);
  }
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (isImeComposing(event) || event.metaKey || event.ctrlKey || event.altKey || readOnly) return;
    if (list.onKeyDown(event) || event.key !== "Enter") return;
    event.preventDefault();
    if (event.repeat) return;
    // Held, it would create with what it chose.
    dropKeyRepeats(event, (key) => key === "Enter");
    if (list.selected) choose(list.selected.project.id);
  }

  return (
    <div data-slot="parent-picker">
      <div data-slot="parent-search">
        <Search aria-hidden="true" />
        <input
          ref={inputRef}
          aria-activedescendant={activeRowId}
          aria-autocomplete="list"
          aria-controls={id}
          aria-expanded="true"
          aria-label={words.common.searchProjects}
          autoComplete="off"
          enterKeyHint="done"
          onChange={(event) => onTextChange(event.target.value)}
          onCompositionEnd={() => {
            isComposing.current = false;
          }}
          onCompositionStart={() => {
            isComposing.current = true;
          }}
          onKeyDown={handleKeyDown}
          placeholder={words.common.searchProjects}
          readOnly={readOnly}
          role="combobox"
          spellCheck={false}
          type="text"
          value={text}
        />
      </div>
      {/* The list goes at a press, so the second one of a double click would land on what comes in its place. */}
      <div data-slot="parent-box" onClick={swallowSecondPress}>
        <ScrollWithCue viewportRef={viewportRef} viewportTabIndex={-1}>
          <ParentList currentId={currentId} id={id} list={list} noneLeft={forFavorites?.noneLeft} onChoose={(project) => choose(project.id)} query={text} text={words} />
        </ScrollWithCue>
        {forFavorites ? null : (
          <LauncherFooter
            hints={[
              ["↑↓", copy.move],
              ["↵", copy.choose],
              ["→", words.common.open],
              ["←", words.copy.back],
            ]}
          />
        )}
      </div>
    </div>
  );
}
