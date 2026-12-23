"use client";

import { ChevronRight, X } from "lucide-react";
import { motion, type HTMLMotionProps } from "motion/react";
import type { Ref } from "react";
import { NODE_ICON_MAP } from "@/lib/constants/node-icons";
import {
  nodeCardTransition,
  nodeCardVariants,
} from "@/lib/animations/grid";
import { getAgingFilter } from "@/lib/utils/aging";
import { cn } from "@/lib/utils";
import { INBOX_TRIAGE_COPY } from "@/lib/copy/inbox-triage";
import { statusEmphasisProps, useStatusPresentation } from "@/components/feedback/status-icon";
import { ExplorerTitle, useExplorerCardTooltips } from "./explorer-title-tooltip";
import { ItemMenu, type CardMenu } from "./item-menu";
import { NewlyUndoSlot, type NewlyUndoSlotModel } from "./newly-undo-slot";
import type { AgingState, Node } from "@/types";

type NodeCardProps = {
  presentation?: "default" | "inbox-explorer";
  node: Node;
  agingState?: AgingState;
  onClick: () => void;
  onDelete?: () => void;
  isEditMode?: boolean;
  isDragging?: boolean;
  isNewlyPlaced?: boolean;
  undoActionRef?: Ref<HTMLButtonElement>;
  undo?: NewlyUndoSlotModel;
  /** The card's menu, on an ordinary Grid only: the Explorer's cards have none. */
  menu?: Pick<CardMenu, "onEdit" | "onEnter">;
  ref?: Ref<HTMLButtonElement>;
} & Omit<
  HTMLMotionProps<"button">,
  | "animate"
  | "children"
  | "initial"
  | "onClick"
  | "transition"
  | "variants"
  | "whileHover"
>;

const nodeTitleClass =
  "truncate whitespace-nowrap text-center text-[11px] font-semibold leading-[var(--grid-node-title-height)] text-foreground";

export function NodeCard({
  presentation = "default",
  node,
  agingState,
  onClick,
  onDelete,
  isEditMode = false,
  isDragging = false,
  isNewlyPlaced = false,
  undoActionRef,
  undo,
  menu,
  className,
  ref,
  style,
  onBlur,
  onFocus,
  ...buttonProps
}: NodeCardProps) {
  const tooltips = useExplorerCardTooltips();
  const Icon = NODE_ICON_MAP[node.icon] ?? NODE_ICON_MAP.Box;
  // System Nodes (Inbox, Archive) never age (ST09).
  const agingFilter =
    node.systemRole === null ? getAgingFilter(agingState ?? "fresh") : undefined;
  const isExplorer = presentation === "inbox-explorer";
  const withMenu = menu !== undefined && !isExplorer;

  const undoPresentation = useStatusPresentation(undo?.status ?? null, undo?.phaseKey);

  const card = (hot: boolean) => (
    <motion.button
      {...buttonProps}
      data-card-presentation={presentation}
      data-triage-role="explorer-card-node"
      ref={ref}
      type="button"
      // On an ordinary Grid the stop is the element around the card (`grid-view.tsx`).
      tabIndex={withMenu ? -1 : buttonProps.tabIndex}
      aria-label={buttonProps["aria-label"] ?? node.title}
      animate={!isExplorer && isDragging ? "dragging" : hot ? "hover" : "rest"}
      className={cn(
        "theme-node-card relative grid h-[var(--grid-node-size)] w-[var(--grid-node-size)] max-h-full max-w-full grid-rows-[1fr_var(--grid-node-title-height)] justify-items-center px-[var(--grid-node-padding-x)] pb-[var(--grid-node-padding-bottom)] pt-[var(--grid-node-padding-top)] hover:bg-muted/40 data-hot:bg-muted/40 active:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isExplorer ? "cursor-pointer transition-colors" : "cursor-grab active:cursor-grabbing transition-[box-shadow,background-color]",
        !isExplorer && isDragging && "cursor-grabbing bg-muted/60 [box-shadow:var(--theme-shadow-hover)]",
        isEditMode && "motion-safe:animate-jiggle",
        className,
      )}
      data-hot={hot ? "" : undefined}
      data-newly-placed={isNewlyPlaced ? "true" : undefined}
      {...statusEmphasisProps(undoPresentation)}
      initial={false}
      onBlur={(event) => {
        onBlur?.(event);
        if (isExplorer) tooltips.onCardBlur(event);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        if (isExplorer) tooltips.onCardFocus(event);
      }}
      onClick={onClick}
      style={agingFilter === undefined ? style : { ...style, filter: agingFilter }}
      transition={nodeCardTransition}
      variants={nodeCardVariants}
    >
      {isNewlyPlaced ? (
        <span
          data-triage-role="explorer-card-marker"
          className="newly-marker absolute left-0 top-0 z-20 text-[10px] font-semibold"
          data-card-marker="newly-placed"
        >
          {INBOX_TRIAGE_COPY.newlyPlacedUndo.marker}
        </span>
      ) : null}
      {/* Fixed icon slot so title length never shifts or scales the icon */}
      <div data-triage-role="explorer-card-icon-slot" className="flex min-h-0 items-center justify-center self-center pb-[var(--grid-node-icon-lift)]">
        <Icon
          data-triage-role="explorer-card-icon"
          className="h-[var(--grid-node-icon-size)] w-[var(--grid-node-icon-size)] shrink-0"
          style={{ color: "var(--triage-explorer-card-icon-color, " + node.color + ")" }}
        />
      </div>
      {/* Fixed title slot so short titles remain visible and long ones ellipsize */}
      <div data-triage-role="explorer-card-title-slot" className="h-[var(--grid-node-title-height)] w-full overflow-hidden self-start">
        {isExplorer ? (
          <ExplorerTitle tooltips={tooltips} title={node.title} className={nodeTitleClass} />
        ) : (
          <p data-triage-role="explorer-card-title" className={nodeTitleClass}>
            {node.title}
          </p>
        )}
      </div>
      <ChevronRight aria-hidden="true" data-triage-role="explorer-card-chevron" className="hidden pointer-events-none shrink-0" />
    </motion.button>
  );

  return (
    <div
      className="group/card relative flex h-full items-center justify-center"
      data-card-presentation={presentation}
      data-triage-role="explorer-card-node-shell"
      data-card-has-actions={undo !== undefined || isEditMode || withMenu ? "true" : undefined}
      data-newly-placed={isNewlyPlaced ? "true" : undefined}
    >
      {withMenu ? (
        <ItemMenu disabled={isEditMode} dragging={isDragging} menu={{ node, ...menu }} onOpen={onClick}>
          {card}
        </ItemMenu>
      ) : (
        card(false)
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

      {isEditMode ? (
        <button
          data-triage-role="explorer-card-delete"
          type="button"
          aria-label={`Delete ${node.title}`}
          className="absolute right-1 top-0 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground"
          onClick={(event) => {
            event.stopPropagation();
            onDelete?.();
          }}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  );
}
