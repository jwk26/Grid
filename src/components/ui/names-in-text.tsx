"use client";

import { Fragment, useLayoutEffect, useRef } from "react";

const NAME = /\{(?:이름|name)\}/;

/** The width that shows as many whole letters as fit with the "…" after them, and no space behind it. */
function seenWidth(box: HTMLElement, room: number): number | null {
  const text = box.firstChild;
  const pen = document.createElement("canvas").getContext("2d");
  if (!(text instanceof Text) || pen === null) return null;
  // Not `font`, which is empty beside `tabular-nums`.
  const { fontStyle, fontWeight, fontSize, fontFamily } = getComputedStyle(box);
  pen.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
  const dots = pen.measureText("…").width;
  // The question grows as it opens, and its text with it.
  const scale = box.getBoundingClientRect().width / room || 1;
  const range = document.createRange();
  range.setStart(text, 0);
  let seen = 0;
  for (const { index, segment } of new Intl.Segmenter().segment(text.data)) {
    range.setEnd(text, index + segment.length);
    const width = range.getBoundingClientRect().width / scale + dots;
    if (width > room) break;
    seen = width;
  }
  // Half a pixel, so that the browser does not cut one letter more.
  return seen === 0 ? null : Math.min(room, seen + 0.5);
}

/** A name in a sentence, a long one cut (`--due-name-width`) with what follows it right behind the "…". */
function CutName({ name }: { name: string }) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const box = ref.current;
    const line = box?.closest<HTMLElement>("p, h2, button");
    if (!box || !line) return;
    const fit = () => {
      box.style.width = "";
      if (box.scrollWidth <= box.clientWidth) return;
      const width = seenWidth(box, parseFloat(getComputedStyle(box).width));
      if (width !== null) box.style.width = `${width}px`;
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(fit);
    observer.observe(line);
    // A part of the font can come later.
    document.fonts?.addEventListener("loadingdone", fit);
    return () => {
      observer.disconnect();
      document.fonts?.removeEventListener("loadingdone", fit);
    };
  }, [name]);
  return (
    <strong ref={ref} data-slot="title-cut">
      {name}
    </strong>
  );
}

type Piece = { before: string; name: string; after: string; rest: string };

/** What touches a name, a quote before it or a particle after it, goes with it. */
function piecesOf(text: string, names: readonly string[]): { start: string; pieces: Piece[] } {
  const [first, ...others] = text.split(NAME);
  let before = /\S*$/.exec(first)?.[0] ?? "";
  const start = first.slice(0, first.length - before.length);
  const pieces = others.map((part, at) => {
    const after = /^\S*/.exec(part)?.[0] ?? "";
    const between = part.slice(after.length);
    const next = at === others.length - 1 ? "" : (/\S*$/.exec(between)?.[0] ?? "");
    const piece = { before, name: names[at] ?? "", after, rest: between.slice(0, between.length - next.length) };
    before = next;
    return piece;
  });
  return { start, pieces };
}

/** A sentence of a question with the names standing out in it. A screen reader hears the whole name. */
export function NamesInText({ text, names }: { text: string; names: readonly string[] }) {
  const { start, pieces } = piecesOf(text, names);
  return (
    <>
      {start}
      {pieces.map(({ before, name, after, rest }, at) => (
        <Fragment key={at}>
          <span data-slot="title-unbroken">
            {before}
            <CutName name={name} />
            {after}
          </span>
          {rest}
        </Fragment>
      ))}
    </>
  );
}
