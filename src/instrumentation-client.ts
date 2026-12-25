import { notePageAsked } from "@/lib/open-item";

// Next calls it at every change of the address it is asked for, before the new page is drawn.
export function onRouterTransitionStart(url: string): void {
  notePageAsked(url);
}
