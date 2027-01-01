import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ColorThemeProvider } from "@/components/layout/color-theme-provider";
import { ThemeEntry } from "@/components/layout/theme-window";
import { RailProvider } from "@/hooks/use-rail-focus";
import { COLOR_THEME_PERSISTENCE_KEY, type ColorThemeId } from "@/lib/color-themes";
import { isLayerDrawn } from "@/lib/dialog-layer";
import { closeRailLayers, openLauncher } from "@/lib/launcher-open";
import { useColorThemeStore } from "@/stores/color-theme-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";

// The list grows with each skin phase: the store and the window read the same one here.
const list = vi.hoisted(() => ({ visible: ["griddo"] as string[] }));
vi.mock("@/lib/color-themes", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/color-themes")>();
  return {
    ...real,
    get VISIBLE_COLOR_THEMES() {
      return list.visible;
    },
    resolveAppliedColorTheme: (value: unknown) => real.resolveAppliedColorTheme(value, list.visible as ColorThemeId[]),
  };
});

const ONE = ["griddo"];
const TWO = ["griddo", "ink"];
const FIVE = ["griddo", "ink", "retro-mac", "neumorphism", "claymorphism"];

const stored = new Map<string, string>();
const storage = {
  getItem: (key: string) => stored.get(key) ?? null,
  setItem: (key: string, value: string) => void stored.set(key, value),
  removeItem: (key: string) => void stored.delete(key),
};
beforeAll(() => {
  vi.stubGlobal("localStorage", storage);
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
});
afterAll(() => vi.unstubAllGlobals());

beforeEach(() => {
  list.visible = ONE;
  useLocaleStore.setState({ language: "ko" });
  useColorThemeStore.setState({ colorTheme: "griddo" });
  stored.clear();
});
afterEach(() => {
  cleanup();
  useQuickCaptureStore.getState().closeAll();
  vi.restoreAllMocks();
});

const rail = (page: string) => (
  <ColorThemeProvider>
    <RailProvider value={{ stop: "theme", page, tellChange: () => undefined }}>
      <ThemeEntry />
    </RailProvider>
  </ColorThemeProvider>
);
const entry = () => document.querySelector<HTMLElement>('[data-sidebar-key="theme"]')!;
const dialog = () => screen.queryByRole("dialog");
const choice = (name: string) => screen.getByRole("radio", { name });

async function open(visible = ONE, saved?: string) {
  list.visible = visible;
  if (saved !== undefined) {
    stored.set(COLOR_THEME_PERSISTENCE_KEY, saved);
    await useColorThemeStore.persist.rehydrate();
  }
  const view = render(rail("/"));
  entry().focus();
  fireEvent.click(entry());
  await waitFor(() => expect(screen.getByRole("radio", { checked: true })).toHaveFocus());
  return view;
}

describe("the theme window", () => {
  it.each([[1, ONE], [2, TWO], [5, FIVE]])("has one preview for each of %i visible themes, in their order, and no mode", async (_count, visible) => {
    await open(visible);
    expect(dialog()).toHaveAttribute("data-kind", "theme");
    expect(dialog()).toHaveAccessibleName("테마");
    const names = ["Grid", "Ink", "Retro Mac", "New Morphism", "3D Clay"].slice(0, visible.length);
    expect(screen.getAllByRole("radio").map((radio) => radio.getAttribute("aria-label") ?? within(radio).getByText((_, node) => node?.getAttribute("data-slot") === "theme-name").firstChild?.textContent)).toEqual(names);
    expect(choice("Grid")).toBeChecked();
    expect(document.querySelectorAll('[data-slot="theme-name"] [data-part="tag"]')).toHaveLength(1);
    expect(choice("Grid").querySelector('[data-part="tag"]')).toHaveTextContent("사용 중");
    for (const mode of [/밝게/, /어둡게/, /시스템/]) expect(screen.queryByText(mode)).toBeNull();
  });

  it("shows the picture of the device's language, and speaks it", async () => {
    await open();
    const picture = () => choice("Grid").querySelector("img")?.getAttribute("src");
    expect(picture()).toMatch(/\/theme-previews\/griddo-ko\.webp$/);
    act(() => useLocaleStore.setState({ language: "en" }));
    expect(picture()).toMatch(/\/theme-previews\/griddo-en\.webp$/);
    expect(dialog()).toHaveAccessibleName("Appearance");
    expect(choice("Grid").querySelector('[data-part="tag"]')).toHaveTextContent("In use");
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });

  it("loads no picture before it opens", () => {
    render(rail("/"));
    expect(document.querySelector("img")).toBeNull();
  });

  it("leaves the ground and the name when a picture does not load, and tries the other language's", async () => {
    await open();
    fireEvent.error(choice("Grid").querySelector("img")!);
    expect(choice("Grid").querySelector("img")).toBeNull();
    expect(choice("Grid").querySelector('[data-slot="theme-preview"]')).toBeInTheDocument();
    act(() => useLocaleStore.setState({ language: "en" }));
    expect(choice("Grid").querySelector("img")).not.toBeNull();
  });

  it("moves the focus by the arrows, a row of three at a time up and down, stops at the ends, and chooses nothing", async () => {
    await open(FIVE);
    const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
    const walk: [string, string][] = [
      ["ArrowLeft", "Grid"], ["ArrowUp", "Grid"], ["ArrowRight", "Ink"], ["ArrowDown", "3D Clay"], ["ArrowRight", "3D Clay"],
      ["ArrowDown", "3D Clay"], ["ArrowUp", "Ink"], ["ArrowRight", "Retro Mac"], ["ArrowDown", "Retro Mac"], ["ArrowRight", "New Morphism"],
    ];
    for (const [key, name] of walk) {
      press(key);
      expect(choice(name)).toHaveFocus();
    }
    expect(screen.getAllByRole("radio").filter((radio) => radio.tabIndex === 0)).toEqual([choice("New Morphism")]);
    expect(choice("Grid")).toBeChecked();
    expect(stored.size).toBe(0);
  });

  it("leaves an arrow with a modifier to the browser", async () => {
    await open(TWO);
    fireEvent.keyDown(choice("Grid"), { key: "ArrowRight", metaKey: true });
    expect(choice("Grid")).toHaveFocus();
  });

  it("changes the whole page at a choice, stores it, and stays open", async () => {
    await open(TWO);
    fireEvent.click(choice("Ink"));
    expect(document.documentElement.dataset.colorTheme).toBe("ink");
    expect(stored.get(COLOR_THEME_PERSISTENCE_KEY)).toBe("ink");
    expect(choice("Ink")).toBeChecked();
    expect(choice("Grid")).not.toBeChecked();
    expect(dialog()).toBeInTheDocument();
  });

  it("starts on the theme in use", async () => {
    await open(FIVE, "retro-mac");
    expect(choice("Retro Mac")).toHaveFocus();
  });

  it("shows Grid in use for a stored hidden theme and keeps that one when it only opens and closes", async () => {
    await open(ONE, "ink");
    expect(choice("Grid")).toBeChecked();
    fireEvent.keyDown(choice("Grid"), { key: "ArrowRight" });
    fireEvent.keyDown(choice("Grid"), { key: "Escape" });
    expect(dialog()).toBeNull();
    expect(stored.get(COLOR_THEME_PERSISTENCE_KEY)).toBe("ink");
  });

  it("chooses nothing while it fades out", async () => {
    const real = window.getComputedStyle.bind(window);
    // As in the app, where the closing window stays for its motion; jsdom knows none.
    vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudo) => {
      const style = real(element, pseudo);
      const state = (element as HTMLElement).dataset?.state;
      return new Proxy(style, { get: (of, key) => (key === "animationName" ? (state === "closed" ? "out" : "in") : typeof Reflect.get(of, key) === "function" ? Reflect.get(of, key).bind(of) : Reflect.get(of, key)) });
    });
    await open(ONE, "ink");
    fireEvent.keyDown(choice("Grid"), { key: "Escape" });
    const closing = document.querySelector('[data-kind="theme"][data-state="closed"] [role="radio"]');
    expect(closing).not.toBeNull();
    fireEvent.click(closing!);
    expect(stored.get(COLOR_THEME_PERSISTENCE_KEY)).toBe("ink");
  });

  it("writes Grid for a stored hidden theme when the one in use is chosen", async () => {
    await open(ONE, "ink");
    fireEvent.click(choice("Grid"));
    expect(stored.get(COLOR_THEME_PERSISTENCE_KEY)).toBe("griddo");
  });

  it("changes the page though the device cannot store it", async () => {
    await open(TWO);
    vi.spyOn(storage, "setItem").mockImplementation(() => {
      throw new Error("full");
    });
    fireEvent.click(choice("Ink"));
    expect(document.documentElement.dataset.colorTheme).toBe("ink");
    expect(choice("Ink")).toBeChecked();
  });

  it.each(["Escape", "×"])("closes by %s and gives the focus back to its entry", async (way) => {
    await open();
    if (way === "×") fireEvent.click(screen.getByRole("button", { name: "닫기" }));
    else fireEvent.keyDown(document.activeElement!, { key: way });
    expect(dialog()).toBeNull();
    await waitFor(() => expect(entry()).toHaveFocus());
  });

  it("closes at the first Esc though the balloon of × is open", async () => {
    await open();
    act(() => screen.getByRole("button", { name: "닫기" }).focus());
    await waitFor(() => expect(document.querySelector('[data-surface="balloon"]')).toHaveTextContent("닫기Esc"));
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(dialog()).toBeNull();
  });

  it("closes when the page beside the rail changes", async () => {
    const { rerender } = await open();
    rerender(rail("/trash"));
    expect(dialog()).toBeNull();
  });

  it.each(["Enter", "Escape"])("lets a held %s act once", async (key) => {
    await open(ONE);
    const heard = vi.fn();
    document.addEventListener("keydown", heard);
    fireEvent.keyDown(screen.getByRole("button", { name: "닫기" }), { key });
    heard.mockClear();
    const repeat = new KeyboardEvent("keydown", { key, repeat: true, bubbles: true, cancelable: true });
    act(() => void document.body.dispatchEvent(repeat));
    document.removeEventListener("keydown", heard);
    expect(heard).not.toHaveBeenCalled();
    expect(repeat.defaultPrevented).toBe(true);
    fireEvent.keyUp(document.body, { key });
  });

  // Each at a place of its own: the guard of the one before still waits there for a third press.
  it.each([["the entry", 10], ["×", 300], ["the page outside", 600]] as const)("lets the second press of a double click on %s reach nothing", async (what, at) => {
    await open();
    if (what === "the page outside") {
      // Radix hears presses outside from the next task on.
      await act(() => new Promise((done) => setTimeout(done, 10)));
      fireEvent(document.body, new MouseEvent("pointerdown", { bubbles: true, clientX: at, clientY: at }));
      expect(dialog()).toBeNull();
    } else fireEvent.click(what === "×" ? screen.getByRole("button", { name: "닫기" }) : entry(), { detail: 1, clientX: at, clientY: at });
    const heard = vi.fn();
    document.body.addEventListener("pointerdown", heard);
    document.body.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, clientX: at + 1, clientY: at }));
    document.body.removeEventListener("pointerdown", heard);
    expect(heard).not.toHaveBeenCalled();
    fireEvent.click(document.body, { detail: 2 });
  });

  it("keeps a draft of the Ideas page: the entry and the window are presentation toggles", async () => {
    await open();
    expect(entry()).toHaveAttribute("data-presentation-toggle");
    expect(dialog()).toHaveAttribute("data-presentation-toggle");
  });

  it("is a layer that Cmd+K does not open the launcher over, and that a typed time sees", async () => {
    await open();
    openLauncher();
    expect(useQuickCaptureStore.getState().activeOverlay).toBeNull();
    expect(isLayerDrawn()).toBe(true);
  });

  it("closes before a toast opens something", async () => {
    await open();
    await act(() => closeRailLayers());
    expect(dialog()).toBeNull();
  });
});
