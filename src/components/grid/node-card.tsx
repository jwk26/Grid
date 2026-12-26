"use client";

import { Check, ChevronRight } from "lucide-react";
import type { ComponentPropsWithRef, Ref } from "react";
import { ProjectIcon } from "@/components/icons/project-icons";
import { useScreenLanguage } from "@/components/layout/redrawn-screen";
import { renderNumber } from "@/lib/locale/format-date";
import { cn } from "@/lib/utils";
import type { NodeCount } from "@/lib/utils/completion";
import { getProjectCardContent } from "@/lib/utils/project-card";
import { INBOX_TRIAGE_COPY } from "@/lib/copy/inbox-triage";
import { statusEmphasisProps, useStatusPresentation } from "@/components/feedback/status-icon";
import { CutTitle, useCardTooltips, type CardTooltips } from "./cut-title-tooltip";
import { ItemMenu, type CardMenu } from "./item-menu";
import { NewMark } from "./new-mark";
import { NewlyUndoSlot, type NewlyUndoSlotModel } from "./newly-undo-slot";
import type { AgingState, Node } from "@/types";

type NodeCardProps = {
  presentation?: "default" | "inbox-explorer";
  node: Node;
  /** How much of it is done (`useCardCounts`); not read yet, nothing is claimed. */
  count?: NodeCount;
  /** The time the screen is drawn with (`useNow`). */
  now: number;
  agingState?: AgingState;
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
  menu?: Pick<CardMenu, "onEdit" | "onEnter">;
  /** From the host that has the focus in the card's place, on an ordinary Grid. */
  tooltips?: CardTooltips;
  /** The ids of its texts begin with it, for the host that they describe. */
  textId?: string;
} & Omit<ComponentPropsWithRef<"button">, "children" | "onClick">;

const explorerTitleClass =
  "truncate whitespace-nowrap text-center text-[11px] font-semibold leading-[var(--grid-node-title-height)] text-foreground";

export function NodeCard({
  presentation = "default",
  node,
  count,
  now,
  agingState = "fresh",
  isBlinking = false,
  isNew = false,
  onClick,
  isDragging = false,
  isNewlyPlaced = false,
  undoActionRef,
  undo,
  menu,
  tooltips: hostTooltips,
  textId,
  className,
  onBlur,
  onFocus,
  ...buttonProps
}: NodeCardProps) {
  const ownTooltips = useCardTooltips();
  const tooltips = hostTooltips ?? ownTooltips;
  const language = useScreenLanguage();
  const { isDone, progress, due } = getProjectCardContent(node, count, now, language);
  const isExplorer = presentation === "inbox-explorer";
  const withMenu = menu !== undefined && !isExplorer;
  // Built-in Nodes never age (ST09), and what is finished is not neglected.
  const aging = node.systemRole !== null || isDone || agingState === "fresh" ? undefined : agingState;

  const undoPresentation = useStatusPresentation(undo?.status ?? null, undo?.phaseKey);

  const icon = <ProjectIcon name={node.icon} color={node.color} />;
  const mark = due && (
    <span data-part="due" id={textId && `${textId}-due`} data-triage-role="explorer-card-deadline" data-urgency={due.urgency ?? undefined}>
      {due.text}
    </span>
  );
  const marker = isNewlyPlaced ? (
    <span
      data-triage-role="explorer-card-marker"
      className="newly-marker absolute left-0 top-0 z-20 text-[10px] font-semibold"
      data-card-marker="newly-placed"
    >
      {INBOX_TRIAGE_COPY.newlyPlacedUndo.marker}
    </span>
  ) : null;

  const card = (hot: boolean, isMenuOpen: boolean) => (
    <button
      {...buttonProps}
      data-card-presentation={presentation}
      data-slot={isExplorer ? undefined : "project-card"}
      data-triage-role="explorer-card-node"
      type="button"
      // On an ordinary Grid the stop is the element around the card (`grid-view.tsx`).
      tabIndex={withMenu ? -1 : buttonProps.tabIndex}
      aria-label={buttonProps["aria-label"] ?? node.title}
      className={cn(
        isExplorer
          ? "theme-node-card relative grid h-[var(--grid-node-size)] w-[var(--grid-node-size)] max-h-full max-w-full cursor-pointer grid-rows-[1fr_var(--grid-node-title-height)] justify-items-center px-[var(--grid-node-padding-x)] pb-[var(--grid-node-padding-bottom)] pt-[var(--grid-node-padding-top)] transition-colors hover:bg-muted/40 active:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          : "cursor-grab active:cursor-grabbing",
        className,
      )}
      data-aging={aging}
      data-blink={!isExplorer && isBlinking ? "" : undefined}
      data-done={!isExplorer && isDone ? "" : undefined}
      data-dragging={!isExplorer && isDragging ? "" : undefined}
      data-hot={hot ? "" : undefined}
      data-new={!isExplorer && isNew ? "" : undefined}
      data-newly-placed={isNewlyPlaced ? "true" : undefined}
      data-urgency={isExplorer ? undefined : (due?.urgency ?? undefined)}
      {...statusEmphasisProps(undoPresentation)}
      onBlur={(event) => {
        onBlur?.(event);
        if (isExplorer) tooltips.onCardBlur(event);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        if (isExplorer) tooltips.onCardFocus(event);
      }}
      onClick={onClick}
    >
      {marker}
      {isExplorer ? (
        <>
          {mark}
          {/* Fixed icon slot so title length never shifts or scales the icon */}
          <div data-triage-role="explorer-card-icon-slot" className="flex min-h-0 items-center justify-center self-center pb-[var(--grid-node-icon-lift)]">
            {icon}
          </div>
          {/* Fixed title slot so short titles remain visible and long ones ellipsize */}
          <div data-triage-role="explorer-card-title-slot" className="h-[var(--grid-node-title-height)] w-full overflow-hidden self-start">
            <CutTitle tooltips={tooltips} title={node.title} className={explorerTitleClass} />
          </div>
          <ChevronRight aria-hidden="true" data-triage-role="explorer-card-chevron" className="hidden pointer-events-none shrink-0" />
        </>
      ) : (
        // The face lifts, not the button: the cell stays the place to press.
        <span data-slot="project-card-face">
          {isNew ? <NewMark /> : null}
          {mark}
          <span data-slot="project-card-drawing">
            {icon}
            {isDone ? (
              <span data-part="check" data-checked="">
                <Check aria-hidden="true" />
              </span>
            ) : null}
          </span>
          <CutTitle isSilent={isMenuOpen} tooltips={tooltips} title={node.title} />
          {progress ? (
            <span data-triage-role="explorer-card-progress" id={textId && `${textId}-progress`}>
              {renderNumber(language, "progress", { n: [progress.done, progress.counted] })}
            </span>
          ) : null}
        </span>
      )}
    </button>
  );

  return (
    <div
      className="group/card relative flex h-full items-center justify-center"
      data-card-presentation={presentation}
      data-triage-role="explorer-card-node-shell"
      data-card-has-actions={undo !== undefined || withMenu ? "true" : undefined}
      data-newly-placed={isNewlyPlaced ? "true" : undefined}
    >
      {withMenu ? (
        <ItemMenu className="h-full w-full" dragging={isDragging} menu={{ node, ...menu }} onOpen={onClick}>
          {card}
        </ItemMenu>
      ) : (
        card(false, false)
      )}

      {undo !== undefined ? (
        <NewlyUndoSlot
          buttonRef={undoActionRef}
          className="newly-undo-action absolute bottom-0 right-0 z-20 rounded px-1 text-[10px] font-semibold"
          model={undo}
          onKeyDown={isExplorer ? (event) => event.stopPropagation() : undefined}
          open={isExplorer ? tooltips.undoOpen : undefined}
          onOpenChange={isExplorer ? tooltips.onUndoOpenChange : undefined}
          presentation={undoPresentation}
          role="explorer-card-undo"
        />
      ) : null}
    </div>
  );
}
