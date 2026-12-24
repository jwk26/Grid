"use client";

import { CirclePlus, House, SquarePlus, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject } from "react";
import { PendingLoader } from "@/components/feedback/pending-loader";
import { ProjectIcon } from "@/components/icons/project-icons";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { DateFirstDeadlinePicker } from "@/components/shared/date-first-deadline-picker";
import { Button } from "@/components/ui/button";
import { ChoiceGroup } from "@/components/ui/choice";
import { WINDOW_VEIL } from "@/components/ui/dialog";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { ScrollWithCue } from "@/components/ui/overflow-cue";
import { ReasonLine } from "@/components/ui/reason-line";
import { useFirstColor } from "@/hooks/use-first-color";
import { useIsGridFull } from "@/hooks/use-grid-full";
import { useHoldFocus } from "@/hooks/use-hold-focus";
import { pendingButton } from "@/hooks/use-pending-action";
import { PROJECT_COLORS } from "@/lib/constants/color-palette";
import { COMMON_COPY } from "@/lib/copy/common";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { LAUNCHER_COPY } from "@/lib/copy/launcher";
import { fill, pickCopy } from "@/lib/copy/resource";
import { isFocusFree } from "@/lib/grid-stop";
import { isImeComposing } from "@/lib/locale/composition";
import { PRESS_ENDS, swallowSecondPress, whenPressEnds } from "@/lib/press";
import type { Due } from "@/lib/utils/deadline-question";
import { projectColorNumber } from "@/lib/utils/project-color";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/stores/locale-store";
import type { CreateGrid } from "@/stores/quick-capture-store";
import type { Node } from "@/types";
import { IconField } from "./icon-field";
import { blockOf, hasDeadline, projectPlaceOf, switchKind, targetOf, titleState, valuesOf, type ItemForm, type ItemKind, type ItemValues, type Priority } from "./item-form";
import { ParentLine, ParentPicker } from "./parent-field";
import { TitleField } from "./title-field";

/** The deepest level a project can have. */
const DEEPEST_PROJECT = 2;
const PRIORITIES: readonly Priority[] = ["high", "mid", "low", null];

export type ItemWindowProps = {
  form: ItemForm;
  /** An edit, with the project the item is in now; `undefined` for a create. */
  edit?: { ownId: string | null };
  /** The Grid it was opened on, which a project goes into. */
  grid: CreateGrid;
  /** That Grid cannot be opened any more, and the item goes elsewhere. */
  isGridGone: boolean;
  /** Where the item goes, as it was last read; `null` for Home and for no parent. */
  target: Node | null;
  isOpen: boolean;
  isSaving: boolean;
  refusal: string | null;
  windowRef: RefObject<HTMLDivElement | null>;
  /** Any way out. */
  onLeave: () => void;
  onChange: (next: Partial<ItemForm>) => void;
  /** A date, a finished `×` or a parent: what can make the item later than its parent. */
  onChoose: (next: Partial<ItemForm>) => void;
  /** The small window for a time closed; `before` is what stood when it opened. */
  onTimeDone: (before: Due) => void;
  /** A question of its own lies over it, and holds the focus. */
  isAsking: boolean;
  onSubmit: (values: ItemValues, parentId: string | null) => void;
};

/** The create and edit window (SPEC Create and edit windows): one form for a project and a task, over any page. */
export function ItemWindow({ form, edit, grid, isGridGone, target, isOpen, isSaving, refusal, windowRef, onLeave, onChange, onChoose, onTimeDone, isAsking, onSubmit }: ItemWindowProps) {
  const language = useLanguage();
  const common = pickCopy(COMMON_COPY, language);
  const copy = pickCopy(ITEM_WINDOW_COPY, language);
  const pathname = usePathname();
  const id = useId();
  const firstColor = useFirstColor();
  const color = form.color ?? firstColor;
  const { kind } = form;

  const parentId = targetOf(form, grid.id);
  const isDeepest = !edit && grid.level > DEEPEST_PROJECT;
  // An item that stays where it is needs no cell.
  const needsNoCell = (kind === "bit" && parentId === null) || (edit !== undefined && parentId === edit.ownId);
  const isFullNow = useIsGridFull(needsNoCell ? undefined : parentId) === true;
  // The item on its way is in view at once and can take the last cell: what stood here as it was sent stays.
  const [isFullAsSent, setFullAsSent] = useState(false);
  const isFull = isSaving ? isFullAsSent : isFullNow;

  const place = edit ? null : projectPlaceOf(kind, grid.id, pathname);

  const title = titleState(kind, form.title);
  const block = blockOf(kind, { isTitleSet: title.length > 0, isTooLong: title.over > 0, parentId, isFull, isDeepest });
  const isDimmed = block !== null;
  // The field says that the parent is full; "try again" beside it would be wrong.
  const told = kind === "bit" && isFull && (refusal === copy.notCreated || refusal === copy.notSaved) ? null : refusal;
  const line = told ?? (kind === "node" && isFull && block !== "deepest" ? fill(copy.gridFull, placeName(parentId === null ? common.home : (target?.title ?? ""))) : null);

  const titleRef = useRef<HTMLTextAreaElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);
  /** The same, but nothing of a small window, which is gone by the time a question is answered. */
  const lastInside = useRef<HTMLElement | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const changeRef = useRef<HTMLButtonElement>(null);
  const isElsewhereRef = useRef(false);
  const [isChanging, setChanging] = useState(false);
  const [search, setSearch] = useState("");
  const isListOpen = kind === "bit" && (parentId === null || isChanging);
  // On the Calendar the first question is where a task goes.
  const [isParentFirst] = useState(isListOpen && pathname.startsWith("/calendar"));

  function change(next: Partial<ItemForm>) {
    // While it saves, what was sent is what stands here.
    if (!isSaving && !isAsking && isOpen) onChange(next);
  }
  function choose(next: Partial<ItemForm>) {
    if (!isSaving && !isAsking && isOpen) onChoose(next);
  }
  // A press on 만들기 closes the small window first: what the press does comes before the question of a choice.
  const isPressed = useRef(false);
  useEffect(() => {
    const until = new AbortController();
    const hear = { capture: true, signal: until.signal };
    window.addEventListener("pointerdown", () => (isPressed.current = true), hear);
    for (const type of PRESS_ENDS) window.addEventListener(type, () => (isPressed.current = false), hear);
    return () => until.abort();
  }, []);
  function timeDone(before: Due) {
    void whenPressEnds(() => isPressed.current).then(() => onTimeDone(before));
  }
  function openList() {
    if (isSaving || !isOpen) return;
    setSearch("");
    setChanging(true);
    focusNext.current = "search";
  }
  function closeList() {
    setSearch("");
    setChanging(false);
    if (document.activeElement?.closest('[data-slot="parent-picker"]')) focusNext.current = "change";
  }
  function chooseParent(id: string) {
    choose({ parentId: id });
    setSearch("");
    setChanging(false);
    focusNext.current = "title";
  }
  function focusTitle() {
    const field = titleRef.current;
    field?.focus({ preventScroll: true });
    field?.setSelectionRange(field.value.length, field.value.length);
  }
  // What had the focus goes with the list or with 변경, so the next one gets it in the same drawing.
  const focusNext = useRef<"title" | "search" | "change" | null>(null);
  useLayoutEffect(() => {
    if (!isOpen) return;
    const next = focusNext.current;
    focusNext.current = null;
    if (next === "title") focusTitle();
    else if (next === "change") changeRef.current?.focus({ preventScroll: true });
    // The parent went away under 변경, or was asked for.
    else if (isListOpen && (next === "search" || isFocusFree())) searchRef.current?.focus();
  }, [isListOpen, parentId, isOpen]);
  function submit() {
    if (isSaving || isAsking || !isOpen) return;
    // Only the parent is missing: the list asks for it.
    // A project searched for or gone into, and not chosen yet, is not where it would go.
    if (block === "no-parent" || isElsewhereRef.current) return searchRef.current?.focus();
    if (isDimmed) return;
    setFullAsSent(isFull);
    onSubmit(valuesOf({ ...form, color }, parentId), parentId);
  }

  useHoldFocus({
    isActive: isOpen && !isAsking,
    windowRef,
    takeBack: () => (lastFocused.current?.isConnected ? lastFocused.current : titleRef.current)?.focus({ preventScroll: true }),
  });

  // Answered, the question leaves the focus where it was, or on what a choice that was taken back leaves open.
  const askedOver = useRef<{ parentId: string | null } | null>(null);
  useEffect(() => {
    const before = askedOver.current;
    askedOver.current = isAsking ? { parentId } : null;
    if (isAsking || before === null || !isOpen) return;
    const last = lastInside.current;
    if (before.parentId !== parentId) (isListOpen ? searchRef : changeRef).current?.focus();
    else (last?.isConnected ? last : titleRef.current)?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as it comes and goes
  }, [isAsking]);

  /** `⌘Enter` anywhere, a small window of its own included. */
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey) || isImeComposing(event)) return;
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) enter(event);
  }
  function enter(event: KeyboardEvent) {
    if (event.repeat) return;
    // Held, it would press what gets the focus after the create, or send a refused item again.
    dropKeyRepeats(event, (key) => key === "Enter");
    submit();
  }
  function handleEscape(event: globalThis.KeyboardEvent) {
    // Taken: a task window under this one stays.
    event.preventDefault();
    if (isImeComposing(event) || event.repeat) return;
    dropKeyRepeats(event, (key) => key === "Escape");
    if (isListOpen && isChanging && parentId !== null) closeList();
    else onLeave();
  }

  const projectDim = edit ? null : isGridGone ? pickCopy(LAUNCHER_COPY, language).cannotOpen : isDeepest ? common.alreadyDeepest : null;
  /** × and 취소: the second press of a double click reaches nothing behind, nor the question that came. */
  function pressOut(event: MouseEvent) {
    if (event.detail > 0) swallowSecondPress(event);
    onLeave();
  }
  const isPopoverPressed = useRef(false);
  const [creates, closes] = (edit ? copy.saveClose : copy.createClose).split(" ");
  const editTitle = kind === "node" ? copy.editProject : copy.editTask;
  const kindName: Readonly<Record<ItemKind, ReactNode>> = {
    node: <><SquarePlus aria-hidden="true" />{common.project}</>,
    bit: <><CirclePlus aria-hidden="true" />{common.task}</>,
  };
  const priorityName = (priority: Priority) =>
    ({ high: copy.priorityHigh, mid: copy.priorityMedium, low: copy.priorityLow, none: copy.priorityNone })[priority ?? "none"];

  return (
    <RedrawnScreen>
      {/* Every way out is this window's own. */}
      <DialogPrimitive.Root open={isOpen} onOpenChange={() => {}}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay
            className={cn(
              "fixed inset-0 z-50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0",
              WINDOW_VEIL,
            )}
            data-slot="item-veil"
            onClick={(event) => {
              swallowSecondPress(event);
              // Not the second press of a double click on what opened it, nor one that closed a small window.
              if (event.detail < 2 && !isPopoverPressed.current) onLeave();
            }}
            onMouseDown={(event) => event.preventDefault()}
            onPointerDownCapture={() => {
              isPopoverPressed.current = document.querySelector('[data-slot="popover-content"][data-state="open"]') !== null;
            }}
          />
          <DialogPrimitive.Content
            ref={windowRef}
            aria-describedby={undefined}
            className="fixed top-[var(--launcher-top)] left-[50%] z-50 translate-x-[-50%] duration-200 outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
            data-kind="create"
            data-slot="item-window"
            data-surface="dialog"
            onCloseAutoFocus={(event) => event.preventDefault()}
            onEscapeKeyDown={handleEscape}
            onFocus={(event) => {
              lastFocused.current = event.target;
              // A way out had it only to ask.
              if (windowRef.current?.contains(event.target) && event.target.dataset.out === undefined) lastInside.current = event.target;
            }}
            onKeyDownCapture={handleKeyDown}
            onMouseDown={keepFocus}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              if (isParentFirst) searchRef.current?.focus();
              else focusTitle();
            }}
          >
            {edit ? null : <DialogPrimitive.Title className="sr-only">{copy.create}</DialogPrimitive.Title>}
            <header data-slot="item-head">
              {edit ? <DialogPrimitive.Title data-slot="item-name">{editTitle}</DialogPrimitive.Title> : <ChoiceGroup
                part="seg"
                readOnly={isSaving}
                aria-describedby={projectDim === null ? undefined : `${id}-deepest`}
                aria-label={copy.kind}
                options={[
                  { value: "node", content: kindName.node, isDim: projectDim !== null },
                  { value: "bit", content: kindName.bit },
                ]}
                value={kind}
                onChoose={(next) => {
                  change(switchKind(form, next));
                  setChanging(false);
                  setSearch("");
                }}
              />}
              {projectDim !== null ? (
                <span id={`${id}-deepest`} data-slot="item-why">
                  {projectDim}
                </span>
              ) : null}
              <button type="button" aria-label={common.close} data-out="" data-part="close" onClick={pressOut} onKeyDown={(event) => dropKeyRepeats(event)}>
                <X aria-hidden="true" />
              </button>
            </header>
            <ScrollWithCue data-slot="item-scroll">
              <div aria-busy={isSaving} data-slot="item-fields">
                <TitleField
                  ref={titleRef}
                  id={`${id}-title`}
                  copy={copy}
                  isReady={!edit && !isDimmed && !isSaving}
                  tooLong={edit ? copy.tooLongToSave : copy.tooLong}
                  kind={kind}
                  label={pickCopy(LAUNCHER_COPY, language).title}
                  onChange={(value) => change({ title: value })}
                  onEnter={enter}
                  readOnly={isSaving}
                  value={form.title}
                />
                {kind === "bit" ? (
                  <Field id={`${id}-parent`} label={copy.parentProject}>
                    {isListOpen ? (
                      <ParentPicker
                        copy={copy}
                        currentId={parentId}
                        ownId={edit?.ownId ?? null}
                        inputRef={searchRef}
                        isElsewhereRef={isElsewhereRef}
                        language={language}
                        onChoose={chooseParent}
                        onTextChange={setSearch}
                        readOnly={isSaving}
                        text={search}
                      />
                    ) : (
                      <ParentLine buttonRef={changeRef} copy={copy} isFull={isFull} labelId={`${id}-parent`} onChange={openList} parent={target} />
                    )}
                  </Field>
                ) : place !== null ? (
                  <Field label={copy.parentProject}>
                    <div data-slot="item-parent">
                      <span data-slot="item-tile" data-c={target ? projectColorNumber(target.color) : undefined}>
                        {parentId === null ? <House aria-hidden="true" /> : <ProjectIcon name={target?.icon ?? ""} />}
                      </span>
                      <strong>{parentId === null ? common.home : (target?.title ?? "")}</strong>
                    </div>
                  </Field>
                ) : null}
                {kind === "node" ? (
                  <>
                    <Field label={copy.icon}>
                      <IconField color={color} copy={copy} language={language} onChoose={(icon) => change({ icon })} readOnly={isSaving} value={form.icon} />
                    </Field>
                    <Field id={`${id}-color`} label={copy.color}>
                      <ChoiceGroup
                        part="swatch"
                        readOnly={isSaving}
                        aria-labelledby={`${id}-color`}
                        options={PROJECT_COLORS.map((_, index) => ({
                          value: index + 1,
                          color: index + 1,
                          name: fill(copy.colorNumber, { n: index + 1 }),
                        }))}
                        value={color === null ? 0 : projectColorNumber(color)}
                        onChoose={(number) => change({ color: PROJECT_COLORS[number - 1] })}
                      />
                    </Field>
                  </>
                ) : (
                  <Field id={`${id}-priority`} label={copy.priority}>
                    <ChoiceGroup
                      part="radio"
                      readOnly={isSaving}
                      aria-labelledby={`${id}-priority`}
                      options={PRIORITIES.map((priority) => ({ value: priority, content: priorityName(priority) }))}
                      value={form.priority}
                      onChoose={(priority) => change({ priority })}
                    />
                  </Field>
                )}
                {hasDeadline(kind, parentId) ? (
                  <Field id={`${id}-due`} label={copy.dueDate}>
                    <div aria-labelledby={`${id}-due`} role="group">
                      <DateFirstDeadlinePicker
                        readOnly={isSaving}
                        variant="window"
                        value={{ deadline: form.deadline, deadlineAllDay: form.deadlineAllDay }}
                        onChange={(due, isTyping) => (isTyping ? change(due) : choose(due))}
                        onTimeDone={timeDone}
                      />
                    </div>
                  </Field>
                ) : null}
              </div>
            </ScrollWithCue>
            {line === null ? null : <ReasonLine>{line}</ReasonLine>}
            <footer data-slot="item-foot" data-refused={line === null ? undefined : ""}>
              <span aria-hidden="true" data-slot="item-keys">
                <span>
                  <kbd>⌘</kbd>
                  <kbd>↵</kbd>
                  {creates}
                </span>
                <span>
                  <kbd>{common.escKey}</kbd>
                  {closes}
                </span>
              </span>
              <Button data-out="" onClick={pressOut} onKeyDown={(event) => dropKeyRepeats(event)} type="button" variant="normal">
                {common.cancel}
              </Button>
              <Button
                onClick={(event) => {
                  // The window can be gone by the second press of a double click.
                  if (event.detail > 0) swallowSecondPress(event);
                  submit();
                }}
                onKeyDown={(event) => dropKeyRepeats(event)}
                type="button"
                {...pendingButton(isSaving, false, isDimmed)}
              >
                <PendingLoader busy={isSaving} sentence={copy.saving} />
                {edit ? copy.save : kind === "node" ? copy.createProject : copy.createTask}
              </Button>
            </footer>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </RedrawnScreen>
  );
}

const placeName = (name: string) => ({ 이름: name, name });

function Field({ id, label, children }: { id?: string; label: string; children: ReactNode }) {
  return (
    <div data-slot="item-field">
      <span id={id} data-slot="item-label">
        {label}
      </span>
      {children}
    </div>
  );
}

/** A press beside the controls leaves the focus where it is. */
function keepFocus(event: MouseEvent) {
  if (!(event.target instanceof Element) || !event.target.closest("textarea, input, button:not([aria-disabled=true])")) event.preventDefault();
}
