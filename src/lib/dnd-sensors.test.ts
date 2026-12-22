import { MouseSensor, type SensorProps, type TouchSensorOptions } from "@dnd-kit/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GridMouseSensor, HoldTouchSensor } from "./dnd-sensors";

let card: HTMLElement;
let detach: Array<() => void> = [];

beforeEach(() => {
  vi.useFakeTimers();
  card = document.createElement("div");
  document.body.append(card);
});

afterEach(() => {
  touch("touchcancel", 0, 0);
  vi.runAllTimers();
  for (const off of detach) off();
  detach = [];
  card.remove();
  vi.useRealTimers();
});

function touch(type: string, x: number, y: number) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  const point = { clientX: x, clientY: y };
  // `dnd-kit` reads a plain event's own `clientX`/`clientY`.
  Object.assign(event, { ...point, touches: type === "touchend" ? [] : [point], changedTouches: [point] });
  card.dispatchEvent(event);
  return event;
}

function press(x = 100, y = 50) {
  const calls = { onStart: vi.fn(), onMove: vi.fn(), onEnd: vi.fn(), onCancel: vi.fn(), onAbort: vi.fn(), onPending: vi.fn() };
  const start = touch("touchstart", x, y);
  new HoldTouchSensor({
    active: "a",
    activeNode: {},
    event: start,
    context: { current: {} },
    options: { activationConstraint: { delay: 250, tolerance: 5 } },
    ...calls,
  } as unknown as SensorProps<TouchSensorOptions>);
  const menus: MouseEvent[] = [];
  const record = (event: Event) => menus.push(event as MouseEvent);
  card.addEventListener("contextmenu", record);
  detach.push(() => card.removeEventListener("contextmenu", record));
  return { calls, menus };
}

describe("HoldTouchSensor", () => {
  it("cancels the drag and asks for the menu when a lifted press is released in place", () => {
    const { calls, menus } = press();
    vi.advanceTimersByTime(250);
    expect(calls.onStart).toHaveBeenCalledOnce();
    touch("touchmove", 103, 52);
    const end = touch("touchend", 103, 52);
    expect(calls.onCancel).toHaveBeenCalledOnce();
    expect(calls.onEnd).not.toHaveBeenCalled();
    // No click may follow: it could land on the menu's first row.
    expect(end.defaultPrevented).toBe(true);
    vi.advanceTimersByTime(0);
    expect(menus).toHaveLength(1);
    expect([menus[0].clientX, menus[0].clientY]).toEqual([100, 50]);
  });

  it("ends the drag as usual, with no menu, once the finger passed 5px, even if it came back", () => {
    const { calls, menus } = press();
    vi.advanceTimersByTime(250);
    touch("touchmove", 160, 50);
    touch("touchmove", 100, 50);
    touch("touchend", 100, 50);
    vi.advanceTimersByTime(0);
    expect(calls.onEnd).toHaveBeenCalledOnce();
    expect(calls.onCancel).not.toHaveBeenCalled();
    expect(menus).toHaveLength(0);
  });

  it("leaves a short tap alone", () => {
    const { calls, menus } = press();
    vi.advanceTimersByTime(100);
    const end = touch("touchend", 100, 50);
    vi.advanceTimersByTime(300);
    expect(calls.onStart).not.toHaveBeenCalled();
    expect(end.defaultPrevented).toBe(false);
    expect(menus).toHaveLength(0);
  });

  it("opens nothing when the lifted press is cancelled", () => {
    const { calls, menus } = press();
    vi.advanceTimersByTime(250);
    touch("touchcancel", 100, 50);
    vi.advanceTimersByTime(0);
    expect(calls.onCancel).toHaveBeenCalledOnce();
    expect(menus).toHaveLength(0);
  });

  it("refuses the browser's long-press contextmenu while the finger is down, and not after", () => {
    const { menus } = press();
    vi.advanceTimersByTime(250);
    const early = new MouseEvent("contextmenu", { bubbles: true, cancelable: true });
    card.dispatchEvent(early);
    expect(early.defaultPrevented).toBe(true);
    expect(menus).toHaveLength(0);
    touch("touchmove", 160, 50);
    touch("touchend", 160, 50);
    card.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    expect(menus).toHaveLength(1);
  });
});

describe("GridMouseSensor", () => {
  const activate = (init: MouseEventInit) => {
    const nativeEvent = new MouseEvent("mousedown", init);
    const [{ handler }] = GridMouseSensor.activators;
    return handler({ nativeEvent } as never, {} as never);
  };

  afterEach(() => vi.restoreAllMocks());

  it("starts from the main button only, and not from a Mac's Ctrl+click, which opens the menu", () => {
    const platform = vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel");
    expect(GridMouseSensor.prototype).toBeInstanceOf(MouseSensor);
    expect(activate({ button: 0 })).toBe(true);
    expect(activate({ button: 2 })).toBe(false);
    expect(activate({ button: 0, ctrlKey: true })).toBe(false);
    platform.mockReturnValue("Win32");
    expect(activate({ button: 0, ctrlKey: true })).toBe(true);
  });
});
