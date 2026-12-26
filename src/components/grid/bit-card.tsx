"use client";

import { Check } from "lucide-react";
import { forwardRef, useId, type ComponentPropsWithoutRef, type MouseEvent, type Ref } from "react";
import { useScreenCopy, useScreenLanguage } from "@/components/layout/redrawn-screen";
import { statusEmphasisProps, useStatusPresentation } from "@/components/feedback/status-icon";
import { useBitDetailActions } from "@/hooks/use-bit-detail-actions";
import type { StepCount } from "@/hooks/use-card-counts";
import { useIsPromoting } from "@/hooks/use-promote-bit";
import { COMMON_COPY, type CommonCopy } from "@/lib/copy/common";
import { INBOX_TRIAGE_COPY } from "@/lib/copy/inbox-triage";
import { MENU_COPY } from "@/lib/copy/menu";
import { dropReportedFailure } from "@/lib/db/write-failure";
import { renderNumber } from "@/lib/locale/format-date";
import { cn } from "@/lib/utils";
import { getTaskCardContent } from "@/lib/utils/task-card";
import type { AgingState, Bit } from "@/types";
import { CutTitle, useCardTooltips } from "./cut-title-tooltip";
import { ItemMenu, type CardMenu } from "./item-menu";
import { NewMark } from "./new-mark";
import { NewlyUndoSlot, type NewlyUndoSlotModel } from "./newly-undo-slot";

type BitCardProps = {
  presentation?: "default" | "inbox-explorer";
  bit: Bit;
  /** The time the screen is drawn with (`useNow`). */
  now: number;
  agingState?: AgingState;
  /** The Ideas page's maps draw it on the card's edge. */
  parentColor?: string;
  /** How many of its steps are complete (`useCardCounts`); not read yet, there is no bar. */
  steps?: StepCount;
  /** Urgent when its Grid opened: it blinks twice. */
  isBlinking?: boolean;
  /** Made in this tab, and its Grid not left since. */
  isNew?: boolean;
  onClick: () => void;
  isDragging?: boolean;
  isNewlyPlaced?: boolean;
  undoActionRef?: Ref<HTMLButtonElement>;
  undo?: NewlyUndoSlotModel;
  /** The card's menu, on an ordinary Grid only: the Explorer's cards have none. */
  menu?: Pick<CardMenu, "onEdit" | "onEnter"> & { parentLevel: number };
} & Omit<ComponentPropsWithoutRef<"div">, "children" | "onClick">;

const PRIORITY_COPY = {
  high: "priorityHigh",
  mid: "priorityMedium",
  low: "priorityLow",
} as const satisfies Record<NonNullable<Bit["priority"]>, keyof CommonCopy>;

/** The circle that completes a task and brings it back, as the menu's row does. By key the menu does it. */
function TaskCheck({ bit, isDone }: { bit: Bit; isDone: boolean }) {
  const { markDone } = useScreenCopy(COMMON_COPY);
  const { markNotDone } = useScreenCopy(MENU_COPY);
  const { updateBit } = useBitDetailActions();
  const isBusy = useIsPromoting(bit.id);

  function toggle(event: MouseEvent) {
    // Not a press on the card, which would open its window.
    event.stopPropagation();
    if (!isBusy) void updateBit(bit.id, { status: isDone ? "active" : "complete" }).catch(dropReportedFailure);
  }

  return (
    <button
      aria-disabled={isBusy || undefined}
      aria-label={isDone ? markNotDone : markDone}
      data-checked={isDone ? "" : undefined}
      data-part="check"
      onClick={toggle}
      tabIndex={-1}
      type="button"
    >
      <Check aria-hidden="true" />
    </button>
  );
}

export const BitCard = forwardRef<HTMLDivElement, BitCardProps>(function BitCard(
  {
    presentation = "default",
    bit,
    now,
    agingState = "fresh",
    parentColor,
    steps,
    isBlinking = false,
    isNew = false,
    onClick,
    isDragging = false,
    isNewlyPlaced = false,
    undoActionRef,
    undo,
    menu,
    className,
    onBlur,
    onFocus,
    onKeyDown,
    tabIndex,
    ...divProps
  },
  ref,
) {
  const tooltips = useCardTooltips({ byCard: menu !== undefined && presentation === "default" });
  const language = useScreenLanguage();
  const common = useScreenCopy(COMMON_COPY);
  const { isDone, due } = getTaskCardContent(bit, now, language);
  const isOverdue = due?.urgency === "overdue";
  const isExplorer = presentation === "inbox-explorer";
  const withMenu = menu !== undefined && !isExplorer;
  // What is finished is not neglected.
  const aging = isDone || agingState === "fresh" ? undefined : agingState;
  const undoPresentation = useStatusPresentation(undo?.status ?? null, undo?.phaseKey);

  // What the card says besides its title comes before what its host describes it by.
  const textId = useId();
  const mark = due && (
    <span id={`${textId}-due`} data-part="due" data-triage-role="explorer-card-deadline" data-urgency={due.urgency ?? undefined}>
      {due.text}
    </span>
  );
  const progress = steps && steps.total > 0 ? steps : null;
  const progressText = progress && renderNumber(language, "progress", { n: [progress.completed, progress.total] });
  const filled = progress && { width: `${(progress.completed / progress.total) * 100}%` };

  const priority = bit.priority && common[PRIORITY_COPY[bit.priority]];

  const described = [
    !isExplorer && due && `${textId}-due`,
    !isExplorer && priority && `${textId}-priority`,
    !isExplorer && progress && `${textId}-steps`,
    divProps["aria-describedby"],
  ].filter(Boolean).join(" ");

  const card = (hot: boolean, isMenuOpen: boolean) => (
    <div
      {...divProps}
      aria-describedby={described || undefined}
      data-aging={aging}
      data-blink={!isExplorer && isBlinking ? "" : undefined}
      data-card-has-undo={undo !== undefined ? "true" : undefined}
      data-card-muted={isDone ? "true" : undefined}
      data-card-presentation={presentation}
      data-card-state={isDone ? "completed" : isOverdue ? "overdue" : "active"}
      data-done={!isExplorer && isDone ? "" : undefined}
      data-dragging={!isExplorer && isDragging ? "" : undefined}
      data-hot={hot ? "" : undefined}
      data-new={!isExplorer && isNew ? "" : undefined}
      data-newly-placed={isNewlyPlaced ? "true" : undefined}
      data-slot={isExplorer ? undefined : "task-card"}
      data-triage-role="explorer-card-bit"
      {...statusEmphasisProps(undoPresentation)}
      className={cn(
        "select-none focus-visible:outline-none",
        isExplorer
          ? "group/bit relative z-10 inline-flex shrink-0 cursor-default items-stretch rounded-[10px] border border-border bg-card shadow-[0_1px_3px_rgba(0,0,0,0.05)] transition-colors hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
          : "cursor-grab active:cursor-grabbing",
        className,
      )}
      ref={ref}
      onBlur={(event) => {
        onBlur?.(event);
        tooltips.onCardBlur(event);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        tooltips.onCardFocus(event);
      }}
      onClick={onClick}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        // On an ordinary Grid the keys are the Grid's: the `Space` that drops the card would open it here.
        if (event.defaultPrevented || withMenu) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      }}
      role="button"
      tabIndex={tabIndex ?? 0}
    >
      {isExplorer ? (
        <>
          {/* Color accent — spans full card height */}
          <div data-triage-role="explorer-card-accent" className="w-[3px] flex-shrink-0 rounded-l-[2px]" style={{ backgroundColor: parentColor }} />
          <div data-triage-role="explorer-card-content" className="flex flex-1 flex-col gap-2 py-[10px] pl-3 pr-[14px]">
            <div data-triage-role="explorer-card-primary" className="flex items-start gap-3">
              {isDone || isOverdue ? (
                <span
                  role="img"
                  aria-label={isDone ? INBOX_TRIAGE_COPY.explorerBitStatus.completed : INBOX_TRIAGE_COPY.explorerBitStatus.overdue}
                  className="explorer-card-state"
                  data-triage-role="explorer-card-state"
                  data-card-state={isDone ? "completed" : "overdue"}
                >
                  {isDone ? <Check aria-hidden="true" /> : <span aria-hidden="true">!</span>}
                </span>
              ) : null}
              <div data-triage-role="explorer-card-title-slot" className="min-w-0 flex-1">
                <CutTitle
                  tooltips={tooltips}
                  title={bit.title}
                  className={cn("truncate text-[13px] font-medium text-foreground", isDone && "line-through text-muted-foreground")}
                />
                {mark}
              </div>
              {bit.priority ? (
                <span
                  data-triage-role="explorer-card-priority"
                  className={cn(
                    "inline-flex flex-shrink-0 items-center rounded-full px-[7px] py-[2px] text-[10px] font-semibold uppercase tracking-[0.05em]",
                    bit.priority === "high" && "bg-priority-high-bg text-priority-high",
                    bit.priority === "mid" && "bg-priority-mid-bg text-priority-mid",
                    bit.priority === "low" && "bg-priority-low-bg text-priority-low",
                  )}
                >
                  {bit.priority}
                </span>
              ) : null}
            </div>
          </div>
          {isNewlyPlaced ? (
            <span
              data-triage-role="explorer-card-marker"
              className="newly-marker absolute left-0 top-0 z-20 text-[10px] font-semibold"
              data-card-marker="newly-placed"
            >
              {INBOX_TRIAGE_COPY.newlyPlacedUndo.marker}
            </span>
          ) : null}
          {undo !== undefined ? (
            <NewlyUndoSlot
              buttonRef={undoActionRef}
              className="newly-undo-action absolute bottom-0 right-0 z-20 rounded px-1 text-[10px] font-semibold"
              model={undo}
              onKeyDown={(event) => event.stopPropagation()}
              open={tooltips.undoOpen}
              onOpenChange={tooltips.onUndoOpenChange}
              presentation={undoPresentation}
              role="explorer-card-undo"
            />
          ) : null}
        </>
      ) : (
        // The face lifts and blinks, not the card: the place to press stays.
        <span data-slot="task-card-face">
          {isNew ? <NewMark /> : null}
          <TaskCheck bit={bit} isDone={isDone} />
          <span data-slot="task-text">
            <CutTitle isSilent={isMenuOpen} tooltips={tooltips} title={bit.title} />
            {mark || priority ? (
              <span data-slot="task-marks">
                {mark}
                {priority ? (
                  <span data-kind="priority" data-part="tag" data-triage-role="explorer-card-priority">
                    <span data-form="word" id={`${textId}-priority`}>{priority}</span>
                    <span aria-hidden="true" data-form="letter">{Array.from(priority)[0]}</span>
                  </span>
                ) : null}
              </span>
            ) : null}
          </span>
          {progress ? (
            <span data-slot="task-steps" data-triage-role="explorer-card-progress">
              <span aria-hidden="true" data-slot="task-bar">
                <i data-full={progress.completed === progress.total ? "" : undefined} style={filled ?? undefined} />
              </span>
              <span data-slot="task-count" id={`${textId}-steps`}>{progressText}</span>
            </span>
          ) : null}
        </span>
      )}
    </div>
  );

  return withMenu ? (
    <ItemMenu dragging={isDragging} menu={{ bit, ...menu }} onOpen={onClick} onPoint={tooltips.onCardPoint} onPress={tooltips.onCardPress}>
      {card}
    </ItemMenu>
  ) : (
    card(false, false)
  );
});
