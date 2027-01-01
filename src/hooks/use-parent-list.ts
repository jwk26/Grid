"use client";

import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { liveRead } from "@/lib/db/datastore";
import { stepKey, toQuery } from "@/lib/utils/launcher-results";
import {
  livingTrail,
  parentSections,
  readParents,
  type ParentProject,
  type ParentRow,
  type ParentSection,
  type Parents,
  type TrailStep,
} from "@/lib/utils/parent-list";
import type { Bit, Node } from "@/types";

type Selection = { list: string; key: string | null; byKey: boolean };

export type ParentListState = {
  /** Read, so an empty list is an empty one. */
  isRead: boolean;
  hasProjects: boolean;
  /** Whether any of them can be chosen here. */
  hasChoices: boolean;
  sections: readonly ParentSection[];
  /** The projects from Home down to the one gone into, itself included. */
  place: readonly string[];
  /** Whether a list was left that `goBack` returns to. */
  canGoBack: boolean;
  /** New with each list and each text. */
  listId: string;
  selected: ParentRow | undefined;
  /** The selection was moved by key, so it has to be in view. */
  isMovedByKey: boolean;
  select: (key: string) => void;
  goInto: (row: ParentRow) => void;
  goBack: () => void;
  /** The list's own keys, `Enter` aside: `true` when it took the key. */
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => boolean;
};

const NO_TRAIL: readonly TrailStep[] = [];
const NO_SELECTION: Selection = { list: "", key: null, byKey: false };

/** The projects a new item may go into, live; `null` until they are read. */
function useParents(isOpen: boolean, ownId: string | null, isForFavorites: boolean): Parents | null {
  const [rows, setRows] = useState<[Node[], Bit[]] | null>(null);
  useEffect(() => {
    if (!isOpen) return;
    const subscription = liveRead((store) => Promise.all([store.getAllActiveNodes(), store.getAllActiveBits()])).subscribe({
      next: setRows,
      error: (error) => console.error("parent list error:", error),
    });
    return () => {
      subscription.unsubscribe();
      // The next opening waits for its own read.
      setRows(null);
    };
  }, [isOpen]);
  return useMemo(() => (isOpen && rows !== null ? readParents(...rows, ownId, isForFavorites) : null), [isOpen, rows, ownId, isForFavorites]);
}

/**
 * The state of the parent list (SPEC §Launcher, Parent list) under any text field: the field's text is the
 * caller's, and the list changes it as it goes into a project and back. It reads only while it is open, and
 * starts anew with each opening.
 */
export function useParentList({
  isOpen,
  text,
  ownId = null,
  isForFavorites = false,
  onTextChange,
}: {
  isOpen: boolean;
  /** The project of the task that is edited, which can be chosen again though it is full. */
  ownId?: string | null;
  /** The projects that can become Favorites. */
  isForFavorites?: boolean;
  text: string;
  onTextChange: (text: string) => void;
}): ParentListState {
  const parents = useParents(isOpen, ownId, isForFavorites);
  const [trail, setTrail] = useState(NO_TRAIL);
  const [selection, setSelection] = useState(NO_SELECTION);
  if (!isOpen && trail !== NO_TRAIL) setTrail(NO_TRAIL);
  if (!isOpen && selection !== NO_SELECTION) setSelection(NO_SELECTION);

  const listOf = (steps: readonly TrailStep[], of: string) => `${steps.at(-1)?.id ?? ""}|${toQuery(of)}`;
  // A project gone into that is not there any more: the list before it, with nothing selected.
  const living = parents === null ? trail : livingTrail(parents, trail);
  const listId = listOf(living, text);
  const placeId = living.at(-1)?.id ?? null;
  const place = placeId === null ? undefined : parents?.byId.get(placeId);
  const sections = parents === null ? [] : parentSections(parents, placeId, text);
  const rows = sections.flatMap((section) => section.rows);
  const open = rows.filter(({ project }) => !project.isFull);

  // Fixed once a list is drawn: an edit elsewhere never moves the selection to another project by itself.
  if (living.length < trail.length) {
    setTrail(living);
    if (living.at(-1)?.id !== trail.at(-1)?.id) setSelection({ list: listId, key: null, byKey: false });
  } else if (parents !== null && selection.list !== listId) {
    setSelection({ list: listId, key: open[0]?.key ?? null, byKey: false });
  }
  const isOwn = selection.list === listId && selection.key !== null;
  const projectOf = (key: string) => key.slice(key.indexOf(":") + 1);
  const selected = isOwn
    ? // Pushed out of 최근 it still stands in 둘러보기.
      (open.find(({ key }) => key === selection.key) ?? open.find(({ project }) => project.id === projectOf(selection.key ?? "")))
    : undefined;

  function goInto({ key, project }: ParentRow) {
    if (!project.holdsProjects) return;
    setTrail([...living, { id: project.id, text, key }]);
    onTextChange("");
  }
  function goBack() {
    const left = living.at(-1);
    if (left === undefined) return;
    const steps = living.slice(0, -1);
    setTrail(steps);
    setSelection({ list: listOf(steps, left.text), key: left.key, byKey: true });
    onTextChange(left.text);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>): boolean {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const key = stepKey(open.map((row) => row.key), selected?.key ?? null, event.key === "ArrowDown" ? 1 : -1);
      setSelection({ list: listId, key, byKey: true });
      return true;
    }
    // In a text both arrows move the caret. A key held since it did goes no further.
    const { value, selectionStart, selectionEnd } = event.currentTarget;
    const isIn = event.key === "ArrowRight" && selectionStart === value.length && selectionEnd === value.length && selected?.project.holdsProjects;
    const isOut = event.key === "ArrowLeft" && value === "" && living.length > 0;
    if ((!isIn && !isOut) || event.shiftKey || event.repeat) return false;
    event.preventDefault();
    dropKeyRepeats(event, (key) => key === event.key);
    if (isOut) goBack();
    else if (selected) goInto(selected);
    return true;
  }

  const titlesTo = (project: ParentProject | undefined) => (project === undefined ? [] : [...project.path, project.title]);
  return {
    isRead: parents !== null,
    hasProjects: parents !== null && parents.hasProjects,
    hasChoices: parents !== null && parents.byId.size > 0,
    sections,
    place: titlesTo(place),
    canGoBack: living.length > 0,
    listId,
    selected,
    isMovedByKey: selection.byKey,
    select: (key) => setSelection({ list: listId, key, byKey: false }),
    goInto,
    goBack,
    onKeyDown,
  };
}
