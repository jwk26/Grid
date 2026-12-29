import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

// What it remembers is the module's: each test begins as a tab does.
let useArrival: typeof import("./use-arrival").useArrival;
beforeEach(async () => {
  vi.resetModules();
  ({ useArrival } = await import("./use-arrival"));
});
afterEach(cleanup);
type Place = { page: string; name: string | null };
const rail = (page: string, name: string | null) => renderHook((place: Place) => useArrival(place.page, place.name), { initialProps: { page, name } });

it("is one on the first page only when that is Home", () => {
  expect(rail("/", "home").result.current).toBe(true);
  cleanup();
});
it("is none on another first page", () => {
  expect(rail("/trash", "trash").result.current).toBe(false);
});
it("is none on a first page whose entry is known late", () => {
  const { result, rerender } = rail("/grid/inbox", null);
  rerender({ page: "/grid/inbox", name: "inbox" });
  expect(result.current).toBe(false);
});
it("is one within a rail and in a rail drawn anew", () => {
  const first = rail("/", "home");
  first.rerender({ page: "/grid/inbox", name: "inbox" });
  expect(first.result.current).toBe(true);
  first.unmount();
  expect(rail("/trash", "trash").result.current).toBe(true);
});
it("is one in a rail drawn anew whose entry is known late", () => {
  rail("/trash", "trash").unmount();
  const { result, rerender } = rail("/grid/inbox", null);
  expect(result.current).toBe(false);
  rerender({ page: "/grid/inbox", name: "inbox" });
  expect(result.current).toBe(true);
});
it("is none between two pages of one entry, nor on a page that has none", () => {
  const { result, rerender } = rail("/", "home");
  rerender({ page: "/grid/x", name: null });
  expect(result.current).toBe(false);
  rerender({ page: "/calendar/weekly", name: "calendar" });
  expect(result.current).toBe(true);
  rerender({ page: "/calendar/monthly", name: "calendar" });
  expect(result.current).toBe(false);
});
