import { afterEach, describe, expect, it, vi } from "vitest";
import {
  COLOR_THEMES,
  COLOR_THEME_LABELS,
  COLOR_THEME_PERSISTENCE_KEY,
  VISIBLE_COLOR_THEMES,
  buildNoFlashScript,
  isValidColorTheme,
  isVisibleColorTheme,
  resolveAppliedColorTheme,
  validateColorTheme,
} from "./color-themes";

describe("color-themes", () => {
  it("knows exactly the five themes", () => {
    expect([...COLOR_THEMES]).toEqual(["griddo", "ink", "retro-mac", "neumorphism", "claymorphism"]);
  });

  it("shows only griddo until a skin phase adds its theme", () => {
    expect([...VISIBLE_COLOR_THEMES]).toEqual(["griddo"]);
    expect(isVisibleColorTheme("griddo")).toBe(true);
    for (const hidden of ["ink", "retro-mac", "neumorphism", "claymorphism", "terminal", null]) {
      expect(isVisibleColorTheme(hidden)).toBe(false);
    }
  });

  it("labels every known theme in one place", () => {
    expect(COLOR_THEME_LABELS).toEqual({
      griddo: "Grid",
      ink: "Ink",
      "retro-mac": "Retro Mac",
      neumorphism: "New Morphism",
      claymorphism: "3D Clay",
    });
  });

  it("validates known ids and falls back to griddo", () => {
    for (const theme of COLOR_THEMES) expect(isValidColorTheme(theme)).toBe(true);
    expect(isValidColorTheme("unknown-theme")).toBe(false);
    expect(isValidColorTheme(null)).toBe(false);
    expect(validateColorTheme("retro-mac")).toBe("retro-mac");
    expect(validateColorTheme("not-a-theme")).toBe("griddo");
    expect(validateColorTheme(42)).toBe("griddo");
  });

  it("applies a theme only when it is visible", () => {
    expect(resolveAppliedColorTheme("griddo")).toBe("griddo");
    expect(resolveAppliedColorTheme("retro-mac")).toBe("griddo");
    expect(resolveAppliedColorTheme("ink")).toBe("griddo");
    expect(resolveAppliedColorTheme("terminal")).toBe("griddo");
    expect(resolveAppliedColorTheme(undefined)).toBe("griddo");
  });

  it("follows the visible list it is given (a skin phase adding a theme)", () => {
    const visible = ["griddo", "retro-mac"] as const;
    expect(resolveAppliedColorTheme("retro-mac", visible)).toBe("retro-mac");
    expect(resolveAppliedColorTheme("ink", visible)).toBe("griddo");
  });

  describe("buildNoFlashScript", () => {
    afterEach(() => {
      delete document.documentElement.dataset.colorTheme;
    });

    function run(stored: string | null, script = buildNoFlashScript()) {
      const store: Record<string, string> = stored === null ? {} : { [COLOR_THEME_PERSISTENCE_KEY]: stored };
      const setItem = vi.fn();
      const removeItem = vi.fn();
      const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
      Object.defineProperty(globalThis, "localStorage", {
        configurable: true,
        value: { getItem: (k: string) => store[k] ?? null, setItem, removeItem },
      });
      try {
        new Function(script)();
      } finally {
        if (original) Object.defineProperty(globalThis, "localStorage", original);
        else delete (globalThis as { localStorage?: unknown }).localStorage;
      }
      return { applied: document.documentElement.dataset.colorTheme, setItem, removeItem };
    }

    it.each([
      ["a visible stored id", "griddo"],
      ["a hidden stored id", "retro-mac"],
      ["a known id with no CSS yet", "ink"],
      ["an unknown stored id", "terminal"],
      ["no stored id", null],
    ])("applies griddo for %s and never writes storage", (_case, stored) => {
      const { applied, setItem, removeItem } = run(stored);
      expect(applied).toBe("griddo");
      expect(setItem).not.toHaveBeenCalled();
      expect(removeItem).not.toHaveBeenCalled();
    });

    it("applies a stored id that is on the visible list it was built with", () => {
      const script = buildNoFlashScript(["griddo", "retro-mac"]);
      expect(run("retro-mac", script).applied).toBe("retro-mac");
      expect(run("ink", script).applied).toBe("griddo");
      expect(run("retro-mac", script).setItem).not.toHaveBeenCalled();
    });
  });
});
