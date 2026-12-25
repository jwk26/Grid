import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useNow } from "@/hooks/use-now";

const HOUR = 3_600_000;
const DAY_START = new Date(2026, 5, 10).getTime();
const NINE = DAY_START + 9 * HOUR;
const MIDNIGHT = new Date(2026, 5, 11).getTime();

let visibility: DocumentVisibilityState = "visible";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NINE);
  visibility = "visible";
  vi.spyOn(document, "visibilityState", "get").mockImplementation(() => visibility);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const pass = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
function mount(moments: number[] = []) {
  let draws = 0;
  const view = renderHook(({ list }) => { draws += 1; return useNow(list); }, { initialProps: { list: moments } });
  return { ...view, draws: () => draws };
}

describe("useNow", () => {
  it("stands still until local midnight, then again until the next", () => {
    const { result, draws } = mount();
    pass(MIDNIGHT - NINE - 1);
    expect(result.current).toBe(NINE);
    expect(draws()).toBe(1);
    pass(1);
    expect(result.current).toBe(MIDNIGHT);
    pass(24 * HOUR - 1);
    expect(result.current).toBe(MIDNIGHT);
    pass(1);
    expect(result.current).toBe(MIDNIGHT + 24 * HOUR);
  });

  it("changes right after each moment, the earliest first, and passes over those behind", () => {
    const { result, draws } = mount([NINE + 2 * HOUR, NINE - HOUR, NINE + HOUR]);
    pass(HOUR);
    expect(result.current).toBe(NINE);
    pass(1);
    expect(result.current).toBe(NINE + HOUR + 1);
    pass(HOUR);
    expect(result.current).toBe(NINE + 2 * HOUR + 1);
    expect(draws()).toBe(3);
  });

  it("counts a moment that arrives when it is already behind the clock, though not behind the kept time", () => {
    const { result, rerender } = mount();
    pass(6 * HOUR);
    expect(result.current).toBe(NINE);
    rerender({ list: [NINE + 5 * HOUR] });
    pass(0);
    expect(result.current).toBe(NINE + 6 * HOUR);
  });

  it("finds a moment that came while the computer slept, without an event", () => {
    const { result } = mount([NINE + HOUR]);
    // Asleep: the clock goes on and the timers do not.
    vi.setSystemTime(NINE + 5 * HOUR);
    pass(60_000);
    expect(result.current).toBe(NINE + 5 * HOUR + 60_000);
  });

  it("takes the clock's time when it was set back", () => {
    const { result } = mount();
    vi.setSystemTime(NINE - 2 * HOUR);
    pass(60_000);
    expect(result.current).toBe(NINE - 2 * HOUR + 60_000);
  });

  it("takes the time when the tab is looked at again, by either sign, and not when it is hidden", () => {
    const { result } = mount();
    pass(1000);
    visibility = "hidden";
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    expect(result.current).toBe(NINE);
    visibility = "visible";
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    expect(result.current).toBe(NINE + 1000);
    pass(1000);
    act(() => void window.dispatchEvent(new Event("focus")));
    expect(result.current).toBe(NINE + 2000);
  });

  it("keeps one timer, and leaves neither it nor a listener behind", () => {
    const { rerender, unmount } = mount([NINE + HOUR]);
    expect(vi.getTimerCount()).toBe(1);
    rerender({ list: [NINE + 2 * HOUR] });
    act(() => void window.dispatchEvent(new Event("focus")));
    pass(HOUR);
    pass(HOUR + 1);
    expect(vi.getTimerCount()).toBe(1);
    const gone = [vi.spyOn(document, "removeEventListener"), vi.spyOn(window, "removeEventListener")];
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    expect(gone.map((spy) => spy.mock.calls.map(([type]) => type))).toEqual([["visibilitychange"], ["focus"]]);
  });
});
