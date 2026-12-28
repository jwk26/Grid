"use client";

// Project icons, the eight colours and the icon picker (Task 301): every drawing with its two names, the
// picker as a part, its cells in each state, and what a stored colour counts as.

import { useState, type ReactNode } from "react";
import { ProjectIcon } from "@/components/icons/project-icons";
import { ProjectChip } from "@/components/shared/project-chip";
import { ChoiceGroup } from "@/components/ui/choice";
import { IconPicker } from "@/components/ui/icon-picker";
import { COLOR_PALETTE, PROJECT_COLORS } from "@/lib/constants/color-palette";
import { PROJECT_ICON_NAMES } from "@/lib/constants/node-icons";
import { ICON_NAME_COPY } from "@/lib/copy/icon-names";
import { projectColorNumber } from "@/lib/utils/project-color";
import { PARTS_CATALOG_MARKER } from "../catalog";
import { CatalogNav } from "../catalog-nav";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="mb-10" id={id}>
      <h2 className="mb-4 text-[18px] leading-[23.4px] font-extrabold">{title}</h2>
      {children}
    </section>
  );
}

/** A tile as a launcher row draws it. */
function Tile({ name, number }: { name: string; number: number }) {
  return (
    <span data-part="row" style={{ display: "contents" }}>
      <span data-slot="row-icon">
        <span data-c={number} data-slot="row-tile">
          <ProjectIcon name={name} />
        </span>
      </span>
    </span>
  );
}

const PICKED = { chosen: "Folder", "no-drawing": "Palette" } as const;

function PickerSpecimen({ id, value: first }: { id: string; value: string }) {
  const [value, setValue] = useState(first);
  return (
    <figure>
      <div className="w-max rounded-[10px] border border-[hsl(var(--border-strong))] bg-white" data-specimen={`icon-picker-${id}`}>
        <IconPicker aria-label="Icon" onChoose={setValue} value={value} />
      </div>
      <figcaption className="mt-2 text-[12px]">
        stored: <output>{value}</output>
      </figcaption>
    </figure>
  );
}

const STATES = {
  rest: {},
  hot: { "data-hot": "" },
  focus: { "data-focus": "" },
  checked: { "data-checked": "" },
  "checked-focus": { "data-checked": "", "data-focus": "" },
} as const;

// Projects of the demo, whose colours are none of the eight.
const DEMO: readonly [title: string, icon: string, color: string][] = [
  ["사이트 개편", "Globe", "hsl(221, 60%, 45%)"],
  ["개발", "Code", "hsl(241, 60%, 45%)"],
  ["이사", "Home", "hsl(30, 60%, 45%)"],
  ["습관 앱", "Target", "hsl(45, 60%, 45%)"],
  ["기획", "Lightbulb", "hsl(50, 60%, 45%)"],
  ["아이콘", "PenTool", "hsl(54, 60%, 45%)"],
  ["연금", "Wallet", "hsl(105, 60%, 45%)"],
  ["구독", "Wallet", "hsl(119, 60%, 45%)"],
  ["후속", "Folder", "hsl(125, 60%, 45%)"],
  ["Newsletters", "Folder", "hsl(305, 60%, 45%)"],
  ["Wishlist", "Star", "hsl(315, 60%, 45%)"],
  ["스페인어", "Folder", "hsl(340, 60%, 45%)"],
];

export function IconsCatalog() {
  return (
    <div className="h-screen overflow-auto bg-[var(--page-bg)] p-8" data-parts-catalog={PARTS_CATALOG_MARKER}>
      <CatalogNav />
      <Section id="picker" title="Icon picker · the create window has its button">
        <div className="flex flex-wrap gap-6">
          {Object.entries(PICKED).map(([id, value]) => (
            <PickerSpecimen key={id} id={id} value={value} />
          ))}
          <div className="flex gap-3 self-start rounded-[10px] bg-white p-4">
            {Object.entries(STATES).map(([state, slots]) => (
              <figure key={state} className="text-center text-[12px]">
                <span className="mx-auto" data-part="glyph" data-specimen={`glyph-${state}`} {...slots}>
                  <ProjectIcon name="Camera" />
                </span>
                <figcaption className="mt-2">{state}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </Section>
      <Section id="choices" title="One of a few · the kind toggle, the priority row, the colour swatches">
        <ChoiceSpecimens />
      </Section>

      <Section id="names" title="The 38 icons · Korean and English names, the stored name last">
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-2">
          {PROJECT_ICON_NAMES.map((name, index) => (
            <li key={name} className="flex items-center gap-3 rounded-[7px] bg-white p-3" data-icon-name={name}>
              <span className="[&>svg]:size-[50px]">
                <ProjectIcon color={PROJECT_COLORS[index % 8]} name={name} />
              </span>
              <Tile name={name} number={(index % 8) + 1} />
              <span className="text-[13px] leading-[1.5]">
                <strong className="block">{ICON_NAME_COPY[name].ko}</strong>
                <span className="block">{ICON_NAME_COPY[name].en}</span>
                <span className="block text-[11px] text-[hsl(var(--muted-foreground))]">{name}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>
      <Section id="colors" title="The eight project colours">
        <ul className="flex flex-wrap gap-3">
          {COLOR_PALETTE.map((hex, index) => (
            <li key={hex} className="flex items-center gap-2 rounded-[7px] bg-white p-3 text-[12px]" data-specimen={`color-${index + 1}`}>
              <span className="size-6 rounded-full" style={{ background: hex }} />
              <Tile name="Cells" number={index + 1} />
              {index + 1} · {hex}
            </li>
          ))}
        </ul>
      </Section>
      <Section id="chips" title="Project chip · the project of a task">
        <ul className="flex flex-wrap items-center gap-3 rounded-[10px] bg-white p-4">
          {PROJECT_COLORS.map((color, index) => (
            <li key={color} className="flex" data-specimen={`project-chip-${index + 1}`}>
              <ProjectChip project={{ icon: DEMO[index][1], color }}>
                <span>{DEMO[index][0]}</span>
              </ProjectChip>
            </li>
          ))}
          <li className="flex w-[180px]" data-specimen="project-chip-long">
            <ProjectChip project={{ icon: "Home", color: PROJECT_COLORS[0] }}>
              <span>이사 가기 전에 꼭 해야 하는 일 모음</span>
            </ProjectChip>
          </li>
        </ul>
      </Section>
      <Section id="nearest" title="A stored colour counts as the nearest of the eight">
        <table className="rounded-[10px] bg-white text-[13px] [&_td]:px-4 [&_td]:py-1.5 [&_th]:px-4 [&_th]:py-2 [&_th]:text-left">
          <thead>
            <tr>
              <th>Project of the demo</th>
              <th>Stored colour</th>
              <th>In the launcher</th>
            </tr>
          </thead>
          <tbody>
            {DEMO.map(([title, icon, color]) => (
              <tr key={title}>
                <td>{title}</td>
                <td>
                  <span className="inline-block size-6 rounded-[5px]" style={{ background: color }} />
                </td>
                <td>
                  <Tile name={icon} number={projectColorNumber(color)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>
    </div>
  );
}

function ChoiceSpecimens() {
  const [kind, setKind] = useState("bit");
  const [priority, setPriority] = useState("high");
  const [color, setColor] = useState(2);
  return (
    <div className="flex flex-col items-start gap-4">
      <ChoiceGroup part="seg" aria-label="Type" options={[{ value: "node", content: "프로젝트" }, { value: "bit", content: "할 일" }]} value={kind} onChoose={setKind} />
      <ChoiceGroup part="seg" aria-label="Type, a side dimmed" options={[{ value: "node", content: "프로젝트", isDim: true }, { value: "bit", content: "할 일" }]} value="bit" onChoose={() => {}} />
      <ChoiceGroup part="radio" aria-label="Priority" options={["high", "mid", "low", "none"].map((value) => ({ value, content: value }))} value={priority} onChoose={setPriority} />
      <ChoiceGroup part="swatch" aria-label="Color" options={[1, 2, 3, 4, 5, 6, 7, 8].map((value) => ({ value, color: value, name: `Color ${value}` }))} value={color} onChoose={setColor} />
    </div>
  );
}
