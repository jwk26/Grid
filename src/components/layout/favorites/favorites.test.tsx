import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useLayoutEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SidebarRail } from "@/components/layout/sidebar-rail";
import { baseEntities } from "@/lib/db/boundary-cases";
import { isDialogLayerOpen, isLayerDrawn } from "@/lib/dialog-layer";
import { enterGrid, forgetGridEntry } from "@/lib/grid-stop";
import { closeRailLayers, openLauncher, passLauncherOpener } from "@/lib/launcher-open";
import { focusRailStop } from "@/lib/rail-stop";
import { useLocaleStore } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import type { Node } from "@/types";

// The Favorites on the real rail, with the real balloon and popover (Phase 70, Task 327).

vi.mock("@/components/layout/account-button", () => ({ AccountButton: () => null }));
/** What the account holds, for the chooser, and the writes that the rail sent. */
const world = vi.hoisted(() => ({ nodes: [] as unknown[], tell: null as (() => void) | null, setFavorite: vi.fn() }));
vi.mock("@/lib/db/datastore", () => {
  const store = { getAllActiveNodes: async () => world.nodes, getAllActiveBits: async () => [], setFavorite: world.setFavorite };
  return {
    getDataStore: async () => store,
    liveRead: (read: (from: object) => Promise<unknown>) => ({
      subscribe: ({ next }: { next: (rows: unknown) => void }) => {
        world.tell = () => void read(store).then(next);
        world.tell();
        return { unsubscribe: () => (world.tell = null) };
      },
    }),
  };
});
vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
Element.prototype.scrollIntoView ??= () => undefined;

const node = (id: string, more: Partial<Node> = {}): Node => ({ ...baseEntities.node, id, title: `P ${id}`, icon: "Star", parentId: null, deletedAt: null, archivedAt: null, favoriteOrder: null, ...more });
const some = (count: number) => Array.from({ length: count }, (_, index) => node(`f${index}`, { favoriteOrder: index }));

const onNavigate = vi.fn();
const onSend = vi.fn();
type Shown = { favorites: readonly Node[] | null; pathname?: string; above?: string[] };
const Rail = ({ favorites, pathname = "/", above = [] }: Shown) => (
  <SidebarRail
    favorites={favorites}
    globalUrgency={null}
    idsAbove={new Set(above)}
    onNavigate={onNavigate}
    onSend={onSend}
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

/** jsdom has no motion, and Radix keeps a layer for as long as its animation changes. */
function withMotion() {
  const real = window.getComputedStyle;
  return vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudo) =>
    new Proxy(real(element, pseudo), {
      get: (of, name) => (name === "animationName" ? (element.getAttribute("data-state") ?? "none") : name === "display" ? "block" : Reflect.get(of, name, of)),
    }),
  );
}

beforeEach(() => {
  vi.stubGlobal("innerHeight", 960);
  useLocaleStore.setState({ language: "ko" });
  useQuickCaptureStore.setState({ activeOverlay: null, createDialog: null });
  world.nodes = [];
  world.setFavorite.mockResolvedValue(undefined);
});
afterEach(async () => {
  // The end of a pressed menu key, until which the browser's own menu is refused.
  await new Promise((done) => setTimeout(done));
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
    const now = () => [entries("favorite").length, entries("slot").length, entries("drawer")[0]?.getAttribute("aria-label")?.replace(/\D*(\d+).*/, "+$1") ?? null];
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
    onNavigate.mockImplementationOnce(() => expect(entries("drawer")[0]).toHaveFocus());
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
    const style = withMotion();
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

  it("leaves the focus to a Grid on its way when its last row goes", async () => {
    const { rerender } = render(<Rail favorites={some(6)} />);
    openDrawer();
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    enterGrid("f5", null);
    rerender(<Rail favorites={some(5)} />);
    await tick();
    expect(document.body).toHaveFocus();
    forgetGridEntry();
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

  it("is given back to what stands in its place by a window that closes as it goes", async () => {
    const Closing = () => {
      useLayoutEffect(() => focusRailStop("favorite:f1"), []);
      return null;
    };
    const { rerender } = render(<Rail favorites={some(4)} />);
    act(() => entries("favorite")[1].focus());
    act(() => entries("favorite")[1].blur());
    rerender(<><Rail favorites={some(4).filter(({ id }) => id !== "f1")} /><Closing /></>);
    await waitFor(() => expect(entries("favorite")[1]).toHaveFocus());
    expect(entries("favorite")[1]).toHaveAttribute("aria-label", "P f2");
  });

  it("goes to the drawer's button when a lower window takes its place", () => {
    render(<Rail favorites={some(5)} />);
    act(() => entries("favorite")[4].focus());
    setHeight(640);
    expect(entries("drawer")[0]).toHaveFocus();
  });
});

const tick = (ms = 20) => act(() => new Promise((done) => setTimeout(done, ms)));
const menu = () => screen.queryByRole("menu");
const menuRows = () => within(menu()!).getAllByRole("menuitem").map((row) => row.textContent);
const rightClick = (entry: HTMLElement) => {
  fireEvent.pointerDown(entry, { button: 2, pointerType: "mouse" });
  fireEvent.contextMenu(entry);
};
const byKey = (entry: HTMLElement) => {
  act(() => entry.focus());
  fireEvent.keyDown(entry, { key: "F10", shiftKey: true });
  fireEvent.keyUp(window);
};
const choose = async (name: string) => {
  fireEvent.click(within(menu()!).getByRole("menuitem", { name: new RegExp(`^${name}`) }));
  await tick();
};
const edited = () => useQuickCaptureStore.getState().createDialog as { edit?: Node; railStop?: string } | null;

describe("a Favorite's menu", () => {
  it.each([
    ["ko", ["열기↵", "수정", "즐겨찾기에서 제거", "아카이브로 이동", "휴지통으로 이동"]],
    ["en", ["Open↵", "Edit", "Remove from favorites", "Move to Archive", "Move to Trash"]],
  ] as const)("has the project's rows without the key of Trash, on the rail and in the drawer: %s", async (language, expected) => {
    useLocaleStore.setState({ language });
    render(<Rail favorites={some(7)} />);
    rightClick(entries("favorite")[0]);
    expect(menuRows()).toEqual(expected);
    fireEvent.keyDown(menu()!, { key: "Escape" });
    await tick();
    expect(entries("favorite")[0]).toHaveFocus();
    openDrawer();
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    for (const open of [rightClick, byKey]) {
      open(rows()[1]);
      expect(menuRows()).toEqual(expected);
      expect(rows()[1]).toHaveAttribute("data-hot");
      fireEvent.keyDown(menu()!, { key: "Escape" });
      // Held, it closes nothing more.
      fireEvent.keyDown(document.activeElement!, { key: "Escape", repeat: true });
      fireEvent.keyUp(window, { key: "Escape" });
      await tick();
      expect(menu()).toBeNull();
      expect(drawer()).not.toBeNull();
      expect(rows()[1]).toHaveFocus();
    }
  });

  it("does not open by key under another layer", () => {
    render(<><Rail favorites={some(7)} /><div role="dialog" /></>);
    byKey(entries("favorite")[0]);
    expect(menu()).toBeNull();
  });

  it("is the one way to send it: Delete and Backspace do nothing", () => {
    render(<Rail favorites={some(7)} />);
    openDrawer();
    for (const entry of [entries("favorite")[0], rows()[0]]) for (const key of ["Delete", "Backspace"]) fireEvent.keyDown(entry, { key });
    expect([onSend, world.setFavorite, onNavigate].map((one) => one.mock.calls)).toEqual([[], [], []]);
  });

  it("opens, and edits with itself to come back to", async () => {
    render(<Rail favorites={some(7)} />);
    rightClick(entries("favorite")[1]);
    await choose("열기");
    expect(onNavigate.mock.calls).toEqual([["/grid/f1"]]);
    byKey(entries("favorite")[1]);
    await choose("수정");
    expect(edited()).toMatchObject({ edit: { kind: "node", id: "f1" }, railStop: "favorite:f1" });
  });

  it("opens and edits from a row once the drawer is closed, whose button is come back to", async () => {
    render(<Rail favorites={some(7)} />);
    openDrawer();
    rightClick(rows()[1]);
    await choose("열기");
    expect(onNavigate.mock.calls).toEqual([["/grid/f6"]]);
    expect(drawer()).toBeNull();
    openDrawer();
    rightClick(rows()[0]);
    await choose("수정");
    expect(edited()).toMatchObject({ edit: { id: "f5" }, railStop: "drawer" });
    expect(drawer()).toBeNull();
  });

  it("removes it once the menu has closed, and what stands in its place has the focus", async () => {
    const all = some(7);
    let draw: (favorites: Node[]) => void = () => {};
    world.setFavorite.mockImplementation(async (id: string) => draw(all.filter((one) => one.id !== id)));
    const view = render(<Rail favorites={all} />);
    draw = (favorites) => act(() => view.rerender(<Rail favorites={favorites} />));
    rightClick(entries("favorite")[1]);
    await choose("즐겨찾기에서 제거");
    expect(world.setFavorite.mock.calls).toEqual([["f1", null]]);
    expect(entries("favorite")[1]).toHaveAttribute("aria-label", "P f2");
    expect(entries("favorite")[1]).toHaveFocus();
    draw(all);
    openDrawer();
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    byKey(rows()[0]);
    await choose("즐겨찾기에서 제거");
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toHaveFocus();
  });

  it.each([
    ["아카이브로 이동", "archive"],
    ["휴지통으로 이동", "trash"],
  ])("%s says whether its page is on screen, or one under it", async (row, action) => {
    const { rerender } = render(<Rail above={["f0", "f6"]} favorites={some(7)} pathname="/grid/f1" />);
    for (const at of [0, 1, 2]) {
      rightClick(entries("favorite")[at]);
      await choose(row);
    }
    expect(onSend.mock.calls.map(([sent, { id }, isOnScreen]) => [sent, id, isOnScreen])).toEqual([[action, "f0", true], [action, "f1", true], [action, "f2", false]]);
    // The drawer stays for a page that stays, and goes with one that is left.
    openDrawer();
    rightClick(rows()[0]);
    await choose(row);
    expect(drawer()).not.toBeNull();
    rightClick(rows()[1]);
    await choose(row);
    expect(drawer()).toBeNull();
    expect(onSend.mock.calls.slice(3).map(([, { id }, isOnScreen]) => [id, isOnScreen])).toEqual([["f5", false], ["f6", true]]);
    rerender(<Rail favorites={some(7)} />);
  });

  it.each(["pointer", "key"])("goes with a Favorite that goes under it, and the next has the focus: %s", async (way) => {
    const all = some(7);
    const { rerender } = render(<><Rail favorites={all} /><button data-grid-stop="x" tabIndex={0} type="button" /></>);
    const without = (...ids: string[]) => rerender(<><Rail favorites={all.filter(({ id }) => !ids.includes(id))} /><button data-grid-stop="x" tabIndex={0} type="button" /></>);
    (way === "key" ? byKey : rightClick)(entries("favorite")[1]);
    expect(menu()).not.toBeNull();
    without("f1");
    await tick();
    expect(menu()).toBeNull();
    expect(entries("favorite")[1]).toHaveFocus();
    without();
    openDrawer();
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    (way === "key" ? byKey : rightClick)(rows()[0]);
    without("f5");
    await tick();
    expect(rows()[0]).toHaveFocus();
    (way === "key" ? byKey : rightClick)(rows()[0]);
    without("f5", "f6");
    await tick();
    expect(drawer()).toBeNull();
    expect(entries("favorite")[4]).toHaveFocus();
  });

  it("follows a project changed in another tab while it is open", async () => {
    const { rerender } = render(<Rail favorites={some(2)} />);
    rightClick(entries("favorite")[0]);
    rerender(<Rail favorites={[node("f0", { title: "새 이름", favoriteOrder: 0 }), node("f1", { favoriteOrder: 1 })]} />);
    await choose("수정");
    expect(edited()?.edit).toMatchObject({ id: "f0", title: "새 이름" });
  });

  it("closes with the page, the drawer under it too, and before the launcher", async () => {
    const { rerender } = render(<Rail favorites={some(7)} />);
    openDrawer();
    rightClick(rows()[0]);
    rerender(<Rail favorites={some(7)} pathname="/trash" />);
    await waitFor(() => expect([menu(), drawer()]).toEqual([null, null]));
    openDrawer();
    rightClick(rows()[0]);
    act(() => openLauncher());
    await waitFor(() => expect(useQuickCaptureStore.getState().activeOverlay).toBe("launcher"));
    expect([menu(), drawer()]).toEqual([null, null]);
  });
});

describe("the chooser of a dotted slot", () => {
  const field = () => screen.getByRole<HTMLInputElement>("combobox");
  const options = () => screen.queryAllByRole("option").map((row) => row.querySelector('[data-slot="row-name"]')?.textContent);
  const openChooser = async (at = 0) => {
    act(() => entries("slot")[at].focus());
    fireEvent.click(entries("slot")[at]);
    await tick();
  };
  beforeEach(() => {
    world.nodes = [node("camp", { title: "캠핑", x: 1 }), node("gear", { title: "장비", parentId: "camp", level: 1 }), node("read", { title: "읽기", x: 2 }), ...some(1)];
  });

  it.each([
    ["ko", "즐겨찾기에 추가할 프로젝트", "프로젝트 검색"],
    ["en", "Project to add to favorites", "Search projects"],
  ] as const)("opens by a press on it, named, with the focus in its field, and closes by a second: %s", async (language, name, search) => {
    useLocaleStore.setState({ language });
    render(<Rail favorites={some(1)} />);
    await openChooser();
    expect(drawer()).toHaveAccessibleName(name);
    expect(field()).toHaveAccessibleName(search);
    expect(field()).toHaveFocus();
    // Over the popover's own motion: jsdom reads no stylesheet, and without the slot it would fade out in a corner.
    expect(drawer()).toHaveClass("data-[state=closed]:animate-none!");
    expect(entries("slot").map((slot) => slot.getAttribute("aria-expanded"))).toEqual(["true", "false"]);
    fireEvent.pointerDown(entries("slot")[0]);
    fireEvent.click(entries("slot")[0]);
    await tick();
    expect(drawer()).toBeNull();
    expect(entries("slot")[0]).toHaveFocus();
  });

  it("lists what is no Favorite, and finds one inside another by typing", async () => {
    render(<Rail favorites={some(1)} />);
    await openChooser();
    expect(new Set(options())).toEqual(new Set(["캠핑", "장비", "읽기"]));
    fireEvent.change(field(), { target: { value: "장비" } });
    expect(options()).toEqual(["장비"]);
  });

  it.each([
    [[], "아직 프로젝트가 없어요"],
    [[0], "모든 프로젝트가 즐겨찾기에 있어요"],
  ])("says that there is nothing to choose: %j", async (favorites, sentence) => {
    world.nodes = some(favorites.length);
    render(<Rail favorites={some(favorites.length)} />);
    await openChooser();
    expect(within(drawer()!).getByRole("status")).toHaveTextContent(sentence);
    fireEvent.change(field(), { target: { value: "x" } });
    expect(within(drawer()!).getByRole("status")).toHaveTextContent(sentence);
  });

  it.each([
    // The Favorites there are, the slot pressed, and what has the focus then.
    [0, 0, "favorite", 0],
    [3, 0, "favorite", 3],
    [4, 0, "favorite", 4],
    [0, 1, "slot", 0],
  ])("adds at the last place shown: %i Favorites, slot %i", async (count, at, key, index) => {
    const { rerender } = render(<Rail favorites={some(count)} />);
    await openChooser(at);
    fireEvent.change(field(), { target: { value: "캠핑" } });
    fireEvent.keyDown(field(), { key: "Enter" });
    await tick();
    expect(world.setFavorite.mock.calls).toEqual([["camp", { lastOf: 5 }]]);
    expect(drawer()).toBeNull();
    rerender(<Rail favorites={[...some(count), node("camp", { favoriteOrder: count })]} />);
    expect(entries(key)[index]).toHaveFocus();
    // Refused, its place is a slot again.
    rerender(<Rail favorites={some(count)} />);
    expect(entries("slot")[at]).toHaveFocus();
  });

  it("has what it chose remembered by a launcher opened right after", async () => {
    world.setFavorite.mockImplementation(async () => view.rerender(<Rail favorites={[...some(1), node("camp", { favoriteOrder: 1 })]} />));
    const view = render(<Rail favorites={some(1)} />);
    await openChooser();
    fireEvent.change(field(), { target: { value: "캠핑" } });
    await act(async () => void fireEvent.keyDown(field(), { key: "Enter" }));
    act(() => openLauncher());
    await waitFor(() => expect(useQuickCaptureStore.getState().activeOverlay).toBe("launcher"));
    expect(useQuickCaptureStore.getState().launcher.opener).toBe(entries("favorite")[1]);
  });

  it("asks for the last of four places in a low window", async () => {
    vi.stubGlobal("innerHeight", 640);
    render(<Rail favorites={some(1)} />);
    await openChooser();
    fireEvent.click(screen.getAllByRole("option")[0]);
    await tick();
    expect(world.setFavorite.mock.calls[0][1]).toEqual({ lastOf: 4 });
  });

  it.each([["the other slot", 1], ["the same one again", 0]])("opens anew by a press on %s while it is still in the page", async (_name, at) => {
    const style = withMotion();
    render(<Rail favorites={some(1)} />);
    await openChooser();
    fireEvent.change(field(), { target: { value: "캠" } });
    if (at === 0) fireEvent.keyDown(field(), { key: "Escape" });
    fireEvent.pointerDown(entries("slot")[at], { clientX: 400 });
    act(() => entries("slot")[at].focus());
    fireEvent.click(entries("slot")[at]);
    await tick();
    expect(entries("slot")[at]).toHaveAttribute("aria-expanded", "true");
    expect(field()).toHaveValue("");
    expect(field()).toHaveFocus();
    style.mockRestore();
  });

  it("gives the focus to the slot it came to hang from", async () => {
    const { rerender } = render(<Rail favorites={some(3)} />);
    await openChooser();
    rerender(<Rail favorites={some(4)} />);
    fireEvent.keyDown(field(), { key: "Escape" });
    await tick();
    expect(entries("slot")[0]).toHaveFocus();
  });

  it("hangs from the next slot once another tab fills its own, and goes with the last one", async () => {
    const { rerender } = render(<Rail favorites={some(3)} />);
    await openChooser();
    fireEvent.change(field(), { target: { value: "캠" } });
    rerender(<Rail favorites={some(4)} />);
    expect(entries("slot")).toHaveLength(1);
    expect(entries("slot")[0]).toHaveAttribute("aria-expanded", "true");
    expect(field()).toHaveValue("캠");
    expect(field()).toHaveFocus();
    rerender(<Rail favorites={some(5)} />);
    await tick();
    expect(drawer()).toBeNull();
    await waitFor(() => expect(entries("favorite").some((entry) => entry === document.activeElement)).toBe(true));
    rerender(<Rail favorites={some(3)} />);
    expect(drawer()).toBeNull();
  });

  it("ends an open syllable with Esc, and closes with the next", async () => {
    render(<Rail favorites={some(1)} />);
    await openChooser();
    fireEvent.keyDown(field(), { key: "Escape", isComposing: true });
    await tick();
    expect(drawer()).not.toBeNull();
    fireEvent.keyDown(field(), { key: "Escape" });
    await tick();
    expect(drawer()).toBeNull();
    expect(entries("slot")[0]).toHaveFocus();
  });

  it("does not choose with the Enter that ends a syllable, nor twice with a held one", async () => {
    render(<Rail favorites={some(1)} />);
    await openChooser();
    fireEvent.keyDown(field(), { key: "Enter", isComposing: true });
    fireEvent.keyDown(field(), { key: "Enter", repeat: true });
    expect(world.setFavorite).not.toHaveBeenCalled();
  });

  it("is a small layer: a press outside, the page, a late save and the launcher", async () => {
    const { rerender } = render(<Rail favorites={some(1)} />);
    await openChooser();
    expect(isDialogLayerOpen()).toBe(true);
    expect(passLauncherOpener(document.body)).toBe(true);
    // Away from the click of an earlier test, whose second press is swallowed.
    fireEvent.pointerDown(document.body, { clientX: 400 });
    fireEvent.click(document.body);
    await tick();
    expect(drawer()).toBeNull();
    await openChooser();
    await act(() => closeRailLayers());
    expect(drawer()).toBeNull();
    await openChooser();
    rerender(<Rail favorites={some(1)} pathname="/trash" />);
    await tick();
    expect(drawer()).toBeNull();
    await openChooser();
    act(() => openLauncher());
    await waitFor(() => expect(useQuickCaptureStore.getState().activeOverlay).toBe("launcher"));
    expect(drawer()).toBeNull();
    expect(useQuickCaptureStore.getState().launcher.opener).toBe(entries("slot")[0]);
  });
});

describe("the mark of an open menu", () => {
  it.each([["right-click", rightClick], ["key", byKey]])("stays on the entry, beside which it opens: %s", async (_name, open) => {
    render(<Rail favorites={some(2)} />);
    open(entries("favorite")[0]);
    expect(menu()).toHaveAttribute("data-slot", "dropdown-menu-content");
    expect(entries("favorite").map((entry) => entry.hasAttribute("data-hot"))).toEqual([true, false]);
    fireEvent.keyDown(menu()!, { key: "Escape" });
    await tick();
    expect(entries("favorite")[0]).not.toHaveAttribute("data-hot");
  });
});

describe("the motion", () => {
  const moves = vi.fn();
  const matchMedia = vi.fn();
  beforeEach(() => {
    matchMedia.mockReturnValue({ matches: false });
    vi.stubGlobal("matchMedia", matchMedia);
    // 46px apart, in the order of the part.
    vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (this: HTMLElement) {
      return this.parentElement?.matches('[data-slot="sidebar-favorites"]') ? [...this.parentElement.children].indexOf(this) * 46 : 0;
    });
    Element.prototype.animate = function (this: Element, frames: Keyframe[]) {
      const name = this.querySelector("[data-sidebar-key]")?.getAttribute("aria-label") ?? "picture";
      const isSlot = this.querySelector('[data-sidebar-key="slot"]') !== null;
      const kind = frames[0].opacity === 0 ? "grows" : frames[1].opacity === 0 ? "shrinks" : String(frames[0].transform);
      const motion = { onfinish: null, oncancel: null } as unknown as Animation;
      if (!isSlot) moves(name, kind, motion);
      return motion;
    } as never;
  });
  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(Element.prototype, "animate");
    vi.stubGlobal("matchMedia", undefined);
  });
  const seen = () => moves.mock.calls.map(([name, kind]) => `${name} ${kind}`);

  it("lets a new one grow and the others make room, and back again", () => {
    const { rerender } = render(<Rail favorites={some(2)} />);
    expect(seen()).toEqual([]);
    rerender(<Rail favorites={[node("new", { favoriteOrder: 0 }), ...some(2)]} />);
    expect(seen()).toEqual(["P new grows", "P f0 translateY(-46px)", "P f1 translateY(-46px)"]);
    moves.mockClear();
    rerender(<Rail favorites={some(2)} />);
    expect(seen()).toEqual(["picture shrinks", "P f0 translateY(46px)", "P f1 translateY(46px)"]);
    const picture = document.querySelector('[data-slot="sidebar-favorites"] > [aria-hidden="true"]')!;
    expect(picture.querySelector("[data-rail-stop], [aria-label]")).toBeNull();
    act(() => moves.mock.calls[0][2].onfinish());
    expect(picture.isConnected).toBe(false);
  });

  it("slides the ones that change places", () => {
    const [first, second] = some(2);
    const { rerender } = render(<Rail favorites={[first, second]} />);
    rerender(<Rail favorites={[second, first]} />);
    expect(seen()).toEqual(["P f1 translateY(46px)", "P f0 translateY(-46px)"]);
  });

  it("does not move for the first read, a change of name, another page or a lower window", () => {
    const { rerender } = render(<Rail favorites={null} />);
    rerender(<Rail favorites={some(5)} />);
    rerender(<Rail favorites={some(5).map((one) => ({ ...one, title: "x" }))} />);
    rerender(<Rail favorites={some(4)} pathname="/trash" />);
    rerender(<Rail favorites={some(5)} pathname="/" />);
    setHeight(640);
    expect(seen()).toEqual([]);
  });

  it("does not move under reduced motion", () => {
    matchMedia.mockReturnValue({ matches: true });
    const { rerender } = render(<Rail favorites={some(2)} />);
    rerender(<Rail favorites={some(1)} />);
    expect(seen()).toEqual([]);
  });
});
