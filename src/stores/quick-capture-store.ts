"use client";

import { create } from "zustand";
import type { PageCell } from "@/lib/grid-stop";
import type { GridPosition } from "@/types";

type Overlay = "entry" | "launcher" | "scratch" | null;

/** The Grid the window was opened on, which a project goes into; Home for every page that is no Grid. */
export type CreateGrid = { id: string | null; /** Of a project made there. */ level: number };

/** What a page asks of the one host of the create window (`create-dialogs.tsx`). */
export type CreateDialogRequest = {
  title?: string;
  /** Filled in at first; no page sends one before the Calendar's redraw. */
  due?: { deadline: number; deadlineAllDay: boolean };
  /** The cell of `grid` that takes the item, as long as it goes there; without one the owner picks it. */
  cell?: GridPosition;
  /** The cell that gets the focus when the window closes; after a create, the one the item landed in. */
  returnTo?: PageCell;
  /** Kept apart from the parent of a task, which can be another project (`⌘Enter`). */
  grid: CreateGrid;
} & (
  | { kind: "node" }
  /** `null`: no parent is known yet, and the window's list asks for one. */
  | { kind: "bit"; parentId: string | null }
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
  /** What gets the focus when the window closes, when no cell does. Not in the request: a new one of those is a new window. */
  createOpener: Element | null;
  openCreateDialog: (request: CreateDialogRequest, opener?: Element | null) => void;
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
  createOpener: null,
  openCreateDialog: (request, opener = null) => set({ createDialog: { ...request, opening: (opening += 1) }, createOpener: opener }),
  closeCreateDialog: () => set({ createDialog: null }),
}));
