"use client";

import { useSyncExternalStore } from "react";

// The theme presentation settings (DESIGN_TOKENS "Theme presentation settings"): custom properties that
// every visible theme may declare. Code reads a setting here, never a theme id. One reader serves every
// part that asks, so a list of icons reads the style once, and again when the theme on <html> changes.

const read = new Map<string, string>();
const listeners = new Set<() => void>();
let observer: MutationObserver | null = null;

function subscribe(onChange: () => void) {
  if (listeners.size === 0) {
    // The theme may have changed while nobody listened.
    read.clear();
    observer = new MutationObserver(() => {
      read.clear();
      listeners.forEach((listener) => listener());
    });
    observer.observe(document.documentElement, { attributeFilter: ["data-color-theme"] });
  }
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
    if (listeners.size > 0) return;
    observer?.disconnect();
    observer = null;
    read.clear();
  };
}

function readProperty(property: string): string {
  let value = read.get(property);
  if (value === undefined) {
    value = getComputedStyle(document.documentElement).getPropertyValue(property).trim();
    read.set(property, value);
  }
  return value;
}

/** The setting's value; a missing or unknown one is the default theme's, the first of `values`. */
export function useThemeSetting<Value extends string>(property: string, values: readonly [Value, ...Value[]]): Value {
  const current = useSyncExternalStore(subscribe, () => readProperty(property), () => "");
  return values.find((value) => value === current) ?? values[0];
}

// sonner takes the place as a prop. retro-mac's bottom-centre notice window joins in its skin phase.
const TOAST_PLACES = ["top-left"] as const;
export type ToastPlace = (typeof TOAST_PLACES)[number];
export const useToastPlace = () => useThemeSetting("--toast-place", TOAST_PLACES);

// Lucide's icons and retro-mac's pixel drawings join in the skin phases of the themes that use them.
const PROJECT_ICON_SETS = ["drawn"] as const;
export type ProjectIconSet = (typeof PROJECT_ICON_SETS)[number];
export const useProjectIconSet = () => useThemeSetting("--project-icon-set", PROJECT_ICON_SETS);
