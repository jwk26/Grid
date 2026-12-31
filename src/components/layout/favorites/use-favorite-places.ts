"use client";

import { useSyncExternalStore } from "react";
import { favoritePlaces } from "@/lib/utils/favorites";

function onResize(tell: () => void) {
  window.addEventListener("resize", tell);
  return () => window.removeEventListener("resize", tell);
}

/** How many Favorites the rail has room for, as the window's height changes. */
export const useFavoritePlaces = (): number =>
  useSyncExternalStore(onResize, () => favoritePlaces(window.innerHeight), () => favoritePlaces(Infinity));
