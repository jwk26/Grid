import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { markReported } from "@/lib/db/write-failure";
import type { Node } from "@/types";
import { addFavorite, moveFavorite, removeFavorite, useFavorites } from "./use-favorites";

const mocks = vi.hoisted(() => ({ getDataStore: vi.fn(), liveRead: vi.fn() }));
vi.mock("@/lib/db/datastore", () => mocks);

const unsubscribe = vi.fn();
const setFavorite = vi.fn();
let emit: (nodes: Node[]) => Promise<void>;
const node = (id: string, favoriteOrder: number | null): Node => ({ ...baseEntities.node, parentId: null, id, favoriteOrder });

beforeEach(() => {
  vi.clearAllMocks();
  setFavorite.mockResolvedValue(undefined);
  mocks.getDataStore.mockResolvedValue({ setFavorite });
  mocks.liveRead.mockImplementation((read) => ({
    subscribe: ({ next }: { next: (value: unknown) => void }) => {
      emit = async (nodes) => next(await read({ getAllActiveNodes: async () => nodes }));
      return { unsubscribe };
    },
  }));
});
afterEach(async () => {
  cleanup();
  await new Promise((done) => setTimeout(done));
  vi.unstubAllGlobals();
});

it("is null until read, then follows the Favorites in their order, and lets go", async () => {
  const { result, unmount } = renderHook(() => useFavorites());
  expect(result.current.favorites).toBeNull();
  await act(() => emit([node("b", 1), node("none", null), node("a", 0)]));
  expect(result.current.favorites?.map(({ id }) => id)).toEqual(["a", "b"]);
  expect(result.current.nodes).toHaveLength(3);
  await act(() => emit([node("none", null)]));
  expect(result.current.favorites).toEqual([]);
  unmount();
  expect(unsubscribe).toHaveBeenCalledTimes(1);
});

it("hands what it has read to the rail that takes its place, and to none after a time without one", async () => {
  const later = () => act(() => new Promise((done) => setTimeout(done, 5)));
  const first = renderHook(() => useFavorites());
  await act(() => emit([node("a", 0)]));
  // Drawn before the first one is gone, as on a change of the page.
  first.unmount();
  const second = renderHook(() => useFavorites());
  expect(second.result.current.favorites).toHaveLength(1);
  await later();
  const third = renderHook(() => useFavorites());
  expect(third.result.current.favorites).toHaveLength(1);
  second.unmount();
  third.unmount();
  await later();
  expect(renderHook(() => useFavorites()).result.current.favorites).toBeNull();
});

it("adds at the last place shown for the window's height, or at a place; moves; removes", async () => {
  vi.stubGlobal("innerHeight", 960);
  await addFavorite("x");
  vi.stubGlobal("innerHeight", 640);
  await addFavorite("x");
  await addFavorite("x", 0);
  await moveFavorite("x", 2);
  await removeFavorite("x");
  expect(setFavorite.mock.calls).toEqual([["x", { lastOf: 5 }], ["x", { lastOf: 4 }], ["x", 0], ["x", 2], ["x", null]]);
});

it("drops a failure the store has reported, and no other", async () => {
  setFavorite.mockRejectedValueOnce(markReported(new Error("refused")));
  await expect(addFavorite("x")).resolves.toBeUndefined();
  setFavorite.mockRejectedValueOnce(new Error("a defect"));
  await expect(addFavorite("x")).rejects.toThrow("a defect");
});
