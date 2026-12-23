import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveToastPlace, useToastPlace } from "./use-toast-place";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  delete document.documentElement.dataset.colorTheme;
});

describe("toast place", () => {
  it.each(["top-left", " top-left ", "", "bottom-left"])("reads %j as the top-left", (value) => {
    expect(resolveToastPlace(value)).toBe("top-left");
  });

  it("reads the setting again when the theme on <html> changes", async () => {
    const read = vi.spyOn(window, "getComputedStyle");
    const { result } = renderHook(() => useToastPlace());
    expect(result.current).toBe("top-left");
    read.mockClear();
    await act(async () => {
      document.documentElement.dataset.colorTheme = "ink";
    });
    expect(read).toHaveBeenCalled();
  });
});
