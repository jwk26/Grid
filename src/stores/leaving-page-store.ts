"use client";

import { create } from "zustand";

/** Longer than a page takes to come; one that never does leaves the unavailable screen. */
const LEAVING_MS = 5000;

/**
 * The project's page that is being left because the project, or one above it, was just sent to Trash or the Archive
 * from here: until the next page is drawn it does not say that it is unavailable.
 */
export const useLeavingPageStore = create<{ nodeId: string | null }>(() => ({ nodeId: null }));

let timer: ReturnType<typeof setTimeout> | undefined;

export function leavePage(nodeId: string | null): void {
  clearTimeout(timer);
  useLeavingPageStore.setState({ nodeId });
  if (nodeId !== null) timer = setTimeout(() => useLeavingPageStore.setState({ nodeId: null }), LEAVING_MS);
}
