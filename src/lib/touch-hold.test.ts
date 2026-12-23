import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { holdToOpenMenu } from "./touch-hold";

const cell = document.createElement("div");
const onMenu = vi.fn((event: Event) => event.preventDefault());
const at = (type: string, x: number, y: number) => cell.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y }));
const press = (pointerType: string) => holdToOpenMenu({ pointerType, target: cell, clientX: 40, clientY: 50 } as unknown as PointerEvent);
const release = () => {
  const event = new Event("touchend", { bubbles: true, cancelable: true });
  cell.dispatchEvent(event);
  return event.defaultPrevented;
};

beforeEach(() => {
  vi.useFakeTimers();
  document.body.append(cell);
  cell.addEventListener("contextmenu", onMenu);
});
afterEach(() => {
  at("pointerup", 0, 0);
  release();
  cell.remove();
  vi.useRealTimers();
  onMenu.mockClear();
});

describe("a long press on an empty cell", () => {
  it.each(["touch", "pen"])("by %s sends a contextmenu event at the press", (type) => {
    press(type);
    vi.advanceTimersByTime(499);
    expect(onMenu).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onMenu).toHaveBeenCalledTimes(1);
    expect(onMenu.mock.calls[0][0]).toMatchObject({ clientX: 40, clientY: 50 });
  });

  it("allows a drift of 5px and ends past it", () => {
    press("touch");
    at("pointermove", 43, 54);
    vi.advanceTimersByTime(500);
    expect(onMenu).toHaveBeenCalledTimes(1);
    press("touch");
    at("pointermove", 44, 55);
    vi.advanceTimersByTime(500);
    expect(onMenu).toHaveBeenCalledTimes(1);
  });

  it.each(["pointerup", "pointercancel", "pointerdown"])("opens nothing after %s", (type) => {
    press("touch");
    at(type, 40, 50);
    vi.advanceTimersByTime(500);
    expect(onMenu).not.toHaveBeenCalled();
  });

  it("does not open a second menu after the browser's own long press", () => {
    press("touch");
    at("contextmenu", 40, 50);
    vi.advanceTimersByTime(500);
    expect(onMenu).toHaveBeenCalledTimes(1);
  });

  it("goes on when the press takes the focus from something, and ends with the window's", () => {
    const field = document.body.appendChild(document.createElement("input"));
    field.focus();
    press("pen");
    field.blur();
    vi.advanceTimersByTime(500);
    expect(onMenu).toHaveBeenCalledTimes(1);
    field.remove();
    press("pen");
    window.dispatchEvent(new Event("blur"));
    vi.advanceTimersByTime(500);
    expect(onMenu).toHaveBeenCalledTimes(1);
  });

  it("does nothing for a mouse", () => {
    press("mouse");
    vi.advanceTimersByTime(500);
    expect(onMenu).not.toHaveBeenCalled();
  });

  it("refuses the click of the finger that is lifted, once, and only after the menu opened", () => {
    press("touch");
    expect(release()).toBe(false);
    vi.advanceTimersByTime(500);
    expect(release()).toBe(true);
    expect(release()).toBe(false);
    press("touch");
    vi.advanceTimersByTime(500);
    at("pointerdown", 40, 50);
    expect(release()).toBe(false);
  });
});
