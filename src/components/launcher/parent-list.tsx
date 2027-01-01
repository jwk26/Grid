"use client";

import { ArrowLeft, ChevronRight } from "lucide-react";
import { Fragment, type MouseEvent } from "react";
import { dropSecondClick, ItemIcon, MarkedTitle, PathPart, RowPart, rowPathTitles, type LauncherText } from "@/components/launcher/launcher-row";
import type { ParentListState } from "@/hooks/use-parent-list";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { pickCopy } from "@/lib/copy/resource";
import { toQuery } from "@/lib/utils/launcher-results";
import type { ParentProject, ParentRow } from "@/lib/utils/parent-list";

type ParentListProps = {
  /** The listbox's id; a row's is `parentRowId`. */
  id: string;
  list: ParentListState;
  /** The text of the field over it. */
  query: string;
  text: LauncherText;
  /** The present parent: its row has the tag 현재, wherever it stands. */
  currentId?: string | null;
  /** In place of the list when there are projects and none can be chosen. */
  noneLeft?: string;
  onChoose: (project: ParentProject) => void;
};

export const parentRowId = (id: string, { key }: ParentRow) => `${id}-${key}`;

/** The field over the list keeps the focus, so its keys go on. */
const keepFocus = (event: MouseEvent) => event.preventDefault();

/** The projects a new item may go into (SPEC §Launcher, Parent list), under a field that keeps the focus. */
export function ParentList({ id, list, query, text, currentId = null, noneLeft, onChoose }: ParentListProps) {
  const { common, copy } = text;
  const headings = { recent: copy.recent, browse: copy.browseHome, found: common.project };
  const message =
    !list.isRead || list.sections.length > 0 ? null
    : !list.hasProjects ? copy.noProjects
    : list.hasChoices ? copy.nothingFound
    : (noneLeft ?? copy.nothingFound);
  const isInside = list.canGoBack && toQuery(query) === "";
  return (
    <div onClickCapture={dropSecondClick} onMouseDown={keepFocus}>
      {isInside ? (
        // Keys go back with `←`, so it is no stop of its own.
        <button data-slot="parent-place" onClick={list.goBack} tabIndex={-1} type="button">
          <ArrowLeft aria-hidden="true" />
          <span>{common.home}</span>
          {list.place.map((title, index) => (
            <Fragment key={index}>
              <i>›</i>
              {index === list.place.length - 1 ? <strong>{title}</strong> : <span>{title}</span>}
            </Fragment>
          ))}
        </button>
      ) : null}
      <p className={message === null ? "sr-only" : undefined} data-shown={message === null ? undefined : ""} data-slot="launcher-empty" role="status">
        {message}
      </p>
      <div aria-label={isInside ? list.place.at(-1) : copy.results} data-slot="launcher-list" id={id} role="listbox">
        {list.sections.map(({ key, rows }) => {
          const heading = isInside && key === "browse" ? null : headings[key];
          return (
            <div key={key} aria-labelledby={heading === null ? undefined : `${id}-${key}`} role="group">
              {heading === null ? null : (
                <div data-slot="launcher-heading" id={`${id}-${key}`} role="presentation">
                  {heading}
                </div>
              )}
              {rows.map((row) => (
                <ParentRowPart
                  key={row.key}
                  id={parentRowId(id, row)}
                  isCurrent={row.project.id === currentId}
                  isSelected={row.key === list.selected?.key}
                  onChoose={() => onChoose(row.project)}
                  onGoInto={() => list.goInto(row)}
                  onSelect={() => list.select(row.key)}
                  query={toQuery(query)}
                  row={row}
                  text={text}
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ParentRowPart({
  id,
  isCurrent,
  isSelected,
  onChoose,
  onGoInto,
  onSelect,
  query,
  row: { project, hasPath },
  text: { language, common, copy },
}: {
  id: string;
  isCurrent: boolean;
  isSelected: boolean;
  onChoose: () => void;
  onGoInto: () => void;
  onSelect: () => void;
  query: string;
  row: ParentRow;
  text: LauncherText;
}) {
  const { title, isFull, holdsProjects } = project;
  const path = hasPath ? rowPathTitles(project, { common, copy }) : [];
  const current = pickCopy(ITEM_WINDOW_COPY, language).current;
  const says = [title, isCurrent ? current : "", isFull ? copy.noEmptyCell : path.join(" › "), holdsProjects ? copy.holdsProjects : ""];
  return (
    <RowPart
      end={
        <>
          {isFull ? <span data-slot="row-place">{copy.noEmptyCell}</span> : hasPath ? <PathPart titles={path} /> : null}
          {holdsProjects ? (
            <span
              data-slot="row-into"
              onClick={(event) => {
                event.stopPropagation();
                onGoInto();
              }}
            >
              <ChevronRight aria-hidden="true" />
            </span>
          ) : null}
        </>
      }
      icon={<ItemIcon {...project} />}
      id={id}
      isDim={isFull}
      isSelected={isSelected}
      name={says.filter(Boolean).join(", ")}
      onClick={isFull ? undefined : onChoose}
      onPointerMove={(event) => {
        // A row drawn under a pointer that rests gets moves of nothing.
        if ((event.movementX !== 0 || event.movementY !== 0) && !isFull && !isSelected) onSelect();
      }}
      title={
        <>
          <span data-slot="row-name">
            <MarkedTitle query={query} title={title} />
          </span>
          {isCurrent ? <span data-part="tag">{current}</span> : null}
        </>
      }
      type="parent"
    />
  );
}
