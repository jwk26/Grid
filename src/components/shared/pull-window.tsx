"use client";

import { Check, Minus, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type RefObject } from "react";
import { ProjectIcon } from "@/components/icons/project-icons";
import { useScreenLanguage } from "@/components/layout/redrawn-screen";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { NamesInText } from "@/components/ui/names-in-text";
import { ScrollWithCue } from "@/components/ui/overflow-cue";
import { useNow } from "@/hooks/use-now";
import { PULL_WINDOW_COPY } from "@/lib/copy/pull-window";
import { fill, pickCopy } from "@/lib/copy/resource";
import { dropUnseenAnswers } from "@/lib/launcher-open";
import { swallowSecondPress } from "@/lib/press";
import type { Due } from "@/lib/utils/deadline-question";
import { projectColorNumber } from "@/lib/utils/project-color";
import { isPulled, type PullRow } from "@/lib/utils/pull-deadlines";
import { headingWords, lateWords, rowDates, type PullKind } from "@/lib/utils/pull-words";

/** One question. A new object is a new one, with everything checked. */
export type PullRequest = {
  kind: PullKind;
  title: string;
  before: Due;
  due: PullRow["from"];
  /** As it was when the question came; it stays so. Never empty. */
  rows: readonly PullRow[];
};

type PullAnswers = {
  /** 함께 조정: the rows that are checked, each after what it is inside. */
  onTogether: (rows: readonly PullRow[]) => void;
  /** The item alone. */
  onAlone: () => void;
  /** `×` or `Esc`: the item keeps its date. */
  onGiveUp: () => void;
};

/** Held on, the key that answered would act on what gets the focus. */
const dropAnswerRepeats = (event: KeyboardEvent) => dropKeyRepeats(event, (key) => key === "Enter" || key === " " || key === "Escape");

/** The second press of a double click would act on what lies behind. Not for the rows: they stay, and are pressed fast. */
const answering = (answer: () => void) => (event: MouseEvent) => {
  if (event.detail > 0) swallowSecondPress(event);
  answer();
};

function CheckBox({ state }: { state: boolean | "mixed" }) {
  return (
    <span aria-hidden="true" data-checked={state === false ? undefined : ""} data-part="check">
      {state === "mixed" ? <Minus /> : <Check />}
    </span>
  );
}

/** The lines that join a row to what it is inside, one place for each level. */
function linesOf(rows: readonly PullRow[], at: number): ("pass" | "end" | "branch" | "none")[] {
  const row = rows[at];
  return Array.from({ length: row.depth }, (_, level) => {
    // Whether another row right inside the same one follows, at this level.
    const next = rows.slice(at + 1).find(({ depth }) => depth <= level + 1);
    const goesOn = next !== undefined && next.depth === level + 1;
    if (level === row.depth - 1) return goesOn ? "branch" : "end";
    return goesOn ? "pass" : "none";
  });
}

function PullQuestion({ request, togetherRef, onTogether, onAlone, onGiveUp }: PullAnswers & { request: PullRequest; togetherRef: RefObject<HTMLButtonElement | null> }) {
  const { kind, title, before, due, rows } = request;
  const language = useScreenLanguage();
  const now = useNow([]);
  const copy = pickCopy(PULL_WINDOW_COPY, language);
  const viewportRef = useRef<HTMLDivElement>(null);
  /** The rows that the user unchecked. What is inside one of them keeps its own check for when it comes back. */
  const [kept, setKept] = useState<ReadonlySet<string>>(new Set());
  const [isLong, setIsLong] = useState(false);
  const pulled = rows.filter((row) => isPulled(row, rows, kept));
  const isNone = pulled.length === 0;
  const isAll = pulled.length === rows.length;

  // Nobody answers it unseen: the key that chose the date may come again. The focus is for a question that comes in
  // the place of another, where the window does not open anew.
  useEffect(() => {
    togetherRef.current?.focus({ preventScroll: true });
    dropUnseenAnswers();
  }, [togetherRef]);
  // Once the list scrolls 모두 comes, and stays: it may have the focus when the window grows.
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (viewport === null) return;
    const measure = () => viewport.scrollHeight > viewport.clientHeight && setIsLong(true);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  function toggle(event: MouseEvent<HTMLButtonElement>, next: ReadonlySet<string>) {
    // Not every browser gives a pressed button the focus, and 함께 조정 loses it with the last check.
    event.currentTarget.focus({ preventScroll: true });
    setKept(next);
  }
  function toggleRow(event: MouseEvent<HTMLButtonElement>, id: string) {
    const next = new Set(kept);
    if (!next.delete(id)) next.add(id);
    toggle(event, next);
  }
  function handleRowKey(event: KeyboardEvent) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (!isNone && !event.repeat) onTogether(pulled);
  }

  const heading = headingWords({ kind, before, due, rows, now, language });
  const firstProject = rows.findIndex(({ depth, table }) => depth === 0 && table === "nodes");
  return (
    <>
      <AlertDialogHeader className="grid-cols-[minmax(0,1fr)]">
        <AlertDialogTitle data-slot="pull-title">
          <NamesInText names={[title]} text={heading.before} />
          <span data-slot="title-unbroken">
            <mark>{heading.date}</mark>
            {heading.after}
          </span>
        </AlertDialogTitle>
        <AlertDialogDescription data-slot="pull-late">
          <NamesInText names={[rows[0].title]} text={lateWords(rows, language)} />
        </AlertDialogDescription>
      </AlertDialogHeader>
      <div data-slot="pull-list">
        {isLong ? (
          <button
            aria-checked={isAll ? true : isNone ? false : "mixed"}
            data-slot="pull-all"
            onClick={(event) => toggle(event, isAll ? new Set(rows.map(({ id }) => id)) : new Set())}
            onKeyDown={handleRowKey}
            role="checkbox"
            type="button"
          >
            <CheckBox state={isAll ? true : isNone ? false : "mixed"} />
            <span data-slot="pull-name">{copy.all}</span>{" "}
            <span data-slot="pull-dates">{fill(copy.count, { n: [rows.length, pulled.length], total: rows.length, done: pulled.length })}</span>
          </button>
        ) : null}
        <ScrollWithCue viewportRef={viewportRef} viewportTabIndex={-1}>
          {rows.map((row, at) => {
            const isOn = pulled.includes(row);
            const dates = rowDates(row, now, language);
            const [, arrow] = copy.change.split(/\{(?:날짜|date)\}/);
            return (
              <button
                aria-checked={isOn}
                data-divided={at > 0 && at === firstProject ? "" : undefined}
                data-kind={row.table === "nodes" ? "project" : row.table === "bits" ? "task" : "step"}
                data-slot="pull-row"
                // What is inside a row that stays cannot be pulled.
                disabled={row.above !== null && !pulled.some(({ id }) => id === row.above)}
                key={row.id}
                onClick={(event) => toggleRow(event, row.id)}
                onKeyDown={handleRowKey}
                role="checkbox"
                type="button"
              >
                {linesOf(rows, at).map((line, level) => (
                  <span aria-hidden="true" data-line={line} data-slot="pull-line" key={level} />
                ))}
                <CheckBox state={isOn} />
                {row.look === null ? null : (
                  <span aria-hidden="true" data-c={projectColorNumber(row.look.color)} data-slot="pull-tile">
                    <ProjectIcon name={row.look.icon} />
                  </span>
                )}
                <span data-slot="pull-name">{row.title}</span>{" "}
                <span data-slot="pull-dates">
                  {isOn ? (
                    <>
                      <s>{dates.from}</s>
                      {arrow}
                      <strong>{dates.to}</strong>
                    </>
                  ) : (
                    fill(copy.stays, { 날짜: dates.from, date: dates.from })
                  )}
                </span>
              </button>
            );
          })}
        </ScrollWithCue>
      </div>
      <AlertDialogFooter>
        <Button data-slot="pull-alone" onClick={answering(onAlone)} variant="normal">
          <span>
            <NamesInText names={[title]} text={kind === "untitled" ? copy.untitledAlone : copy.alone} />
          </span>
        </Button>
        <Button ref={togetherRef} disabled={isNone} onClick={answering(() => onTogether(pulled))}>
          {copy.together}
        </Button>
      </AlertDialogFooter>
      <button aria-label={copy.giveUp} className="absolute top-4 right-4" data-part="close" onClick={answering(onGiveUp)} type="button">
        <X aria-hidden="true" />
      </button>
    </>
  );
}

/**
 * What an earlier deadline would leave late inside, with a check on every row (SPEC The pulling window). It sends
 * nothing itself. Its caller gives the focus back.
 */
export function PullWindow({ request, onGone, ...answers }: PullAnswers & { request: PullRequest | null; /** It has faded out. */ onGone?: (event: Event) => void }) {
  // It keeps what it showed, checks included, while it fades out.
  const [last, setLast] = useState({ request, opening: 0 });
  const togetherRef = useRef<HTMLButtonElement>(null);
  if (request !== null && request !== last.request) setLast({ request, opening: last.opening + 1 });
  return (
    <AlertDialog onOpenChange={(isOpen) => !isOpen && answers.onGiveUp()} open={request !== null}>
      <AlertDialogContent
        className="grid-cols-[minmax(0,1fr)]"
        data-kind="pull"
        onCloseAutoFocus={onGone ?? ((event) => event.preventDefault())}
        onKeyDown={dropAnswerRepeats}
        onOpenAutoFocus={(event) => {
          // Only from here on does a window under it, such as the edit window, no longer take the focus back.
          event.preventDefault();
          togetherRef.current?.focus({ preventScroll: true });
        }}
        tone="caution"
      >
        {last.request === null ? null : <PullQuestion key={last.opening} request={last.request} togetherRef={togetherRef} {...answers} />}
      </AlertDialogContent>
    </AlertDialog>
  );
}
