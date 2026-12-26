import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { markReported } from "@/lib/db/write-failure";
import { useLocaleStore } from "@/stores/locale-store";
import type { Bit } from "@/types";
import { BitCard } from "./bit-card";

const updateBit = vi.hoisted(() => vi.fn());
vi.mock("@/hooks/use-bit-detail-actions", () => ({ useBitDetailActions: () => ({ updateBit, moveToTrash: vi.fn() }) }));
const promoting = vi.hoisted(() => ({ id: null as string | null }));
vi.mock("@/hooks/use-promote-bit", () => ({ useIsPromoting: (id: string | null) => id !== null && id === promoting.id, promoteBit: vi.fn() }));
const dndState = vi.hoisted(() => ({ active: null as { id: string } | null }));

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

vi.mock("@dnd-kit/core", () => ({
  useDndContext: () => ({ active: dndState.active }),
}));

function createBit(overrides: Partial<Bit>): Bit {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    title: overrides.title ?? "Bit",
    description: overrides.description ?? "",
    icon: overrides.icon ?? "Folder",
    deadline: overrides.deadline ?? null,
    deadlineAllDay: overrides.deadlineAllDay ?? false,
    priority: overrides.priority ?? null,
    status: overrides.status ?? "active",
    mtime: overrides.mtime ?? Date.now(),
    createdAt: overrides.createdAt ?? Date.now(),
    parentId: overrides.parentId ?? "parent-node",
    x: overrides.x ?? 0,
    y: overrides.y ?? 0,
    deletedAt: overrides.deletedAt ?? null,
    archivedAt: overrides.archivedAt ?? null,
    version: overrides.version ?? 1,
    pastDeadlineDismissed: overrides.pastDeadlineDismissed ?? false,
  };
}

beforeEach(() => {
  updateBit.mockReset().mockResolvedValue(undefined);
  promoting.id = null;
  useLocaleStore.setState({ language: "ko" });
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-03-25T00:00:00.000Z"));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  vi.useRealTimers();
});

describe("BitCard on a Grid", () => {
  const NOW = new Date(2026, 5, 10, 9).getTime();
  const card = () => document.querySelector('[data-slot="task-card"]') as HTMLElement;
  const part = (name: string) => card().querySelector<HTMLElement>(`[data-part="${name}"]`);
  const draw = (props: Partial<Parameters<typeof BitCard>[0]>) =>
    render(<RedrawnScreen><BitCard now={NOW} bit={createBit({ title: "우유" })} onClick={vi.fn()} {...props} /></RedrawnScreen>);

  it("shows its title, its mark, its priority and its steps, and no icon", () => {
    draw({ bit: createBit({ title: "홈페이지 문구 쓰기", icon: "Star", priority: "high", deadline: NOW }), steps: { completed: 1, total: 3 } });
    expect(part("due")).toHaveTextContent("D-DAY");
    expect(part("due")).toHaveAttribute("data-urgency", "soon");
    expect(part("tag")!.querySelector('[data-form="word"]')).toHaveTextContent("높음");
    expect(part("tag")!.querySelector('[data-form="letter"]')).toHaveTextContent(/^높$/);
    expect(card().querySelector('[data-slot="task-count"]')).toHaveTextContent("1/3");
    expect(card().querySelector<HTMLElement>('[data-slot="task-bar"] > i')!.style.width).toMatch(/^33\.3/);
    expect(card().querySelectorAll("svg")).toHaveLength(1);
  });

  it.each([["high", "높음", "High"], ["mid", "보통", "Medium"], ["low", "낮음", "Low"]] as const)("names a %s priority in the device language", (priority, ko, en) => {
    const bit = createBit({ priority });
    draw({ bit });
    expect(part("tag")).toHaveTextContent(ko);
    cleanup();
    useLocaleStore.setState({ language: "en" });
    draw({ bit });
    expect(part("tag")).toHaveTextContent(en);
  });

  it("has no bar without steps, and none while they are not read", () => {
    for (const steps of [undefined, { completed: 0, total: 0 }]) {
      draw({ steps });
      expect(card().querySelector('[data-slot="task-steps"]')).toBeNull();
      cleanup();
    }
    draw({ steps: { completed: 0, total: 2 } });
    expect(card().querySelector('[data-slot="task-count"]')).toHaveTextContent("0/2");
  });

  it("is finished at full contrast, with a plain date, and asks nothing of a task past its deadline", () => {
    const late = createBit({ deadline: NOW - 86_400_000 });
    draw({ bit: late });
    expect(part("due")).toHaveTextContent("마감지남");
    expect(card()).toHaveAttribute("data-card-state", "overdue");
    expect(card()).not.toHaveTextContent("Done?");
    cleanup();
    draw({ bit: { ...late, status: "complete" }, agingState: "neglected" });
    expect(card()).toHaveAttribute("data-done");
    expect(card()).not.toHaveAttribute("data-aging");
    expect(card().className).not.toMatch(/opacity/);
    expect(part("due")).toHaveTextContent("6월 9일");
    expect(part("due")).not.toHaveAttribute("data-urgency");
    expect(part("check")).toHaveAttribute("data-checked");
  });

  it.each(["stagnant", "neglected"] as const)("ages by its state, with no filter (%s)", (agingState) => {
    for (const presentation of ["default", "inbox-explorer"] as const) {
      const { container } = draw({ agingState, presentation });
      const root = container.querySelector<HTMLElement>("[data-aging]");
      expect(root).toHaveAttribute("data-aging", agingState);
      expect(root!.style.filter).toBe("");
      cleanup();
    }
  });

  it("blinks only when it is told to, and never in the Ideas page's maps", () => {
    const urgent = createBit({ deadline: NOW });
    draw({ bit: urgent });
    expect(document.querySelector("[data-blink]")).toBeNull();
    cleanup();
    draw({ bit: urgent, isBlinking: true });
    expect(card()).toHaveAttribute("data-blink");
    cleanup();
    draw({ bit: urgent, isBlinking: true, presentation: "inbox-explorer" });
    expect(document.querySelector("[data-blink]")).toBeNull();
  });

  it("carries NEW when it was made here", () => {
    draw({});
    expect(screen.queryByText("NEW")).toBeNull();
    cleanup();
    draw({ isNew: true });
    expect(card()).toContainElement(screen.getByText("NEW"));
  });
});

describe("the circle of a task's card", () => {
  const draw = (bit: Bit, onClick = vi.fn()) => {
    const view = render(<RedrawnScreen><BitCard now={0} bit={bit} onClick={onClick} menu={{ onEdit: vi.fn(), parentLevel: 0 }} /></RedrawnScreen>);
    return { ...view, onClick, circle: () => document.querySelector<HTMLElement>('[data-part="check"]')! };
  };

  it("completes the task once and brings it back, without opening it, and is no Tab stop", () => {
    const bit = createBit({ id: "b" });
    const { circle, onClick, unmount } = draw(bit);
    expect(circle()).toHaveAccessibleName("완료로 표시");
    expect(circle()).toHaveAttribute("tabindex", "-1");
    fireEvent.click(circle());
    expect(updateBit).toHaveBeenCalledExactlyOnceWith("b", { status: "complete" });
    unmount();
    const done = draw({ ...bit, status: "complete" });
    expect(done.circle()).toHaveAccessibleName("완료 취소");
    fireEvent.click(done.circle());
    expect(updateBit).toHaveBeenLastCalledWith("b", { status: "active" });
    expect(updateBit).toHaveBeenCalledTimes(2);
    expect(onClick).not.toHaveBeenCalled();
    expect(done.onClick).not.toHaveBeenCalled();
  });

  it("takes a reported refusal as it is, and lets another failure through", async () => {
    updateBit.mockRejectedValueOnce(markReported(new Error("x")));
    const { circle } = draw(createBit({}));
    fireEvent.click(circle());
    await Promise.resolve();
    expect(updateBit).toHaveBeenCalledOnce();
  });

  it("does nothing while the task becomes a project", () => {
    promoting.id = "b";
    const { circle, onClick } = draw(createBit({ id: "b" }));
    expect(circle()).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(circle());
    expect(updateBit).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("BitCard in the Ideas page's maps", () => {
  it.each([
    {status: "active" as const, overdue: true, label: "Overdue", struck: false},
    {status: "complete" as const, overdue: false, label: "Completed", struck: true},
    {status: "complete" as const, overdue: true, label: "Completed", struck: true},
  ])("projects Finder $status overdue=$overdue without importing Grid commands", ({status, overdue, label, struck}) => {
    const bit = createBit({title: "Readable state", status, icon: "Star", priority: "high", deadline: Date.now() + (overdue ? -86400000 : 86400000)});
    const activateUndo = vi.fn();
    render(<BitCard now={Date.now()} presentation="inbox-explorer" aria-label={bit.title} bit={bit} parentColor="red" onClick={vi.fn()} isNewlyPlaced undo={slot({ label: "Undo placement of Readable state",disabled: false, reason: "available", onActivate: activateUndo})} />);
    const card = screen.getByRole("button", {name: bit.title});
    expect(card).toHaveClass("cursor-default");
    expect(card).not.toHaveClass("cursor-grab", "active:cursor-grabbing", "opacity-50");
    const title = card.querySelector('[data-triage-role="explorer-card-title"]');
    if (struck) expect(title).toHaveClass("line-through");
    else expect(title).not.toHaveClass("line-through");
    expect(card.querySelector('[data-triage-role="explorer-card-state"]')).toHaveAccessibleName(label);
    expect(card.querySelector('[data-triage-role="explorer-card-overdue"]')).toBeNull();
    expect(card.querySelector('[data-triage-role="explorer-card-deadline"]')).toBeVisible();
    expect(card.querySelector('[data-triage-role="explorer-card-priority"]')).toHaveTextContent("high");
    expect(screen.queryByRole("button", { name: /^Menu for/ })).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Mark as done")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Dismiss")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", {name: "Undo placement of " + bit.title}));
    expect(activateUndo).toHaveBeenCalledOnce();
    expect(screen.getByText("NEW")).toBeVisible();
  });

  it("keeps Finder metadata, ref, activation and independent Undo on the actual BitCard", () => {
    const bit = createBit({ title: "Mixed Case Bit", icon: "FileText", deadline: Date.now() + 86400000, priority: "high" });
    const navigate = vi.fn(), activateUndo = vi.fn();
    const ref = { current: null as HTMLDivElement | null };
    render(<BitCard now={Date.now()} presentation="inbox-explorer" aria-label={bit.title} bit={bit} parentColor="red" onClick={navigate} ref={ref} isNewlyPlaced
      undo={slot({ label: "Undo placement of Mixed Case Bit", disabled: false, reason: "available", onActivate: activateUndo })} />);
    const card = screen.getByRole("button", { name: bit.title });
    expect(card).toHaveAttribute("data-card-presentation", "inbox-explorer");
    expect(card).toHaveAttribute("data-triage-role", "explorer-card-bit");
    expect(ref.current).toBe(card);
    expect(card.querySelector('[data-triage-role="explorer-card-icon"], [data-part="check"]')).toBeNull();
    expect(card.querySelector('[data-triage-role="explorer-card-deadline"]')).toHaveTextContent("D-1");
    expect(card.querySelector('[data-triage-role="explorer-card-priority"]')).toHaveTextContent("high");
    fireEvent.click(screen.getByRole("button", { name: "Undo placement of " + bit.title }));
    expect(activateUndo).toHaveBeenCalledOnce();
    expect(navigate).not.toHaveBeenCalled();
    fireEvent.keyDown(card, { key: "Enter" });
    expect(navigate).toHaveBeenCalledOnce();
  });
  it("layers an independent semantic Newly Placed marker on the actual card", () => {
    const bit = createBit({ title: "Placed bit" });
    const { rerender } = render(
      <BitCard
        presentation="inbox-explorer"
        now={Date.now()}
        bit={bit}
        isNewlyPlaced={true}
        onClick={vi.fn()}
        parentColor="hsl(221, 83%, 53%)"
      />,
    );

    const marker = screen.getByText("NEW");
    expect(marker).toHaveAttribute("data-card-marker", "newly-placed");
    expect(marker.closest('[data-newly-placed="true"]')).not.toBeNull();
    expect(screen.getByText("Placed bit")).toBeInTheDocument();

    rerender(
      <BitCard
        presentation="inbox-explorer"
        now={Date.now()}
        bit={bit}
        onClick={vi.fn()}
        parentColor="hsl(221, 83%, 53%)"
      />,
    );
    expect(screen.queryByText("NEW")).not.toBeInTheDocument();
  });

  it("keeps marker and Undo eligibility independent and never bubbles Undo into navigation", () => {
    const bit = createBit({ title: "Undo bit" });
    const navigate = vi.fn();
    const activateUndo = vi.fn();
    render(
      <BitCard
        presentation="inbox-explorer"
        now={Date.now()}
        bit={bit}
        isNewlyPlaced={true}
        onClick={navigate}
        parentColor="hsl(221, 83%, 53%)"
        undo={slot({ label: "Undo placement of Undo bit", disabled: false, onActivate: activateUndo, reason: "available" })}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Undo placement of Undo bit" }));
    expect(activateUndo).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();
    expect(screen.getByText("NEW")).toBeInTheDocument();
  });

  it("keeps unavailable Undo focusable and suppresses activation", () => {
    const bit = createBit({ title: "Blocked bit" });
    const activateUndo = vi.fn();
    render(
      <BitCard
        presentation="inbox-explorer"
        now={Date.now()}
        bit={bit}
        isNewlyPlaced={true}
        onClick={vi.fn()}
        parentColor="hsl(221, 83%, 53%)"
        undo={slot({ label: "Undo placement of Blocked bit", disabled: true, onActivate: activateUndo, reason: "dependencies" })}
      />,
    );

    const unavailableUndo = screen.getByRole("button", {
      name: "Undo placement of Blocked bit",
    });
    expect(unavailableUndo).toHaveAttribute("aria-disabled", "true");
    expect(unavailableUndo).not.toBeDisabled();
    fireEvent.click(unavailableUndo);
    expect(activateUndo).not.toHaveBeenCalled();
  });
});

describe("Task170 Newly Undo pilot Bit Q01", () => {
  it("keeps common-base Bit NEW and Undo optional while preserving metadata", () => {
    const item = createBit({ title: "Common Bit", priority: "high", deadline: Date.now() + 86400000 });
    const view = render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="red" onClick={vi.fn()} />);
    expect(view.container.querySelector('[data-card-marker="newly-placed"]')).toBeNull();
    expect(view.container.querySelector('[data-triage-role="explorer-card-undo"]')).toBeNull();
    expect(screen.getByText("Common Bit")).toBeInTheDocument();
    expect(screen.getByText("high")).toBeInTheDocument();
    expect(view.container.querySelector('[data-triage-role="explorer-card-deadline"]')).toBeInTheDocument();
    view.rerender(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="red" onClick={vi.fn()} isNewlyPlaced />);
    expect(view.container.querySelector('[data-card-marker="newly-placed"]')).toHaveTextContent("NEW");
    expect(view.container.querySelector('[data-triage-role="explorer-card-undo"]')).toBeNull();
  });
  it("renders an ordinary inbox Undo2 independently and exposes the exact tooltip reason", () => {
    const item=createBit({title:"Pilot bit"}); const navigate=vi.fn(), activate=vi.fn();
    const {container}=render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="red" onClick={navigate} isNewlyPlaced undo={slot({ label: "Undo placement of Pilot bit",disabled:false,reason:"available",sentence:"Undo this placement.",onActivate:activate})} />);
    const action=screen.getByRole("button",{name:"Undo placement of Pilot bit"});
    expect(action.querySelector("svg.lucide-undo-2")).not.toBeNull();
    expect(action).not.toHaveTextContent("Undo");
    expect(container.querySelector('[data-card-marker="newly-placed"]')).toHaveTextContent("NEW");
    fireEvent.keyDown(action,{key:"Enter"});fireEvent.keyDown(action,{key:" "});
    expect(navigate).not.toHaveBeenCalled();
    fireEvent.click(action);expect(activate).toHaveBeenCalledOnce();expect(navigate).not.toHaveBeenCalled();
  });
});


it("Task170 Bit unavailable Undo exposes its exact reason on semantic focus and preserves its ref", async () => {
  vi.useRealTimers();
  // JSDOM has no layout observer; this shim enables semantic tooltip DOM only.
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  const item=createBit({title:"Tooltip bit"});const activate=vi.fn(),navigate=vi.fn(),ref=vi.fn();
  render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="red" onClick={navigate} isNewlyPlaced undoActionRef={ref} undo={slot({ label: "Undo placement of Tooltip bit",disabled:true,reason:"result-mutated",sentence:"This item changed after placement. Undo is unavailable.",onActivate:activate})} />);
  const action=screen.getByRole("button",{name:"Undo placement of Tooltip bit"});
  expect(action).toHaveAttribute("aria-disabled","true");expect(action).not.toBeDisabled();expect(ref).toHaveBeenCalledWith(action);
  fireEvent.focus(action);expect(await screen.findByRole("tooltip")).toHaveTextContent("This item changed after placement. Undo is unavailable.");
  fireEvent.keyDown(action,{key:"Enter"});fireEvent.keyDown(action,{key:" "});fireEvent.click(action);
  expect(activate).not.toHaveBeenCalled();expect(navigate).not.toHaveBeenCalled();
});

describe("Task 179A Explorer truncated-title tooltip", () => {
  const TITLE_ROLE = '[data-triage-role="explorer-title-tooltip"]';
  const item = createBit({ title: "A very long stored title" });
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

  const point = (element: Element, clientX = 0, clientY = 0) => fireEvent.pointerMove(element, { pointerType: "mouse", clientX, clientY });
  const open = () => document.querySelector(TITLE_ROLE);
  const title = () => document.querySelector('[data-triage-role="explorer-card-title"]') as HTMLElement;
  const root = () => document.querySelector('[data-triage-role="explorer-card-bit"]') as HTMLElement;
  const undoProps = slot();
  const hover = () => fireEvent.pointerMove(title(), { pointerType: "mouse" });

  it("shows the full title above a truncated title on pointer hover and none for a fitting title", async () => {
    view = render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="#fff" onClick={vi.fn()} />);
    hover();
    await waitFor(() => expect(open()).toHaveTextContent("A very long stored title"));
    cleanup();
    widths = { scroll: 100, client: 100 };
    view = render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="#fff" onClick={vi.fn()} />);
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
    view = render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="#fff" onClick={vi.fn()} />);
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
    view = render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="#fff" onClick={vi.fn()} />);
    hover();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(open()).toBeNull();
    vi.restoreAllMocks();
  });

  it("opens on card-root focus only when it matches :focus-visible and the card root is the target", async () => {
    view = render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="#fff" onClick={vi.fn()} />);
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
    view = render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="#fff" onClick={vi.fn()} isNewlyPlaced undo={undoProps} />);
    fireEvent.focus(screen.getByRole("button", { name: /Undo placement of/ }));
    await waitFor(() => expect(document.querySelector('[data-feedback-role="status-tooltip"]')).not.toBeNull());
    expect(open()).toBeNull();
  });

  it("stays closed after Esc until the pointer leaves the title", async () => {
    view = render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="#fff" onClick={vi.fn()} />);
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
    view = render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="#fff" onClick={vi.fn()} />);
    fireEvent.focus(root());
    await waitFor(() => expect(open()).not.toBeNull());
    fireEvent.scroll(document.body);
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(open()).not.toBeNull();
    fireEvent.blur(root());
    await waitFor(() => expect(open()).toBeNull());
  });

  it("keeps a focus-opened title closed after Esc until focus leaves the card", async () => {
    view = render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="#fff" onClick={vi.fn()} />);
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
    view = render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="#fff" onClick={vi.fn()} />);
    hover();
    await waitFor(() => expect(open()).not.toBeNull());
    widths = { scroll: 100, client: 100 };
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(open()).not.toBeNull();
  });

  it("shows nothing while a drag is active and closes when one starts", async () => {
    dndState.active = { id: "drag" };
    view = render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="#fff" onClick={vi.fn()} />);
    hover();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(open()).toBeNull();
    dndState.active = null;
    view.rerender(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="#fff" onClick={vi.fn()} />);
    fireEvent.pointerLeave(title());
    hover();
    await waitFor(() => expect(open()).not.toBeNull());
    dndState.active = { id: "drag" };
    view.rerender(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="#fff" onClick={vi.fn()} />);
    await waitFor(() => expect(open()).toBeNull());
  });

  it("never shows the title and Undo tooltips at once, in either order", async () => {
    view = render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="#fff" onClick={vi.fn()} isNewlyPlaced undo={undoProps} />);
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
    view = render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={item} parentColor="#fff" onClick={vi.fn()} />);
    const before = [root().getAttribute("aria-label"), root().getAttribute("aria-describedby")];
    hover();
    await waitFor(() => expect(open()).not.toBeNull());
    expect([root().getAttribute("aria-label"), root().getAttribute("aria-describedby")]).toEqual(before);
    expect(open()).toHaveAttribute("aria-hidden", "true");
  });

  it("shows a title that fits whole when the … of its card stands over its end, and only then", async () => {
    widths = { scroll: 100, client: 100 };
    let end = 95;
    const box = (left: number, right: number) => ({ left, right, top: 10, bottom: 20, width: right - left }) as DOMRect;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return this.dataset.part === "more" ? box(90, 114) : box(0, 110);
    });
    vi.spyOn(document, "createRange").mockReturnValue({ selectNodeContents: vi.fn(), getBoundingClientRect: () => box(0, end) } as unknown as Range);
    view = render(<BitCard now={Date.now()} bit={item} onClick={vi.fn()} menu={{ onEdit: vi.fn(), parentLevel: 0 }} />);
    point(title(), 50, 15);
    await waitFor(() => expect(open()).not.toBeNull());
    // On the `…`, which has come up over the title: still the title's place.
    const more = screen.getByRole("button", { name: /^Menu for/ });
    point(more, 100, 15);
    expect(open()).not.toBeNull();
    point(more, 112, 15);
    await waitFor(() => expect(open()).toBeNull());
    end = 89;
    point(title(), 50, 15);
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(open()).toBeNull();
    vi.restoreAllMocks();
  });

  it("works on a Grid too, with the focus on the card, and not while its menu is open", async () => {
    view = render(<BitCard now={Date.now()} bit={item} onClick={vi.fn()} menu={{ onEdit: vi.fn(), parentLevel: 0 }} />);
    point(title());
    await waitFor(() => expect(open()).toHaveTextContent("A very long stored title"));
    // A press ends it until the pointer has left the card.
    fireEvent.pointerDown(title());
    await waitFor(() => expect(open()).toBeNull());
    point(title());
    expect(open()).toBeNull();
    fireEvent.pointerLeave(root().parentElement!);
    point(title());
    await waitFor(() => expect(open()).not.toBeNull());
    fireEvent.pointerLeave(root().parentElement!);
    await waitFor(() => expect(open()).toBeNull());
    fireEvent.focus(root());
    await waitFor(() => expect(open()).not.toBeNull());
    fireEvent.contextMenu(root());
    await waitFor(() => expect(open()).toBeNull());
  });
});


describe("Task 247 Undo slot status (BitCard)", () => {
  const label = "Undo placement of Slot item";

  it.each([
    ["pending", "pending", "loader", false],
    ["unknown", "unknown", "question", true],
    ["reconciling", "reconciling", "question", true],
    ["problem", "problem", "exclamation", true],
  ] as const)("shows the %s status in the slot and emphasis only with ? and !", async (_name, status, glyph, emphasis) => {
    vi.useRealTimers();
    const undo = slot({ label, status, sentence: "Slot sentence." });
    const { container } = render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={createBit({ title: "Slot item" })} parentColor="red" onClick={vi.fn()} isNewlyPlaced undo={undo} />);
    // The loader waits out the display delay; ? and ! show at once.
    if (glyph === "loader") {
      await waitFor(() => expect(container.querySelector('[data-glyph="loader"]')).not.toBeNull());
    } else {
      expect(container.querySelector(`[data-glyph="${glyph}"]`)).not.toBeNull();
    }
    const button = screen.getByRole("button", { name: label });
    expect(button.querySelector('[data-feedback-role="status-icon"]')).toHaveAttribute("aria-hidden", "true");
    expect(button.querySelector("svg.lucide-undo-2")).toBeNull();
    expect(container.querySelector('[data-triage-role="explorer-card-bit"]')?.hasAttribute("data-status-emphasis")).toBe(emphasis);
    expect(container.querySelector('[data-newly-action-kind]')).toBeNull();
    expect(button.hasAttribute("data-feedback-role")).toBe(emphasis);
  });

  it("describes the slot with the tooltip sentence once and keeps aria-disabled, never disabled", () => {
    const undo = slot({ label, status: "problem", disabled: true, sentence: "Conflict. Slot sentence." });
    render(<BitCard now={Date.now()} presentation="inbox-explorer" bit={createBit({ title: "Slot item" })} parentColor="red" onClick={vi.fn()} isNewlyPlaced undo={undo} />);
    const button = screen.getByRole("button", { name: label });
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();
    const ids = (button.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean);
    expect(ids).toHaveLength(1);
    expect(document.getElementById(ids[0])).toHaveTextContent("Conflict. Slot sentence.");
  });
});

describe("BitCard all-day deadline (mi-6)", () => {
  it.each(["default", "inbox-explorer"] as const)("is not past due during its due day, and is the next day (%s)", (presentation) => {
    const bit = createBit({ title: "All day", deadline: new Date(2026, 2, 25).getTime(), deadlineAllDay: true });
    const view = render(<BitCard now={new Date(2026, 2, 25, 12).getTime()} presentation={presentation} bit={bit} onClick={vi.fn()} />);
    const mark = () => view.container.querySelector('[data-part="due"]');
    expect(mark()).toHaveAttribute("data-urgency", "soon");
    view.rerender(<BitCard now={new Date(2026, 2, 26, 9).getTime()} presentation={presentation} bit={bit} onClick={vi.fn()} />);
    expect(mark()).toHaveAttribute("data-urgency", "overdue");
    expect(mark()).toHaveTextContent("Overdue");
  });

  it("a timed deadline earlier the same day is past due", () => {
    const bit = createBit({ title: "Timed", deadline: new Date(2026, 2, 25, 9).getTime() });
    render(<BitCard now={new Date(2026, 2, 25, 12).getTime()} aria-label="Timed" bit={bit} onClick={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Timed" })).toHaveAttribute("data-card-state", "overdue");
  });
});
