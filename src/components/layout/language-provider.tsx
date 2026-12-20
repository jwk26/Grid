"use client";

import { useEffect } from "react";
import { useLocaleStore } from "@/stores/locale-store";

// Keeps `<html lang>` on the device language after hydration; the no-flash script set it before.
// It reads the store itself rather than `useLanguage()`, whose hydration pass returns Korean and
// would briefly overwrite an English device's `lang`. Children render once: a language change
// re-renders only the parts that read it (SPEC Architecture Decision 17, presentation preservation).
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const apply = () => {
      const language = useLocaleStore.getState().language;
      if (document.documentElement.lang !== language) document.documentElement.lang = language;
    };
    apply();
    return useLocaleStore.subscribe(apply);
  }, []);

  return <>{children}</>;
}
