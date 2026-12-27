import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { swallowSecondPress, watchPresses, whenPressIsOver } from "./press";

const send = (type: string) => window.dispatchEvent(new Event(type));
const isOver = async () => {
  const done = vi.fn();
  void whenPressIsOver().then(done);
  await vi.advanceTimersByTimeAsync(0);
  return done.mock.calls.length === 1;
};
let until: AbortController;
beforeEach(() => {
  vi.useFakeTimers();
  until = new AbortController();
  watchPresses(until.signal);
});
afterEach(() => {
  until.abort();
  vi.useRealTimers();
});

describe("whenPressIsOver", () => {
  it.each(["pointerup", "pointercancel", "contextmenu"])("waits from the press until a moment after its %s, when its click has come", async (end) => {
    expect(await isOver()).toBe(true);
    send("pointerdown");
    await vi.advanceTimersByTimeAsync(5_000);
    expect(await isOver()).toBe(false);
    send(end);
    expect(await isOver()).toBe(false);
    await vi.advanceTimersByTimeAsync(50);
    expect(await isOver()).toBe(true);
  });

  it("waits for a second press that began before the first was over", async () => {
    send("pointerdown");
    send("pointerup");
    await vi.advanceTimersByTimeAsync(30);
    send("pointerdown");
    await vi.advanceTimersByTimeAsync(50);
    expect(await isOver()).toBe(false);
    send("pointerup");
    await vi.advanceTimersByTimeAsync(50);
    expect(await isOver()).toBe(true);
  });

  it("follows none once the page is gone", async () => {
    send("pointerdown");
    until.abort();
    expect(await isOver()).toBe(true);
    send("pointerdown");
    expect(await isOver()).toBe(true);
  });
});

describe("swallowSecondPress", () => {
  it.each([
    ["mouse", 6, false],
    ["mouse", 7, true],
    ["touch", 32, false],
    ["touch", 33, true],
  ])("by %s, a second press %ipx away reaches the page: %s", (pointerType, clientX, isHeard) => {
    const heard = vi.fn();
    document.body.addEventListener("pointerdown", heard, { signal: until.signal });
    swallowSecondPress({ clientX: 0, clientY: 0 });
    const press = new MouseEvent("pointerdown", { bubbles: true, clientX, clientY: 0 });
    Object.defineProperty(press, "pointerType", { value: pointerType });
    document.body.dispatchEvent(press);
    expect(heard).toHaveBeenCalledTimes(isHeard ? 1 : 0);
    window.dispatchEvent(new MouseEvent("click", { detail: 1 }));
    vi.advanceTimersByTime(500);
  });
});
