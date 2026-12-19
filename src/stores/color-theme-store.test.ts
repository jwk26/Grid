import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { COLOR_THEMES, COLOR_THEME_PERSISTENCE_KEY } from "@/lib/color-themes";
import { useAppliedColorTheme, useColorThemeStore } from "./color-theme-store";

// Node.js 26 defines localStorage as undefined, preventing jsdom from overriding it.
// We install a mock via beforeAll so the persist subscriber (wired at store creation)
// can write to localStorage for subsequent setColorTheme calls.
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string): string | null => store[key] ?? null,
    setItem: (key: string, value: string): void => { store[key] = value; },
    removeItem: (key: string): void => { delete store[key]; },
    clear: (): void => { store = {}; },
    get length() { return Object.keys(store).length; },
    key: (index: number): string | null => Object.keys(store)[index] ?? null,
  };
})();

beforeAll(() => {
  vi.stubGlobal("localStorage", localStorageMock);
});

afterAll(() => {
  vi.unstubAllGlobals();
});

beforeEach(() => {
  localStorageMock.clear();
  useColorThemeStore.setState({ colorTheme: "griddo" });
});

afterEach(() => {
  localStorageMock.clear();
});

describe("color-theme-store", () => {
  describe("useColorThemeStore", () => {
    it("has griddo as the default colorTheme", () => {
      expect(useColorThemeStore.getState().colorTheme).toBe("griddo");
    });

    it("stores and persists a visible theme chosen through setColorTheme", () => {
      useColorThemeStore.setState({ colorTheme: "retro-mac" });
      useColorThemeStore.getState().setColorTheme("griddo");
      expect(useColorThemeStore.getState().colorTheme).toBe("griddo");
      expect(localStorage.getItem(COLOR_THEME_PERSISTENCE_KEY)).toBe("griddo");
    });

    it("cannot choose a hidden theme: every known id outside the visible list becomes griddo", () => {
      for (const theme of COLOR_THEMES.filter((id) => id !== "griddo")) {
        localStorage.setItem(COLOR_THEME_PERSISTENCE_KEY, "untouched");
        useColorThemeStore.getState().setColorTheme(theme);
        expect(useColorThemeStore.getState().colorTheme).toBe("griddo");
        expect(localStorage.getItem(COLOR_THEME_PERSISTENCE_KEY)).toBe("griddo");
      }
    });

    it("falls back to griddo in store state when an invalid value is set", () => {
      useColorThemeStore.getState().setColorTheme("not-a-theme" as never);
      expect(useColorThemeStore.getState().colorTheme).toBe("griddo");
    });

    it("persists griddo to localStorage when an invalid value is set", () => {
      useColorThemeStore.getState().setColorTheme("bad-theme" as never);
      expect(localStorage.getItem(COLOR_THEME_PERSISTENCE_KEY)).toBe("griddo");
    });

    it("hydrates from a valid persisted theme id (simulates page refresh)", async () => {
      localStorage.setItem(COLOR_THEME_PERSISTENCE_KEY, "retro-mac");
      await useColorThemeStore.persist.rehydrate();
      expect(useColorThemeStore.getState().colorTheme).toBe("retro-mac");
    });

    it("falls back to griddo when a removed theme id is persisted", async () => {
      localStorage.setItem(COLOR_THEME_PERSISTENCE_KEY, "terminal");
      await useColorThemeStore.persist.rehydrate();
      expect(useColorThemeStore.getState().colorTheme).toBe("griddo");
    });
  });

  describe("stored value kept, visible theme applied", () => {
    it.each([
      ["a visible id", "griddo", "griddo"],
      ["a hidden id", "retro-mac", "retro-mac"],
      ["a hidden id with no CSS yet", "ink", "ink"],
      ["an unknown id", "terminal", "griddo"],
    ])("hydrates %s, applies griddo and leaves storage as it was", async (_case, stored, inMemory) => {
      localStorage.setItem(COLOR_THEME_PERSISTENCE_KEY, stored);
      await useColorThemeStore.persist.rehydrate();

      expect(useColorThemeStore.getState().colorTheme).toBe(inMemory);
      const { result } = renderHook(() => useAppliedColorTheme());
      expect(result.current).toBe("griddo");
      expect(localStorage.getItem(COLOR_THEME_PERSISTENCE_KEY)).toBe(stored);
    });

    it("writes griddo when Grid is chosen on a device that stored a hidden id", async () => {
      localStorage.setItem(COLOR_THEME_PERSISTENCE_KEY, "retro-mac");
      await useColorThemeStore.persist.rehydrate();
      const { result } = renderHook(() => useAppliedColorTheme());

      act(() => useColorThemeStore.getState().setColorTheme("griddo"));

      expect(useColorThemeStore.getState().colorTheme).toBe("griddo");
      expect(result.current).toBe("griddo");
      expect(localStorage.getItem(COLOR_THEME_PERSISTENCE_KEY)).toBe("griddo");
    });

    it("falls back to griddo when localStorage contains an invalid value at hydration", async () => {
      localStorage.setItem(COLOR_THEME_PERSISTENCE_KEY, "not-a-theme");
      await useColorThemeStore.persist.rehydrate();
      expect(useColorThemeStore.getState().colorTheme).toBe("griddo");
    });
  });
});
