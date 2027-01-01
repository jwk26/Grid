"use client";

import { useLayoutEffect, useRef, type CSSProperties, type Ref } from "react";
import { useScreenCopy } from "@/components/layout/redrawn-screen";
import { GRID_COLS, GRID_ROWS } from "@/lib/constants";
import { COMMON_COPY } from "@/lib/copy/common";
import { GRID_COPY } from "@/lib/copy/grid";
import type { Cell } from "@/lib/utils/grid-roving";

// What the Grid shows while a card is dragged (SPEC Grid cards, Moving a card), beside its 162 cells and placed
// over them by row and column, so that no cell is drawn again. What it shows is told by `dropAnswer`.

/** A card's place: its first cell, and how large it is drawn there. */
export type CardPlace = { cell: Cell; kind: "node" | "bit"; cells: number; hasSteps: boolean };

const boxOf = ({ x, y }: Cell): CSSProperties => ({
  left: `${(x * 100) / GRID_COLS}%`,
  top: `${(y * 100) / GRID_ROWS}%`,
  width: `${100 / GRID_COLS}%`,
  height: `${100 / GRID_ROWS}%`,
});

/** The box is a cell for the sizes of `.grid-cell-container`, so the place is as large as the card in every window. */
function Place({ part, at }: { part: "origin" | "drop" | "no-drop"; at: CardPlace }) {
  return (
    <div className="grid-cell-container" data-slot="drag-place" style={boxOf(at.cell)}>
      <div
        data-cells={at.cells}
        data-kind={at.kind}
        data-part={part}
        data-steps={at.hasSteps ? "" : undefined}
        style={{ "--task-cells": at.cells } as CSSProperties}
      />
    </div>
  );
}

/** Under the cards: where the card came from, and where it would go. */
export function DragPlaces({ origin, target }: { origin: CardPlace | null; target: CardPlace | null }) {
  return (
    <div aria-hidden="true" data-slot="drag-places">
      {origin ? <Place at={origin} part="origin" /> : null}
      {target ? <Place at={target} part="drop" /> : null}
    </div>
  );
}

const KEYS_GAP = 8;
/** How far the pill's point, and the strip, stand from the cell or the card (`b5-onto`, `b5-keymove`). */
const POINT = 7;
const FROM_TASK = 9;
/** The card dragged by key is lifted aside (`--drag-key-x`, `--drag-key-y`). */
const KEY_LIFT = { x: 22, y: 20 };

/** The strip that names the keys of a move. */
export function DragKeys({ arrows, ref }: { arrows: readonly string[]; ref?: Ref<HTMLDivElement> }) {
  const copy = useScreenCopy(GRID_COPY);
  const { cancel } = useScreenCopy(COMMON_COPY);
  return (
    <div ref={ref} data-slot="drag-keys">
      <span>
        {arrows.map((key) => (
          <kbd key={key}>{key}</kbd>
        ))}
        {copy.keyMove}
      </span>
      <b>·</b>
      <span>
        <kbd>Space</kbd>
        {copy.keyDrop}
      </span>
      <b>·</b>
      <span>
        <kbd>Esc</kbd>
        {cancel}
      </span>
    </div>
  );
}

type NotesProps = {
  /** The target where a wide task covers the cell: over that card. */
  over: CardPlace | null;
  /** The task that takes nothing. */
  taken: CardPlace | null;
  pill: { word: "into" | "taken"; at: CardPlace } | null;
  /** By key: the cell that the card is over. */
  keys: CardPlace | null;
};

/** Over the cards: the words, and what must cover a card. */
export function DragNotes({ over, taken, pill, keys }: NotesProps) {
  const copy = useScreenCopy(GRID_COPY);
  const layerRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const keysRef = useRef<HTMLDivElement>(null);

  // Their widths follow the words, so they are placed once drawn: under the place, above it where there is no
  // room below, and never past the Grid's sides.
  useLayoutEffect(() => {
    const layer = layerRef.current;
    const at = pill?.at ?? keys;
    if (layer === null || !at) return;
    const { clientWidth: width, clientHeight: height } = layer;
    const cell = { width: width / GRID_COLS, height: height / GRID_ROWS };
    const task = taken && layer.querySelector<HTMLElement>('[data-part="no-drop"]');
    const inset = task ? Math.max((cell.height - task.offsetHeight) / 2 - (FROM_TASK - POINT), 0) : 0;
    const top = at.cell.y * cell.height + inset;
    const bottom = (at.cell.y + 1) * cell.height - inset;
    const center = (at.cell.x + at.cells / 2) * cell.width;

    const parts = [pillRef.current, keysRef.current].filter((part) => part !== null);
    const all = parts.reduce((sum, part) => sum + part.offsetHeight, 0) + (parts.length - 1) * KEYS_GAP + POINT;
    const isAbove = bottom + all > height;
    let edge = isAbove ? top - POINT - (keys ? KEY_LIFT.y : 0) : bottom + POINT;
    for (const part of parts) {
      const middle = part === keysRef.current ? center + KEY_LIFT.x / 2 : center;
      const left = Math.max(Math.min(middle - part.offsetWidth / 2, width - part.offsetWidth), 0);
      part.style.left = `${left}px`;
      part.style.top = `${isAbove ? edge - part.offsetHeight : edge}px`;
      part.style.setProperty("--point-x", `${center - left}px`);
      part.toggleAttribute("data-above", isAbove);
      edge += (isAbove ? -1 : 1) * (part.offsetHeight + KEYS_GAP);
    }
  });

  return (
    <div ref={layerRef} aria-hidden="true" data-slot="drag-notes">
      {over ? <Place at={over} part="drop" /> : null}
      {taken ? <Place at={taken} part="no-drop" /> : null}
      {pill ? (
        <span ref={pillRef} data-part="drop-word" data-refusing={pill.word === "taken" ? "" : undefined}>
          {pill.word === "into" ? copy.moveInside : copy.cellTaken}
        </span>
      ) : null}
      {keys ? (
        <DragKeys ref={keysRef} arrows={["←", "↑", "↓", "→"]} />
      ) : null}
    </div>
  );
}
