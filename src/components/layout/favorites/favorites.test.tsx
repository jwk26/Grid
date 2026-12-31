import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SidebarRail } from "@/components/layout/sidebar-rail";
import { baseEntities } from "@/lib/db/boundary-cases";
import { isDialogLayerOpen, isLayerDrawn } from "@/lib/dialog-layer";
import { closeRailLayers, openLauncher, passLauncherOpener } from "@/lib/launcher-open";
import { useLocaleStore } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import type { Node } from "@/types";

// The Favorites on the real rail, with the real balloon and popover (Phase 70, Task 327).

vi.mock("@/components/layout/account-button", () => ({ AccountButton: () => null }));
vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
Element.prototype.scrollIntoView ??= () => undefined;

const node = (id: string, more: Partial<Node> = {}): Node => ({ ...baseEntities.node, id, title: `P ${id}`, icon: "Star", parentId: null, deletedAt: null, archivedAt: null, ...more });
const some = (count: number) => Array.from({ length: count }, (_, index) => node(`f${index}`));

const onNavigate = vi.fn();
type Shown = { favorites: readonly Node[] | null; pathname?: string; above?: string[] };
const Rail = ({ favorites, pathname = "/", above = [] }: Shown) => (
  <SidebarRail
    favorites={favorites}
    globalUrgency={null}
    idsAbove={new Set(above)}
    onNavigate={onNavigate}
    pageHrefs={{ inbox: "/grid/inbox", archive: "/grid/archive" }}
    pathname={pathname}
    scratchCount={0}
    sessionVariant="guest"
  />
);

const setHeight = (height: number) =>
  act(() => {
    vi.stubGlobal("innerHeight", height);
    window.dispatchEvent(new Event("resize"));
  });
const entries = (key: string) => [...document.querySelectorAll<HTMLElement>(`[data-sidebar-key="${key}"]`)];
const names = (key: string) => entries(key).map((entry) => entry.getAttribute("aria-label"));
const drawer = () => screen.queryByRole("dialog");
const rows = () => [...document.querySelectorAll<HTMLElement>('[data-slot="sidebar-drawer-row"]')];
const openDrawer = () => {
  act(() => entries("drawer")[0].focus());
  fireEvent.click(entries("drawer")[0]);
};
/** One Tab stop, and which. */
const stopsIn = (all: HTMLElement[]) => all.filter((entry) => entry.tabIndex === 0);

beforeEach(() => {
  vi.stubGlobal("innerHeight", 960);
  useLocaleStore.setState({ language: "ko" });
  useQuickCaptureStore.setState({ activeOverlay: null });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("what shows", () => {
  it.each([
    // count, then shown, slots and the drawer's number at 960 and at 640
    [0, 0, 2, null, 0, 2, null],
    [1, 1, 2, null, 1, 2, null],
    [2, 2, 2, null, 2, 2, null],
    [3, 3, 2, null, 3, 1, null],
    [4, 4, 1, null, 4, 0, null],
    [5, 5, 0, null, 4, 0, "+1"],
    [6, 5, 0, "+1", 4, 0, "+2"],
    [7, 5, 0, "+2", 4, 0, "+3"],
    [12, 5, 0, "+7", 4, 0, "+8"],
  ])("is right for %i Favorites at both heights", (count, shown, slots, more, lowShown, lowSlots, lowMore) => {
    render(<Rail favorites={some(count)} />);
    const now = () => [entries("favorite").length, entries("slot").length, entries("drawer")[0]?.textContent ?? null];
    expect(now()).toEqual([shown, slots, more]);
    expect(names("favorite")).toEqual(some(shown).map(({ title }) => title));
    setHeight(640);
    expect(now()).toEqual([lowShown, lowSlots, lowMore]);
    setHeight(700);
    expect(now()).toEqual([shown, slots, more]);
  });

  it("is no slot until the Favorites are read", () => {
    render(<Rail favorites={null} />);
    expect([...entries("favorite"), ...entries("slot"), ...entries("drawer")]).toEqual([]);
  });

  it.each([
    ["ko", "자주 여는 프로젝트는 즐겨찾기에 고정해 두세요", "즐겨찾기 2개 더 보기"],
    ["en", "Pin the projects you open often to your favorites", "More favorites, 2"],
  ] as const)("speaks the device's language: %s", (language, slot, more) => {
    useLocaleStore.setState({ language });
    const { rerender } = render(<Rail favorites={some(4)} />);
    expect(names("slot")).toEqual([slot]);
    rerender(<Rail favorites={some(7)} />);
    expect(names("drawer")).toEqual([more]);
    openDrawer();
    expect(drawer()).toHaveAccessibleName(more);
  });

  it("follows a project's name, icon and colour, on the rail and in the open drawer", () => {
    const { rerender } = render(<Rail favorites={some(6)} />);
    openDrawer();
    const looks = () => [entries("favorite")[0], rows()[0]].map((entry) => [entry.getAttribute("aria-label") ?? entry.textContent, entry.querySelector("svg")!.outerHTML]);
    const before = looks();
    const changed = some(6).map((one) => ({ ...one, title: `New ${one.id}`, icon: "Rocket", color: "hsl(0, 60%, 45%)" }));
    rerender(<Rail favorites={changed} />);
    const after = looks();
    expect(after.map(([name]) => name)).toEqual(["New f0", "New f5"]);
    after.forEach(([, drawing], index) => expect(drawing).not.toBe(before[index][1]));
  });

  it("shows a whole title in the balloon", async () => {
    const title = "가".repeat(100);
    render(<Rail favorites={[node("f0", { title })]} />);
    fireEvent.pointerMove(entries("favorite")[0], { pointerType: "mouse" });
    await waitFor(() => expect(screen.getByRole("tooltip")).toHaveTextContent(title));
  });
});

describe("the current place", () => {
  it("is the Favorite whose Grid is in view, and Tab enters there", () => {
    render(<Rail favorites={some(3)} pathname="/grid/f1" />);
    expect(document.querySelectorAll("[aria-current]")).toHaveLength(1);
    expect(entries("favorite")[1]).toHaveAttribute("aria-current", "page");
    expect(stopsIn(within(screen.getByRole("toolbar")).getAllByRole("button"))).toEqual([entries("favorite")[1]]);
  });

  it("has a lighter mark on every Favorite above it, not on the page's own", () => {
    render(<Rail above={["f0", "f2", "f5", "none"]} favorites={some(7)} pathname="/grid/f1" />);
    expect(entries("favorite").map((entry) => entry.hasAttribute("data-inside"))).toEqual([true, false, true, false, false]);
    openDrawer();
    expect(rows().map((row) => row.hasAttribute("data-inside"))).toEqual([true, false]);
  });

  it("shows nothing on a closed drawer that holds it; opened, its row is marked and has the focus", async () => {
    render(<Rail favorites={some(8)} pathname="/grid/f6" />);
    expect(document.querySelector("[aria-current]")).toBeNull();
    expect(entries("home")[0]).toHaveAttribute("tabindex", "0");
    openDrawer();
    expect(rows().map((row) => row.getAttribute("aria-current"))).toEqual([null, "page", null]);
    await waitFor(() => expect(rows()[1]).toHaveFocus());
    expect(stopsIn(rows())).toEqual([rows()[1]]);
  });
});

describe("a Favorite", () => {
  it("opens its Grid by a click", () => {
    render(<Rail favorites={some(2)} />);
    fireEvent.click(entries("favorite")[1]);
    expect(onNavigate.mock.calls).toEqual([["/grid/f1"]]);
  });

  it("opens no menu yet, the browser's neither", () => {
    render(<Rail favorites={some(6)} />);
    expect(fireEvent.contextMenu(entries("favorite")[0])).toBe(false);
    openDrawer();
    expect(fireEvent.contextMenu(rows()[0])).toBe(false);
    expect(screen.queryByRole("menu")).toBeNull();
  });
});

describe("the drawer", () => {
  it("walks by the arrows, one stop, from its first row", async () => {
    render(<Rail favorites={some(7)} />);
    openDrawer();
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    fireEvent.keyDown(rows()[0], { key: "ArrowDown" });
    expect(rows()[1]).toHaveFocus();
    fireEvent.keyDown(rows()[1], { key: "ArrowDown" });
    expect(rows()[1]).toHaveFocus();
    expect(stopsIn(rows())).toEqual([rows()[1]]);
  });

  it("closes by a second press on its button", async () => {
    render(<Rail favorites={some(7)} />);
    openDrawer();
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    fireEvent.pointerDown(entries("drawer")[0]);
    fireEvent.click(entries("drawer")[0]);
    await waitFor(() => expect(drawer()).toBeNull());
    expect(entries("drawer")[0]).toHaveAttribute("aria-expanded", "false");
  });

  it("goes to a row's Grid once it is closed, with the focus on its button by then", async () => {
    render(<Rail favorites={some(7)} />);
    openDrawer();
    onNavigate.mockImplementation(() => expect(entries("drawer")[0]).toHaveFocus());
    fireEvent.click(rows()[1]);
    expect(onNavigate.mock.calls).toEqual([["/grid/f6"]]);
    await waitFor(() => expect(drawer()).toBeNull());
  });

  it("runs a row once for a held Enter", async () => {
    render(<Rail favorites={some(7)} />);
    openDrawer();
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    fireEvent.keyDown(rows()[0], { key: "Enter" });
    fireEvent.click(rows()[0]);
    expect(fireEvent.keyDown(document.activeElement!, { key: "Enter", repeat: true })).toBe(false);
    fireEvent.keyUp(document.activeElement!, { key: "Enter" });
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("is a layer for Esc, for the path and for a typed time while it is open", async () => {
    render(<Rail favorites={some(7)} />);
    expect([isDialogLayerOpen(), isLayerDrawn()]).toEqual([false, false]);
    openDrawer();
    expect([isDialogLayerOpen(), isLayerDrawn()]).toEqual([true, true]);
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(drawer()).toBeNull());
    await waitFor(() => expect(entries("drawer")[0]).toHaveFocus());
  });

  it("closes by a press outside and gives the focus back, unless something else has it", async () => {
    render(<><Rail favorites={some(7)} /><input aria-label="field" /></>);
    openDrawer();
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    fireEvent.pointerDown(document.body);
    fireEvent.click(document.body);
    await waitFor(() => expect(drawer()).toBeNull());
    await waitFor(() => expect(entries("drawer")[0]).toHaveFocus());
    openDrawer();
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    act(() => screen.getByLabelText("field").focus());
    await waitFor(() => expect(drawer()).toBeNull());
    await act(() => new Promise((done) => setTimeout(done, 20)));
    expect(screen.getByLabelText("field")).toHaveFocus();
  });

  it("closes before the launcher, which gives the focus back to its button", async () => {
    render(<Rail favorites={some(7)} />);
    openDrawer();
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    act(() => openLauncher());
    await waitFor(() => expect(useQuickCaptureStore.getState().activeOverlay).toBe("launcher"));
    expect(drawer()).toBeNull();
    expect(useQuickCaptureStore.getState().launcher.opener).toBe(entries("drawer")[0]);
  });

  it("keeps the focus from an editor that saves late, and goes before what a toast opens", async () => {
    render(<><Rail favorites={some(7)} /><button type="button">edit</button></>);
    expect(passLauncherOpener(screen.getByText("edit"))).toBe(false);
    openDrawer();
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    expect(passLauncherOpener(screen.getByText("edit"))).toBe(true);
    await act(() => closeRailLayers());
    expect(drawer()).toBeNull();
    expect(entries("drawer")[0]).toHaveFocus();
    expect(passLauncherOpener(screen.getByText("edit"))).toBe(false);
  });

  it("runs no row while it fades out", async () => {
    // jsdom has no motion, and Radix keeps a layer for as long as its animation changes.
    const real = window.getComputedStyle;
    const style = vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudo) =>
      new Proxy(real(element, pseudo), {
        get: (of, name) => (name === "animationName" ? (element.getAttribute("data-state") ?? "none") : name === "display" ? "block" : Reflect.get(of, name, of)),
      }),
    );
    render(<Rail favorites={some(7)} />);
    openDrawer();
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    fireEvent.keyDown(rows()[0], { key: "Escape" });
    expect(rows()).toHaveLength(2);
    fireEvent.click(rows()[0]);
    expect(onNavigate).not.toHaveBeenCalled();
    style.mockRestore();
  });

  it("closes with the page", async () => {
    const { rerender } = render(<Rail favorites={some(7)} />);
    openDrawer();
    rerender(<Rail favorites={some(7)} pathname="/trash" />);
    await waitFor(() => expect(drawer()).toBeNull());
  });

  it("passes the focus on in it as rows go, and to the last Favorite shown with its last one", async () => {
    const all = some(7);
    const { rerender } = render(<Rail favorites={all} />);
    openDrawer();
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    rerender(<Rail favorites={all.filter(({ id }) => id !== "f5")} />);
    expect(rows().map((row) => row.textContent)).toEqual(["P f6"]);
    expect(rows()[0]).toHaveFocus();
    rerender(<Rail favorites={all.slice(0, 5)} />);
    expect(drawer()).toBeNull();
    expect(entries("favorite")[4]).toHaveFocus();
    await act(() => new Promise((done) => setTimeout(done, 20)));
    expect(entries("favorite")[4]).toHaveFocus();
    // It does not come back open.
    rerender(<Rail favorites={all} />);
    expect(drawer()).toBeNull();
  });

  it("goes the same way when a higher window has room for all", async () => {
    vi.stubGlobal("innerHeight", 640);
    render(<Rail favorites={some(5)} />);
    openDrawer();
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    setHeight(960);
    expect(drawer()).toBeNull();
    expect(entries("favorite")[4]).toHaveFocus();
  });

  it("leaves the focus alone when its last row goes with the page, or while a field has it", async () => {
    const { rerender } = render(<Rail favorites={some(6)} />);
    openDrawer();
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    rerender(<Rail favorites={some(5)} pathname="/trash" />);
    expect(document.body).toHaveFocus();
    cleanup();
    // Taken in the same moment.
    const Screen = () => <button ref={(element) => element?.focus()} type="button">Go to Home</button>;
    const page = (count: number) => <>{count === 5 && <Screen />}<Rail favorites={some(count)} /></>;
    const again = render(page(6));
    openDrawer();
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    again.rerender(page(5));
    expect(screen.getByRole("button", { name: "Go to Home" })).toHaveFocus();
  });
});

describe("the focus on a Favorite that goes", () => {
  it.each([
    [5, "slot", 0],
    [6, "favorite", 4],
    [7, "favorite", 4],
  ])("stays in its place: the fifth of %i", (count, key, index) => {
    const all = some(count);
    const { rerender } = render(<Rail favorites={all} />);
    act(() => entries("favorite")[4].focus());
    rerender(<Rail favorites={all.filter(({ id }) => id !== "f4")} />);
    expect(entries(key)[index]).toHaveFocus();
  });

  it("goes to the drawer's button when a lower window takes its place", () => {
    render(<Rail favorites={some(5)} />);
    act(() => entries("favorite")[4].focus());
    setHeight(640);
    expect(entries("drawer")[0]).toHaveFocus();
  });
});
