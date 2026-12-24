import type { CreateRequest } from "@/hooks/use-create-item";
import { BIT_TITLE_MAX_LENGTH, NODE_TITLE_MAX_LENGTH } from "@/lib/constants";
import { DEFAULT_PROJECT_ICON } from "@/lib/constants/node-icons";
import { nodeIdOf } from "@/lib/open-item";
import type { Bit } from "@/types";

// The rules of the create window (SPEC Create and edit windows), apart from what draws them.

export type ItemKind = "node" | "bit";
export type Priority = Bit["priority"];

/** One form for both kinds: what belongs to one is remembered while the other is shown. */
export type ItemForm = {
  kind: ItemKind;
  title: string;
  icon: string;
  /** As stored; `null` until one is chosen or the first is known. */
  color: string | null;
  priority: Priority;
  deadline: number | null;
  deadlineAllDay: boolean;
};

export const startForm = ({ kind, title = "", color = null }: { kind: ItemKind; title?: string; color?: string | null }): ItemForm => ({
  kind,
  title: oneLine(title),
  icon: DEFAULT_PROJECT_ICON,
  color,
  priority: null,
  deadline: null,
  deadlineAllDay: false,
});

export const switchKind = (form: ItemForm, kind: ItemKind): ItemForm => ({ ...form, kind });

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
