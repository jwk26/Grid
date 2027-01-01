import "@testing-library/jest-dom/vitest";
import { DndContext, useDraggable } from "@dnd-kit/core";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CardOverRail } from "@/components/grid/card-over-rail";
import { SidebarRail } from "@/components/layout/sidebar-rail";
import { useDnd } from "@/hooks/use-dnd";
import { DropAnswerProvider } from "@/hooks/use-drop-answer";
import { baseEntities } from "@/lib/db/boundary-cases";
import { gridCollisionDetection } from "@/lib/grid-dnd";
import { useLocaleStore } from "@/stores/locale-store";
import { useToastAnchorStore } from "@/stores/toast-anchor-store";
import type { Node } from "@/types";

// A project's card over the Favorites of the real rail, with the Grid's real drag (Phase 70, Task 328).

vi.mock("@/components/layout/account-button", () => ({ AccountButton: () => null }));
const store = vi.hoisted(() => ({ nodes: [] as unknown[], setFavorite: vi.fn(async () => undefined), updateNode: vi.fn(), updateBit: vi.fn() }));
vi.mock("@/lib/db/datastore", () => {
  const none = async () => ({ nodes: [], bits: [] });
  const all = { ...store, getAllActiveNodes: async () => store.nodes, getAllActiveBits: async () => [], getTrashedItems: none, getArchivedItems: none };
  return { getDataStore: async () => all, liveRead: () => ({ subscribe: () => ({ unsubscribe: () => undefined }) }) };
});
vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });

const node = (id: string, more: Partial<Node> = {}): Node => ({ ...baseEntities.node, id, title: `P ${id}`, icon: "Star", parentId: null, systemRole: null, deletedAt: null, archivedAt: null, favoriteOrder: null, ...more });
const some = (count: number) => Array.from({ length: count }, (_, index) => node(`f${index}`, { favoriteOrder: index }));
const CARD = node("card", { title: "건강검진" });

const TOP = 350;
const STEP = 50;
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

/** The rail 68px wide, and its Favorites, slots and the drawer's button 44px high, 6px apart. */
beforeEach(() => {
  vi.stubGlobal("innerHeight", 960);
  useLocaleStore.setState({ language: "ko" });
  useToastAnchorStore.setState({ dragActive: false });
  layOut(() => STEP);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const box = (left: number, top: number, width: number, height: number) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON() {} }) as DOMRect;
    if (this.matches('[data-part="sidebar"]')) return box(0, 0, 68, 960);
    if (this.matches('[data-sidebar-zone="c"]')) return box(0, 800, 68, 120);
    const rows = [...document.querySelectorAll('[data-slot="sidebar-favorites"] [data-rail-stop]')];
    if (this.matches('[data-slot="sidebar-favorites"]')) return box(12, TOP, 44, rows.length * STEP - 6);
    const index = rows.indexOf(this);
    return index === -1 ? box(300, 300, 100, 100) : box(12, TOP + index * STEP, 44, 44);
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  store.setFavorite.mockClear();
});

function Card({ type }: { type: "node" | "bit" }) {
  const { listeners, setNodeRef } = useDraggable({ id: "draggable-card", data: { id: "card", type, title: "건강검진", x: 0, y: 0 } });
  return <div ref={setNodeRef} {...listeners} data-testid="card" tabIndex={0} />;
}
function Page({ favorites, card = CARD, type = "node" }: { favorites: Node[]; card?: Node; type?: "node" | "bit" }) {
  const { activeItem, handleDragCancel, handleDragEnd, handleDragStart, sensors } = useDnd();
  const setDragActive = useToastAnchorStore((state) => state.setDragActive);
  const item = activeItem && activeItem.type !== "chunk" ? { id: activeItem.id, type: activeItem.type } : null;
  return (
    <DndContext
      collisionDetection={gridCollisionDetection}
      onDragCancel={() => (setDragActive(false), handleDragCancel())}
      onDragEnd={(event) => (setDragActive(false), void handleDragEnd(event))}
      onDragStart={(event) => (setDragActive(true), handleDragStart(event))}
      sensors={sensors}
    >
      <DropAnswerProvider card={item} facts={{ nodes: [...favorites, card], bits: type === "bit" ? [{ ...baseEntities.bit, id: "card", parentId: null as never, deletedAt: null, archivedAt: null }] : [] }}>
        <SidebarRail favorites={favorites} globalUrgency={null} idsAbove={new Set()} onNavigate={vi.fn()} onSend={vi.fn()} pageHrefs={{ inbox: "/grid/i", archive: "/grid/a" }} pathname="/" scratchCount={0} sessionVariant="guest" />
        <Card type={type} />
        <CardOverRail project={type === "node" ? card : null} />
      </DropAnswerProvider>
    </DndContext>
  );
}
function show(props: Parameters<typeof Page>[0]) {
  store.nodes = [...props.favorites, props.card ?? CARD];
  render(<Page {...props} />);
}
const settle = () => act(() => new Promise((done) => setTimeout(done, 20)));
async function lift() {
  fireEvent.mouseDown(screen.getByTestId("card"), { button: 0, clientX: 350, clientY: 350 });
  fireEvent.mouseMove(document, { clientX: 330, clientY: 350 });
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
const part = () => document.querySelector<HTMLElement>('[data-slot="sidebar-favorites"]')!;
/** The part as a picture: each Favorite by its id, `|` the place that opens, `_` a slot. */
const drawn = () =>
  [...part().children].map((child) => {
    if (child.matches('[data-slot="sidebar-gap"]')) return "|";
    const entry = child.querySelector<HTMLElement>("[data-rail-stop]");
    if (entry === null) return "";
    if (entry.dataset.sidebarKey === "slot") return "_";
    return entry.dataset.sidebarKey === "drawer" ? `+${entry.getAttribute("aria-label")!.match(/\d+/)![0]}` : entry.dataset.railStop!.replace("favorite:", "");
  }).filter(Boolean).join(" ");
const dimmed = () => [...document.querySelectorAll<HTMLElement>("[data-sidebar-key][data-dim]")].map(({ dataset }) => dataset.sidebarKey);

describe("a project's card over the Favorites", () => {
  it("lights them with their words and dims the rest, and two make way for it", async () => {
    show({ favorites: some(3) });
    expect(part()).not.toHaveAttribute("data-lit");
    await lift();
    expect(part()).toHaveAttribute("data-lit");
    expect(screen.getByText("즐겨찾기에 추가")).toBeInTheDocument();
    expect(dimmed()).toEqual(["home", "add", "launcher", "inbox", "calendar", "archive", "trash", "theme"]);
    expect(drawn()).toBe("f0 f1 f2 _ _");
    await moveTo(34, TOP + 2 * STEP + 5);
    expect(drawn()).toBe("f0 f1 | f2 _");
    fireEvent.mouseUp(document);
    // Until the new order shows, or the write has ended.
    expect(drawn()).toBe("f0 f1 | f2 _");
    await settle();
    expect(store.setFavorite.mock.calls).toEqual([["card", 2]]);
    expect(drawn()).toBe("f0 f1 f2 _ _");
    expect(part()).not.toHaveAttribute("data-lit");
    expect(dimmed()).toEqual([]);
  });

  it.each([3, 4])("becomes the last on a dotted slot (slot %i)", async (row) => {
    show({ favorites: some(3) });
    await lift();
    await moveTo(34, TOP + row * STEP + 20);
    expect(drawn()).toBe("f0 f1 f2 | _");
    await drop();
    expect(store.setFavorite.mock.calls).toEqual([["card", 3]]);
  });

  it.each([
    [1, 5, "f0 | f1 f2 f3 +1", 1, 5],
    [4, 40, "f0 f1 f2 f3 | +1", 4, 5],
  ])("with all places taken stays where it is let go, and the button counts one more (row %i)", async (row, y, picture, place, count) => {
    show({ favorites: some(count) });
    await lift();
    // Not before the card is over them.
    expect(drawn()).toBe(`f0 f1 f2 f3 f4${count > 5 ? ` +${count - 5}` : ""}`);
    expect(dimmed()).toHaveLength(8);
    await moveTo(34, TOP + row * STEP + y);
    expect(drawn()).toBe(picture);
    await drop();
    expect(store.setFavorite.mock.calls).toEqual([["card", place]]);
  });

  it.each([
    ["a task", { type: "bit" as const }],
    ["a Favorite", { card: node("card", { favoriteOrder: 9 }) }],
  ])("does nothing for %s: the whole rail dims", async (_, props) => {
    show({ favorites: some(2), ...props });
    await lift();
    await moveTo(34, TOP + 20);
    expect(part()).not.toHaveAttribute("data-lit");
    expect(drawn()).toBe("f0 f1 _ _");
    expect(dimmed()).toHaveLength(12);
    const icon = document.querySelector<HTMLElement>('[data-slot="sidebar-held"][data-card]')!;
    expect([icon.hidden, icon.hasAttribute("data-refusing"), icon.style.left]).toEqual([false, true, "34px"]);
    await drop();
    expect(store.setFavorite).not.toHaveBeenCalled();
  });

  it("lights nothing for a card that is moved by key, which finds no way there", async () => {
    show({ favorites: some(2) });
    screen.getByTestId("card").focus();
    fireEvent.keyDown(screen.getByTestId("card"), { code: "Space", key: " " });
    await settle();
    expect(useToastAnchorStore.getState().dragActive).toBe(true);
    expect(part()).not.toHaveAttribute("data-lit");
    expect(dimmed()).toHaveLength(12);
    fireEvent.keyDown(document, { code: "Escape", key: "Escape" });
    await settle();
  });

  it("goes into the drawer by its button, which opens when the card is held there", async () => {
    show({ favorites: some(7) });
    await lift();
    await moveTo(34, TOP + 5 * STEP + 20);
    expect(drawn()).toBe("f0 f1 f2 f3 f4 +3");
    expect(document.querySelector('[data-sidebar-key="drawer"]')).toHaveAttribute("data-taking");
    await act(() => new Promise((done) => setTimeout(done, 500)));
    expect([...document.querySelector('[data-slot="sidebar-drawer-rows"]')!.children].map(({ textContent }) => textContent)).toEqual(["", "P f5", "P f6"]);
    await drop();
    expect(store.setFavorite.mock.calls).toEqual([["card", 5]]);
    // It shows where the card landed, then closes.
    await act(() => new Promise((done) => setTimeout(done, 1100)));
    expect(document.querySelector('[data-slot="sidebar-drawer-rows"]')).not.toBeInTheDocument();
  });

  it("goes on over the rail as a Favorite, and is the card again beside it", async () => {
    show({ favorites: some(5) });
    await lift();
    const chip = document.querySelector<HTMLElement>('[data-slot="sidebar-held"][data-card]')!;
    expect(chip.hidden).toBe(true);
    await moveTo(34, 500);
    expect([chip.hidden, chip.style.left, chip.style.top]).toEqual([false, "34px", "500px"]);
    expect(chip).not.toHaveAttribute("data-refusing");
    await moveTo(69, 500);
    expect(chip.hidden).toBe(true);
    // Under the last one, where no slot is left to aim at.
    await moveTo(34, TOP + 5 * STEP + 30);
    // The button that came there is no drawer yet.
    await moveTo(34, TOP + 5 * STEP + 31);
    expect(drawn()).toBe("f0 f1 f2 f3 | +1");
    await drop();
    expect(store.setFavorite.mock.calls).toEqual([["card", 4]]);
    expect(chip).not.toBeInTheDocument();
  });

  it("sends nothing from the rest of the rail, nor after Esc", async () => {
    show({ favorites: some(2) });
    await lift();
    await moveTo(34, 800);
    expect(drawn()).toBe("f0 f1 _ _");
    await drop();
    await lift();
    await moveTo(34, TOP + 5);
    expect(drawn()).toBe("| f0 f1 _ _");
    fireEvent.keyDown(document, { code: "Escape", key: "Escape" });
    await settle();
    expect(drawn()).toBe("f0 f1 _ _");
    await drop();
    expect(store.setFavorite).not.toHaveBeenCalled();
  });
});
