import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useProjectIconSet, useThemeSetting, useToastPlace } from "./use-theme-setting";

const root = document.documentElement;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  delete root.dataset.colorTheme;
  root.removeAttribute("style");
});

describe.each([
  ["--toast-place", useToastPlace, "top-left"],
  ["--project-icon-set", useProjectIconSet, "drawn"],
] as const)("%s", (property, useSetting, fallback) => {
  it.each([fallback, ` ${fallback} `, "", "something-else"])("reads %j as Default's", (value) => {
    root.style.setProperty(property, value);
    expect(renderHook(() => useSetting()).result.current).toBe(fallback);
  });
});

describe("the reader", () => {
  it("gives the value that is set, and the new one after the theme changes", async () => {
    root.style.setProperty("--sample", "second");
    const { result } = renderHook(() => useThemeSetting("--sample", ["first", "second", "third"]));
    expect(result.current).toBe("second");
    await act(async () => {
      root.style.setProperty("--sample", "third");
      root.dataset.colorTheme = "ink";
    });
    expect(result.current).toBe("third");
  });

  it("reads the style once for many parts, and again when the theme on <html> changes", async () => {
    const read = vi.spyOn(window, "getComputedStyle");
    renderHook(() => Array.from({ length: 38 }, useProjectIconSet));
    // Once in the first drawing, once after the first of them listens.
    expect(read.mock.calls.length).toBeLessThanOrEqual(2);
    read.mockClear();
    await act(async () => {
      root.dataset.colorTheme = "ink";
    });
    expect(read).toHaveBeenCalledTimes(1);
  });

  it("does not keep a value once nobody listens", () => {
    renderHook(() => useProjectIconSet()).unmount();
    const read = vi.spyOn(window, "getComputedStyle");
    renderHook(() => useProjectIconSet());
    expect(read).toHaveBeenCalled();
  });
});
