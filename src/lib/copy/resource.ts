// The shape of the copy resources (SPEC Copy and Localization "Resources"): one interface per
// module, a Korean and an English value for every key. Korean values are the copy table's 확정
// column and English values its 영문 확정 column (`2026-11-17-korean-first/copy/ko-copy.tsv`),
// kept as the table writes them: a template keeps its `{…}` slots and is filled in order by `fill`.
// An English count that agrees with its number is a `Plural`.

import type { Language } from "@/lib/locale/language";
import { settleParticle } from "@/lib/locale/particles";

export interface Plural {
  one: string;
  other: string;
}

export type CopyText = string | Plural;

/** A module's resource: every key of its interface with a Korean and an English value. */
export type CopyResource<Shape> = { readonly [Key in keyof Shape]: { readonly ko: Shape[Key]; readonly en: Shape[Key] } };

export function defineCopy<Shape>(resource: CopyResource<Shape>): CopyResource<Shape> {
  return resource;
}

/** The module's values in one language. */
export function pickCopy<Shape>(resource: CopyResource<Shape>, language: Language): Shape {
  const picked = {} as Shape;
  for (const key of Object.keys(resource) as Array<keyof Shape>) {
    picked[key] = resource[key][language];
  }
  return picked;
}

const SLOT = /\{([^{}]+)\}/g;

export type SlotValue = string | number;

/**
 * Fills a template's `{name}` slots by name, so each language keeps its own word order. A name the
 * table repeats with different meanings (`{n} / {n}`, `{m}월 {n}일 · {n}일 전`) takes an array, one
 * value per occurrence in order. A slot with no value stays as written, so a template rendered with
 * no values reads as the table's row; a filled value is never scanned again.
 */
export function fill(template: string, values: Readonly<Record<string, SlotValue | ReadonlyArray<SlotValue> | undefined>> = {}): string {
  const seen = new Map<string, number>();
  return template.replace(SLOT, (slot, name: string) => {
    const value = values[name];
    if (value === undefined) return slot;
    if (typeof value === "string" || typeof value === "number") return String(value);
    const index = seen.get(name) ?? 0;
    seen.set(name, index + 1);
    const item = value[index];
    return item === undefined ? slot : String(item);
  });
}

/**
 * Fills a template that names an item: `{이름}` in Korean, with the particle after it chosen from the
 * name, and `{name}` in English. The particle is settled in the template first and everything is
 * filled in one pass, so a title that looks like a slot stays a title.
 */
export function fillName(template: string, name: string, values: Readonly<Record<string, SlotValue>> = {}): string {
  return fill(settleParticle(template, name), { ...values, 이름: name, name });
}

/**
 * A text for a count in slot `{n}`: `Plural` picks `one` for exactly 1. With no count the slot stays
 * and the many form is used, as the table writes it.
 */
export function countText(text: CopyText, count?: number): string {
  if (typeof text === "string") return fill(text, { n: count });
  return fill(count === 1 ? text.one : text.other, { n: count });
}
