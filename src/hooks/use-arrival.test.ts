import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

// What it remembers is the module's: each test begins as a tab does.
let useArrival: typeof import("./use-arrival").useArrival;
beforeEach(async () => {
  vi.resetModules();
  ({ useArrival } = await import("./use-arrival"));
});
afterEach(cleanup);
type Place = { page: string; name: string | null; isRead?: boolean };
const rail = (page: string, name: string | null, isRead = true) => renderHook((place: Place) => useArrival(place.page, place.name, place.isRead ?? true), { initialProps: { page, name, isRead } as Place });

it("is one on the first page only when that is Home", () => {
  expect(rail("/", "home").result.current.isArriving).toBe(true);
  cleanup();
});
it("is none on another first page", () => {
  expect(rail("/trash", "trash").result.current.isArriving).toBe(false);
});
it("is none on a first page whose entry is known late", () => {
  const { result, rerender } = rail("/grid/inbox", null, false);
  rerender({ page: "/grid/inbox", name: "inbox" });
  expect(result.current.isArriving).toBe(false);
});
it("is one within a rail and in a rail drawn anew", () => {
  const first = rail("/", "home");
  first.rerender({ page: "/grid/inbox", name: "inbox" });
  expect(first.result.current.isArriving).toBe(true);
  first.unmount();
  expect(rail("/trash", "trash").result.current.isArriving).toBe(true);
});
it("is one in a rail drawn anew whose entry is known late", () => {
  rail("/trash", "trash").unmount();
  const { result, rerender } = rail("/grid/inbox", null, false);
  expect(result.current.isArriving).toBe(false);
  rerender({ page: "/grid/inbox", name: "inbox" });
  expect(result.current.isArriving).toBe(true);
});
it("is none between two pages of one entry, nor on a page that has none", () => {
  const { result, rerender } = rail("/", "home");
  rerender({ page: "/grid/x", name: null });
  expect(result.current.isArriving).toBe(false);
  rerender({ page: "/calendar/weekly", name: "calendar" });
  expect(result.current.isArriving).toBe(true);
  rerender({ page: "/calendar/monthly", name: "calendar" });
  expect(result.current.isArriving).toBe(false);
});
it("is none for an entry that comes to a page already read, nor when that goes and comes", () => {
  const { result, rerender } = rail("/", "home");
  rerender({ page: "/grid/x", name: null });
  rerender({ page: "/grid/x", name: "favorite:x" });
  expect(result.current.isArriving).toBe(false);
  rerender({ page: "/grid/x", name: null });
  rerender({ page: "/grid/x", name: "favorite:x" });
  expect(result.current.isArriving).toBe(false);
  // The next page counts again.
  rerender({ page: "/trash", name: "trash" });
  expect(result.current.isArriving).toBe(true);
});
it("is over once its motion has ended, not that of another part", () => {
  const { result, rerender } = rail("/", "home");
  const end = (animationName: string, current: string | null) => {
    const target = document.createElement("button");
    if (current) target.setAttribute("aria-current", current);
    act(() => result.current.onAnimationEnd({ animationName, target } as never));
  };
  end("home-landing", "page");
  end("sidebar-arrive", null);
  expect(result.current.isArriving).toBe(true);
  end("sidebar-arrive", "page");
  expect(result.current.isArriving).toBe(false);
  rerender({ page: "/trash", name: "trash" });
  expect(result.current.isArriving).toBe(true);
});
it("does not mind an account that is read again", () => {
  const { result, rerender } = rail("/", "home");
  rerender({ page: "/", name: "home", isRead: false });
  expect(result.current.isArriving).toBe(true);
});
