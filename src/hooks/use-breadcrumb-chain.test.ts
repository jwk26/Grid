import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useBreadcrumbChain } from "./use-breadcrumb-chain";

const liveRead = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/datastore", () => ({ liveRead }));

const PARENTS: Record<string, string | null> = { top: null, mid: "top", low: "mid", A: "B", B: "A" };

it.each([
  ["low", ["top", "mid", "low"]],
  // Two moves that are not settled can show two projects each inside the other: the path still ends.
  ["A", ["B", "A"]],
])("the path of %s", async (id, path) => {
  let reads = 0;
  const getNode = async (one: string) => {
    if ((reads += 1) > 50) throw new Error("the walk does not end");
    return { id: one, parentId: PARENTS[one] };
  };
  liveRead.mockImplementation((read) => ({
    subscribe: ({ next }: { next: (chain: unknown) => void }) => {
      void read({ getNode }).then(next, () => next([]));
      return { unsubscribe: vi.fn() };
    },
  }));
  const { result } = renderHook(() => useBreadcrumbChain(id));
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); });
  expect(result.current.map((one) => one.id)).toEqual(path);
});
