"use client";

import { useSyncExternalStore } from "react";

// The theme presentation setting "Toast place" (DESIGN_TOKENS "Theme presentation settings"): the
// custom property `--toast-place`, which every visible theme may declare. sonner takes the place as a
// prop, so it is read here, and again when the theme on <html> changes. A missing or unknown value is
// the default theme's. retro-mac's bottom-centre notice window joins the list in its skin phase.

const DEFAULT_TOAST_PLACE = "top-left";
const TOAST_PLACES = [DEFAULT_TOAST_PLACE] as const;

export type ToastPlace = (typeof TOAST_PLACES)[number];

export function resolveToastPlace(value: string): ToastPlace {
  return TOAST_PLACES.find((place) => place === value.trim()) ?? DEFAULT_TOAST_PLACE;
}

const readToastPlace = () => resolveToastPlace(getComputedStyle(document.documentElement).getPropertyValue("--toast-place"));

function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-color-theme"] });
  return () => observer.disconnect();
}

export function useToastPlace(): ToastPlace {
  return useSyncExternalStore(subscribeToTheme, readToastPlace, () => DEFAULT_TOAST_PLACE);
}
