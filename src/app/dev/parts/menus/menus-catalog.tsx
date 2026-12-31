"use client";

// The menu and toast parts (Task 282). Menus are held open (`modal={false}`, so the page and the State
// switch stay usable), one per state; keyboard focus on an item is Radix's `data-highlighted`, the same
// look as the pointer's hot row. Toasts are drawn as static parts per kind, and the buttons below raise
// real ones through the toast helper into the app's stack, in the screen language. Default light. Each
// specimen names itself in `data-specimen` for the comparison map.

import type { ReactNode } from "react";
import { ArrowUpCircle, ArrowUpRight, CheckCircle2, Pencil, Star, Trash2 } from "lucide-react";
import { ItemMenuRows } from "@/components/grid/item-menu";
import { ToastPart } from "@/components/feedback/toast-part";
import { useScreenCopy, useScreenLanguage } from "@/components/layout/redrawn-screen";
import { EntryRows } from "@/components/quick-capture/entry-surface";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useInbox } from "@/hooks/use-inbox";
import { useOpenIdea } from "@/hooks/use-open-idea";
import { COMMON_COPY } from "@/lib/copy/common";
import { pickCopy } from "@/lib/copy/resource";
import { CREATE_TOAST_COPY, createToastRows, TOAST_PART_COPY, moveToastRows, toastCopy, trashToastRows, TRASH_TOAST_COPY, type ToastRow, type ToastRowGlyph, type ToastTone } from "@/lib/copy/feedback";
import {
  closeToast,
  replaceToast,
  setToastUndoing,
  showActionToast,
  showNamedToast,
  showToastIn,
  type ActionToast,
} from "@/lib/feedback/toast";
import { showIdeaToast } from "@/lib/feedback/create-toast";
import type { Language } from "@/lib/locale/language";
import type { MenuSubject } from "@/lib/menus/item-menu";
import { PARTS_CATALOG_MARKER } from "../catalog";
import { CatalogNav } from "../catalog-nav";
import { LauncherSpecimens } from "./launcher-specimens";
import { QuickAddSpecimens } from "./quick-add-specimens";

const ITEM_MENUS: { id: string; label: string; subject: MenuSubject }[] = [
  { id: "node", label: "Node", subject: { kind: "node", builtIn: false, isFavorite: false } },
  { id: "favorite", label: "Node, a Favorite", subject: { kind: "node", builtIn: false, isFavorite: true } },
  { id: "built-in", label: "built-in Node", subject: { kind: "node", builtIn: true } },
  { id: "bit", label: "Bit", subject: { kind: "bit", complete: false, title: "", parentLevel: 0 } },
  { id: "bit-done", label: "Bit, complete", subject: { kind: "bit", complete: true, title: "", parentLevel: 0 } },
  { id: "bit-long", label: "Bit, title over 100", subject: { kind: "bit", complete: false, title: "a".repeat(101), parentLevel: 0 } },
  { id: "bit-deep", label: "Bit in a level 2 Node", subject: { kind: "bit", complete: false, title: "", parentLevel: 2 } },
  { id: "trashed", label: "trashed item", subject: { kind: "trashed" } },
];

type MenuState = "rest" | "hot" | "danger-hot" | "dim";

const MENU_STATES: { state: MenuState; label: string }[] = [
  { state: "rest", label: "rest" },
  { state: "hot", label: "hot (pointer or keyboard)" },
  { state: "danger-hot", label: "danger, hot" },
  { state: "dim", label: "dim with reason, disabled, dim danger" },
];

function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section className="mb-10" id={id}>
      <h2 className="mb-4 text-[18px] leading-[23.4px] font-extrabold">{title}</h2>
      {children}
    </section>
  );
}

function Caption({ children }: { children: ReactNode }) {
  return (
    <div className="mb-2 text-[11px] leading-[14px] font-bold tracking-[0.66px] uppercase" style={{ color: "hsl(var(--muted-foreground))" }}>
      {children}
    </div>
  );
}

function MenuSpecimen({ state }: { state: MenuState }) {
  const copy = useScreenCopy(COMMON_COPY);
  const hot = (on: boolean) => (on ? { "data-hot": "" } : {});
  return (
    <DropdownMenu open modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="normal" size="sm" data-specimen={`menu-trigger-${state}`}>
          ⋯
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        data-specimen={`menu-${state}`}
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        <DropdownMenuItem data-specimen={`menu-${state}-open`}>
          <ArrowUpRight />
          {copy.open}
        </DropdownMenuItem>
        <DropdownMenuItem data-specimen={`menu-${state}-edit`} {...hot(state === "hot")}>
          <Pencil />
          {copy.edit}
        </DropdownMenuItem>
        {state === "dim" ? (
          <>
            <DropdownMenuItem dim reason={copy.alreadyDeepest} data-specimen="menu-dim-item">
              <ArrowUpCircle />
              {copy.turnIntoProject}
            </DropdownMenuItem>
            <DropdownMenuItem disabled data-specimen="menu-disabled-item">
              <CheckCircle2 />
              {copy.markDone}
            </DropdownMenuItem>
            <DropdownMenuItem variant="danger" dim data-specimen="menu-dim-danger-item">
              <Trash2 />
              {copy.moveToTrash}
            </DropdownMenuItem>
          </>
        ) : (
          <DropdownMenuItem data-specimen={`menu-${state}-favorite`}>
            <Star />
            {copy.addToFavorites}
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator data-specimen={`menu-${state}-separator`} />
        <DropdownMenuItem variant="danger" data-specimen={`menu-${state}-danger`} {...hot(state === "danger-hot")}>
          <Trash2 />
          {copy.moveToTrash}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** A card's own menu, as `ItemMenu` draws it, held open. */
function ItemMenuSpecimen({ id, subject }: { id: string; subject: MenuSubject }) {
  return (
    <DropdownMenu open modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="normal" size="sm" data-specimen={`item-menu-trigger-${id}`}>
          ⋯
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        avoidCollisions={false}
        data-specimen={`item-menu-${id}`}
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        <ItemMenuRows Item={DropdownMenuItem} Separator={DropdownMenuSeparator} onRun={() => {}} subject={subject} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The `+` menu: what the page under it allows. */
const ENTRY_MENUS: { id: string; label: string; dims: Parameters<typeof EntryRows>[0]["dims"] }[] = [
  { id: "open", label: "+ menu", dims: { node: null, bit: null } },
  { id: "full", label: "+ menu, a full Grid", dims: { node: "full", bit: "full" } },
  { id: "deepest", label: "+ menu, the deepest level", dims: { node: "deepest", bit: null } },
  { id: "unavailable", label: "+ menu, an unavailable Grid", dims: { node: "unavailable", bit: "unavailable" } },
];

function EntryMenuSpecimen({ id, dims }: Pick<(typeof ENTRY_MENUS)[number], "id" | "dims">) {
  return (
    <DropdownMenu open modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="normal" size="sm" data-specimen={`entry-menu-trigger-${id}`}>
          +
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" avoidCollisions={false} data-specimen={`entry-menu-${id}`} onCloseAutoFocus={(event) => event.preventDefault()}>
        <EntryRows dims={dims} onRun={() => {}} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// The items the specimens name; their sentences are the copy table's rows, from the resources.
const SAMPLE: Record<Language, { one: string; many: string }> = {
  ko: { one: "보고서", many: "개발" },
  en: { one: "Report", many: "Development" },
};
const SAMPLE_INSIDE = 3;

function sampleTexts(language: Language) {
  const rows = trashToastRows(language);
  const { one, many } = SAMPLE[language];
  return {
    one: rows.moved.single(one, 0),
    many: rows.moved.single(many, SAMPLE_INSIDE),
    failed: rows.restoreFailed.single(one),
    retry: pickCopy(TRASH_TOAST_COPY, language).retry,
  };
}

const SPECIMEN_TIMER = { duration: 6000, run: 0, value: 0.6 };
const UNDOING_MS = 1500;

/** An Undo toast on the real stack. Pressed, it undoes for a moment, then closes, fails or stays. */
function raiseUndo(language: Language, text: "one" | "many", end: "closes" | "fails" | "stays" = "closes") {
  const sample = sampleTexts(language);
  const row = (key: "one" | "many" | "failed"): ToastRow => ({
    key: "catalog-sample",
    tone: key === "failed" ? "failure" : "success",
    glyph: key === "failed" ? undefined : "trash",
    single: () => sample[key],
  });
  const undoThen = (finish: () => void) => () => {
    setToastUndoing(id);
    if (end !== "stays") setTimeout(finish, UNDOING_MS);
  };
  const close = () => closeToast(id);
  const failed: ActionToast<[]> = {
    language,
    row: row("failed"),
    args: [],
    action: { label: sample.retry, onPress: undoThen(close) },
  };
  const id: string = showActionToast({
    language,
    row: row(text),
    args: [],
    action: {
      label: pickCopy(TOAST_PART_COPY, language).undo,
      onPress: undoThen(end === "fails" ? () => replaceToast(id, failed) : close),
    },
  });
  return id;
}

// The create toasts of Task 291: the names the board's two scenes draw, and the refusals.
const CREATED = {
  ko: { task: "첫 글 초안", project: "사이트 개편", other: "방문자 대시보드", place: "Travel", idea: "이삿짐 박스 구하기" },
  en: { task: "Send the NDA", project: "Site renewal", other: "Book flights", place: "Travel 2027", idea: "Get moving boxes" },
};

const raiseCreatedIn = (language: Language) => {
  const { other, place } = CREATED[language];
  const action = { label: pickCopy(COMMON_COPY, language).open, onPress: () => {} };
  showActionToast({ language, row: createToastRows(language).createdIn, args: [other, place], action, hasTimer: false });
};

/** Every create toast in one language, held still. */
function createSpecimens(language: Language): { id: string; label: string; tone: ToastTone; glyph?: ToastRowGlyph; text: string; button?: string }[] {
  const rows = createToastRows(language);
  const name = CREATED[language];
  const { open } = pickCopy(COMMON_COPY, language);
  const { viewIdea } = pickCopy(CREATE_TOAST_COPY, language);
  return [
    { id: "created", label: "created, in the Grid on screen", tone: "success", text: rows.created.single(name.task) },
    { id: "created-in", label: "created, in another Grid", tone: "success", text: rows.createdIn.single(name.other, name.place), button: open },
    { id: "idea-added", label: "an idea made in the launcher", tone: "success", text: rows.ideaAdded.single(name.idea), button: viewIdea },
    { id: "create-failed", label: "① create failed", tone: "failure", text: rows.failed.single(name.task) },
    { id: "project-limit", label: "② project limit", tone: "failure", text: rows.accountLimit.single(name.project, "node") },
    { id: "create-unsettled", label: "③ saved or not, unknown", tone: "warning", text: rows.unsettled.single(name.task) },
    { id: "task-limit", label: "task limit", tone: "failure", text: rows.accountLimit.single(name.task, "bit") },
    { id: "create-offline", label: "create while offline", tone: "warning", glyph: "wifi-off", text: rows.offline.single() },
  ];
}

const RAISE_CREATE: { label: string; raise: (language: Language) => void }[] = [
  { label: "created here", raise: (language) => showToastIn(language, createToastRows(language).created, CREATED[language].task) },
  { label: "created in another Grid", raise: raiseCreatedIn },
  { label: "create failed (a press more renews it)", raise: (language) => showNamedToast(language, createToastRows(language).failed, CREATED[language].task) },
  { label: "task limit", raise: (language) => showNamedToast(language, createToastRows(language).accountLimit, CREATED[language].task, "bit") },
  { label: "project limit", raise: (language) => showNamedToast(language, createToastRows(language).accountLimit, CREATED[language].project, "node") },
  { label: "create while offline", raise: (language) => showToastIn(language, createToastRows(language).offline) },
];

const RAISE: { label: string; raise: (language: Language) => void }[] = [
  { label: "undo", raise: (language) => raiseUndo(language, "one") },
  { label: "undo, many", raise: (language) => raiseUndo(language, "many") },
  { label: "undo that fails, then retry", raise: (language) => raiseUndo(language, "one", "fails") },
  {
    label: "undone into the nearest cell",
    raise: (language) => showToastIn(language, trashToastRows(language).nearestCell, SAMPLE[language].one),
  },
  {
    label: "undo into a full grid",
    raise: (language) => showToastIn(language, trashToastRows(language).gridFull, SAMPLE[language].one),
  },
  {
    label: "move to Trash failed (press twice to count)",
    raise: (language) => showToastIn(language, trashToastRows(language).rolledBack, SAMPLE[language].one),
  },
  {
    label: "stack: narrow over wide",
    raise: (language) => {
      showToastIn(language, moveToastRows(language).full, "Collect last year's numbers and draft the plan", "Site renewal");
      raiseUndo(language, "many");
      raiseUndo(language, "one");
    },
  },
  {
    label: "stack: wide over narrow",
    raise: (language) => {
      showToastIn(language, toastCopy.restoreSucceeded, "Event page");
      raiseUndo(language, "one");
      raiseUndo(language, "many");
    },
  },
  {
    label: "stack: Undoing on top",
    raise: (language) => {
      raiseUndo(language, "many");
      raiseUndo(language, "one");
      setToastUndoing(raiseUndo(language, "one", "stays"));
    },
  },
  { label: "success", raise: (language) => showToastIn(language, toastCopy.restoreSucceeded, "Event page") },
  { label: "warning (offline)", raise: (language) => showToastIn(language, toastCopy.offlineWrite) },
  { label: "failure", raise: (language) => showToastIn(language, toastCopy.rolledBackMove, "Event page") },
  {
    label: "three, mixed length",
    raise: (language) => {
      showToastIn(language, toastCopy.restoreSucceeded, "Event page");
      showToastIn(language, moveToastRows(language).full, "Collect last year's numbers and draft the plan", "Site renewal");
      showToastIn(language, toastCopy.offlineWrite);
    },
  },
];

export function MenusCatalog() {
  const copy = useScreenCopy(COMMON_COPY);
  const language = useScreenLanguage();
  const part = pickCopy(TOAST_PART_COPY, language);
  const sample = sampleTexts(language);
  // The one toast that works from here: its button opens the account's newest idea, from any page.
  const { activeScratchBits: [newestIdea] } = useInbox();
  const openIdea = useOpenIdea();

  return (
    <div className="h-screen overflow-auto" data-parts-catalog={PARTS_CATALOG_MARKER} style={{ background: "var(--page-bg)" }}>
      <div className="mx-auto max-w-[1400px] px-10 py-8">
        <h1 className="mb-1 text-[26px] leading-[33.8px] font-extrabold tracking-[-0.26px]">Parts catalog · Menus</h1>
        <p className="mb-4 text-[13.5px]" style={{ color: "hsl(var(--body-fg))" }}>
          Menu and toast — Default theme, light. Menus are held open; toasts are drawn as parts, and the buttons raise real ones
          into the stack at the top left.
        </p>
        <CatalogNav />

        <Section title="Menu · by state">
          <div className="grid grid-cols-4 gap-6 rounded-[10px] bg-white p-6 pb-[300px]">
            {MENU_STATES.map(({ state, label }) => (
              <div key={state}>
                <Caption>{label}</Caption>
                <MenuSpecimen state={state} />
              </div>
            ))}
          </div>
        </Section>

        <Section title="Item menus · by kind and state">
          {[ITEM_MENUS.slice(0, 3), ITEM_MENUS.slice(3, 6), ITEM_MENUS.slice(6)].map((row, index) => (
            <div key={index} className="grid grid-cols-3 gap-6 bg-white p-6 pb-[270px]">
              {row.map(({ id, label, subject }) => (
                <div key={id}>
                  <Caption>{label}</Caption>
                  <ItemMenuSpecimen id={id} subject={subject} />
                </div>
              ))}
            </div>
          ))}
        </Section>

        <Section title="The + menu · by what the page allows">
          {[ENTRY_MENUS.slice(0, 2), ENTRY_MENUS.slice(2)].map((row, index) => (
            <div key={index} className="grid grid-cols-3 gap-6 bg-white p-6 pb-[270px]">
              {row.map(({ id, label, dims }) => (
                <div key={id}>
                  <Caption>{label}</Caption>
                  <EntryMenuSpecimen id={id} dims={dims} />
                </div>
              ))}
            </div>
          ))}
        </Section>

        <Section title="Toast · by kind (drawn as parts)">
          <div className="flex flex-col items-start gap-4 rounded-[10px] bg-white p-6">
            <div data-specimen="toast-success">
              <Caption>success</Caption>
              <ToastPart tone="success" text={copy.restore} language={language} />
            </div>
            <div data-specimen="toast-undo">
              <Caption>Undo, one item</Caption>
              <ToastPart
                tone="success"
                glyph="trash"
                text={sample.one}
                language={language}
                action={{ label: part.undo, onPress: () => {} }}
                timer={SPECIMEN_TIMER}
              />
            </div>
            <div data-specimen="toast-undo-many">
              <Caption>Undo, many items</Caption>
              <ToastPart
                tone="success"
                glyph="trash"
                text={sample.many}
                language={language}
                action={{ label: part.undo, onPress: () => {} }}
                timer={SPECIMEN_TIMER}
              />
            </div>
            <div className="flex gap-4">
              {(["hot", "focus"] as const).map((state) => (
                <div key={state} data-specimen={`toast-undo-${state}`}>
                  <Caption>Undo, {state}</Caption>
                  <ToastPart
                    tone="success"
                    glyph="trash"
                    text={sample.one}
                    language={language}
                    action={{ label: part.undo, onPress: () => {} }}
                    actionProps={{ [`data-${state}`]: "" }}
                    timer={SPECIMEN_TIMER}
                  />
                </div>
              ))}
            </div>
            <div data-specimen="toast-undoing">
              <Caption>Undoing (the loader after the display delay)</Caption>
              <ToastPart tone="success" text="" language={language} undoing />
            </div>
            <div data-specimen="toast-retry">
              <Caption>failure with Retry</Caption>
              <ToastPart
                tone="failure"
                text={sample.failed}
                language={language}
                action={{ label: sample.retry, onPress: () => {} }}
                timer={SPECIMEN_TIMER}
              />
            </div>
            <div data-specimen="toast-warning">
              <Caption>warning</Caption>
              <ToastPart tone="warning" text={copy.moreBelow} language={language} />
            </div>
            <div data-specimen="toast-offline">
              <Caption>warning, offline</Caption>
              <ToastPart tone="warning" glyph="wifi-off" text={copy.moreBelow} language={language} />
            </div>
            <div data-specimen="toast-fail">
              <Caption>failure</Caption>
              <ToastPart tone="failure" text={copy.alreadyDeepest} language={language} />
            </div>
            <div data-specimen="toast-long">
              <Caption>failure, long (wraps at the toast width)</Caption>
              <ToastPart
                tone="failure"
                text={`${copy.alreadyDeepest} · ${copy.turnIntoProject} · ${copy.addToFavorites} · ${copy.moveToTrash} · ${copy.alreadyDeepest}`}
                language={language}
              />
            </div>
            <div className="flex gap-4">
              {(["hot", "focus"] as const).map((state) => (
                <div key={state} data-specimen={`toast-close-${state}`}>
                  <Caption>close, {state}</Caption>
                  <ToastPart tone="failure" text={copy.alreadyDeepest} language={language} closeProps={{ [`data-${state}`]: "" }} />
                </div>
              ))}
            </div>
          </div>
        </Section>

        <Section id="create-toasts" title="Create toasts · Korean and English, held still; the buttons raise real ones">
          <div className="mb-4 grid grid-cols-2 gap-x-6 bg-white p-6">
            {([language, language === "ko" ? "en" : "ko"] as const).map((shown, column) => (
              <div key={shown} className="flex flex-col items-start gap-4">
                {createSpecimens(shown).map(({ id, label, tone, glyph, text, button }) => (
                  <div key={id} data-specimen={column === 0 ? `toast-${id}` : undefined}>
                    <Caption>{label}</Caption>
                    <ToastPart
                      tone={tone}
                      glyph={glyph}
                      text={text}
                      language={shown}
                      action={button === undefined ? undefined : { label: button, onPress: () => {} }}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 rounded-[10px] bg-white p-6">
            {newestIdea ? (
              <Button variant="normal" data-specimen-raise="idea" onClick={() => showIdeaToast(newestIdea.title, () => openIdea(newestIdea.id))}>
                idea (the newest one, opens it)
              </Button>
            ) : null}
            {RAISE_CREATE.map(({ label, raise }) => (
              <Button key={label} variant="normal" data-specimen-raise={label} onClick={() => raise(language)}>
                {label}
              </Button>
            ))}
          </div>
        </Section>

        <Section id="quick-add" title="Quick add · the cell under the pointer and the field, held still">
          <QuickAddSpecimens language={language} />
        </Section>

        <Section id="launcher" title="Launcher · rows, footer and the overflow cue, held still">
          <LauncherSpecimens language={language} />
        </Section>

        <Section title="Toast · raised into the stack (the helper, in the screen language)">
          <div className="flex flex-wrap gap-3 rounded-[10px] bg-white p-6">
            {RAISE.map(({ label, raise }) => (
              <Button key={label} variant="normal" data-specimen-raise={label} onClick={() => raise(language)}>
                {label}
              </Button>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}
