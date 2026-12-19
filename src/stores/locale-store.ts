"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_LANGUAGE, LANGUAGE_STORAGE_KEY, resolveLanguage, type Language } from "@/lib/locale/language";

// The device's interface language (SPEC Copy and Localization "Locale"). Stored as the plain id the
// no-flash script reads; an unknown stored value reads as Korean and stays as it is. Changing it is
// presentation only (SPEC Architecture Decision 17): nothing is saved, refetched or remounted.

interface LocaleState {
  language: Language;
  setLanguage: (language: Language) => void;
}

export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      language: DEFAULT_LANGUAGE,
      setLanguage: (language) => set({ language: resolveLanguage(language) }),
    }),
    {
      name: LANGUAGE_STORAGE_KEY,
      partialize: (state) => ({ language: state.language }),
      // Each accessor guards against SSR and restricted storage.
      storage: {
        getItem(name) {
          try {
            if (typeof localStorage === "undefined") return null;
            const raw = localStorage.getItem(name);
            if (!raw) return null;
            return { state: { language: resolveLanguage(raw) } };
          } catch {
            return null;
          }
        },
        setItem(name, value) {
          try {
            if (typeof localStorage === "undefined") return;
            localStorage.setItem(name, value.state.language);
          } catch {
            // no-op in SSR or restricted environments
          }
        },
        removeItem(name) {
          try {
            if (typeof localStorage === "undefined") return;
            localStorage.removeItem(name);
          } catch {
            // no-op
          }
        },
      },
    },
  ),
);

const subscribe = (onChange: () => void) => useLocaleStore.subscribe(onChange);
const readLanguage = () => useLocaleStore.getState().language;
const serverLanguage = () => DEFAULT_LANGUAGE;

/**
 * The device language. The server render and the hydration pass use Korean, then the stored
 * language follows, so a prerendered page never mismatches (an English device sees Korean text for
 * that first render; `<html lang>` is right from the start through the no-flash script).
 */
export function useLanguage(): Language {
  return useSyncExternalStore(subscribe, readLanguage, serverLanguage);
}
