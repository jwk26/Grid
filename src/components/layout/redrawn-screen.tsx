"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { pickCopy, type CopyResource } from "@/lib/copy/resource";
import type { Language } from "@/lib/locale/language";
import { useLanguage } from "@/stores/locale-store";

// The screen-language boundary (user, 2026-12-19, Task 280 Q3; SPEC Copy and Localization
// "Resources"): a shared part reads the device language only inside a redrawn screen and shows
// English elsewhere, so today's English screens keep their English until their phase redraws them
// (W5) even though the parts they use read the resources. The parts catalog is the first redrawn
// screen; each screen's phase wraps its screen.

const RedrawnScreenContext = createContext(false);

export function RedrawnScreen({ children }: { children: ReactNode }) {
  return <RedrawnScreenContext.Provider value>{children}</RedrawnScreenContext.Provider>;
}

/** The language a part shows: the device language inside a redrawn screen, otherwise English. */
export function useScreenLanguage(): Language {
  const redrawn = useContext(RedrawnScreenContext);
  const language = useLanguage();
  return redrawn ? language : "en";
}

/** A resource module's values in the screen language. */
export function useScreenCopy<Shape>(resource: CopyResource<Shape>): Shape {
  const language = useScreenLanguage();
  return useMemo(() => pickCopy(resource, language), [resource, language]);
}
