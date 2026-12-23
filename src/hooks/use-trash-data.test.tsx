import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { useTrashData } from "./use-trash-data";

const store = vi.hoisted(() => ({ getTrashedItems: vi.fn(), getAllActiveNodes: vi.fn() }));
vi.mock("@/lib/db/datastore", () => ({
  liveRead: (read: (dataStore: unknown) => Promise<unknown>) => ({
    subscribe: ({ next }: { next: (value: unknown) => void }) => {
      void read(store).then(next);
      return { unsubscribe: () => undefined };
    },
  }),
}));
afterEach(cleanup);

it("returns the Inbox with the trashed items, by which a trashed Scratch is told from a Bit", async () => {
  const scratch = { ...baseEntities.bit, parentId: "inbox" };
  store.getTrashedItems.mockResolvedValue({ nodes: [], bits: [scratch] });
  store.getAllActiveNodes.mockResolvedValue([{ ...baseEntities.node, id: "n" }, { ...baseEntities.node, id: "inbox", systemRole: "inbox" }]);
  const { result } = renderHook(() => useTrashData());
  expect(result.current).toMatchObject({ inboxId: null, isLoading: true });
  await waitFor(() => expect(result.current.isLoading).toBe(false));
  expect(result.current).toMatchObject({ inboxId: "inbox", items: { nodes: [], bits: [scratch] } });
});
