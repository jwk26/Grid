import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { useLocaleStore } from "@/stores/locale-store";
import { useQuickAddStore } from "@/stores/quick-add-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import type { Node } from "@/types";

import type { NewlyUndoSlotModel } from "./newly-undo-slot";

function slot(over: Partial<NewlyUndoSlotModel> = {}): NewlyUndoSlotModel {
  return {
    status: null,
    phaseKey: "",
    sentence: "Undo this placement.",
    disabled: false,
    label: "Undo placement of item",
    onActivate: vi.fn(),
    reason: "available",
    ...over,
  };
}

const dndState = vi.hoisted(() => ({ active: null as { id: string } | null }));

vi.mock("@dnd-kit/core", () => ({
  useDndContext: () => ({ active: dndState.active }),
}));

const { NodeCard } = await import("./node-card");
const { useCardTooltips } = await import("./cut-title-tooltip");

function createNode(overrides: Partial<Node> = {}): Node {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    title: overrides.title ?? "Node",
    color: overrides.color ?? "hsl(221, 83%, 53%)",
    icon: overrides.icon ?? "Folder",
    deadline: overrides.deadline ?? null,
    deadlineAllDay: overrides.deadlineAllDay ?? false,
    mtime: overrides.mtime ?? Date.now(),
    createdAt: overrides.createdAt ?? Date.now(),
    parentId: overrides.parentId ?? null,
    level: overrides.level ?? 0,
    x: overrides.x ?? 0,
    y: overrides.y ?? 0,
    deletedAt: overrides.deletedAt ?? null,
    archivedAt: overrides.archivedAt ?? null,
    systemRole: overrides.systemRole ?? null,
    hiddenFromGrid: overrides.hiddenFromGrid ?? false,
    version: overrides.version ?? 1,
    pastDeadlineDismissed: overrides.pastDeadlineDismissed ?? false,
    favoriteOrder: null,
  };
}

beforeEach(() => useLocaleStore.setState({ language: "ko" }));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("NodeCard", () => {
  describe("aging", () => {
    const card = () => document.querySelector('[data-triage-role="explorer-card-node"]') as HTMLElement;

    it.each(["stagnant", "neglected"] as const)("takes the colour out of a %s project's drawing by its state, with no filter", (state) => {
      for (const presentation of [undefined, "inbox-explorer"] as const) {
        const view = render(<NodeCard now={0} presentation={presentation} node={createNode()} agingState={state} onClick={vi.fn()} />);
        expect(card()).toHaveAttribute("data-aging", state);
        expect(card().style.filter).toBe("");
        view.unmount();
      }
    });

    it("gives none to a fresh, a finished or a built-in one", () => {
      const allDone = { done: 1, counted: 1, allDone: true };
      const view = render(<NodeCard now={0} node={createNode()} onClick={vi.fn()} />);
      expect(card()).not.toHaveAttribute("data-aging");
      view.rerender(<NodeCard now={0} node={createNode({ level: 1 })} count={allDone} agingState="neglected" onClick={vi.fn()} />);
      expect(card()).not.toHaveAttribute("data-aging");
      view.rerender(<NodeCard now={0} node={createNode({ systemRole: "inbox" })} agingState="neglected" onClick={vi.fn()} />);
      expect(card()).not.toHaveAttribute("data-aging");
    });
  });

  describe("on a Grid", () => {
    const DAY = 86_400_000;
    const NOW = new Date(2026, 5, 10, 9).getTime();
    const card = () => document.querySelector('[data-slot="project-card"]') as HTMLElement;
    const mark = () => card().querySelector('[data-part="due"]');
    const some = { done: 4, counted: 18, allDone: false };
    const all = { done: 2, counted: 2, allDone: true };
    const draw = (props: Partial<Parameters<typeof NodeCard>[0]>) =>
      render(<RedrawnScreen><NodeCard now={NOW} node={createNode({ level: 1 })} onClick={vi.fn()} {...props} /></RedrawnScreen>);

    it("shows its drawing in its colour, its name, its progress and its mark", () => {
      draw({ node: createNode({ level: 1, title: "사이트 개편", icon: "Code", deadline: NOW + 5 * DAY }), count: some });
      expect(card().querySelector('[data-slot="project-icon"]')).toHaveAttribute("data-c");
      expect(card()).toHaveTextContent("D-5사이트 개편4/18");
      expect(mark()).toHaveAttribute("data-urgency", "near");
    });

    it("tints its cell once its deadline has passed, not once all in it is done", () => {
      const node = createNode({ level: 1, deadline: NOW - DAY });
      draw({ node, count: some });
      expect(card()).toHaveAttribute("data-urgency", "overdue");
      expect(mark()).toHaveTextContent("마감지남");
      cleanup();
      draw({ node, count: all });
      expect(card()).not.toHaveAttribute("data-urgency");
      expect(card()).toHaveAttribute("data-done");
      expect(mark()).toHaveTextContent("6월 9일");
      expect(card().querySelector('[data-part="check"]')).toHaveAttribute("data-checked");
      cleanup();
      draw({ node: { ...node, level: 0 }, count: all });
      expect(card()).not.toHaveAttribute("data-done");
      expect(mark()).toHaveTextContent("6월 9일");
    });

    it("draws Folder for a stored icon without a drawing and never the name Box", () => {
      draw({ node: createNode({ icon: "Monitor", color: "hsl(33, 41%, 7%)" }) });
      expect(card().querySelector('[data-slot="project-icon"]')).not.toBeNull();
      expect(card()).not.toHaveTextContent("Box");
    });

    it("blinks only when it is told to, and never in the Ideas page's maps", () => {
      draw({ isBlinking: true });
      expect(card()).toHaveAttribute("data-blink");
      cleanup();
      draw({ isBlinking: true, presentation: "inbox-explorer" });
      expect(document.querySelector("[data-blink]")).toBeNull();
    });
  });

  it("keeps Finder selectable without drag or hover lift and removes only its ordinary menu", () => {
    const node = createNode({ title: "Finder selection", icon: "Star" });
    const view = render(<NodeCard now={0} presentation="inbox-explorer" node={node} menu={{ onEdit: vi.fn() }} onClick={vi.fn()} />);
    const card = screen.getByRole("button", { name: node.title });
    expect(card).toHaveClass("cursor-pointer");
    expect(card).not.toHaveClass("cursor-grab", "active:cursor-grabbing");
    fireEvent.pointerEnter(card.parentElement!, { pointerType: "mouse" });
    expect(screen.queryByRole("button", { name: /^Menu for/ })).not.toBeInTheDocument();
    expect(card.parentElement).not.toHaveAttribute("data-card-has-actions");
    const drawing = card.querySelector("[data-slot=project-icon]")!.innerHTML;
    view.rerender(<NodeCard now={0} presentation="inbox-explorer" node={{ ...node, icon: "Heart" }} onClick={vi.fn()} />);
    expect(card.querySelector("[data-slot=project-icon]")!.innerHTML).not.toBe(drawing);
    view.rerender(<NodeCard now={0} node={node} menu={{ onEdit: vi.fn() }} onClick={vi.fn()} />);
    expect(screen.getByRole("button", { name: node.title })).toHaveClass("cursor-grab", "active:cursor-grabbing");
    expect(screen.getByRole("button", { name: /^Menu for/ })).toBeInTheDocument();
  });

  it("keeps Finder identity, ref, motion and independent actions on the actual NodeCard", () => {
    const node = createNode({ title: "Mixed Case Finder", icon: "Monitor" });
    const navigate = vi.fn(), activateUndo = vi.fn();
    const ref = { current: null as HTMLButtonElement | null };
    const view = render(<NodeCard now={0} presentation="inbox-explorer" node={node} onClick={navigate}
      ref={ref} isNewlyPlaced undo={slot({ label: "Undo placement of Mixed Case Finder", disabled: false, reason: "available", onActivate: activateUndo })} />);
    const card = screen.getByRole("button", { name: node.title });
    expect(card).toHaveAttribute("data-card-presentation", "inbox-explorer");
    expect(card).toHaveAttribute("data-triage-role", "explorer-card-node");
    expect(ref.current).toBe(card);
    expect(card.querySelector('[data-slot="project-icon"]')).not.toBeNull();
    expect(card.querySelector('[data-triage-role="explorer-card-chevron"]')).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText(node.title)).toHaveAttribute("data-triage-role", "explorer-card-title");
    fireEvent.click(screen.getByRole("button", { name: "Undo placement of " + node.title }));
    expect(activateUndo).toHaveBeenCalledOnce();
    expect(navigate).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: /^Menu for/ })).not.toBeInTheDocument();
    view.rerender(<NodeCard now={0} node={node} onClick={navigate} ref={ref} />);
    expect(screen.getByRole("button", { name: node.title })).toBe(card);
    expect(card).toHaveAttribute("data-card-presentation", "default");
    expect(card).toHaveAttribute("data-slot", "project-card");
  });
  it("layers an independent semantic Newly Placed marker on the actual card", () => {
    const node = createNode({ title: "Placed node" });
    const { rerender } = render(
      <NodeCard now={0} isNewlyPlaced={true} node={node} onClick={vi.fn()} />,
    );

    const marker = screen.getByText("NEW");
    expect(marker).toHaveAttribute("data-card-marker", "newly-placed");
    expect(marker.closest('[data-newly-placed="true"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: "Placed node" })).toBeInTheDocument();

    rerender(<NodeCard now={0} node={node} onClick={vi.fn()} />);
    expect(screen.queryByText("NEW")).not.toBeInTheDocument();
  });

  it("keeps marker and Undo eligibility independent and never bubbles Undo into navigation", () => {
    const node = createNode({ title: "Undo node" });
    const navigate = vi.fn();
    const activateUndo = vi.fn();
    const { rerender } = render(
      <NodeCard now={0}
        isNewlyPlaced={false}
        node={node}
        onClick={navigate}
        undo={slot({ label: "Undo placement of Undo node", disabled: false, onActivate: activateUndo, reason: "available" })}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Undo placement of Undo node" }));
    expect(activateUndo).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();
    expect(screen.queryByText("NEW")).not.toBeInTheDocument();

    rerender(
      <NodeCard now={0}
        isNewlyPlaced={true}
        node={node}
        onClick={navigate}
        undo={slot({ label: "Undo placement of Undo node", disabled: true, onActivate: activateUndo, reason: "dependencies" })}
      />,
    );
    expect(screen.getByText("NEW")).toBeInTheDocument();
    const unavailableUndo = screen.getByRole("button", {
      name: "Undo placement of Undo node",
    });
    expect(unavailableUndo).toHaveAttribute("aria-disabled", "true");
    expect(unavailableUndo).not.toBeDisabled();
    expect(unavailableUndo).toHaveClass("right-0");
    expect(unavailableUndo).not.toHaveClass("left-0");
    fireEvent.click(unavailableUndo);
    expect(activateUndo).toHaveBeenCalledTimes(1);
  });

  it("keeps short titles visible", () => {
    render(<NodeCard now={0} node={createNode({ title: "Mail" })} onClick={vi.fn()} />);

    expect(screen.getByText("Mail")).toBeInTheDocument();
  });

  it("uses grab cursors and says when it is dragged, without scaling", () => {
    const { rerender } = render(<NodeCard now={0} node={createNode({ title: "Health" })} onClick={vi.fn()} />);
    const card = screen.getByRole("button", { name: "Health" });
    expect(card).toHaveClass("cursor-grab", "active:cursor-grabbing");
    expect(card).not.toHaveAttribute("data-dragging");
    rerender(<NodeCard now={0} isDragging node={createNode({ title: "Health" })} onClick={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Health" })).toHaveAttribute("data-dragging");
  });
});

describe("Task170 Newly Undo pilot Node Q01", () => {
  it("renders an ordinary inbox Undo2 independently and exposes the exact tooltip reason", () => {
    const item=createNode({title:"Pilot node"}); const navigate=vi.fn(), activate=vi.fn();
    const {container}=render(<NodeCard now={0} presentation="inbox-explorer" node={item} onClick={navigate} isNewlyPlaced undo={slot({ label: "Undo placement of Pilot node",disabled:false,reason:"available",sentence:"Undo this placement.",onActivate:activate})} />);
    const action=screen.getByRole("button",{name:"Undo placement of Pilot node"});
    expect(action.querySelector("svg.lucide-undo-2")).not.toBeNull();
    expect(action).not.toHaveTextContent("Undo");
    expect(container.querySelector('[data-card-marker="newly-placed"]')).toHaveTextContent("NEW");
    fireEvent.keyDown(action,{key:"Enter"});fireEvent.keyDown(action,{key:" "});
    expect(navigate).not.toHaveBeenCalled();
    fireEvent.click(action);expect(activate).toHaveBeenCalledOnce();expect(navigate).not.toHaveBeenCalled();
  });
});


it("Task170 Node unavailable Undo exposes its exact reason on semantic focus and preserves its ref", async () => {
  vi.useRealTimers();
  // JSDOM has no layout observer; this shim enables semantic tooltip DOM only.
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  const item=createNode({title:"Tooltip node"});const activate=vi.fn(),navigate=vi.fn(),ref=vi.fn();
  render(<NodeCard now={0} presentation="inbox-explorer" node={item} onClick={navigate} isNewlyPlaced undoActionRef={ref} undo={slot({ label: "Undo placement of Tooltip node",disabled:true,reason:"result-mutated",sentence:"This item changed after placement. Undo is unavailable.",onActivate:activate})} />);
  const action=screen.getByRole("button",{name:"Undo placement of Tooltip node"});
  expect(action).toHaveAttribute("aria-disabled","true");expect(action).not.toBeDisabled();expect(ref).toHaveBeenCalledWith(action);
  fireEvent.focus(action);expect(await screen.findByRole("tooltip")).toHaveTextContent("This item changed after placement. Undo is unavailable.");
  fireEvent.keyDown(action,{key:"Enter"});fireEvent.keyDown(action,{key:" "});fireEvent.click(action);
  expect(activate).not.toHaveBeenCalled();expect(navigate).not.toHaveBeenCalled();
});

describe("Task 179A Explorer truncated-title tooltip", () => {
  const TITLE_ROLE = '[data-triage-role="explorer-title-tooltip"]';
  const item = createNode({ title: "A very long stored title" });
  let view: ReturnType<typeof render>;
  let widths = { scroll: 0, client: 0 };
  let focusVisible = true;
  const originalMatches = Element.prototype.matches;

  beforeEach(() => {
    vi.useRealTimers();
    vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
    widths = { scroll: 200, client: 100 };
    focusVisible = true;
    dndState.active = null;
    Object.defineProperty(HTMLElement.prototype, "scrollWidth", { configurable: true, get: () => widths.scroll });
    Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, get: () => widths.client });
    // jsdom never matches :focus-visible; the gate is exercised through this stub.
    Element.prototype.matches = function (selector: string) {
      if (selector === ":focus-visible") return focusVisible;
      return originalMatches.call(this, selector);
    };
  });

  afterEach(() => {
    delete (HTMLElement.prototype as unknown as Record<string, unknown>).scrollWidth;
    delete (HTMLElement.prototype as unknown as Record<string, unknown>).clientWidth;
    Element.prototype.matches = originalMatches;
  });

  const open = () => document.querySelector(TITLE_ROLE);
  const title = () => document.querySelector('[data-triage-role="explorer-card-title"]') as HTMLElement;
  const root = () => document.querySelector('[data-triage-role="explorer-card-node"]') as HTMLElement;
  const undoProps = slot();
  const hover = () => fireEvent.pointerMove(title(), { pointerType: "mouse" });

  it("shows the full title above a truncated title on pointer hover and none for a fitting title", async () => {
    view = render(<NodeCard now={0} presentation="inbox-explorer" node={item} onClick={vi.fn()} />);
    hover();
    await waitFor(() => expect(open()).toHaveTextContent("A very long stored title"));
    cleanup();
    widths = { scroll: 100, client: 100 };
    view = render(<NodeCard now={0} presentation="inbox-explorer" node={item} onClick={vi.fn()} />);
    hover();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(open()).toBeNull();
  });

  it("detects sub-pixel overflow through a text Range width", async () => {
    widths = { scroll: 100, client: 100 };
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ width: 100 } as DOMRect);
    const rangeSpy = vi.spyOn(document, "createRange").mockReturnValue({
      selectNodeContents: vi.fn(),
      getBoundingClientRect: () => ({ width: 100.4 }),
    } as unknown as Range);
    view = render(<NodeCard now={0} presentation="inbox-explorer" node={item} onClick={vi.fn()} />);
    hover();
    await waitFor(() => expect(open()).not.toBeNull());
    rangeSpy.mockRestore();
    vi.restoreAllMocks();
  });

  it("does not treat a shrink-wrapped title that fits as truncated, even with a fractional width", async () => {
    widths = { scroll: 87, client: 87 };
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ width: 87.36 } as DOMRect);
    vi.spyOn(document, "createRange").mockReturnValue({
      selectNodeContents: vi.fn(),
      getBoundingClientRect: () => ({ width: 87.36 }),
    } as unknown as Range);
    view = render(<NodeCard now={0} presentation="inbox-explorer" node={item} onClick={vi.fn()} />);
    hover();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(open()).toBeNull();
    vi.restoreAllMocks();
  });

  it("opens on card-root focus only when it matches :focus-visible and the card root is the target", async () => {
    view = render(<NodeCard now={0} presentation="inbox-explorer" node={item} onClick={vi.fn()} />);
    focusVisible = false;
    fireEvent.focus(root());
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(open()).toBeNull();
    fireEvent.blur(root());
    focusVisible = true;
    fireEvent.focus(root());
    await waitFor(() => expect(open()).not.toBeNull());
    fireEvent.blur(root());
    await waitFor(() => expect(open()).toBeNull());
  });

  it("does not open when a descendant, not the card root, takes focus", async () => {
    view = render(<NodeCard now={0} presentation="inbox-explorer" node={item} onClick={vi.fn()} isNewlyPlaced undo={undoProps} />);
    fireEvent.focus(screen.getByRole("button", { name: /Undo placement of/ }));
    await waitFor(() => expect(document.querySelector('[data-feedback-role="status-tooltip"]')).not.toBeNull());
    expect(open()).toBeNull();
  });

  it("stays closed after Esc until the pointer leaves the title", async () => {
    view = render(<NodeCard now={0} presentation="inbox-explorer" node={item} onClick={vi.fn()} />);
    hover();
    await waitFor(() => expect(open()).not.toBeNull());
    fireEvent.keyDown(document.body, { key: "Escape" });
    await waitFor(() => expect(open()).toBeNull());
    hover();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(open()).toBeNull();
    fireEvent.pointerLeave(title());
    hover();
    await waitFor(() => expect(open()).not.toBeNull());
  });

  it("keeps a focus-opened tooltip through the scroll that focus causes, until blur", async () => {
    view = render(<NodeCard now={0} presentation="inbox-explorer" node={item} onClick={vi.fn()} />);
    fireEvent.focus(root());
    await waitFor(() => expect(open()).not.toBeNull());
    fireEvent.scroll(document.body);
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(open()).not.toBeNull();
    fireEvent.blur(root());
    await waitFor(() => expect(open()).toBeNull());
  });

  it("keeps a focus-opened title closed after Esc until focus leaves the card", async () => {
    view = render(<NodeCard now={0} presentation="inbox-explorer" node={item} onClick={vi.fn()} />);
    fireEvent.focus(root());
    await waitFor(() => expect(open()).not.toBeNull());
    fireEvent.keyDown(document.body, { key: "Escape" });
    await waitFor(() => expect(open()).toBeNull());
    fireEvent.pointerMove(title(), { pointerType: "mouse" });
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(open()).toBeNull();
    fireEvent.blur(root());
    fireEvent.focus(root());
    await waitFor(() => expect(open()).not.toBeNull());
  });

  it("does not close when the title resizes while open", async () => {
    view = render(<NodeCard now={0} presentation="inbox-explorer" node={item} onClick={vi.fn()} />);
    hover();
    await waitFor(() => expect(open()).not.toBeNull());
    widths = { scroll: 100, client: 100 };
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(open()).not.toBeNull();
  });

  it("shows nothing while a drag is active and closes when one starts", async () => {
    dndState.active = { id: "drag" };
    view = render(<NodeCard now={0} presentation="inbox-explorer" node={item} onClick={vi.fn()} />);
    hover();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(open()).toBeNull();
    dndState.active = null;
    view.rerender(<NodeCard now={0} presentation="inbox-explorer" node={item} onClick={vi.fn()} />);
    fireEvent.pointerLeave(title());
    hover();
    await waitFor(() => expect(open()).not.toBeNull());
    dndState.active = { id: "drag" };
    view.rerender(<NodeCard now={0} presentation="inbox-explorer" node={item} onClick={vi.fn()} />);
    await waitFor(() => expect(open()).toBeNull());
  });

  it("never shows the title and Undo tooltips at once, in either order", async () => {
    view = render(<NodeCard now={0} presentation="inbox-explorer" node={item} onClick={vi.fn()} isNewlyPlaced undo={undoProps} />);
    const undo = screen.getByRole("button", { name: /Undo placement of/ });
    fireEvent.focus(undo);
    await waitFor(() => expect(document.querySelector('[data-feedback-role="status-tooltip"]')).not.toBeNull());
    hover();
    await waitFor(() => expect(open()).not.toBeNull());
    await waitFor(() => expect(document.querySelector('[data-feedback-role="status-tooltip"]')).toBeNull());
    fireEvent.focus(undo);
    await waitFor(() => expect(document.querySelector('[data-feedback-role="status-tooltip"]')).not.toBeNull());
    await waitFor(() => expect(open()).toBeNull());
  });

  it("keeps the accessible name and aria-describedby of the card unchanged while open", async () => {
    view = render(<NodeCard now={0} presentation="inbox-explorer" node={item} onClick={vi.fn()} />);
    const before = [root().getAttribute("aria-label"), root().getAttribute("aria-describedby")];
    hover();
    await waitFor(() => expect(open()).not.toBeNull());
    expect([root().getAttribute("aria-label"), root().getAttribute("aria-describedby")]).toEqual(before);
    expect(open()).toHaveAttribute("aria-hidden", "true");
  });

  describe("on a Grid", () => {
    const onEdit = vi.fn();
    function OnGrid({ onClick = vi.fn(), onPress = vi.fn() }: { onClick?: () => void; onPress?: () => void }) {
      const tooltips = useCardTooltips();
      return (
        <div data-grid-stop="n" data-testid="stop" onBlur={tooltips.onCardBlur} onFocus={tooltips.onCardFocus} onMouseDown={onPress} tabIndex={0}>
          <NodeCard now={0} node={item} menu={{ onEdit }} onClick={onClick} tooltips={tooltips} />
        </div>
      );
    }
    const stop = () => screen.getByTestId("stop");
    const settle = () => new Promise((resolve) => setTimeout(resolve, 30));

    it("opens by the focus of the card's stop and by the pointer on the title", async () => {
      render(<OnGrid />);
      fireEvent.focus(stop());
      await waitFor(() => expect(open()).toHaveTextContent(item.title));
      fireEvent.blur(stop());
      await waitFor(() => expect(open()).toBeNull());
      hover();
      await waitFor(() => expect(open()).not.toBeNull());
    });

    it("shows one at a time, whichever card has the focus and whichever the pointer", async () => {
      render(<><OnGrid /><OnGrid /></>);
      const [first, second] = screen.getAllByTestId("stop");
      const titleOf = (card: HTMLElement) => card.querySelector('[data-triage-role="explorer-card-title"]')!;
      const count = () => document.querySelectorAll(TITLE_ROLE).length;
      fireEvent.focus(first);
      await waitFor(() => expect(titleOf(first)).not.toHaveAttribute("data-state", "closed"));
      fireEvent.pointerMove(titleOf(second), { pointerType: "mouse" });
      await waitFor(() => expect(titleOf(second)).not.toHaveAttribute("data-state", "closed"));
      await waitFor(() => expect(count()).toBe(1));
      expect(titleOf(first)).toHaveAttribute("data-state", "closed");
      fireEvent.blur(first);
      fireEvent.focus(first);
      await waitFor(() => expect(titleOf(second)).toHaveAttribute("data-state", "closed"));
      expect(count()).toBe(1);
    });

    it("gives the focused card its title back once the pointer has left another's, but not after Esc", async () => {
      render(<><OnGrid /><OnGrid /></>);
      const [first, second] = screen.getAllByTestId("stop");
      const titleOf = (card: HTMLElement) => card.querySelector('[data-triage-role="explorer-card-title"]')!;
      const isOpen = (card: HTMLElement) => titleOf(card).getAttribute("data-state") !== "closed";
      fireEvent.focus(first);
      await waitFor(() => expect(isOpen(first)).toBe(true));
      fireEvent.pointerMove(titleOf(second), { pointerType: "mouse" });
      await waitFor(() => expect([isOpen(first), isOpen(second)]).toEqual([false, true]));
      fireEvent.pointerLeave(titleOf(second));
      await waitFor(() => expect([isOpen(first), isOpen(second)]).toEqual([true, false]));
      fireEvent.keyDown(document.body, { key: "Escape" });
      await waitFor(() => expect(isOpen(first)).toBe(false));
      fireEvent.pointerMove(titleOf(second), { pointerType: "mouse" });
      await waitFor(() => expect(isOpen(second)).toBe(true));
      fireEvent.pointerLeave(titleOf(second));
      await waitFor(() => expect(isOpen(second)).toBe(false));
      await settle();
      expect(isOpen(first)).toBe(false);
    });

    it("opens nothing by Esc over another card's title", async () => {
      render(<><OnGrid /><OnGrid /></>);
      const [first, second] = screen.getAllByTestId("stop");
      const other = second.querySelector('[data-triage-role="explorer-card-title"]')!;
      fireEvent.focus(first);
      await waitFor(() => expect(open()).not.toBeNull());
      fireEvent.pointerMove(other, { pointerType: "mouse" });
      await waitFor(() => expect(other).not.toHaveAttribute("data-state", "closed"));
      fireEvent.keyDown(document.body, { key: "Escape" });
      await settle();
      expect(open()).toBeNull();
    });

    it("stays closed for a focus that a finger left behind", async () => {
      render(<OnGrid />);
      fireEvent.pointerDown(document.body, { pointerType: "touch" });
      fireEvent.focus(stop());
      await settle();
      expect(open()).toBeNull();
      fireEvent.blur(stop());
      fireEvent.keyDown(document.body, { key: "Enter" });
      fireEvent.focus(stop());
      await settle();
      expect(open()).toBeNull();
      fireEvent.blur(stop());
      fireEvent.keyDown(document.body, { key: "ArrowRight" });
      fireEvent.focus(stop());
      await waitFor(() => expect(open()).not.toBeNull());
    });

    it("closes while a quick-add field is open", async () => {
      render(<OnGrid />);
      hover();
      await waitFor(() => expect(open()).not.toBeNull());
      act(() => useQuickAddStore.setState({ open: {} } as never));
      await waitFor(() => expect(open()).toBeNull());
      act(() => useQuickAddStore.setState({ open: null } as never));
    });

    it("closes when the card's menu opens, and stays closed while it is open", async () => {
      render(<OnGrid />);
      hover();
      await waitFor(() => expect(open()).not.toBeNull());
      fireEvent.contextMenu(root());
      await waitFor(() => expect(open()).toBeNull());
      hover();
      await settle();
      expect(open()).toBeNull();
    });

    it("stays closed under a window, and closes when one opens by key", async () => {
      render(<OnGrid />);
      hover();
      await waitFor(() => expect(open()).not.toBeNull());
      act(() => useQuickCaptureStore.setState({ activeOverlay: "launcher" } as never));
      await waitFor(() => expect(open()).toBeNull());
      fireEvent.focus(stop());
      await settle();
      expect(open()).toBeNull();
      act(() => useQuickCaptureStore.setState({ activeOverlay: null } as never));
    });

    it("shows nothing while something is dragged", async () => {
      dndState.active = { id: "drag" };
      render(<OnGrid />);
      hover();
      fireEvent.focus(stop());
      await settle();
      expect(open()).toBeNull();
    });
  });
});


describe("Task 247 Undo slot status (NodeCard)", () => {
  const label = "Undo placement of Slot item";

  it.each([
    ["pending", "pending", "loader", false],
    ["unknown", "unknown", "question", true],
    ["reconciling", "reconciling", "question", true],
    ["problem", "problem", "exclamation", true],
  ] as const)("shows the %s status in the slot and emphasis only with ? and !", async (_name, status, glyph, emphasis) => {
    vi.useRealTimers();
    const undo = slot({ label, status, sentence: "Slot sentence." });
    const { container } = render(<NodeCard now={0} presentation="inbox-explorer" node={createNode({ title: "Slot item" })} onClick={vi.fn()} isNewlyPlaced undo={undo} />);
    // The loader waits out the display delay; ? and ! show at once.
    if (glyph === "loader") {
      await waitFor(() => expect(container.querySelector('[data-glyph="loader"]')).not.toBeNull());
    } else {
      expect(container.querySelector(`[data-glyph="${glyph}"]`)).not.toBeNull();
    }
    const button = screen.getByRole("button", { name: label });
    expect(button.querySelector('[data-feedback-role="status-icon"]')).toHaveAttribute("aria-hidden", "true");
    expect(button.querySelector("svg.lucide-undo-2")).toBeNull();
    expect(container.querySelector('[data-triage-role="explorer-card-node"]')?.hasAttribute("data-status-emphasis")).toBe(emphasis);
    expect(container.querySelector('[data-newly-action-kind]')).toBeNull();
    // The status-slot-button role marks only a slot that shows ? or !.
    expect(button.hasAttribute("data-feedback-role")).toBe(emphasis);
  });

  it("describes the slot with the tooltip sentence once and keeps aria-disabled, never disabled", () => {
    const undo = slot({ label, status: "problem", disabled: true, sentence: "Conflict. Slot sentence." });
    render(<NodeCard now={0} presentation="inbox-explorer" node={createNode({ title: "Slot item" })} onClick={vi.fn()} isNewlyPlaced undo={undo} />);
    const button = screen.getByRole("button", { name: label });
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();
    const ids = (button.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean);
    expect(ids).toHaveLength(1);
    expect(document.getElementById(ids[0])).toHaveTextContent("Conflict. Slot sentence.");
  });
});
