import type { CreateRequest } from "@/hooks/use-create-item";
import { BIT_TITLE_MAX_LENGTH, NODE_TITLE_MAX_LENGTH } from "@/lib/constants";
import { DEFAULT_ICON, DEFAULT_PROJECT_ICON, isProjectIconName, type ProjectIconName } from "@/lib/constants/node-icons";
import { nodeIdOf } from "@/lib/open-item";
import { sameDue } from "@/lib/utils/deadline-question";
import { projectColorNumber } from "@/lib/utils/project-color";
import type { Bit, Node } from "@/types";

// The rules of the create and edit window (SPEC Create and edit windows), apart from what draws them.

export type ItemKind = "node" | "bit";
export type Priority = Bit["priority"];

/** One form for both kinds: what belongs to one is remembered while the other is shown. */
export type ItemForm = {
  kind: ItemKind;
  title: string;
  /** The project of a task, kept apart from the Grid a project goes into; `null` until one is chosen. */
  parentId: string | null;
  /** In an edit: another project than the item's own was chosen here. Until then the parent follows the item. */
  isParentChosen?: boolean;
  icon: string;
  /** As stored; `null` until one is chosen or the first is known. */
  color: string | null;
  priority: Priority;
  deadline: number | null;
  deadlineAllDay: boolean;
};

export type StartValues = {
  kind: ItemKind;
  title?: string;
  parentId?: string | null;
  color?: string | null;
  due?: { deadline: number; deadlineAllDay: boolean };
};

export const startForm = ({ kind, title = "", parentId = null, color = null, due }: StartValues): ItemForm => ({
  kind,
  title: oneLine(title),
  parentId,
  icon: DEFAULT_PROJECT_ICON,
  color,
  priority: null,
  deadline: due?.deadline ?? null,
  deadlineAllDay: due?.deadlineAllDay ?? false,
});

/** The item an edit window is open for. */
export type EditedItem = ({ kind: "node" } & Node) | ({ kind: "bit" } & Bit);

/** An edit starts from the item as its card showed it. */
export const editForm = (item: EditedItem): ItemForm => ({
  kind: item.kind,
  title: oneLine(item.title),
  parentId: item.parentId,
  isParentChosen: false,
  icon: item.icon,
  color: item.kind === "node" ? item.color : null,
  priority: item.kind === "bit" ? item.priority : null,
  deadline: item.deadline,
  deadlineAllDay: item.deadlineAllDay,
});

/** Another tab can move the item while its window is open. */
export const followItem = (form: ItemForm, { parentId }: Pick<EditedItem, "parentId">): ItemForm =>
  form.isParentChosen || form.parentId === parentId ? form : { ...form, parentId };

/**
 * The opening of an edit after the item was read again. Opened while an earlier save was on its way, the window
 * took what the card showed, which that save's refusal takes back: at the same version, only a write that was not
 * made can have changed the item, so what is stored becomes the opening and what the window shows a change.
 */
export function followStart(start: ItemForm, seen: EditedItem, item: EditedItem): ItemForm {
  if (item.version !== seen.version) return start;
  const before = editForm(seen);
  const now = editForm(item);
  const fields = (Object.keys(now) as (keyof ItemForm)[]).filter((field) => now[field] !== before[field]);
  return fields.length === 0 ? start : { ...start, ...Object.fromEntries(fields.map((field) => [field, now[field]])) };
}

/** The icon that is drawn for a stored name: Folder for one without a drawing. */
export const shownIcon = (name: string): ProjectIconName => (isProjectIconName(name) ? name : DEFAULT_ICON);

export type ItemChanges = Partial<
  Pick<ItemForm, "title" | "icon" | "priority" | "deadline" | "deadlineAllDay"> & { color: string; /** Another project; `null` while none is chosen. */ parentId: string | null }
>;

/**
 * What an edit changed: what differs from its opening, so a value changed in another tab is not written back
 * (Phase 60 mi-35), and from the item as it is now, which can hold it already.
 */
export function changesOf(form: ItemForm, start: ItemForm, item: EditedItem): ItemChanges {
  const changes: ItemChanges = {};
  const { title } = titleState(form.kind, form.title);
  if (title !== titleState(start.kind, start.title).title && title !== item.title) changes.title = title;
  if (item.kind === "node") {
    // Compared as they show: a stored one that is not among those to choose from stays until another is chosen.
    if (shownIcon(form.icon) !== shownIcon(start.icon) && form.icon !== item.icon) changes.icon = form.icon;
    if (form.color !== null && start.color !== null && projectColorNumber(form.color) !== projectColorNumber(start.color) && form.color !== item.color) {
      changes.color = form.color;
    }
  } else {
    if (form.priority !== start.priority && form.priority !== item.priority) changes.priority = form.priority;
    if (form.isParentChosen && form.parentId !== item.parentId) changes.parentId = form.parentId;
  }
  if (hasDeadline(item.kind, item.parentId) && !sameDue(form, start) && !sameDue(form, item)) {
    changes.deadline = form.deadline;
    changes.deadlineAllDay = form.deadlineAllDay;
  }
  return changes;
}

export const hasChanges = (changes: ItemChanges): boolean => Object.keys(changes).length > 0;

/** Whether the item has everything that was sent. */
export const holdsChanges = (item: EditedItem, sent: ItemChanges): boolean =>
  Object.entries(sent).every(([field, value]) => (item as Record<string, unknown>)[field] === value);

export const switchKind = (form: ItemForm, kind: ItemKind): ItemForm => ({ ...form, kind });

/** Where the item goes: a task into its parent, a project into the Grid the window was opened on; `null` is Home. */
export const targetOf = ({ kind, parentId }: Pick<ItemForm, "kind" | "parentId">, gridId: string | null): string | null =>
  kind === "node" ? gridId : parentId;

/** Whether closing a create would lose something that could have been saved. */
export const hasToLose = ({ kind, title }: Pick<ItemForm, "kind" | "title">): boolean => titleState(kind, title).length > 0;

type GoneInput = {
  form: Pick<ItemForm, "kind" | "parentId">;
  gridId: string | null;
  /** The Grid it was opened on cannot be opened any more. */
  isGridGone: boolean;
  isParentGone: boolean;
  isSaving: boolean;
};

/**
 * What a Grid that went away does to the window (SPEC Closing): it closes when its item would go there; a chosen
 * parent reads as none, but stands as it was sent while a save runs.
 */
export function onGone({ form, gridId, isGridGone, isParentGone, isSaving }: GoneInput): "stay" | "close" | "no-parent" {
  // The two are read apart, also when they are one project.
  const isOpenedGone = isGridGone || (isParentGone && gridId !== null && form.parentId === gridId);
  if (isOpenedGone && targetOf(form, gridId) === gridId) return "close";
  return isParentGone && form.parentId !== null && !isSaving ? "no-parent" : "stay";
}

/** A line break never enters a title; a pasted one is a space. */
export const oneLine = (text: string): string => text.replace(/[\r\n]+/g, " ");

const TITLE_LIMITS: Readonly<Record<ItemKind, number>> = { node: NODE_TITLE_MAX_LENGTH, bit: BIT_TITLE_MAX_LENGTH };
/** The count shows from here, as a share of the limit. */
const COUNT_FROM = 0.8;

export function titleState(kind: ItemKind, text: string) {
  const title = oneLine(text).trim();
  const limit = TITLE_LIMITS[kind];
  const { length } = title;
  return { title, length, limit, over: Math.max(length - limit, 0), isCounted: length >= limit * COUNT_FROM };
}

export type Block = "empty" | "too-long" | "deepest" | "no-parent" | "full";

type BlockInput = {
  isTitleSet: boolean;
  isTooLong: boolean;
  /** Where the item goes; `null` is Home, which takes no task. */
  parentId: string | null;
  isFull: boolean;
  isDeepest: boolean;
};

/** Why 만들기 is dimmed, or `null`. */
export function blockOf(kind: ItemKind, { isTitleSet, isTooLong, parentId, isFull, isDeepest }: BlockInput): Block | null {
  if (!isTitleSet) return "empty";
  if (isTooLong) return "too-long";
  if (kind === "node" && isDeepest) return "deepest";
  if (kind === "bit" && parentId === null) return "no-parent";
  return isFull ? "full" : null;
}

type NodeValues = Pick<Extract<CreateRequest, { kind: "node" }>, "kind" | "icon" | "color">;
type BitValues = Pick<Extract<CreateRequest, { kind: "bit" }>, "kind" | "priority">;
export type ItemValues = { title: string; deadline: number | null; deadlineAllDay: boolean } & (NodeValues | BitValues);

/** What is sent: only what the kind has a field for. A project on Home has none for a deadline. */
export function valuesOf(form: ItemForm, parentId: string | null): ItemValues {
  const { title } = titleState(form.kind, form.title);
  const { deadline, deadlineAllDay } = form;
  if (form.kind === "bit") return { kind: "bit", title, priority: form.priority, deadline, deadlineAllDay };
  const dated = hasDeadline("node", parentId) ? { deadline, deadlineAllDay } : { deadline: null, deadlineAllDay: false };
  return { kind: "node", title, icon: form.icon, color: form.color ?? undefined, ...dated };
}

export const hasDeadline = (kind: ItemKind, parentId: string | null): boolean => kind === "bit" || parentId !== null;

/** The Grid a path shows: a Node's id, `null` for Home, `undefined` for a page that is no Grid. */
export const pageGridOf = (pathname: string): string | null | undefined => (pathname === "/" ? null : nodeIdOf(pathname));

export type ProjectPlace = { at: "home" } | { at: "grid"; id: string };

/**
 * The line that says where a project goes (SPEC Fields, "Where a project goes"): whenever its Grid is not the
 * one behind the window. A built-in Node's page is no Grid of the user's, and its id is never a target.
 */
export function projectPlaceOf(kind: ItemKind, targetId: string | null, pathname: string): ProjectPlace | null {
  if (kind !== "node" || pageGridOf(pathname) === targetId) return null;
  return targetId === null ? { at: "home" } : { at: "grid", id: targetId };
}
