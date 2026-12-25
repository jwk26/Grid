"use client";

// Quick add, held still (Task 294): the empty cell under the pointer, and the field empty, typed in, with its
// text beyond one end or both, in a cell of a small window, at its widest and with too long a title. The real one opens with a click on an empty cell of a Grid.

import type { CSSProperties } from "react";
import { GRID_COPY } from "@/lib/copy/grid";
import { MENU_COPY } from "@/lib/copy/menu";
import { fill, pickCopy } from "@/lib/copy/resource";
import type { Language } from "@/lib/locale/language";

export function QuickAddSpecimens({ language }: { language: Language }) {
  const { projectName, taskName } = pickCopy(GRID_COPY, language);
  const reason = fill(pickCopy(MENU_COPY, language).shortenTitle, { n: 100 });
  const fields = [
    { id: "project", name: projectName, text: "", cells: 1 },
    { id: "task", name: taskName, text: "", cells: 1 },
    { id: "typed", name: taskName, text: "치과 예약하기", cells: 2 },
    { id: "scrolled", name: projectName, text: "계획 정리해 보기", cells: 1, scrolled: true },
    { id: "more", name: projectName, text: "계획 정리해 보기", cells: 1, more: true },
    { id: "both-ends", name: projectName, text: "여름 휴가 계획 정리해 보기", cells: 1, scrolled: true, more: true },
    { id: "narrow", name: projectName, text: "계획 정리", cells: 1, scrolled: true, size: "47px" },
    { id: "widest", name: taskName, text: "치과 예약 전화하고 보험 서류 챙긴 뒤 병원 위치와 진료 시간", cells: 4 },
    { id: "too-long", name: projectName, text: "길".repeat(101), cells: 1, scrolled: true, reason },
  ];
  return (
    <div className="flex flex-wrap gap-6 rounded-[10px] bg-[hsl(var(--grid-bg-l0))] p-6">
      <div className="relative size-24" data-grid-cell="" data-hot="" data-specimen="cell-hot">
        <div className="theme-grid-line relative h-full" />
      </div>
      {fields.map(({ id, name, text, cells, scrolled, more, reason, size = "6rem" }) => (
        <div key={id} className="relative h-24" style={{ width: `calc(${cells} * ${size} + ${cells - 1} * var(--grid-gap))` }}>
          <div
            data-part="quickadd"
            data-specimen={`quickadd-${id}`}
            style={{ "--quickadd-x": 0, "--quickadd-y": 0, "--quickadd-cells": cells, "--grid-cols": cells, "--grid-rows": 1 } as CSSProperties}
          >
            <input aria-label={name} data-more={more ? "" : undefined} data-scrolled={scrolled ? "" : undefined} ref={(input) => void (scrolled && input && (input.scrollLeft = more ? 30 : input.scrollWidth))} placeholder={name} readOnly type="text" value={text} />
            <kbd aria-hidden="true">↵</kbd>
            {reason ? <span data-slot="quickadd-reason">{reason}</span> : null}
          </div>
        </div>
      ))}
    </div>
  );
}
