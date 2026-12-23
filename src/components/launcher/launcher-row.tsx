"use client";

import { Box, Circle, CirclePlus, CornerDownRight, Ellipsis, House, NotebookPen, SquarePlus, StickyNote } from "lucide-react";
import { Fragment, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { COMMON_COPY } from "@/lib/copy/common";
import { LAUNCHER_COPY } from "@/lib/copy/launcher";
import { MENU_COPY } from "@/lib/copy/menu";
import { countText, fill, pickCopy } from "@/lib/copy/resource";
import { BIT_TITLE_MAX_LENGTH, NODE_TITLE_MAX_LENGTH } from "@/lib/constants";
import { COLOR_PALETTE } from "@/lib/constants/color-palette";
import { NODE_ICON_MAP } from "@/lib/constants/node-icons";
import type { Language } from "@/lib/locale/language";
import { hexToHsl } from "@/lib/utils/color";
import {
  isDim,
  markMatches,
  rowPath,
  type CreateKind,
  type DimReason,
  type LauncherItem,
  type LauncherKind,
  type LauncherRow,
} from "@/lib/utils/launcher-results";

// One row of the launcher's list (`data-part="row"`; DESIGN_TOKENS "Parts (Phase 61)"): the icon, the title
// with the matched letters marked, and at the right end the path, the place a new item goes, or why the row
// is dimmed. The look is in `parts.css`.

export const TITLE_LIMITS: Readonly<Record<CreateKind, number>> = {
  idea: BIT_TITLE_MAX_LENGTH,
  node: NODE_TITLE_MAX_LENGTH,
  bit: BIT_TITLE_MAX_LENGTH,
};

/** Every word the launcher shows, in one language. */
export function launcherText(language: Language) {
  const common = pickCopy(COMMON_COPY, language);
  const copy = pickCopy(LAUNCHER_COPY, language);
  const menu = pickCopy(MENU_COPY, language);
  const kinds: Readonly<Record<LauncherKind, string>> = { node: common.project, bit: common.task, chunk: copy.step, idea: copy.idea };
  return {
    language,
    common,
    copy,
    headings: { actions: copy.actions, recent: copy.recent, ...kinds },
    kinds,
    actionNames: { idea: common.addIdea, node: common.addProject, bit: common.addTask } satisfies Record<CreateKind, string>,
    addAs: { idea: copy.addAsIdea, node: copy.addAsProject, bit: copy.addAsTask } satisfies Record<CreateKind, string>,
    reason: (reason: DimReason, kind: CreateKind) =>
      ({
        deepest: common.alreadyDeepest,
        unavailable: copy.cannotOpen,
        full: copy.noEmptyCell,
        "title-too-long": fill(menu.shortenTitle, { n: TITLE_LIMITS[kind] }),
      })[reason],
  };
}
export type LauncherText = ReturnType<typeof launcherText>;

const ACTION_ICONS = { idea: NotebookPen, node: SquarePlus, bit: CirclePlus } as const;
const ITEM_ICONS = { bit: Circle, chunk: CornerDownRight, idea: StickyNote } as const;
const PALETTE = COLOR_PALETTE.map(hexToHsl);
const NAME_SLOT = /\{(?:이름|name)\}/;

function ItemIcon({ kind, icon, color }: LauncherItem) {
  if (kind !== "node") {
    const Icon = ITEM_ICONS[kind];
    return <Icon />;
  }
  const Icon = NODE_ICON_MAP[icon ?? ""] ?? Box;
  const index = PALETTE.indexOf(color ?? "");
  return (
    <span data-slot="row-tile" data-c={index === -1 ? undefined : index} style={{ "--row-color": color } as CSSProperties}>
      <Icon />
    </span>
  );
}

/** "'정리' 아이디어로 추가": a long name is cut, never the words that say what is made. */
function AddLabel({ template, name, kind }: { template: string; name: string; kind: string }) {
  const [before, after] = template.split(NAME_SLOT);
  const at = after.lastIndexOf(kind);
  return (
    <>
      <span>{before}</span>
      <span data-slot="row-name">{name}</span>
      <span>
        {after.slice(0, at)}
        <strong>{kind}</strong>
        {after.slice(at + kind.length)}
      </span>
    </>
  );
}

/** "사이트 개편에 추가", the name bold. */
function AddTo({ template, name, isHome }: { template: string; name: string; isHome: boolean }) {
  const [before, after] = template.split(NAME_SLOT);
  return (
    <span data-slot="row-place">
      {isHome ? <House /> : null}
      <span>{before}</span>
      <b>{name}</b>
      <span>{after}</span>
    </span>
  );
}

type RowParts = { icon: ReactNode; title: ReactNode; end: ReactNode; name: string };

function rowParts(row: LauncherRow, query: string, text: LauncherText): RowParts {
  const { common, copy } = text;
  if (row.type === "item") {
    const path = rowPath(row.item);
    const titles = path.at === "path" ? [...(path.isCut ? ["…"] : []), ...path.titles] : [path.at === "home" ? common.home : copy.ideas];
    return {
      icon: <ItemIcon {...row.item} />,
      title: (
        <span data-slot="row-name">
          {markMatches(row.item.title, query).map(({ text: piece, isMatch }, index) =>
            isMatch ? <mark key={index}>{piece}</mark> : <Fragment key={index}>{piece}</Fragment>,
          )}
        </span>
      ),
      end: (
        <span data-slot="row-path">
          {titles.map((title, index) => (
            <Fragment key={index}>
              {index > 0 ? <i>›</i> : null}
              <span>{title}</span>
            </Fragment>
          ))}
        </span>
      ),
      name: `${row.item.title}, ${titles.join(" › ")}`,
    };
  }
  if (row.type === "more") {
    const kind = text.kinds[row.kind];
    const label = fill(countText(copy.showMore, row.count), { 종류: kind, kind: kind.toLowerCase() });
    return { icon: <Ellipsis />, title: <span data-slot="row-name">{label}</span>, end: null, name: label };
  }
  const { kind, target, dim } = row;
  const Icon = ACTION_ICONS[kind];
  const kindName = { idea: copy.idea, node: common.project, bit: common.task }[kind];
  const label = row.type === "action" ? text.actionNames[kind] : fill(text.addAs[kind], { 이름: row.title, name: row.title });
  const place = target?.place;
  const placeName = place?.at === "grid" ? place.title : common.home;
  const reason = dim === null ? null : text.reason(dim, kind);
  const placeText = place === undefined ? "" : place.at === "ask" ? copy.chooseParent : fill(copy.addTo, { 이름: placeName, name: placeName });
  return {
    icon: <Icon />,
    title:
      row.type === "action" ? (
        <span data-slot="row-name">
          {markMatches(label, query).map(({ text: piece, isMatch }, index) =>
            isMatch ? <mark key={index}>{piece}</mark> : <Fragment key={index}>{piece}</Fragment>,
          )}
        </span>
      ) : (
        <AddLabel template={text.addAs[kind]} name={row.title} kind={text.language === "ko" ? kindName : kindName.toLowerCase()} />
      ),
    end:
      reason !== null ? (
        <span data-slot="row-place">{reason}</span>
      ) : place === undefined ? null : place.at === "ask" ? (
        <>
          <span data-slot="row-place">{placeText}</span>
          {row.type === "action" ? <kbd data-part="key">Tab</kbd> : null}
        </>
      ) : (
        <AddTo template={copy.addTo} name={placeName} isHome={place.at === "home"} />
      ),
    name: [label, reason ?? placeText].filter(Boolean).join(", "),
  };
}

export function LauncherRowPart({
  row,
  query,
  text,
  isSelected,
  ...props
}: { row: LauncherRow; query: string; text: LauncherText; isSelected: boolean } & HTMLAttributes<HTMLDivElement>) {
  const { icon, title, end, name } = rowParts(row, query, text);
  const isRowDim = isDim(row);
  return (
    <div
      {...props}
      role="option"
      aria-label={name}
      aria-selected={isSelected}
      aria-disabled={isRowDim || undefined}
      data-part="row"
      data-row={row.type}
      data-selected={isSelected ? "" : undefined}
      data-dim={isRowDim ? "" : undefined}
    >
      <span data-slot="row-icon">{icon}</span>
      <span data-slot="row-title">{title}</span>
      {end}
    </div>
  );
}
