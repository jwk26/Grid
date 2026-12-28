import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { markReported } from "@/lib/db/write-failure";
import type { Node } from "@/types";
import { useFavorites } from "./use-favorites";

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
afterEach(() => vi.unstubAllGlobals());

it("is null until read, then follows the Favorites in their order, and lets go", async () => {
  const { result, unmount } = renderHook(() => useFavorites());
  expect(result.current.favorites).toBeNull();
  await act(() => emit([node("b", 1), node("none", null), node("a", 0)]));
  expect(result.current.favorites?.map(({ id }) => id)).toEqual(["a", "b"]);
  await act(() => emit([node("none", null)]));
  expect(result.current.favorites).toEqual([]);
  unmount();
  expect(unsubscribe).toHaveBeenCalledTimes(1);
});

it("adds at the last place shown for the window's height, or at a place; moves; removes", async () => {
  const { result } = renderHook(() => useFavorites());
  vi.stubGlobal("innerHeight", 960);
  await result.current.add("x");
  vi.stubGlobal("innerHeight", 640);
  await result.current.add("x");
  await result.current.add("x", 0);
  await result.current.move("x", 2);
  await result.current.remove("x");
  expect(setFavorite.mock.calls).toEqual([["x", { lastOf: 5 }], ["x", { lastOf: 4 }], ["x", 0], ["x", 2], ["x", null]]);
});

it("drops a failure the store has reported, and no other", async () => {
  const { result } = renderHook(() => useFavorites());
  setFavorite.mockRejectedValueOnce(markReported(new Error("refused")));
  await expect(result.current.add("x")).resolves.toBeUndefined();
  setFavorite.mockRejectedValueOnce(new Error("a defect"));
  await expect(result.current.add("x")).rejects.toThrow("a defect");
});
