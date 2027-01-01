"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useEscapeLayer } from "@/hooks/use-escape-layers";
import {
  KeyboardCode,
  MouseSensor,
  TouchSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { readDropFacts } from "@/hooks/use-drop-answer";
import { moveToastRows, toastCopy } from "@/lib/copy/feedback";
import { getConnectionMonitor } from "@/lib/db/connection";
import { dropReportedFailure } from "@/lib/db/write-failure";
import { showToast, showToastIn } from "@/lib/feedback/toast";
import { isCalendarDropData, isDraggedFromDay } from "@/lib/calendar-dnd";
import { GridKeyboardSensor, GridMouseSensor, HoldTouchSensor, TOUCH_HOLD } from "@/lib/dnd-sensors";
import {
  getDataStore,
  type DataStore,
  type StageCandidateCommand,
  type StageCandidateResult,
  type UnstageCandidateCommand,
  type UnstageCandidateResult,
} from "@/lib/db/datastore";
import {
  gridKeyboardCoordinates,
  getTriageBitZoneDropId,
  getTriageNodeZoneDropId,
  getTriageRemoveDropId,
  isGridDropData,
  isTriageDropData,
  type GridDropData,
  type TriageDropData,
} from "@/lib/grid-dnd";
import { getSessionController } from "@/lib/auth/session";
import { findNearestEmptyCell } from "@/lib/utils/bfs";
import { isDeadlineAfter } from "@/lib/utils/deadline";
import { agree, isLaterThanParent, mustAsk } from "@/lib/utils/deadline-question";
import { dropAnswer, type DropCard, type DropPlace, type DropRefusal } from "@/lib/utils/drop-answer";
import { useCardLandingStore } from "@/stores/card-landing-store";
import { useLocaleStore } from "@/stores/locale-store";
import type { Bit, Node } from "@/types";
import type { CandidateCommandOutcome } from "@/hooks/use-staged-candidates";
import type { RepositoryOperationStatus } from "@/lib/db/schema";
import type { TriageOperationLock } from "@/hooks/use-triage-operation-lock";
import type { TriagePlacementRelease } from "@/hooks/use-triage-placement";

export type DragActiveItem = {
  id: string;
  type: "node" | "bit" | "chunk";
  parentId?: string;
  title: string;
} | null;

export type TriageDragKind =
  | "triage-breakdown"
  | "triage-staged-node"
  | "triage-staged-bit";

type TriageDragSourceBase = {
  id: string;
  integrity: "current" | "invalidated";
  label: string;
  scratchId: string;
  sourceBreakdownId: string;
  sourceVersion: number;
  sourceLifecycle: "active";
};

export type TriageDragSnapshot =
  | (TriageDragSourceBase & {
      kind: "triage-breakdown";
    })
  | (TriageDragSourceBase & {
      kind: "triage-staged-node" | "triage-staged-bit";
      candidateVersion: number;
      candidateLifecycle: "staged";
      resultType: "node" | "bit";
    });

export type TriageActiveDragItem = TriageDragSnapshot | null;

export type TriageTargetFeedback = {
  dropId: string;
  state: "valid" | "invalid" | "full";
} | null;

export type TriageDragItem = {
  kind: TriageDragKind;
  id: string;
  integrity?: "current" | "invalidated";
  label: string;
  scratchId?: string;
  sourceBreakdownId?: string;
  sourceVersion?: number;
  sourceLifecycle?: "active";
  candidateVersion?: number;
  candidateLifecycle?: "staged";
  resultType?: "node" | "bit";
} | null;

export type TriageDropIntent =
  | {
      kind: "stage";
      resultType: "node" | "bit";
      source: Extract<TriageDragSnapshot, { kind: "triage-breakdown" }>;
    }
  | {
      kind: "unstage";
      source: Extract<
        TriageDragSnapshot,
        { kind: "triage-staged-node" | "triage-staged-bit" }
      >;
    }
  | {
      kind: "placement";
      source: TriageDragSnapshot;
      target: Extract<TriageDropData, { kind: "triage-hierarchy-drop" }>;
    };

const TRIAGE_BREAKDOWN_UNSTAGE_DROP_ID = "triage-remove-drop:breakdown";

const isTriageRemoveCandidate = (id: unknown) =>
  id === getTriageRemoveDropId() || id === TRIAGE_BREAKDOWN_UNSTAGE_DROP_ID;

// `pointerWithin` orders overlapping candidates by mean distance to the rect corners, not by
// stacking, so a wide Remove bar can lose to the taller subsection it overlaps. The Remove and
// Return-to-Breakdown targets keep priority wherever they overlap (stable partition: every
// other candidate keeps its order).
export const triageInteractionCollisionDetection: CollisionDetection = (args) => {
  const candidates = pointerWithin(args).filter(
    (candidate) =>
      candidate.id === getTriageNodeZoneDropId() ||
      candidate.id === getTriageBitZoneDropId() ||
      isTriageRemoveCandidate(candidate.id) ||
      (typeof candidate.id === "string" &&
        candidate.id.startsWith("triage-hierarchy:")),
  );
  return [
    ...candidates.filter((candidate) => isTriageRemoveCandidate(candidate.id)),
    ...candidates.filter((candidate) => !isTriageRemoveCandidate(candidate.id)),
  ];
};

/** The day an item was dropped on, at the time it has; its own day gives back its own moment. */
function onDroppedDay(day: number, stored: number | null | undefined, isAllDay: boolean | undefined): number {
  if (stored === null || stored === undefined || isAllDay) return day;
  const time = new Date(stored);
  return new Date(day).setHours(time.getHours(), time.getMinutes(), time.getSeconds(), time.getMilliseconds());
}

/** A move into another project, or to Home, that waits for the user's answer. */
export type PendingMove = { card: DropCard; title: string; into: DropPlace } | null;

type Due = { deadline: number; deadlineAllDay: boolean };
/** A task whose move was confirmed and that is due after its new project: the server would refuse it alone (mi-19). */
export type LateMove = { id: string; title: string; into: DropPlace; item: Due; parent: Due & { title: string } } | null;

type ConflictState = {
  open: boolean;
  parentBitId: string | null;
  parentDeadline: number;
  parentDeadlineAllDay: boolean;
  pendingChunkId: string | null;
  pendingTimestamp: number | null;
};

const CLOSED_CONFLICT_STATE: ConflictState = {
  open: false,
  parentBitId: null,
  parentDeadline: Date.now(),
  parentDeadlineAllDay: false,
  pendingChunkId: null,
  pendingTimestamp: null,
};

function isTriageDragKind(value: unknown): value is TriageDragKind {
  return (
    value === "triage-breakdown" ||
    value === "triage-staged-node" ||
    value === "triage-staged-bit"
  );
}

function readTriageDragItem(value: unknown): TriageDragSnapshot | null {
  if (
    typeof value !== "object" ||
    value === null ||
    !("kind" in value) ||
    !("id" in value) ||
    !("label" in value) ||
    !("scratchId" in value) ||
    !("sourceBreakdownId" in value) ||
    !("sourceVersion" in value) ||
    !("sourceLifecycle" in value) ||
    !isTriageDragKind(value.kind) ||
    typeof value.id !== "string" ||
    typeof value.label !== "string" ||
    typeof value.scratchId !== "string" ||
    typeof value.sourceBreakdownId !== "string" ||
    typeof value.sourceVersion !== "number" ||
    !Number.isInteger(value.sourceVersion) ||
    value.sourceVersion < 1 ||
    value.sourceLifecycle !== "active"
  ) {
    return null;
  }

  const base: TriageDragSourceBase = {
    id: value.id,
    integrity: "current",
    label: value.label,
    scratchId: value.scratchId,
    sourceBreakdownId: value.sourceBreakdownId,
    sourceVersion: value.sourceVersion,
    sourceLifecycle: "active",
  };

  if (value.kind === "triage-breakdown") {
    return { kind: value.kind, ...base };
  }

  if (
    !("candidateVersion" in value) ||
    !("candidateLifecycle" in value) ||
    !("resultType" in value) ||
    typeof value.candidateVersion !== "number" ||
    !Number.isInteger(value.candidateVersion) ||
    value.candidateVersion < 1 ||
    value.candidateLifecycle !== "staged" ||
    (value.resultType !== "node" && value.resultType !== "bit") ||
    (value.kind === "triage-staged-node" && value.resultType !== "node") ||
    (value.kind === "triage-staged-bit" && value.resultType !== "bit")
  ) {
    return null;
  }

  return {
    kind: value.kind,
    ...base,
    candidateVersion: value.candidateVersion,
    candidateLifecycle: value.candidateLifecycle,
    resultType: value.resultType,
  };
}

function isSameTriageDragSnapshot(
  activation: TriageDragSnapshot,
  current: TriageDragSnapshot,
): boolean {
  if (
    activation.kind !== current.kind ||
    activation.id !== current.id ||
    activation.label !== current.label ||
    activation.scratchId !== current.scratchId ||
    activation.sourceBreakdownId !== current.sourceBreakdownId ||
    activation.sourceVersion !== current.sourceVersion ||
    activation.sourceLifecycle !== current.sourceLifecycle
  ) {
    return false;
  }

  if (
    activation.kind === "triage-breakdown" ||
    current.kind === "triage-breakdown"
  ) {
    return true;
  }

  return (
    activation.candidateVersion === current.candidateVersion &&
    activation.candidateLifecycle === current.candidateLifecycle &&
    activation.resultType === current.resultType
  );
}

function acceptsHierarchyTarget(
  source: TriageDragSnapshot,
  target: Extract<TriageDropData, { kind: "triage-hierarchy-drop" }>,
): boolean {
  if (source.kind === "triage-staged-node") {
    return target.targetNodeLevel === null || target.targetNodeLevel < 2;
  }
  if (source.kind === "triage-staged-bit") {
    return target.parentNodeId !== null;
  }
  return true;
}

async function readExpectedAncestorIds(
  dataStore: DataStore,
  parentNodeId: string | null,
): Promise<string[] | null> {
  const reversed: string[] = [];
  const visited = new Set<string>();
  let currentId = parentNodeId;

  while (currentId !== null) {
    if (visited.has(currentId)) return null;
    visited.add(currentId);
    const node = await dataStore.getNode(currentId);
    if (node === undefined || node.deletedAt !== null) return null;
    reversed.push(node.id);
    currentId = node.parentId;
  }

  return reversed.reverse();
}

function readRenderedHierarchyTarget(
  point: { x: number; y: number },
): Extract<TriageDropData, { kind: "triage-hierarchy-drop" }> | null {
  if (typeof document.elementsFromPoint !== "function") return null;

  for (const element of document.elementsFromPoint(point.x, point.y)) {
    const target = element.closest<HTMLElement>(
      "[data-triage-hierarchy-drop]",
    );
    const serialized = target?.dataset.triageHierarchyDrop;
    if (serialized === undefined) continue;
    try {
      const data: unknown = JSON.parse(serialized);
      if (
        isTriageDropData(data) &&
        data.kind === "triage-hierarchy-drop" &&
        "dropId" in data &&
        typeof data.dropId === "string" &&
        "parentNodeId" in data &&
        (typeof data.parentNodeId === "string" || data.parentNodeId === null) &&
        "targetNodeLevel" in data &&
        (typeof data.targetNodeLevel === "number" ||
          data.targetNodeLevel === null) &&
        "targetTitle" in data &&
        typeof data.targetTitle === "string" &&
        "targetParentPath" in data &&
        Array.isArray(data.targetParentPath) &&
        data.targetParentPath.every((segment) => typeof segment === "string")
      ) {
        return data;
      }
    } catch {
      continue;
    }
  }
  return null;
}

const triageDragInvalidationListeners = new Set<
  (snapshot: TriageDragSnapshot) => void
>();

export function invalidateTriageDragSource(value: unknown): void {
  const snapshot = readTriageDragItem(value);
  if (snapshot === null) return;

  triageDragInvalidationListeners.forEach((listener) => listener(snapshot));
}

export function classifyTriageDropIntent(
  source: TriageDragSnapshot,
  target: TriageDropData,
): TriageDropIntent | null {
  if (
    source.kind === "triage-breakdown" &&
    (target.kind === "triage-node-zone-drop" ||
      target.kind === "triage-bit-zone-drop")
  ) {
    return {
      kind: "stage",
      resultType: target.kind === "triage-node-zone-drop" ? "node" : "bit",
      source,
    };
  }

  if (
    (source.kind === "triage-staged-node" ||
      source.kind === "triage-staged-bit") &&
    target.kind === "triage-remove-drop"
  ) {
    return { kind: "unstage", source };
  }

  if (target.kind === "triage-hierarchy-drop") {
    return { kind: "placement", source, target };
  }

  return null;
}

export function useTriageDnd(
  selectedScratchId: string | null,
  {
    beginPlacement,
    focusUnstagedSource,
    isCandidateListed,
    isPlacementOpen,
    operationLock,
    reconcileStageCandidate,
    reconcileUnstageCandidate,
    stageCandidate,
    unstageCandidate,
  }: {
    beginPlacement: (release: TriagePlacementRelease) => boolean;
    focusUnstagedSource: (sourceBreakdownId: string) => void;
    /** Whether the candidate is in the authoritative list now; omitted: never checked. */
    isCandidateListed?: (candidateId: string) => boolean;
    isPlacementOpen: () => boolean;
    operationLock: TriageOperationLock;
    reconcileStageCandidate: (
      command: StageCandidateCommand,
    ) => Promise<CandidateCommandOutcome<StageCandidateResult>>;
    reconcileUnstageCandidate: (
      command: UnstageCandidateCommand,
    ) => Promise<CandidateCommandOutcome<UnstageCandidateResult>>;
    stageCandidate: (
      command: StageCandidateCommand,
    ) => Promise<CandidateCommandOutcome<StageCandidateResult>>;
    unstageCandidate: (
      command: UnstageCandidateCommand,
    ) => Promise<CandidateCommandOutcome<UnstageCandidateResult>>;
  },
): {
  sensors: ReturnType<typeof useSensors>;
  collisionDetection: CollisionDetection;
  activeDragItem: TriageActiveDragItem;
  handleDragStart: (event: DragStartEvent) => void;
  handleDragEnd: (event: DragEndEvent) => void;
  handleDragCancel: () => void;
  handleDragOver: (event: DragOverEvent) => void;
  overTargetId: string | null;
  refreshRenderedTarget: (point: { x: number; y: number }) => void;
  targetFeedback: TriageTargetFeedback;
  /** One read-only check of a held unknown Stage or Unstage; never a resend. */
  checkUnknownOperation: (operationId: string) => Promise<void>;
  /** Tells a held Unstage that its candidate left the list. */
  notifyCandidateGone: (candidateId: string) => void;
} {
  const [activeDragItem, setActiveDragItem] =
    useState<TriageActiveDragItem>(null);
  // A Triage drag is the top `Esc` layer: the press only cancels it (stabilization ST20). It is
  // one from dnd-kit's own drag start, not from the snapshot: a drag that `handleDragStart` refuses
  // (a lock held, Placement open) still runs in dnd-kit, so `Esc` must cancel only it (mi-5).
  const [dragStarted, setDragStarted] = useState(false);
  useEscapeLayer(dragStarted, "triage-drag");
  const [overTargetId, setOverTargetId] = useState<string | null>(null);
  const [targetFeedback, setTargetFeedback] =
    useState<TriageTargetFeedback>(null);
  const activationSnapshotRef = useRef<TriageDragSnapshot | null>(null);
  const dragCancelledRef = useRef(false);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const feedbackRequestRef = useRef(0);
  const feedbackIdentityRef = useRef<string | null>(null);
  const nonHierarchyFeedbackRef = useRef<string | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    const snapshot = readTriageDragItem(event.active.data.current);
    const isCurrentScratch =
      !isPlacementOpen() &&
      !operationLock.isLocked() &&
      snapshot?.scratchId === selectedScratchId;
    setDragStarted(true);
    activationSnapshotRef.current = isCurrentScratch ? snapshot : null;
    dragCancelledRef.current = false;
    feedbackRequestRef.current += 1;
    feedbackIdentityRef.current = null;
    nonHierarchyFeedbackRef.current = null;
    setOverTargetId(null);
    setTargetFeedback(null);
    setActiveDragItem(isCurrentScratch ? snapshot : null);
  };

  const clearDragTarget = useCallback(() => {
    feedbackRequestRef.current += 1;
    feedbackIdentityRef.current = null;
    nonHierarchyFeedbackRef.current = null;
    setOverTargetId(null);
    setTargetFeedback(null);
  }, []);

  const updateRenderedTarget = useCallback((point: { x: number; y: number }) => {
    const source = activationSnapshotRef.current;
    if (
      source === null ||
      dragCancelledRef.current ||
      source.scratchId !== selectedScratchId ||
      pointerRef.current === null
    ) {
      clearDragTarget();
      return false;
    }
    const target = readRenderedHierarchyTarget(point);
    if (target === null) {
      feedbackRequestRef.current += 1;
      feedbackIdentityRef.current = null;
      setOverTargetId(nonHierarchyFeedbackRef.current);
      setTargetFeedback(null);
      return false;
    }

    nonHierarchyFeedbackRef.current = null;
    setOverTargetId(target.dropId);
    const targetIdentity = JSON.stringify([
      target.dropId,
      target.parentNodeId,
      target.targetNodeLevel,
      target.targetTitle,
      target.targetParentPath,
    ]);
    if (feedbackIdentityRef.current === targetIdentity) return true;
    feedbackIdentityRef.current = targetIdentity;
    if (!acceptsHierarchyTarget(source, target)) {
      feedbackRequestRef.current += 1;
      setTargetFeedback({ dropId: target.dropId, state: "invalid" });
      return true;
    }

    const request = feedbackRequestRef.current + 1;
    feedbackRequestRef.current = request;
    setTargetFeedback(null);
    void getDataStore()
      .then((dataStore) => dataStore.getGridOccupancy(target.parentNodeId))
      .then((occupancy) => {
        if (
          feedbackRequestRef.current !== request ||
          activationSnapshotRef.current !== source
        ) {
          return;
        }
        const position = findNearestEmptyCell(occupancy, 0, 0);
        setTargetFeedback({
          dropId: target.dropId,
          state: position === null ? "full" : "valid",
        });
      })
      .catch(() => {
        if (feedbackRequestRef.current === request) clearDragTarget();
      });
    return true;
  }, [clearDragTarget, selectedScratchId]);

  // A Stage or Unstage whose request and automatic check both failed stays held with the lock
  // (SPEC §Durable Staging, Unknown recovery). It is checked again only read-only, on the item's
  // `?` or once in the background when its Scratch is removed elsewhere; it is never resent.
  const heldUnknownRef = useRef(
    new Map<
      string,
      {
        scratchId: string | null;
        candidateId: string;
        checking: boolean;
        backgroundChecked: boolean;
        run: () => Promise<RepositoryOperationStatus | null>;
      }
    >(),
  );

  // The Scratch selected right now, for a command that ends after its Scratch already left.
  const selectedScratchIdRef = useRef(selectedScratchId);
  useEffect(() => {
    selectedScratchIdRef.current = selectedScratchId;
  }, [selectedScratchId]);

  const hold = (
    kind: "stage" | "unstage",
    operationId: string,
    candidateId: string,
    run: () => Promise<CandidateCommandOutcome<{ status: RepositoryOperationStatus }>>,
    onTerminal: (status: RepositoryOperationStatus) => void,
  ) => {
    const scratchId = selectedScratchId;
    heldUnknownRef.current.set(operationId, {
      scratchId,
      candidateId,
      checking: false,
      backgroundChecked: false,
      run: async () => {
        const outcome = await run();
        if ("outcome" in outcome) return null;
        heldUnknownRef.current.delete(operationId);
        operationLock.release(operationId, outcome.status);
        onTerminal(outcome.status);
        return outcome.status;
      },
    });
    // The lock owner keeps the same read-only check, so it outlives this surface (ST24, ST33).
    operationLock.holdUnknown?.(operationId, () => {
      const held = heldUnknownRef.current.get(operationId);
      return held === undefined ? Promise.resolve(null) : held.run();
    });
    // Its Scratch was removed elsewhere while the command was out (the effect below already ran),
    // or its candidate had already left the list: the one background check happens now.
    if (
      selectedScratchIdRef.current !== scratchId ||
      (kind === "unstage" && isCandidateListed?.(candidateId) === false)
    ) {
      const held = heldUnknownRef.current.get(operationId);
      if (held !== undefined) {
        held.backgroundChecked = true;
        checkAfterSurfaceGone(operationId);
      }
    }
  };

  const finishStage = async (command: StageCandidateCommand): Promise<void> => {
    let outcome = await stageCandidate(command);
    if ("outcome" in outcome) {
      outcome = await reconcileStageCandidate(command);
    }
    if ("outcome" in outcome) {
      hold("stage", command.operationId, command.candidateId, () => reconcileStageCandidate(command), () => {});
      return;
    }
    operationLock.release(command.operationId, outcome.status);
  };

  const finishUnstage = async (
    command: UnstageCandidateCommand,
  ): Promise<void> => {
    let outcome = await unstageCandidate(command);
    if ("outcome" in outcome) {
      outcome = await reconcileUnstageCandidate(command);
    }
    const onTerminal = (status: RepositoryOperationStatus) => {
      if (status === "applied" || status === "already_applied") {
        focusUnstagedSource(command.sourceBreakdownId);
      }
    };
    if ("outcome" in outcome) {
      hold("unstage", command.operationId, command.candidateId, () => reconcileUnstageCandidate(command), onTerminal);
      return;
    }
    operationLock.release(command.operationId, outcome.status);
    onTerminal(outcome.status);
  };

  const checkUnknownOperation = async (operationId: string): Promise<void> => {
    const held = heldUnknownRef.current.get(operationId);
    if (held === undefined || held.checking) return;
    // Nothing is sent while a check of this command is out (the owner's included).
    const finishCheck = operationLock.noteCheckStart?.(operationId);
    if (finishCheck === null) return;
    held.checking = true;
    try {
      await held.run();
    } finally {
      held.checking = false;
      finishCheck?.();
    }
  };

  // The surface of a held command is gone (its Scratch changed, or its candidate left the list).
  // A `?` check still out does not count (ST38), so the owner is told to check once after it ends;
  // otherwise the surface is marked as going and our own check counts as made after it.
  const checkAfterSurfaceGone = (operationId: string): void => {
    const held = heldUnknownRef.current.get(operationId);
    if (held?.checking === true) {
      operationLock.surfaceGone?.(operationId);
      return;
    }
    operationLock.markSurfaceGone?.(operationId);
    void checkUnknownOperation(operationId);
  };

  // A held Unstage whose candidate left the list while its Scratch stays selected has no `?` left
  // to press: it gets the same one background check (SPEC §Durable Staging, Unknown recovery).
  const notifyCandidateGone = (candidateId: string): void => {
    for (const [operationId, held] of heldUnknownRef.current) {
      if (held.candidateId === candidateId && !held.backgroundChecked) {
        held.backgroundChecked = true;
        checkAfterSurfaceGone(operationId);
      }
    }
  };

  // The selected Scratch left while a command is held (removed elsewhere; selecting another
  // Scratch is refused while the lock is held): one background check, never retried on its own.
  useEffect(() => {
    for (const [operationId, held] of heldUnknownRef.current) {
      if (held.scratchId !== selectedScratchId && !held.backgroundChecked) {
        held.backgroundChecked = true;
        checkAfterSurfaceGone(operationId);
      }
    }
    // The effect runs on a Scratch change only; the helpers read refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedScratchId]);

  useEffect(() => {
    const cancelOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || activationSnapshotRef.current === null) {
        return;
      }

      dragCancelledRef.current = true;
      activationSnapshotRef.current = null;
      setDragStarted(false);
      setActiveDragItem(null);
      pointerRef.current = null;
      clearDragTarget();
    };

    document.addEventListener("keydown", cancelOnEscape);
    const cancelOnInvalidation = (snapshot: TriageDragSnapshot) => {
      const activationSnapshot = activationSnapshotRef.current;
      if (
        activationSnapshot === null ||
        !isSameTriageDragSnapshot(activationSnapshot, snapshot)
      ) {
        return;
      }

      dragCancelledRef.current = true;
      pointerRef.current = null;
      clearDragTarget();
      setActiveDragItem({
        ...activationSnapshot,
        integrity: "invalidated",
      });
    };
    triageDragInvalidationListeners.add(cancelOnInvalidation);

    const trackMouse = (event: MouseEvent) => {
      const point = { x: event.clientX, y: event.clientY };
      pointerRef.current = point;
      if (activationSnapshotRef.current !== null) {
        updateRenderedTarget(point);
      }
    };
    const trackTouch = (event: TouchEvent) => {
      const touch = event.touches[0] ?? event.changedTouches[0];
      if (touch === undefined) return;
      const point = { x: touch.clientX, y: touch.clientY };
      pointerRef.current = point;
      if (activationSnapshotRef.current !== null) {
        updateRenderedTarget(point);
      }
    };
    const clearPointerTarget = () => {
      pointerRef.current = null;
      if (activationSnapshotRef.current !== null) clearDragTarget();
    };
    document.addEventListener("mousedown", trackMouse);
    document.addEventListener("mousemove", trackMouse);
    document.addEventListener("mouseup", trackMouse);
    document.addEventListener("mouseleave", clearPointerTarget);
    document.addEventListener("touchstart", trackTouch, { passive: true });
    document.addEventListener("touchmove", trackTouch, { passive: true });
    document.addEventListener("touchend", trackTouch);
    document.addEventListener("touchcancel", clearPointerTarget);
    window.addEventListener("blur", clearPointerTarget);

    return () => {
      document.removeEventListener("keydown", cancelOnEscape);
      document.removeEventListener("mousedown", trackMouse);
      document.removeEventListener("mousemove", trackMouse);
      document.removeEventListener("mouseup", trackMouse);
      document.removeEventListener("mouseleave", clearPointerTarget);
      document.removeEventListener("touchstart", trackTouch);
      document.removeEventListener("touchmove", trackTouch);
      document.removeEventListener("touchend", trackTouch);
      document.removeEventListener("touchcancel", clearPointerTarget);
      window.removeEventListener("blur", clearPointerTarget);
      triageDragInvalidationListeners.delete(cancelOnInvalidation);
    };
  }, [clearDragTarget, updateRenderedTarget]);

  const handleDragOver = (event: DragOverEvent) => {
    const source = activationSnapshotRef.current;
    if (
      source === null ||
      dragCancelledRef.current ||
      source.scratchId !== selectedScratchId
    ) {
      clearDragTarget();
      return;
    }

    if (
      pointerRef.current !== null &&
      updateRenderedTarget(pointerRef.current)
    ) {
      return;
    }

    const eventTarget = event.over?.data.current;
    if (
      !isTriageDropData(eventTarget) ||
      eventTarget.kind === "triage-hierarchy-drop"
    ) {
      clearDragTarget();
      return;
    }

    const dropId = event.over?.id == null ? null : String(event.over.id);
    const matchesExpectedDropId =
      eventTarget.kind === "triage-node-zone-drop"
        ? dropId === getTriageNodeZoneDropId()
        : eventTarget.kind === "triage-bit-zone-drop"
          ? dropId === getTriageBitZoneDropId()
          : dropId === getTriageRemoveDropId() ||
            dropId === TRIAGE_BREAKDOWN_UNSTAGE_DROP_ID;
    const intent = classifyTriageDropIntent(source, eventTarget);
    const isStagedRootFeedback =
      source.kind !== "triage-breakdown" &&
      (eventTarget.kind === "triage-node-zone-drop" ||
        eventTarget.kind === "triage-bit-zone-drop");

    if (
      dropId === null ||
      !matchesExpectedDropId ||
      (intent === null && !isStagedRootFeedback)
    ) {
      clearDragTarget();
      return;
    }

    nonHierarchyFeedbackRef.current = dropId;
    setOverTargetId(dropId);
    setTargetFeedback(null);
  };

  const handleDragCancel = () => {
    setDragStarted(false);
    dragCancelledRef.current = true;
    activationSnapshotRef.current = null;
    pointerRef.current = null;
    setActiveDragItem(null);
    clearDragTarget();
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const currentDragItem = readTriageDragItem(event.active.data.current);
    const activationSnapshot = activationSnapshotRef.current;
    const eventDropData = event.over?.data.current;
    const renderedTarget =
      pointerRef.current === null
        ? null
        : readRenderedHierarchyTarget(pointerRef.current);
    const dropData =
      renderedTarget ??
      (pointerRef.current !== null &&
      isTriageDropData(eventDropData) &&
      eventDropData.kind === "triage-hierarchy-drop"
        ? null
        : eventDropData);

    setDragStarted(false);
    activationSnapshotRef.current = null;
    pointerRef.current = null;
    setActiveDragItem(null);
    clearDragTarget();

    if (
      dragCancelledRef.current ||
      activationSnapshot === null ||
      currentDragItem === null ||
      !isSameTriageDragSnapshot(activationSnapshot, currentDragItem) ||
      activationSnapshot.scratchId !== selectedScratchId ||
      !isTriageDropData(dropData)
    ) {
      dragCancelledRef.current = false;
      return;
    }

    dragCancelledRef.current = false;
    const intent = classifyTriageDropIntent(activationSnapshot, dropData);
    if (intent === null) return;
    const dragItem = intent.source;

    if (
      selectedScratchId !== null &&
      intent.kind === "stage"
    ) {
      const command: StageCandidateCommand = {
        operationId: crypto.randomUUID(),
        candidateId: crypto.randomUUID(),
        scratchBitId: selectedScratchId,
        sourceBreakdownId: dragItem.sourceBreakdownId,
        sourceExpectedVersion: dragItem.sourceVersion,
        resultType: intent.resultType,
      };
      if (!operationLock.acquire("stage", command.operationId)) return;
      await finishStage(command);
      return;
    }

    if (
      selectedScratchId !== null &&
      intent.kind === "placement" &&
      dragItem.kind === "triage-breakdown"
    ) {
      const target = intent.target;
      const dataStore = await getDataStore();
      const occupancy = await dataStore.getGridOccupancy(
        target.parentNodeId,
      );
      const position = findNearestEmptyCell(occupancy, 0, 0);
      const expectedAncestorIds = await readExpectedAncestorIds(
        dataStore,
        target.parentNodeId,
      );
      if (expectedAncestorIds === null || operationLock.isLocked()) return;

      beginPlacement({
        kind: "direct",
        scratchBitId: dragItem.scratchId,
        source: {
          id: dragItem.id,
          title: dragItem.label,
          version: dragItem.sourceVersion,
        },
        target: {
          dropId: target.dropId,
          parentId: target.parentNodeId,
          level: target.targetNodeLevel,
          title: target.targetTitle,
          path: [...target.targetParentPath, target.targetTitle],
          expectedAncestorIds,
          cell: position,
          isFull: position === null,
        },
      });
      return;
    }

    if (
      selectedScratchId !== null &&
      intent.kind === "unstage"
    ) {
      const stagedSource = intent.source;
      const command: UnstageCandidateCommand = {
        operationId: crypto.randomUUID(),
        candidateId: stagedSource.id,
        candidateExpectedVersion: stagedSource.candidateVersion,
        sourceBreakdownId: stagedSource.sourceBreakdownId,
        sourceExpectedVersion: stagedSource.sourceVersion,
      };
      if (!operationLock.acquire("unstage", command.operationId)) return;
      await finishUnstage(command);
      return;
    }

    if (
      intent.kind !== "placement" ||
      (dragItem.kind !== "triage-staged-node" &&
        dragItem.kind !== "triage-staged-bit")
    ) {
      return;
    }

    const target = intent.target;

    if (
      dragItem.kind === "triage-staged-node" &&
      target.targetNodeLevel !== null &&
      target.targetNodeLevel >= 2
    ) {
      return;
    }

    if (
      dragItem.kind === "triage-staged-bit" &&
      target.parentNodeId === null
    ) {
      return;
    }

    const dataStore = await getDataStore();
    const occupancy = await dataStore.getGridOccupancy(target.parentNodeId);
    const position = findNearestEmptyCell(occupancy, 0, 0);
    const expectedAncestorIds = await readExpectedAncestorIds(
      dataStore,
      target.parentNodeId,
    );
    if (expectedAncestorIds === null || operationLock.isLocked()) return;

    beginPlacement({
      kind: "staged",
      scratchBitId: dragItem.scratchId,
      source: {
        id: dragItem.sourceBreakdownId,
        title: dragItem.label,
        version: dragItem.sourceVersion,
      },
      candidate: {
        id: dragItem.id,
        version: dragItem.candidateVersion,
        resultType: dragItem.kind === "triage-staged-node" ? "node" : "bit",
      },
      target: {
        dropId: target.dropId,
        parentId: target.parentNodeId,
        level: target.targetNodeLevel,
        title: target.targetTitle,
        path: [...target.targetParentPath, target.targetTitle],
        expectedAncestorIds,
        cell: position,
        isFull: position === null,
      },
    });
  };

  return {
    sensors,
    collisionDetection: triageInteractionCollisionDetection,
    activeDragItem,
    handleDragStart,
    handleDragEnd,
    handleDragCancel,
    handleDragOver,
    overTargetId,
    refreshRenderedTarget: updateRenderedTarget,
    targetFeedback,
    checkUnknownOperation,
    notifyCandidateGone,
  };
}

export function useDnd(): {
  sensors: ReturnType<typeof useSensors>;
  handleDragStart: (event: DragStartEvent) => void;
  handleDragEnd: (event: DragEndEvent) => Promise<void>;
  handleDragCancel: () => void;
  handleDragOver: (event: DragOverEvent) => void;
  handleConflictUpdateParent: () => Promise<void>;
  handleConflictKeepChild: () => void;
  handleMoveConfirm: () => Promise<void>;
  handleMoveCancel: () => void;
  handleMoveExtend: () => Promise<void>;
  activeItem: DragActiveItem;
  overTargetId: string | null;
  conflictState: ConflictState;
  pendingMove: PendingMove;
  lateMove: LateMove;
} {
  const [activeItem, setActiveItem] = useState<DragActiveItem>(null);
  const [overTargetId, setOverTargetId] = useState<string | null>(null);
  const [conflictState, setConflictState] = useState<ConflictState>(CLOSED_CONFLICT_STATE);
  const [pendingMove, setPendingMove] = useState<PendingMove>(null);
  const [lateMove, setLateMove] = useState<LateMove>(null);
  // The question whose answer is on its way: it is sent once, and closes no question but its own.
  const answered = useRef<object | null>(null);

  const sensors = useSensors(
    useSensor(GridMouseSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(HoldTouchSensor, {
      activationConstraint: TOUCH_HOLD,
    }),
    useSensor(GridKeyboardSensor, {
      // `Enter` opens the focused card, so only `Space` lifts it (SPEC Architecture Decision 12).
      keyboardCodes: {
        start: [KeyboardCode.Space],
        cancel: [KeyboardCode.Esc],
        end: [KeyboardCode.Space, KeyboardCode.Enter, KeyboardCode.Tab],
      },
      coordinateGetter: gridKeyboardCoordinates,
    }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    const current = event.active.data.current as Partial<NonNullable<DragActiveItem>> | null;

    if (!current || !current.id || !current.type) {
      setActiveItem(null);
      return;
    }

    setActiveItem({
      id: current.id,
      type: current.type,
      parentId: current.parentId,
      title: current.title ?? "",
    });
  };

  /** The card goes back and a toast says why. */
  function tellRefusal(reason: DropRefusal, title: string, into: DropPlace) {
    const { language } = useLocaleStore.getState();
    showToastIn(language, moveToastRows(language)[reason], title, into.title);
  }

  /** What the drop of a card does on a Grid, judged as it is let go. */
  async function dropCard(dragItem: NonNullable<DragActiveItem>, dropData: GridDropData) {
    const dataStore = await getDataStore();
    if (dragItem.type === "chunk") return;
    const card: DropCard = { id: dragItem.id, type: dragItem.type };
    const answer = dropAnswer(card, dropData, await readDropFacts(dataStore));
    switch (answer.kind) {
      case "move":
        if (card.type === "node") await dataStore.updateNode(card.id, answer.cell);
        else await dataStore.updateBit(card.id, answer.cell);
        return;
      case "into":
        setPendingMove({ card, title: dragItem.title, into: answer.into });
        return;
      case "refused":
        tellRefusal(answer.reason, dragItem.title, answer.into);
        return;
      case "favorite":
        await dataStore.setFavorite(card.id, answer.place);
        return;
      case "origin":
      case "taken":
      case "none":
        return;
    }
  }

  // A refused write was reported by the store; this handler has nothing more to show.
  const handleDragEnd = (event: DragEndEvent) => endDrag(event).catch(dropReportedFailure);

  const endDrag = async (event: DragEndEvent) => {
    const dragged = event.active.data.current as Partial<NonNullable<DragActiveItem>> | undefined;
    const dropData = event.over?.data.current;
    // The library gives an empty record for a card that has left the page during the drag. On a Grid the answer
    // judges what was lifted; on the Calendar such a drop writes nothing.
    const dragItem = dragged?.id ? (dragged as DragActiveItem) : isGridDropData(dropData) ? activeItem : null;

    setOverTargetId(null);
    setActiveItem(null);

    if (!dragItem || !dropData) {
      return;
    }

    if (isGridDropData(dropData) && dropData.kind === "grid-favorite-drop" && dragItem.type === "node") {
      const landing = { id: dragItem.id, place: dropData.place };
      useCardLandingStore.setState({ landing });
      try {
        await dropCard(dragItem, dropData);
      } finally {
        if (useCardLandingStore.getState().landing === landing) useCardLandingStore.setState({ landing: null });
      }
      return;
    }

    const dataStore = await getDataStore();

    if (isGridDropData(dropData)) return dropCard(dragItem, dropData);

    if (!isCalendarDropData(dropData)) {
      return;
    }

    if (dropData.kind === "calendar-unschedule") {
      // Let go in a pool it came from, or in the other one, an item keeps its date.
      if (!isDraggedFromDay(event.active.id)) return;

      if (dragItem.type === "node") {
        await dataStore.updateNode(dragItem.id, {
          deadline: null,
          deadlineAllDay: false,
        });
      }

      if (dragItem.type === "bit") {
        await dataStore.updateBit(dragItem.id, {
          deadline: null,
          deadlineAllDay: false,
        });
      }

      if (dragItem.type === "chunk") {
        await dataStore.updateChunk(dragItem.id, { time: null });
      }

      return;
    }

    if (dragItem.type === "node") {
      const stored = await dataStore.getNode(dragItem.id);
      const deadline = onDroppedDay(dropData.timestamp, stored?.deadline, stored?.deadlineAllDay);
      if (deadline === stored?.deadline) return;
      // Without a time it gets the day itself, not its first minute.
      const isTimed = stored !== undefined && stored.deadline !== null && !stored.deadlineAllDay;
      await dataStore.updateNode(dragItem.id, { deadline, deadlineAllDay: !isTimed });
      return;
    }

    if (dragItem.type === "bit") {
      const stored = await dataStore.getBit(dragItem.id);
      const deadline = onDroppedDay(dropData.timestamp, stored?.deadline, stored?.deadlineAllDay);
      if (deadline === stored?.deadline) return;
      await dataStore.updateBit(dragItem.id, { deadline });
      return;
    }

    if (!dragItem.parentId) {
      return;
    }

    const parentBit = await dataStore.getBit(dragItem.parentId);
    if (!parentBit) {
      return;
    }

    const stored = (await dataStore.getChunks(parentBit.id)).find((chunk) => chunk.id === dragItem.id);
    const time = onDroppedDay(dropData.timestamp, stored?.time, stored?.timeAllDay);
    if (time === stored?.time) return;

    if (
      parentBit.deadline !== null &&
      isDeadlineAfter(time, stored?.timeAllDay ?? false, parentBit.deadline, parentBit.deadlineAllDay)
    ) {
      setConflictState({
        open: true,
        parentBitId: parentBit.id,
        parentDeadline: parentBit.deadline,
        parentDeadlineAllDay: parentBit.deadlineAllDay,
        pendingChunkId: dragItem.id,
        pendingTimestamp: time,
      });
      return;
    }

    await dataStore.updateChunk(dragItem.id, { time });
  };

  const handleConflictUpdateParent = async () => {
    if (
      !conflictState.parentBitId ||
      !conflictState.pendingChunkId ||
      conflictState.pendingTimestamp === null
    ) {
      setConflictState(CLOSED_CONFLICT_STATE);
      return;
    }
    if (answered.current === conflictState) return;
    answered.current = conflictState;

    try {
      const dataStore = await getDataStore();
      await dataStore.updateChunk(
        conflictState.pendingChunkId,
        { time: conflictState.pendingTimestamp },
        { extendParent: true },
      );
    } catch (error) {
      // The store reported a refused or rolled-back extension. The dialog closes either way.
      dropReportedFailure(error);
    } finally {
      setConflictState((now) => (now === conflictState ? CLOSED_CONFLICT_STATE : now));
    }
  };

  const handleConflictKeepChild = () => {
    setConflictState(CLOSED_CONFLICT_STATE);
  };

  /**
   * What an answered question sends, or `null` when there is nothing to send. Judged again: what was true at the drop
   * may have changed while the question was open. A task that is due after its new project asks about that first, and
   * again when it is due later by now than the user agreed to.
   */
  async function moveOf({ card, title, into }: NonNullable<PendingMove>, agreed: Due | null, isOpen: () => boolean): Promise<(() => Promise<void>) | null> {
    const dataStore = await getDataStore();
    // Another device may have changed the task's date: read again, so that a later one is asked about and not written
    // over. Not read, it is not known, and nothing is sent.
    if (agreed) {
      const account = getSessionController().store;
      const epoch = account.getEpoch();
      const read = await account.refetch();
      if (!isOpen() || account.getEpoch() !== epoch) return null;
      if (read !== "applied") {
        if (getConnectionMonitor().isOffline()) showToast(toastCopy.offlineWrite);
        else showToast(toastCopy.rolledBackMove, title);
        return null;
      }
    }
    const [facts, occupied] = await Promise.all([readDropFacts(dataStore), dataStore.getGridOccupancy(into.id)]);
    // Taken back while this was read.
    if (!isOpen()) return null;
    const answer = dropAnswer(card, { kind: "grid-breadcrumb-drop", targetNodeId: into.id }, facts);
    if (answer.kind === "refused") {
      tellRefusal(answer.reason, title, answer.into);
      return null;
    }
    const items: ReadonlyArray<Node | Bit> = card.type === "node" ? facts.nodes : facts.bits;
    const item = items.find(({ id, deletedAt, archivedAt }) => id === card.id && deletedAt === null && archivedAt === null);
    // The card has gone, or another tab has moved it there already.
    if (!item || item.parentId === into.id) return null;
    const cell = answer.kind === "into" ? findNearestEmptyCell(occupied, 0, 0) : null;
    if (!cell) {
      // The project has gone.
      showToast(toastCopy.rolledBackMove, title);
      return null;
    }
    if (card.type === "node") return () => dataStore.updateNode(card.id, { parentId: into.id, ...cell });
    const parent = facts.nodes.find(({ id }) => id === into.id);
    if (!parent) return null;
    // A project is not held to its parent's deadline by a move (SCHEMA Hook 2).
    if (mustAsk(item, parent, agreed && agree(agreed, parent)) && item.deadline !== null && parent.deadline !== null) {
      setLateMove({
        id: card.id,
        title,
        into,
        item: { deadline: item.deadline, deadlineAllDay: item.deadlineAllDay },
        parent: { title: parent.title, deadline: parent.deadline, deadlineAllDay: parent.deadlineAllDay },
      });
      return null;
    }
    if (!isLaterThanParent(item, parent)) return () => dataStore.updateBit(card.id, { parentId: parent.id, ...cell });
    // With its date, never later than the one agreed to: the server can still hold a later one, when an edit shown here
    // is refused after all.
    const due = { deadline: item.deadline, deadlineAllDay: item.deadlineAllDay };
    return () => dataStore.updateBit(card.id, { parentId: parent.id, ...cell, ...due }, { extendParent: true });
  }

  /** Answers a question once. It closes as the move is sent, not with its answer: 취소 could not take that back. */
  async function answerMove(question: object, move: NonNullable<PendingMove>, agreed: Due | null, close: () => void) {
    if (answered.current === question) return;
    answered.current = question;
    try {
      const send = await moveOf(move, agreed, () => answered.current === question);
      close();
      await send?.();
    } catch (error) {
      close();
      dropReportedFailure(error);
    }
  }

  const handleMoveConfirm = async () => {
    if (!pendingMove) return;
    await answerMove(pendingMove, pendingMove, null, () => setPendingMove((now) => (now === pendingMove ? null : now)));
  };

  /** 함께 조정: the task moves and its new project gets its deadline, in one call. */
  const handleMoveExtend = async () => {
    if (!lateMove) return;
    const { id, title, into, item } = lateMove;
    await answerMove(lateMove, { card: { id, type: "bit" }, title, into }, item, () => setLateMove((now) => (now === lateMove ? null : now)));
  };

  const handleMoveCancel = () => {
    // An answer that is still being judged is taken back too.
    answered.current = null;
    setPendingMove(null);
    setLateMove(null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    setOverTargetId(event.over?.id ? String(event.over.id) : null);
  };

  // An Escape-cancelled drag ends without a write: it clears what `endDrag` clears.
  const handleDragCancel = () => {
    setOverTargetId(null);
    setActiveItem(null);
  };

  return {
    sensors,
    handleDragStart,
    handleDragEnd,
    handleDragCancel,
    handleDragOver,
    handleConflictUpdateParent,
    handleConflictKeepChild,
    handleMoveConfirm,
    handleMoveCancel,
    handleMoveExtend,
    activeItem,
    overTargetId,
    conflictState,
    pendingMove,
    lateMove,
  };
}
