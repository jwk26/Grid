"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { blockingLayers } from "@/lib/dialog-layer";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useTriageStore } from "@/stores/triage-store";
import type { TriageOperationLock } from "./use-triage-operation-lock";

export type TriageDepartureKind = "scratch" | "path" | "route";

export type TriageDepartureDestination = Readonly<{
  id: string;
  focus?: () => void;
  kind: TriageDepartureKind;
  /** `keepsFocus`: it waited for a save, and the user types somewhere else by now. */
  perform: (options?: { keepsFocus: boolean }) => void;
  /** Asked when a save held the way out back: what it leads to can be gone by then. */
  isGone?: () => boolean;
}>;

export type PendingTriageDestination = Readonly<
  Pick<TriageDepartureDestination, "id" | "kind">
>;

export type TriageDepartureRequestResult =
  | "blocked"
  | "decision-required"
  | "performed";

type AddDraftOwner = Readonly<{
  clearDraft: () => void;
  focusDraft: () => void;
}>;

/**
 * What an open editor says to a way out (SPEC "Leaving an open editor"). `free`: it is closed, or holds
 * nobody. `waiting`: its text is being saved, and `then` runs once it is. `held`: the page and the text
 * stay (offline, an outcome still unknown). `stopped`: they stay for an answer, and the editor takes the focus.
 */
export type EditorLeave = "free" | "waiting" | "held" | "stopped";

type OpenEditorOwner = Readonly<{
  cancelWaiting: () => void;
  hasTypedText: () => boolean;
  leave: (then: () => void) => EditorLeave;
}>;

export type TriageDepartureController = Readonly<{
  /** Pressing what is on screen already: a way out that waits for a save is given up, as by `Stay here`. */
  cancelWaiting: () => void;
  pendingDestination: PendingTriageDestination | null;
  continueWriting: () => boolean;
  discardAndMove: () => boolean;
  hasAddDraft: () => boolean;
  isExitBlocked: () => boolean;
  registerAddDraftOwner: (owner: AddDraftOwner) => () => void;
  /** Leaves the open editor alone, for what stays on the same Scratch. */
  leaveOpenEditor: (then: () => void) => EditorLeave;
  registerOpenEditor: (owner: OpenEditorOwner) => () => void;
  requestDeparture: (
    destination: TriageDepartureDestination,
  ) => TriageDepartureRequestResult;
  setAddDraft: (draft: string) => void;
}>;

export const TriageDepartureContext =
  createContext<TriageDepartureController | null>(null);

let activeTriageDeparture: TriageDepartureController | null = null;
let activeRouteFocusKey: string | null = null;
let pendingRouteFocusKey: string | null = null;

function getRouteKey(href: string): string {
  return href.split("#", 1)[0] || "/";
}

function focusRouteMain(): void {
  const main = document.querySelector<HTMLElement>("main");
  if (main === null) return;
  const priorTabIndex = main.getAttribute("tabindex");
  main.tabIndex = -1;
  main.focus();
  main.addEventListener(
    "blur",
    () => {
      if (priorTabIndex === null) main.removeAttribute("tabindex");
      else main.setAttribute("tabindex", priorTabIndex);
    },
    { once: true },
  );
}

export function captureTriageRouteFocus(href: string): () => void {
  const routeKey = getRouteKey(href);
  return () => {
    pendingRouteFocusKey = routeKey;
    if (activeRouteFocusKey === routeKey) {
      pendingRouteFocusKey = null;
      focusRouteMain();
    }
  };
}

export function useTriageRouteFocusHandoff(routeKey: string): void {
  useEffect(() => {
    const routeChanged =
      activeRouteFocusKey !== null && activeRouteFocusKey !== routeKey;
    activeRouteFocusKey = routeKey;
    if (pendingRouteFocusKey === routeKey) {
      pendingRouteFocusKey = null;
      focusRouteMain();
    } else if (routeChanged) {
      pendingRouteFocusKey = null;
    }
  }, [routeKey]);
}

export function registerActiveTriageDeparture(
  controller: TriageDepartureController,
): () => void {
  activeTriageDeparture = controller;
  return () => {
    if (activeTriageDeparture === controller) {
      activeTriageDeparture = null;
    }
  };
}

export function requestActiveTriageDeparture(
  destination: TriageDepartureDestination,
): TriageDepartureRequestResult {
  if (activeTriageDeparture !== null) {
    return activeTriageDeparture.requestDeparture(destination);
  }

  destination.perform();
  destination.focus?.();
  return "performed";
}

/** What lies over the page: a way out that waited does not go on under something opened since. */
function layersNow() {
  const { activeOverlay, createDialog, launcher, idea } = useQuickCaptureStore.getState();
  const openings = { launcher: launcher.opening, scratch: idea.opening, entry: "entry" };
  return { overlay: activeOverlay && openings[activeOverlay], createDialog, dialogs: blockingLayers() };
}

function isLayerOpenedSince(before: ReturnType<typeof layersNow>): boolean {
  const now = layersNow();
  return (
    (now.overlay !== null && now.overlay !== before.overlay) ||
    (now.createDialog !== null && now.createDialog !== before.createDialog) ||
    now.dialogs.some((dialog) => !before.dialogs.includes(dialog))
  );
}

/** Typing somewhere else than in the editor that was just saved. */
function isTypingElsewhere(): boolean {
  const focused = document.activeElement;
  return (
    focused instanceof HTMLElement &&
    focused.matches("input, textarea, [contenteditable]") &&
    focused.dataset.triageRole !== "inline-editor-field"
  );
}

/** For a press on the page that is on screen already. */
export function cancelWaitingTriageDeparture(): void {
  activeTriageDeparture?.cancelWaiting();
}

function isNonEmptyDraft(draft: string): boolean {
  return draft.length > 0;
}

export function useTriageDeparture(
  operationLock: TriageOperationLock,
): TriageDepartureController {
  const addDraftRef = useRef("");
  const addDraftOwnerRef = useRef<AddDraftOwner | null>(null);
  const openEditorRef = useRef<OpenEditorOwner | null>(null);
  const pendingDestinationRef =
    useRef<TriageDepartureDestination | null>(null);
  const pendingDestinationFocusRef = useRef<(() => void) | null>(null);
  const [pendingDestination, setPendingDestination] =
    useState<PendingTriageDestination | null>(null);

  const clearPendingDestination = useCallback(() => {
    pendingDestinationRef.current = null;
    setPendingDestination(null);
  }, []);

  const hasAddDraft = useCallback(
    () => isNonEmptyDraft(addDraftRef.current),
    [],
  );

  const isExitBlocked = useCallback(
    () => operationLock.isLocked() || hasAddDraft(),
    [hasAddDraft, operationLock],
  );

  const registerAddDraftOwner = useCallback((owner: AddDraftOwner) => {
    addDraftOwnerRef.current = owner;
    return () => {
      if (addDraftOwnerRef.current === owner) {
        addDraftOwnerRef.current = null;
      }
    };
  }, []);

  const registerOpenEditor = useCallback((owner: OpenEditorOwner) => {
    openEditorRef.current = owner;
    return () => {
      if (openEditorRef.current === owner) openEditorRef.current = null;
    };
  }, []);

  const leaveOpenEditor = useCallback((then: () => void): EditorLeave => {
    // The panel that tells of a removed Scratch has the text to copy.
    if (openEditorRef.current === null || useTriageStore.getState().externalScratchRemoval !== null) return "free";
    const layers = layersNow();
    return openEditorRef.current.leave(() => {
      // Told meanwhile, the removal owns the selection.
      if (!isLayerOpenedSince(layers) && useTriageStore.getState().externalScratchRemoval === null) then();
    });
  }, []);

  const cancelWaiting = useCallback(() => openEditorRef.current?.cancelWaiting(), []);

  const setAddDraft = useCallback(
    (draft: string) => {
      addDraftRef.current = draft;
      if (!isNonEmptyDraft(draft)) {
        clearPendingDestination();
      }
    },
    [clearPendingDestination],
  );

  const askAndGo = useCallback(
    (
      destination: TriageDepartureDestination,
    ): TriageDepartureRequestResult => {
      if (operationLock.isLocked()) return "blocked";
      if (!hasAddDraft()) {
        destination.perform();
        destination.focus?.();
        return "performed";
      }

      pendingDestinationFocusRef.current = null;
      pendingDestinationRef.current = destination;
      setPendingDestination({ id: destination.id, kind: destination.kind });
      return "decision-required";
    },
    [hasAddDraft, operationLock],
  );

  // The open editor first, then the question about an Add draft. A path in the Explorer closes no editor.
  const requestDeparture = useCallback(
    (
      destination: TriageDepartureDestination,
    ): TriageDepartureRequestResult => {
      if (destination.kind !== "path") {
        const left = leaveOpenEditor(() => {
          if (destination.isGone?.() === true) return;
          const keepsFocus = isTypingElsewhere();
          askAndGo({
            ...destination,
            focus: keepsFocus ? undefined : destination.focus,
            perform: () => destination.perform({ keepsFocus }),
          });
        });
        if (left === "held") return "blocked";
        if (left !== "free") return "decision-required";
      }
      return askAndGo(destination);
    },
    [askAndGo, leaveOpenEditor],
  );

  const continueWriting = useCallback(() => {
    if (pendingDestinationRef.current === null) return false;

    pendingDestinationFocusRef.current = null;
    clearPendingDestination();
    addDraftOwnerRef.current?.focusDraft();
    return true;
  }, [clearPendingDestination]);

  const discardAndMove = useCallback(() => {
    const destination = pendingDestinationRef.current;
    if (destination === null || operationLock.isLocked()) return false;

    pendingDestinationFocusRef.current = destination.focus ?? null;
    clearPendingDestination();
    addDraftRef.current = "";
    addDraftOwnerRef.current?.clearDraft();
    try {
      destination.perform();
    } catch (error) {
      pendingDestinationFocusRef.current = null;
      throw error;
    }
    return true;
  }, [clearPendingDestination, operationLock]);

  useLayoutEffect(() => {
    if (pendingDestination !== null) return;

    const focus = pendingDestinationFocusRef.current;
    pendingDestinationFocusRef.current = null;
    focus?.();
  }, [pendingDestination]);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!isExitBlocked() && openEditorRef.current?.hasTypedText() !== true) return;
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isExitBlocked]);

  return useMemo(
    () => ({
      cancelWaiting,
      pendingDestination,
      continueWriting,
      discardAndMove,
      hasAddDraft,
      isExitBlocked,
      leaveOpenEditor,
      registerAddDraftOwner,
      registerOpenEditor,
      requestDeparture,
      setAddDraft,
    }),
    [
      cancelWaiting,
      continueWriting,
      discardAndMove,
      hasAddDraft,
      isExitBlocked,
      leaveOpenEditor,
      pendingDestination,
      registerAddDraftOwner,
      registerOpenEditor,
      requestDeparture,
      setAddDraft,
    ],
  );
}

export function useTriageDepartureContext(): TriageDepartureController {
  const controller = useContext(TriageDepartureContext);
  if (controller === null) {
    throw new Error(
      "useTriageDepartureContext must be used inside TriageWorkspace",
    );
  }
  return controller;
}
