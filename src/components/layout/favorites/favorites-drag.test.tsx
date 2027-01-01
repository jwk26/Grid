import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useEffect, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SidebarRail } from "@/components/layout/sidebar-rail";
import { isRegisteredDragActive } from "@/hooks/use-escape-layers";
import { baseEntities } from "@/lib/db/boundary-cases";
import { withFavorite } from "@/lib/utils/favorites";
import { useLocaleStore } from "@/stores/locale-store";
import { useToastAnchorStore } from "@/stores/toast-anchor-store";
import type { Node } from "@/types";

// A Favorite's own drag on the real rail, by mouse, by touch and by key (Phase 70, Task 328).

vi.mock("@/components/layout/account-button", () => ({ AccountButton: () => null }));
type Place = number | null;
const world = vi.hoisted(() => ({ setFavorite: vi.fn() }));
vi.mock("@/lib/db/datastore", () => {
  const store = { getAllActiveNodes: async () => [], getAllActiveBits: async () => [], setFavorite: world.setFavorite };
  return { getDataStore: async () => store, liveRead: () => ({ subscribe: () => ({ unsubscribe: () => undefined }) }) };
});
vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
Element.prototype.scrollIntoView = () => undefined;

const node = (id: string, order: number): Node => ({ ...baseEntities.node, id, title: `P ${id}`, icon: "Star", parentId: null, deletedAt: null, archivedAt: null, favoriteOrder: order });
const ALL = ["a", "b", "c", "d", "e", "f", "g", "h"];
const onNavigate = vi.fn();
const account = { set: (() => undefined) as (next: (now: string[]) => string[]) => void };
const setOrder = (next: (now: string[]) => string[]) => act(() => account.set(next));

function Rail({ first, pathname = "/" }: { first: string[]; pathname?: string }) {
  const [order, set] = useState(first);
  useEffect(() => void (account.set = set), []);
  // The account's own list keeps its identity until it changes.
  const [favorites, setFavorites] = useState<Node[]>(() => order.map(node));
  if (favorites.map(({ id }) => id).join() !== order.join()) setFavorites(order.map(node));
  return (
    <SidebarRail favorites={favorites} globalUrgency={null} idsAbove={new Set()} onNavigate={onNavigate} onSend={vi.fn()} pageHrefs={{ inbox: "/grid/i", archive: "/grid/x" }} pathname={pathname} scratchCount={0} sessionVariant="guest" />
  );
}
const show = (count: number) => render(<Rail first={ALL.slice(0, count)} />);

/** 휴지통 and the two under it, which a low window brings near. */
const zoneC = { top: 800 };
const TOP = 350;
const STEP = 50;
const DRAWER = { left: 82, top: 600, width: 220, height: 200 };
const railStops = () => [...document.querySelectorAll<HTMLElement>('[data-slot="sidebar-favorites"] [data-rail-stop]')];
const rows = () => [...document.querySelectorAll<HTMLElement>('[data-slot="sidebar-drawer-row"]')];

/** Where the page lays out a child of the two lists: jsdom lays out nothing. The one that is dragged takes no room. */
function layOut(step: (list: Element) => number) {
  const inFlow = (list: Element) => [...list.children].filter((child) => child.querySelector("[data-origin]") === null);
  const isListed = (element: Element) => element.parentElement?.matches('[data-slot="sidebar-favorites"], [data-slot="sidebar-drawer-rows"]') === true;
  vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (this: HTMLElement) {
    return isListed(this) ? inFlow(this.parentElement!).indexOf(this) * step(this.parentElement!) : 0;
  });
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (this: HTMLElement) {
    return isListed(this) ? step(this.parentElement!) - (this.dataset.slot === "sidebar-gap" ? 0 : 1) : 0;
  });
}

beforeEach(() => {
  vi.stubGlobal("innerHeight", 960);
  zoneC.top = 800;
  window.history.replaceState(null, "", "/");
  useLocaleStore.setState({ language: "ko" });
  useToastAnchorStore.setState({ dragActive: false });
  // The write shows at once, as the store's does.
  world.setFavorite.mockImplementation(async (id: string, place: Place) => setOrder((now) => withFavorite(now, id, place)));
  layOut((list) => (list.matches('[data-slot="sidebar-favorites"]') ? STEP : 40));
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const box = (left: number, top: number, width: number, height: number) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON() {} }) as DOMRect;
    if (this.matches('[data-part="sidebar"]')) return box(0, 0, 68, 960);
    if (this.matches('[data-slot="sidebar-favorites"]')) return box(12, TOP, 44, railStops().length * STEP - 6);
    if (this.matches('[data-sidebar-zone="c"]')) return box(0, zoneC.top, 68, 120);
    if (this.matches('[data-slot="popover-content"]')) return box(DRAWER.left, DRAWER.top, DRAWER.width, DRAWER.height);
    if (this.matches('[data-slot="sidebar-drawer-rows"]')) return box(88, DRAWER.top + 6, 208, 160);
    const row = rows().indexOf(this as HTMLElement);
    if (row !== -1) return box(88, DRAWER.top + 6 + row * 40, 208, 40);
    // With the gap, and without the one that is dragged, as the rail lays them out.
    const inFlow = [...(document.querySelector('[data-slot="sidebar-favorites"]')?.children ?? [])].filter((child) => child.querySelector("[data-origin]") === null);
    const index = railStops().includes(this as HTMLElement) ? inFlow.findIndex((child) => child.contains(this)) : -1;
    return index === -1 ? box(900, 900, 10, 10) : box(12, TOP + index * STEP, 44, 44);
  });
});
afterEach(async () => {
  // The library drops every click for 50ms after a drag.
  await act(() => new Promise((done) => setTimeout(done, 60)));
  cleanup();
  vi.restoreAllMocks();
  world.setFavorite.mockReset();
  onNavigate.mockClear();
});

const settle = () => act(() => new Promise((done) => setTimeout(done, 20)));
const stop = (id: string) => railStops().find(({ dataset }) => dataset.railStop === `favorite:${id}`) ?? rows().find(({ dataset }) => dataset.railStop === id)!;
const button = () => railStops().find(({ dataset }) => dataset.railStop === "drawer")!;
const shown = () => railStops().map(({ dataset }) => dataset.railStop!).filter((id) => id.startsWith("favorite:")).map((id) => id.slice(9)).join("");
/** The rail and, after `:`, the open drawer: `|` the place that opens, `+` a button that takes. */
function drawn(): string {
  const of = (children: Element[]) =>
    children.map((child) => {
      if (child.matches('[data-slot="sidebar-gap"]')) return "|";
      const entry = child.matches("[data-rail-stop]") ? (child as HTMLElement) : child.querySelector<HTMLElement>("[data-rail-stop]");
      if (!entry) return "";
      const { railStop, origin, taking, sidebarKey } = entry.dataset;
      if (sidebarKey === "slot") return "";
      if (sidebarKey === "drawer") return taking === undefined ? "" : "+";
      return origin !== undefined ? "" : railStop!.replace("favorite:", "");
    }).join("");
  const drawer = document.querySelector('[data-slot="popover-content"][data-state="open"] [data-slot="sidebar-drawer-rows"]');
  return of([...document.querySelector('[data-slot="sidebar-favorites"]')!.children]) + (drawer ? `:${of([...drawer.children])}` : "");
}
const sent = () => world.setFavorite.mock.calls;
const spoken = () => [...document.querySelectorAll('[id^="DndLiveRegion"]')].map(({ textContent }) => textContent).join("");

async function lift(id: string) {
  act(() => stop(id).focus());
  fireEvent.pointerDown(stop(id), { button: 0, pointerType: "mouse" });
  fireEvent.mouseDown(stop(id), { button: 0, clientX: 34, clientY: 400 });
  fireEvent.mouseMove(document, { clientX: 44, clientY: 400 });
  await settle();
}
async function moveTo(x: number, y: number) {
  fireEvent.mouseMove(document, { clientX: x, clientY: y });
  await settle();
}
async function drop() {
  fireEvent.mouseUp(document);
  await settle();
}
async function key(code: string, more: object = {}) {
  const press = { code, key: code === "Space" ? " " : code, ...more };
  fireEvent.keyDown(document.activeElement ?? document.body, press);
  await settle();
  fireEvent.keyUp(document.activeElement ?? document.body, press);
}
async function openDrawer() {
  fireEvent.click(button());
  await settle();
}
/** Of a row on the rail, its upper or its lower half. */
const over = (row: number, half: "upper" | "lower" = "upper") => TOP + row * STEP + (half === "upper" ? 5 : 40);

describe("by mouse", () => {
  it("moves where the others made way, with one request, on any page", async () => {
    show(3);
    await lift("c");
    expect(document.querySelector('[data-slot="sidebar-held"]')).toBeInTheDocument();
    await moveTo(34, over(0));
    expect(drawn()).toBe("|ab");
    await drop();
    expect(sent()).toEqual([["c", 0]]);
    expect(drawn()).toBe("cab");
    expect(document.activeElement).toBe(stop("c"));
    expect(document.querySelector('[data-slot="sidebar-held"]')).not.toBeInTheDocument();
  });

  it.each([
    ["a", 1, "lower", "b|c", 1],
    ["a", 2, "lower", "bc|", 2],
    // Over the slots too.
    ["a", 3, "lower", "bc|", 2],
    ["b", 2, "lower", "ac|", 2],
  ] as const)("takes %s to the place at row %i, %s half", async (id, row, half, picture, place) => {
    show(3);
    await lift(id);
    await moveTo(34, over(row, half));
    expect(drawn()).toBe(picture);
    await drop();
    expect(sent()).toEqual([[id, place]]);
  });

  it.each([
    ["its own place", 34, over(1)],
    ["the Trash", 34, 850],
    ["the built-in entries", 34, 200],
    ["left of the window", -20, over(0)],
  ])("goes back from %s: its place is open and nothing is sent", async (_, x, y) => {
    show(3);
    await lift("b");
    await moveTo(x, y);
    expect(drawn()).toBe("a|c");
    await drop();
    expect(sent()).toEqual([]);
    expect(drawn()).toBe("abc");
  });

  it.each([
    [3, 2],
    [7, 5],
  ])("goes back from 휴지통 in a window so low that it stands right under them (%i Favorites)", async (count, row) => {
    zoneC.top = TOP + (row + 1) * STEP + (count === 3 ? 2 * STEP : 0) + 10;
    show(count);
    await lift("b");
    await moveTo(34, zoneC.top + 2);
    await drop();
    expect(sent()).toEqual([]);
    await lift("b");
    await moveTo(34, zoneC.top - 3);
    await drop();
    expect(sent()).toEqual([["b", count === 3 ? 2 : 5]]);
  });

  it("leaves the Favorites outside the rail, with its words, and the next in its place has the focus", async () => {
    show(3);
    await lift("b");
    await moveTo(600, 400);
    expect(screen.getByText("놓으면 제거")).toBeInTheDocument();
    expect(drawn()).toBe("ac");
    await drop();
    expect(sent()).toEqual([["b", null]]);
    expect(drawn()).toBe("ac");
    expect(document.activeElement).toBe(stop("c"));
  });

  it("dims what it cannot use, and counts as a drag until it ends", async () => {
    show(7);
    await lift("b");
    expect([...document.querySelectorAll<HTMLElement>("[data-sidebar-key][data-dim]")].map(({ dataset }) => dataset.sidebarKey)).toEqual(["home", "add", "launcher", "inbox", "calendar", "archive", "trash", "theme"]);
    expect([useToastAnchorStore.getState().dragActive, isRegisteredDragActive()]).toEqual([true, true]);
    fireEvent.keyDown(document, { code: "Escape", key: "Escape" });
    await settle();
    expect([useToastAnchorStore.getState().dragActive, isRegisteredDragActive()]).toEqual([false, false]);
    await drop();
    expect(sent()).toEqual([]);
  });

  it("sends nothing and holds nothing back when the page goes, or changes, before the release", async () => {
    const { unmount } = show(3);
    await lift("b");
    await moveTo(600, 400);
    window.history.pushState(null, "", "/trash");
    await drop();
    expect(sent()).toEqual([]);
    await lift("b");
    await moveTo(600, 400);
    unmount();
    expect([useToastAnchorStore.getState().dragActive, isRegisteredDragActive()]).toEqual([false, false]);
    await drop();
    expect(sent()).toEqual([]);
  });

  it("is cancelled by a step back, and not ended by another button", async () => {
    show(3);
    await lift("b");
    await moveTo(600, 400);
    fireEvent.mouseUp(document, { button: 2 });
    await settle();
    expect(drawn()).toBe("ac");
    fireEvent.popState(window);
    await settle();
    expect(drawn()).toBe("abc");
    expect(spoken()).toBe("'P b', 즐겨찾기 2번째로 돌아왔어요");
    await drop();
    expect(sent()).toEqual([]);
    // The click of the cancelled press is waited for until the next one.
    fireEvent.pointerDown(document.body);
  });

  it("sends nothing for one that another tab took out meanwhile", async () => {
    show(3);
    await lift("b");
    setOrder(() => ["a", "c"]);
    await moveTo(34, over(0));
    await drop();
    expect(sent()).toEqual([]);
  });

  it("is a click when it has not moved", async () => {
    show(3);
    fireEvent.mouseDown(stop("b"), { button: 0, clientX: 34, clientY: 400 });
    fireEvent.mouseUp(stop("b"));
    fireEvent.click(stop("b"));
    expect(onNavigate).toHaveBeenCalledWith("/grid/b");
  });
});

describe("the time until the answer", () => {
  it("keeps the way that the others made until the new order shows", async () => {
    let apply = () => undefined as void;
    world.setFavorite.mockImplementation((id: string, place: Place) => new Promise<void>((done) => (apply = () => (setOrder((now) => withFavorite(now, id, place)), done()))));
    show(3);
    await lift("c");
    await moveTo(34, over(0));
    await drop();
    expect(drawn()).toBe("|ab");
    apply();
    expect(drawn()).toBe("cab");
  });

  it("fills it again when the write ends without a new order, as offline", async () => {
    world.setFavorite.mockResolvedValue(undefined);
    show(3);
    await lift("b");
    await moveTo(600, 400);
    await drop();
    expect(drawn()).toBe("abc");
  });

  it("takes a second move before the first is answered, by the order that shows", async () => {
    world.setFavorite.mockImplementation((id: string, place: Place) => (setOrder((now) => withFavorite(now, id, place)), new Promise(() => undefined)));
    show(4);
    await lift("d");
    await moveTo(34, over(0));
    await drop();
    await lift("a");
    await moveTo(34, over(3, "lower"));
    expect(drawn()).toBe("dbc|");
    await drop();
    expect(sent()).toEqual([["d", 0], ["a", 3]]);
    expect(drawn()).toBe("dbca");
  });

  it("keeps the focus on the Favorite when a refusal brings it back from the drawer", async () => {
    show(7);
    await openDrawer();
    await lift("b");
    await moveTo(200, DRAWER.top + 2);
    await drop();
    expect(shown()).toBe("acdef");
    expect(document.activeElement).toBe(stop("b"));
    setOrder(() => ALL.slice(0, 7));
    await settle();
    expect(shown()).toBe("abcde");
    expect(document.activeElement).toBe(stop("b"));
    expect(document.activeElement).toHaveAttribute("data-sidebar-key", "favorite");
  });
});

describe("the drawer", () => {
  it("takes one on its button to its front, and the button has the focus", async () => {
    show(7);
    await lift("b");
    await moveTo(34, over(5));
    expect(drawn()).toBe("acdef+");
    await drop();
    expect(sent()).toEqual([["b", 5]]);
    expect(shown()).toBe("acdef");
    expect(document.activeElement).toBe(button());
    expect(railStops().filter(({ tabIndex }) => tabIndex === 0)).toEqual([button()]);
  });

  it("stays open under a press on a Favorite, and its rows are places", async () => {
    show(7);
    await openDrawer();
    await lift("b");
    expect(drawn()).toBe("a|cde:fg");
    // The first row moves up to the rail, so its both halves are the drawer's front.
    for (const y of [DRAWER.top + 2, DRAWER.top + 40]) {
      await moveTo(200, y);
      expect(drawn()).toBe("acdef:|g");
    }
    await moveTo(200, DRAWER.top + 180);
    expect(drawn()).toBe("acdef:g|");
    await drop();
    expect(sent()).toEqual([["b", 6]]);
    expect(drawn()).toBe("acdef:gb");
    expect(document.activeElement).toBe(stop("b"));
  });

  it("closes by a click on a Favorite", async () => {
    show(7);
    await openDrawer();
    fireEvent.pointerDown(stop("a"), { button: 0 });
    expect(drawn()).toBe("abcde:fg");
    fireEvent.click(stop("a"));
    await settle();
    expect(drawn()).toBe("abcde");
  });

  it("never takes one out near it: in its box, and in the gap before it", async () => {
    show(7);
    await openDrawer();
    await lift("b");
    for (const [x, y] of [[75, DRAWER.top + 100], [84, DRAWER.top + 1], [300, DRAWER.top + 199]]) {
      await moveTo(x, y);
      expect(screen.queryByText("놓으면 제거")).not.toBeInTheDocument();
    }
    await moveTo(75, DRAWER.top - 5);
    expect(screen.getByText("놓으면 제거")).toBeInTheDocument();
    await drop();
    expect(sent()).toEqual([["b", null]]);
  });

  it("gives a row to the rail, closes, and the focus goes along", async () => {
    show(7);
    await openDrawer();
    await lift("g");
    await moveTo(34, over(1));
    expect(drawn()).toBe("a|bcd:ef");
    await drop();
    expect(sent()).toEqual([["g", 1]]);
    expect(shown()).toBe("agbcd");
    expect(document.activeElement).toBe(stop("g"));
    expect(drawn()).toBe("agbcd");
  });

  it("takes a row let go under the last one on the rail as the last one shown", async () => {
    show(7);
    await openDrawer();
    await lift("g");
    await moveTo(34, over(4, "lower"));
    expect(drawn()).toBe("abcd|:ef");
    await drop();
    expect(sent()).toEqual([["g", 4]]);
  });

  it("keeps the focus where it is when another tab frees a place that its first row takes", async () => {
    show(7);
    await openDrawer();
    setOrder(() => ["a", "b", "c", "d", "f", "g"]);
    await settle();
    expect(drawn()).toBe("abcdf:g");
    expect(document.activeElement).toBe(stop("g"));
  });

  it("goes when the rail takes its only row, and the next on the rail has the focus", async () => {
    show(6);
    await openDrawer();
    await lift("a");
    await moveTo(600, 300);
    await drop();
    expect(drawn()).toBe("bcdef");
    expect(document.activeElement).toBe(stop("b"));
  });

  it("lets a Favorite beside it open its menu by key", async () => {
    show(7);
    await openDrawer();
    await lift("b");
    await drop();
    expect(drawn()).toBe("abcde:fg");
    await key("F10", { shiftKey: true });
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("goes when its last row is taken out", async () => {
    show(6);
    await openDrawer();
    await lift("f");
    await moveTo(600, 300);
    await drop();
    expect(sent()).toEqual([["f", null]]);
    expect(drawn()).toBe("abcde");
    expect(document.activeElement).toBe(stop("e"));
  });

  it("stays open when Esc ends the drag", async () => {
    show(7);
    await openDrawer();
    await lift("g");
    fireEvent.keyDown(document.body, { code: "Escape", key: "Escape" });
    await settle();
    expect(drawn()).toBe("abcde:fg");
    expect(document.querySelector('[data-slot="sidebar-held"]')).not.toBeInTheDocument();
  });
});

describe("by key", () => {
  const begin = async (id: string) => {
    act(() => stop(id).focus());
    await key("Space");
  };

  it("moves one place for each press, and keeps the focus", async () => {
    show(3);
    await begin("a");
    expect(drawn()).toBe("|bc");
    expect(screen.getByText("옮기기").textContent).toBe("↑↓옮기기");
    await key("ArrowDown");
    expect(drawn()).toBe("b|c");
    await key("Space");
    expect(sent()).toEqual([["a", 1]]);
    expect(drawn()).toBe("bac");
    expect(document.activeElement).toBe(stop("a"));
    // The arrows are the rail's again.
    await key("ArrowDown");
    expect(document.activeElement).toBe(stop("c"));
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("stops at both ends", async () => {
    show(2);
    await begin("a");
    await key("ArrowUp");
    expect(drawn()).toBe("|b");
    await key("ArrowDown");
    await key("ArrowDown");
    await key("ArrowDown");
    expect(drawn()).toBe("b|");
    await key("ArrowUp");
    expect(drawn()).toBe("|b");
    await key("Space");
    expect(sent()).toEqual([]);
  });

  it("goes on into the drawer, which opens without the focus, and closes again on the way back", async () => {
    show(7);
    await begin("e");
    await key("ArrowDown");
    expect(drawn()).toBe("abcdf:|g");
    expect(document.activeElement).toBe(stop("e"));
    await key("ArrowDown");
    expect(drawn()).toBe("abcdf:g|");
    await key("ArrowUp");
    await key("ArrowUp");
    expect(drawn()).toBe("abcd|");
    await key("ArrowDown");
    await key("Space");
    expect(sent()).toEqual([["e", 5]]);
    expect(drawn()).toBe("abcdf:eg");
    expect(document.activeElement).toBe(stop("e"));
  });

  it("closes the drawer that it opened when Esc puts it back, and not one that was open", async () => {
    show(7);
    await begin("e");
    await key("ArrowDown");
    await key("Escape");
    expect(drawn()).toBe("abcde");
    expect(document.activeElement).toBe(stop("e"));
    await openDrawer();
    await begin("g");
    await key("ArrowUp");
    await key("ArrowUp");
    expect(drawn()).toBe("abcd|:ef");
    await key("Escape");
    expect(drawn()).toBe("abcde:fg");
    expect(document.activeElement).toBe(stop("g"));
    expect(sent()).toEqual([]);
  });

  it("closes the drawer again when nothing went in, as offline", async () => {
    world.setFavorite.mockResolvedValue(undefined);
    show(7);
    await begin("e");
    await key("ArrowDown");
    await key("Space");
    expect(drawn()).toBe("abcde");
    expect(document.activeElement).toBe(stop("e"));
  });

  it.each([
    ["a press by pointer", () => fireEvent.pointerDown(document.body)],
    ["another focus", () => act(() => document.querySelector<HTMLElement>('[data-sidebar-key="home"]')!.focus())],
    ["a step back in the history", () => fireEvent.popState(window)],
  ])("is cancelled by %s", async (_, end) => {
    show(3);
    await begin("a");
    await key("ArrowDown");
    end();
    await settle();
    expect(drawn()).toBe("abc");
    expect(sent()).toEqual([]);
  });

  it("lifts and drops by the key alone, and opens no menu meanwhile", async () => {
    show(3);
    act(() => stop("a").focus());
    await key("Space", { shiftKey: true });
    expect(drawn()).toBe("abc");
    await begin("a");
    await key("ArrowDown");
    await key("Enter", { ctrlKey: true });
    await key("F10", { shiftKey: true });
    await key("ContextMenu");
    expect(drawn()).toBe("b|c");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(sent()).toEqual([]);
  });
});

describe("what a screen reader hears", () => {
  it("is the title and the place, and how to move it", async () => {
    show(3);
    expect(stop("a")).toHaveAttribute("aria-roledescription", "옮길 수 있는 즐겨찾기");
    expect(document.getElementById(stop("a").getAttribute("aria-describedby")!)).toHaveTextContent("Space로 들고 위아래 화살표로");
    act(() => stop("a").focus());
    await key("Space");
    expect(spoken()).toBe("'P a', 즐겨찾기 1번째. 들었어요");
    await key("ArrowDown");
    expect(spoken()).toBe("'P a', 즐겨찾기 2번째");
    await key("Space");
    expect(spoken()).toBe("'P a', 즐겨찾기 2번째에 놓았어요");
    await key("Space");
    await key("Escape");
    expect(spoken()).toBe("'P a', 즐겨찾기 2번째로 돌아왔어요");
  });

  it("tells that it goes out", async () => {
    show(3);
    await lift("b");
    await moveTo(600, 400);
    expect(spoken()).toBe("'P b', 즐겨찾기에서 제거");
    await drop();
    expect(spoken()).toBe("'P b', 즐겨찾기에서 제거했어요");
  });
});

const wait = (ms: number) => act(() => new Promise((done) => setTimeout(done, ms)));
const dropInDrawer = async () => {
  show(8);
  await lift("b");
  await moveTo(34, over(5));
  await wait(150);
  await drop();
  expect(drawn()).toBe("acdef:bgh");
};

it("closes the drawer that opened for a drop a second after it", async () => {
  await dropInDrawer();
  await wait(1100);
  expect(drawn()).toBe("acdef");
});

it("leaves that drawer open once a menu is opened in it", async () => {
  await dropInDrawer();
  await key("F10", { shiftKey: true });
  expect(screen.getByRole("menu")).toBeInTheDocument();
  await wait(1100);
  expect(screen.getByRole("menu")).toBeInTheDocument();
});

it("leaves that drawer open once a row in it is pressed", async () => {
  await dropInDrawer();
  fireEvent.pointerDown(rows()[1], { button: 0 });
  await wait(1100);
  expect(drawn()).toBe("acdef:bgh");
});

it("leaves that drawer open once a row in it is lifted", async () => {
  await dropInDrawer();
  await key("Space");
  await wait(1100);
  await key("ArrowDown");
  expect(drawn()).toBe("acdef:g|h");
  await key("Escape");
  expect(drawn()).toBe("acdef:bgh");
}, 20_000); // its waits alone take 3.3 of the usual 5 seconds (Phase 72 mi-6)

it("closes at once when Esc puts back what was held over it", async () => {
  show(7);
  await lift("b");
  await moveTo(34, over(5));
  await wait(150);
  expect(drawn()).toBe("acdef:|g");
  fireEvent.keyDown(document.body, { code: "Escape", key: "Escape" });
  await settle();
  expect(drawn()).toBe("abcde");
  fireEvent.pointerDown(document.body);
});

it("opens the drawer for what is held on its button a moment, and closes it once that has left", async () => {
  show(7);
  await lift("b");
  await moveTo(34, over(5));
  expect(drawn()).toBe("acdef+");
  await wait(500);
  expect(drawn()).toBe("acdef:|g");
  await moveTo(200, DRAWER.top + 60);
  expect(drawn()).toBe("acdef:g|");
  await moveTo(700, 300);
  await wait(350);
  expect(drawn()).toBe("acdef");
  await drop();
  expect(sent()).toEqual([["b", null]]);
});

it("by touch: the open drawer stays open for a Favorite dropped in it, or taken out", async () => {
  show(8);
  await openDrawer();
  expect(document.activeElement).toBe(rows()[0]);
  const carry = async (id: string, x: number, y: number) => {
    const at = (clientX: number, clientY: number) => ({ touches: [{ clientX, clientY }], changedTouches: [{ clientX, clientY }] });
    const target = stop(id);
    fireEvent.touchStart(target, at(34, 420));
    await act(() => new Promise((done) => setTimeout(done, 300)));
    fireEvent.touchMove(target, at(x, y));
    await settle();
    // The rows have made way, and the next move is over them as they stand now.
    fireEvent.touchMove(target, at(x, y + 1));
    await settle();
    fireEvent.touchEnd(target, { touches: [], changedTouches: [] });
    await settle();
  };
  await carry("b", 200, DRAWER.top + 75);
  expect(drawn()).toBe("acdef:gbh");
  expect(document.activeElement).toBe(stop("b"));
  await carry("a", 700, 300);
  expect(drawn()).toBe("cdefg:bh");
});

it("by touch: a hold let go in place opens the menu, and a move drags", async () => {
  show(3);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", y: number, target: Element | Document = stop("b")) =>
    fireEvent[type](target, { touches: type === "touchEnd" ? [] : [{ clientX: 34, clientY: y }], changedTouches: [{ clientX: 34, clientY: y }] });
  // Longer than the press that opens a menu where nothing is lifted.
  const hold = () => act(() => new Promise((done) => setTimeout(done, 600)));
  act(() => stop("b").focus());
  const press = () => {
    fireEvent.pointerDown(stop("b"), { pointerType: "touch", clientX: 34, clientY: 420 });
    touch("touchStart", 420);
  };
  press();
  await hold();
  expect(drawn()).toBe("a|c");
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  touch("touchEnd", 420);
  await settle();
  expect(screen.getByRole("menu")).toBeInTheDocument();
  expect(sent()).toEqual([]);
  fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape", code: "Escape" });
  await settle();
  press();
  await hold();
  touch("touchMove", over(0));
  await settle();
  touch("touchEnd", over(0));
  await settle();
  expect(sent()).toEqual([["b", 0]]);
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
});
