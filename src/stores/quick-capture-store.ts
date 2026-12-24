"use client";

import { create } from "zustand";
import type { PageCell } from "@/lib/grid-stop";
import type { GridPosition } from "@/types";

type Overlay = "entry" | "launcher" | "scratch" | null;

/** What a page asks of the one host of the create dialogs (`create-dialogs.tsx`). */
export type CreateDialogRequest = {
  title?: string;
  /** The cell that takes the item; without one the owner picks it. */
  cell?: GridPosition;
  /** What gets the focus when the dialog closes, when no cell does. */
  opener?: Element | null;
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
  /** Each opening of the launcher is a new one, with nothing kept, and what had the focus before it. */
  launcher: { opening: number; opener: Element | null };
  openLauncher: (opener: Element | null) => void;
  /** The same for the idea window. */
  idea: { opening: number; opener: Element | null };
  openIdeaWindow: (opener: Element | null) => void;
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
  launcher: { opening: 0, opener: null },
  openLauncher: (opener) => set({ activeOverlay: "launcher", launcher: { opening: (opening += 1), opener } }),
  idea: { opening: 0, opener: null },
  openIdeaWindow: (opener) => set({ activeOverlay: "scratch", idea: { opening: (opening += 1), opener } }),
  createDialog: null,
  openCreateDialog: (request) => set({ createDialog: { ...request, opening: (opening += 1) } }),
  closeCreateDialog: () => set({ createDialog: null }),
}));
