import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { COLOR_THEME_PERSISTENCE_KEY } from "@/lib/color-themes";
import { useColorThemeStore } from "@/stores/color-theme-store";
import { ColorThemeToggle } from "./color-theme-toggle";
import { useLocaleStore } from "@/stores/locale-store";

// The names in English here; both languages are in sidebar-names.test.tsx.
useLocaleStore.setState({ language: "en" });

// Node.js 26 defines localStorage as undefined, so the store's storage needs a stub.
const storage = new Map<string, string>();
beforeAll(() =>
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => void storage.set(key, value),
    removeItem: (key: string) => void storage.delete(key),
  }),
);
afterAll(() => vi.unstubAllGlobals());
afterEach(cleanup);

beforeEach(() => {
  storage.clear();
  useColorThemeStore.setState({ colorTheme: "griddo" });
  storage.clear();
});

async function storeAndHydrate(stored: string) {
  storage.set(COLOR_THEME_PERSISTENCE_KEY, stored);
  await useColorThemeStore.persist.rehydrate();
}

function openPicker() {
  render(<ColorThemeToggle />);
  fireEvent.click(screen.getByRole("button", { name: "Theme" }));
}

describe("ColorThemeToggle", () => {
  it("lets an open row editor of the Ideas page keep its draft while the focus is on it", () => {
    render(<ColorThemeToggle />);
    expect(screen.getByRole("button", { name: "Theme" })).toHaveAttribute("data-presentation-toggle");
  });

  it("offers only the visible themes, labelled Grid", () => {
    openPicker();
    const rows = screen.getAllByRole("button").filter((button) => button.hasAttribute("aria-pressed"));
    expect(rows.map((row) => row.textContent)).toEqual(["Grid"]);
    for (const hidden of [/Ink/, /Retro Mac/, /New Morphism/, /3D Clay/, /GridDO/]) {
      expect(screen.queryByRole("button", { name: hidden })).not.toBeInTheDocument();
    }
  });

  it("with a hidden theme stored, marks and focuses Grid, the applied theme", async () => {
    await storeAndHydrate("retro-mac");
    openPicker();
    const grid = screen.getByRole("button", { name: "Grid" });
    expect(grid).toHaveAttribute("aria-pressed", "true");
    await waitFor(() => expect(grid).toHaveFocus());
  });

  it("writes griddo when Grid is chosen on a device that stored a hidden theme", async () => {
    await storeAndHydrate("retro-mac");
    openPicker();
    fireEvent.click(screen.getByRole("button", { name: "Grid" }));
    expect(storage.get(COLOR_THEME_PERSISTENCE_KEY)).toBe("griddo");
    expect(useColorThemeStore.getState().colorTheme).toBe("griddo");
    expect(screen.queryByRole("button", { name: "Grid" })).not.toBeInTheDocument();
  });
});
