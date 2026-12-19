import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { COLOR_THEME_PERSISTENCE_KEY } from "@/lib/color-themes";
import { useColorThemeStore } from "@/stores/color-theme-store";
import { ColorThemeProvider } from "./color-theme-provider";

// Node.js 26 defines localStorage as undefined, so the store's storage needs a stub.
const storage = new Map<string, string>();
const localStorageMock = {
  getItem: (key: string) => storage.get(key) ?? null,
  setItem: vi.fn((key: string, value: string) => void storage.set(key, value)),
  removeItem: vi.fn((key: string) => void storage.delete(key)),
};

beforeAll(() => vi.stubGlobal("localStorage", localStorageMock));
afterAll(() => vi.unstubAllGlobals());

beforeEach(() => {
  storage.clear();
  useColorThemeStore.setState({ colorTheme: "griddo" });
  localStorageMock.setItem.mockClear();
  localStorageMock.removeItem.mockClear();
});

afterEach(() => {
  cleanup();
  delete document.documentElement.dataset.colorTheme;
});

describe("ColorThemeProvider", () => {
  it.each([
    ["a visible id", "griddo"],
    ["a hidden id", "retro-mac"],
    ["an unknown id", "terminal"],
  ])("puts the applied theme on <html> for %s and keeps the stored value", async (_case, stored) => {
    storage.set(COLOR_THEME_PERSISTENCE_KEY, stored);
    await useColorThemeStore.persist.rehydrate();
    localStorageMock.setItem.mockClear();

    render(<ColorThemeProvider>content</ColorThemeProvider>);

    expect(document.documentElement.dataset.colorTheme).toBe("griddo");
    expect(storage.get(COLOR_THEME_PERSISTENCE_KEY)).toBe(stored);
    expect(localStorageMock.setItem).not.toHaveBeenCalled();
    expect(localStorageMock.removeItem).not.toHaveBeenCalled();
  });
});
