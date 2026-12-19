import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ThemeProvider, useTheme } from "next-themes";
import { AppThemeProvider, LIGHT_ONLY } from "./app-theme-provider";

// Node.js 26 defines localStorage as undefined; without this stub next-themes would never
// read the stored choice and every case below would pass trivially.
const storage = new Map<string, string>();
const localStorageMock = {
  getItem: (key: string) => storage.get(key) ?? null,
  setItem: vi.fn((key: string, value: string) => void storage.set(key, value)),
  removeItem: vi.fn((key: string) => void storage.delete(key)),
};

// next-themes 0.4.6 subscribes with addListener/removeListener.
function stubSystemScheme(dark: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: dark && query === "(prefers-color-scheme: dark)",
      media: query,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

function Probe() {
  const { theme, systemTheme } = useTheme();
  return <span data-testid="probe" data-theme={theme} data-system-theme={systemTheme} />;
}
const probe = () => screen.getByTestId("probe").dataset;

// The props AppThemeProvider gives next-themes, without the force: the positive control.
function UnforcedThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      {children}
    </ThemeProvider>
  );
}

beforeAll(() => vi.stubGlobal("localStorage", localStorageMock));
afterAll(() => vi.unstubAllGlobals());

beforeEach(() => {
  storage.clear();
  localStorageMock.setItem.mockClear();
  localStorageMock.removeItem.mockClear();
});

afterEach(() => {
  cleanup();
  document.documentElement.className = "";
  document.documentElement.removeAttribute("style");
});

const html = () => document.documentElement;

describe("AppThemeProvider (light only until the link)", () => {
  it("is light only", () => {
    expect(LIGHT_ONLY).toBe(true);
  });

  it("shows light for a stored dark choice and keeps the stored value", () => {
    stubSystemScheme(false);
    storage.set("theme", "dark");

    render(<AppThemeProvider><Probe /></AppThemeProvider>);

    expect(probe().theme).toBe("dark");
    expect(html().classList.contains("dark")).toBe(false);
    expect(html().style.colorScheme).toBe("light");
    expect(storage.get("theme")).toBe("dark");
    expect(localStorageMock.setItem).not.toHaveBeenCalled();
  });

  it("shows light under an OS dark preference", () => {
    stubSystemScheme(true);

    render(<AppThemeProvider><Probe /></AppThemeProvider>);

    expect(probe().systemTheme).toBe("dark");
    expect(html().classList.contains("dark")).toBe(false);
    expect(html().style.colorScheme).toBe("light");
    expect(localStorageMock.setItem).not.toHaveBeenCalled();
  });

  it.each([
    ["a stored dark choice", false, "dark"],
    ["an OS dark preference", true, null],
  ])("control: without the force, %s does put .dark on <html>", (_case, systemDark, stored) => {
    stubSystemScheme(systemDark);
    if (stored) storage.set("theme", stored);

    render(<UnforcedThemeProvider><Probe /></UnforcedThemeProvider>);

    expect(html().classList.contains("dark")).toBe(true);
  });
});
