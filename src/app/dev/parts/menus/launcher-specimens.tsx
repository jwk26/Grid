"use client";

// The launcher's parts, held still: its rows in every state, the footer, and a list with the overflow cue
// (Task 292). The window itself opens over any page with `Cmd+K`.

import { launcherText, LauncherRowPart } from "@/components/launcher/launcher-row";
import { LauncherFooter, LauncherList } from "@/components/launcher/launcher";
import { ScrollWithCue } from "@/components/ui/overflow-cue";
import type { Language } from "@/lib/locale/language";
import { hexToHsl } from "@/lib/utils/color";
import { launcherSections, type LauncherItem, type LauncherTargets } from "@/lib/utils/launcher-results";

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
        <LauncherFooter selected={actions(TARGETS)[0]} text={text} />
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
        <LauncherFooter selected={found[0].rows[0]} text={text} />
      </div>
    </div>
  );
}
