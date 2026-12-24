"use client";

import { CirclePlus, House, SquarePlus, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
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
import { useRoutedNode } from "@/hooks/use-node";
import { pendingButton } from "@/hooks/use-pending-action";
import { PROJECT_COLORS } from "@/lib/constants/color-palette";
import { COMMON_COPY } from "@/lib/copy/common";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { LAUNCHER_COPY } from "@/lib/copy/launcher";
import { fill, pickCopy } from "@/lib/copy/resource";
import { isImeComposing } from "@/lib/locale/composition";
import { swallowSecondPress } from "@/lib/press";
import { projectColorNumber } from "@/lib/utils/project-color";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/stores/locale-store";
import type { CreateDialogRequest } from "@/stores/quick-capture-store";
import { IconField } from "./icon-field";
import { blockOf, hasDeadline, projectPlaceOf, startForm, switchKind, titleState, valuesOf, type ItemForm, type ItemKind, type ItemValues, type Priority } from "./item-form";
import { TitleField } from "./title-field";

/** The deepest level a project can have. */
const DEEPEST_PROJECT = 2;
const PRIORITIES: readonly Priority[] = ["high", "mid", "low", null];

export type ItemWindowProps = {
  request: CreateDialogRequest & { opening: number };
  isOpen: boolean;
  isSaving: boolean;
  refusal: string | null;
  onClose: () => void;
  /** Once it has closed. */
  onClosed: () => void;
  /** Something was changed, so what was refused is no longer what stands here. */
  onChange: () => void;
  onSubmit: (values: ItemValues, parentId: string | null) => void;
};

/** The create window (SPEC Create and edit windows): one form for a project and a task, over any page. */
export function ItemWindow({ request, isOpen, isSaving, refusal, onClose, onClosed, onChange, onSubmit }: ItemWindowProps) {
  const language = useLanguage();
  const common = pickCopy(COMMON_COPY, language);
  const copy = pickCopy(ITEM_WINDOW_COPY, language);
  const pathname = usePathname();
  const id = useId();
  const [form, setForm] = useState<ItemForm>(() => startForm(request));
  const firstColor = useFirstColor();
  const color = form.color ?? firstColor;
  const { kind } = form;

  const { grid } = request;
  // A task's parent is the one it was asked with, or the Grid the window was opened on.
  const taskParentId = request.kind === "bit" && request.parentId !== "ask" ? request.parentId : grid.id;
  const parentId = kind === "node" ? grid.id : taskParentId;
  const isDeepest = grid.level > DEEPEST_PROJECT;
  const isFullNow = useIsGridFull(parentId) === true;
  // The item on its way is in view at once and can take the last cell: what stood here as it was sent stays.
  const [isFullAsSent, setFullAsSent] = useState(false);
  const isFull = isSaving ? isFullAsSent : isFullNow;

  const place = projectPlaceOf(kind, grid.id, pathname);
  const namedId = kind === "bit" || place?.at === "grid" ? parentId : null;
  const named = useRoutedNode(parentId ?? "").node;

  const title = titleState(kind, form.title);
  const block = blockOf(kind, { isTitleSet: title.length > 0, isTooLong: title.over > 0, parentId, isFull, isDeepest });
  const isDimmed = block !== null;
  const line = refusal ?? (isFull && block !== "deepest" ? fill(copy.gridFull, placeName(parentId === null ? common.home : (named?.title ?? ""))) : null);

  const windowRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);

  function change(next: Partial<ItemForm>) {
    // While it saves, what was sent is what stands here.
    if (isSaving || !isOpen) return;
    setForm((before) => ({ ...before, ...next }));
    onChange();
  }
  function submit() {
    if (isDimmed || isSaving || !isOpen) return;
    setFullAsSent(isFull);
    onSubmit(valuesOf({ ...form, color }, parentId), parentId);
  }

  useHoldFocus({
    isActive: isOpen,
    windowRef,
    takeBack: () => (lastFocused.current?.isConnected ? lastFocused.current : titleRef.current)?.focus({ preventScroll: true }),
  });

  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !isOpen) {
      // It only fades out; what gets the focus next takes it from nothing.
      const focused = document.activeElement;
      const isOwn = windowRef.current?.contains(focused) || focused?.closest('[data-slot="popover-content"]');
      if (focused instanceof HTMLElement && isOwn) focused.blur();
      onClosed();
    }
    wasOpen.current = isOpen;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as it closes
  }, [isOpen]);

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
    onClose();
  }

  const isPopoverPressed = useRef(false);
  const [creates, closes] = copy.createClose.split(" ");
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
              if (event.detail < 2 && !isPopoverPressed.current) onClose();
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
            }}
            onKeyDownCapture={handleKeyDown}
            onMouseDown={keepFocus}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              const field = titleRef.current;
              field?.focus({ preventScroll: true });
              field?.setSelectionRange(field.value.length, field.value.length);
            }}
          >
            <DialogPrimitive.Title className="sr-only">{copy.create}</DialogPrimitive.Title>
            <header data-slot="item-head">
              <ChoiceGroup
                part="seg"
                readOnly={isSaving}
                aria-describedby={isDeepest ? `${id}-deepest` : undefined}
                aria-label={copy.kind}
                options={[
                  { value: "node", content: kindName.node, isDim: isDeepest },
                  { value: "bit", content: kindName.bit, isDim: taskParentId === null },
                ]}
                value={kind}
                onChoose={(next) => change(switchKind(form, next))}
              />
              {isDeepest ? (
                <span id={`${id}-deepest`} data-slot="item-why">
                  {common.alreadyDeepest}
                </span>
              ) : null}
              <button type="button" aria-label={common.close} data-part="close" onClick={onClose} onKeyDown={(event) => dropKeyRepeats(event)}>
                <X aria-hidden="true" />
              </button>
            </header>
            <ScrollWithCue data-slot="item-scroll">
              <div aria-busy={isSaving} data-slot="item-fields">
                <TitleField
                  ref={titleRef}
                  id={`${id}-title`}
                  copy={copy}
                  isReady={!isDimmed && !isSaving}
                  kind={kind}
                  label={pickCopy(LAUNCHER_COPY, language).title}
                  onChange={(value) => change({ title: value })}
                  onEnter={enter}
                  readOnly={isSaving}
                  value={form.title}
                />
                {kind === "bit" || place !== null ? (
                  <Field label={copy.parentProject}>
                    <div data-slot="item-parent">
                      <span data-slot="item-tile" data-c={namedId !== null && named ? projectColorNumber(named.color) : undefined}>
                        {namedId === null ? <House aria-hidden="true" /> : <ProjectIcon name={named?.icon ?? ""} />}
                      </span>
                      <strong>{namedId === null ? common.home : (named?.title ?? "")}</strong>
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
                        onChange={change}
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
              <Button onClick={onClose} onKeyDown={(event) => dropKeyRepeats(event)} type="button" variant="normal">
                {common.cancel}
              </Button>
              <Button
                onClick={submit}
                onKeyDown={(event) => dropKeyRepeats(event)}
                type="button"
                {...pendingButton(isSaving, false, isDimmed)}
              >
                <PendingLoader busy={isSaving} sentence={copy.saving} />
                {kind === "node" ? copy.createProject : copy.createTask}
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
