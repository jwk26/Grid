"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  COLOR_THEME_PERSISTENCE_KEY,
  DEFAULT_COLOR_THEME,
  resolveAppliedColorTheme,
  validateColorTheme,
  type ColorThemeId,
} from "@/lib/color-themes";

interface ColorThemeState {
  // The device's stored choice. Read from storage, it may be a known but hidden theme (kept so that the theme
  // returns for this device when its skin phase makes it visible again); read the theme on
  // screen through useAppliedColorTheme, never from here.
  colorTheme: ColorThemeId;
  setColorTheme: (theme: ColorThemeId) => void;
}

export const useColorThemeStore = create<ColorThemeState>()(
  persist(
    (set) => ({
      colorTheme: DEFAULT_COLOR_THEME,
      // Only a visible theme can be chosen; anything else chooses the default.
      setColorTheme: (theme) => set({ colorTheme: resolveAppliedColorTheme(theme) }),
    }),
    {
      name: COLOR_THEME_PERSISTENCE_KEY,
      partialize: (state) => ({ colorTheme: state.colorTheme }),
      // Store just the theme id string so the no-flash init script can read it directly.
      // Each accessor guards against SSR / Node.js environments where localStorage
      // may be undefined or restricted.
      storage: {
        getItem(name) {
          try {
            if (typeof localStorage === "undefined") return null;
            const raw = localStorage.getItem(name);
            if (!raw) return null;
            return { state: { colorTheme: validateColorTheme(raw) } };
          } catch {
            return null;
          }
        },
        setItem(name, value) {
          try {
            if (typeof localStorage === "undefined") return;
            localStorage.setItem(name, value.state.colorTheme);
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
    }
  )
);

// The theme on screen: the stored choice when it is visible, otherwise the default.
export function useAppliedColorTheme(): ColorThemeId {
  return useColorThemeStore((state) => resolveAppliedColorTheme(state.colorTheme));
}
