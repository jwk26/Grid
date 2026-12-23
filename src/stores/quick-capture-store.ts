"use client";

import { create } from "zustand";
import type { PageCell } from "@/lib/grid-stop";
import type { GridPosition } from "@/types";

type Overlay = "entry" | "palette" | "scratch" | null;

/** What a page asks of the one host of the create dialogs (`create-dialogs.tsx`). */
export type CreateDialogRequest = {
  title?: string;
  /** The cell that takes the item; without one the owner picks it. */
  cell?: GridPosition;
  /** The cell that gets the focus when the dialog closes; after a create, the one the item landed in. */
  returnTo?: PageCell;
} & (
  | { kind: "node"; parentId: string | null; level: number }
  /** `ask`: the dialog asks for the parent, and has no deadline field. */
  | { kind: "bit"; parentId: string | "ask"; defaultParentId?: string | null }
);

interface QuickCaptureState {
  activeOverlay: Overlay;
  setActiveOverlay: (overlay: Overlay) => void;
  closeAll: () => void;
  /** `opening` is new with each request, so two alike are still two dialogs. */
  createDialog: (CreateDialogRequest & { opening: number }) | null;
  openCreateDialog: (request: CreateDialogRequest) => void;
  closeCreateDialog: () => void;
}

let opening = 0;

export const useQuickCaptureStore = create<QuickCaptureState>((set) => ({
  activeOverlay: null,
  setActiveOverlay: (overlay) => set({ activeOverlay: overlay }),
  closeAll: () => set({ activeOverlay: null }),
  createDialog: null,
  openCreateDialog: (request) => set({ createDialog: { ...request, opening: (opening += 1) } }),
  closeCreateDialog: () => set({ createDialog: null }),
}));
