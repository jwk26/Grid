"use client";

// The launcher's parts, held still: its rows in every state, the footer, and a list with the overflow cue
// (Task 292). The window itself opens over any page with `Cmd+K`.

import { LauncherChips, launcherText, LauncherRowPart } from "@/components/launcher/launcher-row";
import { ParentList } from "@/components/launcher/parent-list";
import { LauncherFooter } from "@/components/launcher/launcher-footer";
import { chipHints, LauncherList, parentHints, rowHints } from "@/components/launcher/launcher";
import { ScrollWithCue } from "@/components/ui/overflow-cue";
import type { ParentListState } from "@/hooks/use-parent-list";
import type { Language } from "@/lib/locale/language";
import { hexToHsl } from "@/lib/utils/color";
import { chipSections, type ChipStep } from "@/lib/utils/launcher-chips";
import { isDim, launcherSections, type LauncherItem, type LauncherTargets } from "@/lib/utils/launcher-results";

const SITE = { at: "grid", title: "사이트 개편" } as const;
const TARGETS: LauncherTargets = {
  node: { parentId: "site", level: 1, place: SITE, dim: null },
  bit: { parentId: "site", level: 1, place: SITE, dim: null },
};
const OUTSIDE: LauncherTargets = {
  node: { parentId: null, level: 0, place: { at: "home" }, dim: null },
  bit: { parentId: null, level: 0, place: { at: "ask" }, dim: null },
};
const DEEPEST: LauncherTargets = { node: { ...TARGETS.node, dim: "deepest" }, bit: { ...TARGETS.bit, dim: "full" } };

const ITEMS: LauncherItem[] = [
  { kind: "node", id: "n", title: "짐 정리", path: ["집안일", "이사"], parentId: "m", icon: "Box", color: hexToHsl("#3b82f6"), mtime: 4 },
  ...Array.from({ length: 7 }, (_, i): LauncherItem => ({ kind: "bit", id: `b${i}`, title: `서류 ${i + 1} 정리`, path: ["집안일"], parentId: "h", mtime: 3 })),
  { kind: "chunk", id: "c", title: "책 정리", path: ["집안일", "이사", "짐 싸기", "책 포장하기"], parentId: "p", bitId: "b", mtime: 2, order: 0 },
  { kind: "idea", id: "i", title: "사진 정리", path: [], parentId: "inbox", mtime: 1 },
];

const project = (id: string, title: string, more: object = {}) => ({
  kind: "node" as const, id, title, path: [], parentId: null, icon: "Box", color: hexToHsl("#3b82f6"), mtime: 1, isFull: false, holdsProjects: false, ...more,
});
const NOOP = () => undefined;
const BARE: ParentListState = {
  isRead: true, hasProjects: true, hasChoices: true, sections: [], place: [], canGoBack: false, listId: "", selected: undefined, isMovedByKey: false,
  select: NOOP, goInto: NOOP, goBack: NOOP, onKeyDown: () => false,
};
const RECENT = { key: "recent:a", project: project("a", "사이트 개편", { holdsProjects: true }), hasPath: true };
const FIRST: ParentListState = {
  ...BARE,
  selected: RECENT,
  sections: [
    { key: "recent", rows: [RECENT, { key: "recent:b", project: project("b", "콘텐츠", { path: ["사이트 개편"] }), hasPath: true }] },
    { key: "browse", rows: [{ key: "browse:c", project: project("c", "집안일", { isFull: true, holdsProjects: true }), hasPath: false }] },
  ],
};
const INSIDE: ParentListState = {
  ...BARE,
  place: ["사이트 개편", "콘텐츠"],
  canGoBack: true,
  sections: [{ key: "browse", rows: [{ key: "browse:d", project: project("d", "블로그"), hasPath: false }] }],
};
const CHIPS: { step: ChipStep; title: string }[] = [
  { step: { kind: "bit", title: null }, title: "" },
  { step: { kind: "bit", title: null }, title: "배너 시안 만들기" },
  { step: { kind: "bit", title: null }, title: "긴 제목 ".repeat(50) },
  { step: { kind: "idea", title: null }, title: "주말 여행" },
];

export function LauncherSpecimens({ language }: { language: Language }) {
  const text = launcherText(language);
  const input = { actionNames: text.actionNames, titleLimits: { idea: 200, node: 100, bit: 200 }, recent: [], expanded: new Set<never>() };
  const found = launcherSections({ ...input, text: "정리", targets: TARGETS, results: ITEMS });
  const actions = (targets: LauncherTargets) => launcherSections({ ...input, text: "", targets, results: [] })[0].rows;
  const box = "w-[640px] rounded-[10px] border border-[hsl(var(--border-strong))] bg-white";
  return (
    <div className="flex flex-wrap gap-6" data-kind="launcher">
      <div data-surface="window" className={box} data-specimen="launcher-rows">
        <div className="p-[6px]">
          {[...actions(TARGETS), ...actions(OUTSIDE).slice(1), ...actions(DEEPEST).slice(1)].map((row, index) => (
            <LauncherRowPart key={index} isSelected={index === 0} query="" row={row} text={text} />
          ))}
        </div>
        <LauncherFooter hints={rowHints(actions(TARGETS)[0], text)} />
      </div>
      <div data-surface="window" className={box} data-specimen="launcher-list">
        <ScrollWithCue className="h-[360px]">
          <LauncherList
            id="launcher-specimen"
            query="정리"
            rowProps={(row) => ({ id: `launcher-specimen-${row.key}` })}
            sections={found}
            selectedKey="node:n"
            text={text}
          />
        </ScrollWithCue>
        <LauncherFooter hints={rowHints(found[0].rows[0], text)} />
      </div>
      {CHIPS.map(({ step, title }, index) => {
        const target = step.kind === "idea" ? null : TARGETS.bit;
        const { rows } = chipSections({ kind: step.kind, text: title, target, titleLimit: 200 })[0];
        return (
          <div key={index} data-surface="window" className={box} data-specimen={`launcher-chip-${index}`}>
            <div data-slot="launcher-input">
              <LauncherChips id={`specimen-chips-${index}`} step={step} text={text} />
              <input aria-label={text.copy.title} placeholder={text.copy.title} readOnly tabIndex={-1} value={title} />
            </div>
            <div className="p-[6px]">
              {rows.map((row) => (
                <LauncherRowPart key={row.key} isSelected={row.type === "preview" && row.dim === null} query="" row={row} text={text} />
              ))}
            </div>
            <LauncherFooter hints={chipHints(step.kind, rows.find((row) => !isDim(row)), text)} />
          </div>
        );
      })}
      {[FIRST, INSIDE, { ...BARE, hasProjects: false }].map((list, index) => (
        <div key={index} data-surface="window" className={box} data-specimen={`parent-list-${index}`}>
          <div data-slot="launcher-input">
            <LauncherChips id={`specimen-parent-${index}`} step={{ kind: "bit", title: "배너 시안 만들기" }} text={text} />
            <input aria-label={text.copy.whichProject} placeholder={text.copy.whichProject} readOnly tabIndex={-1} value="" />
          </div>
          <div className="p-[6px]">
            <ParentList id={`parent-specimen-${index}`} list={list} onChoose={NOOP} query="" text={text} />
          </div>
          <LauncherFooter hints={parentHints(list, text)} />
        </div>
      ))}
    </div>
  );
}
