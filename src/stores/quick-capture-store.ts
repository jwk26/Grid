"use client";

import { create } from "zustand";
import type { EditedItem } from "@/components/item-window/item-form";
import type { PageCell } from "@/lib/grid-stop";
import { gridPage } from "@/stores/grid-focus-store";
import type { GridPosition } from "@/types";

type Overlay = "entry" | "launcher" | "scratch" | null;

/** The Grid the window was opened on, which a project goes into; Home for every page that is no Grid. */
export type CreateGrid = { id: string | null; /** Of a project made there. */ level: number };

/** What a page asks of the one host of the create window (`create-dialogs.tsx`). */
export type CreateDialogRequest = {
  edit?: undefined;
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

/** 수정 of a card: the item as the card showed it, and its cell, which gets the focus once the item has left it. */
export type EditDialogRequest = { edit: EditedItem; returnTo: PageCell; railStop?: string; grid?: undefined; cell?: undefined };

interface QuickCaptureState {
  activeOverlay: Overlay;
  setActiveOverlay: (overlay: Overlay) => void;
  closeAll: () => void;
  /** The `+` menu. `isEntryByKey`: a key opened it, so its first row takes the focus. */
  isEntryByKey: boolean;
  toggleEntry: (isByKey: boolean) => void;
  /** Each opening of the launcher is a new one, with nothing kept, and what had the focus before it. */
  launcher: { opening: number; opener: Element | null };
  openLauncher: (opener: Element | null) => void;
  /** The same for the idea window. */
  idea: { opening: number; opener: Element | null };
  openIdeaWindow: (opener: Element | null) => void;
  /**
   * One slot for a create and an edit, so only one window is open and both end with the account. `opening` is new
   * with each request, so two alike are still two windows.
   */
  createDialog: ((CreateDialogRequest | EditDialogRequest) & { opening: number }) | null;
  /** What gets the focus when the window closes, when no cell does. Not in the request: a new one of those is a new window. */
  createOpener: Element | null;
  openCreateDialog: (request: CreateDialogRequest, opener?: Element | null) => void;
  /** `railStop`: the entry of the rail it was opened from, by its stop, which gets the focus back in place of the card. */
  openEditWindow: (item: EditedItem, railStop?: string) => void;
  closeCreateDialog: () => void;
}

let opening = 0;

export const useQuickCaptureStore = create<QuickCaptureState>((set) => ({
  activeOverlay: null,
  setActiveOverlay: (overlay) => set({ activeOverlay: overlay }),
  closeAll: () => set({ activeOverlay: null }),
  isEntryByKey: false,
  toggleEntry: (isEntryByKey) => set(({ activeOverlay }) => ({ activeOverlay: activeOverlay === "entry" ? null : "entry", isEntryByKey })),
  launcher: { opening: 0, opener: null },
  openLauncher: (opener) => set({ activeOverlay: "launcher", launcher: { opening: (opening += 1), opener } }),
  idea: { opening: 0, opener: null },
  openIdeaWindow: (opener) => set({ activeOverlay: "scratch", idea: { opening: (opening += 1), opener } }),
  createDialog: null,
  createOpener: null,
  openCreateDialog: (request, opener = null) => set({ createDialog: { ...request, opening: (opening += 1) }, createOpener: opener }),
  openEditWindow: (item, railStop) =>
    set({
      createDialog: { edit: item, returnTo: { page: gridPage(item.parentId), x: item.x, y: item.y }, railStop, opening: (opening += 1) },
      createOpener: null,
    }),
  closeCreateDialog: () => set({ createDialog: null }),
}));
