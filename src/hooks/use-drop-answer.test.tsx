import { act, cleanup, render, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DropFacts } from "@/lib/utils/drop-answer";
import { DropAnswerProvider, useDropAnswer, useDropFacts } from "./use-drop-answer";

const live = { deletedAt: null, archivedAt: null, systemRole: null, hiddenFromGrid: false };
const project = { id: "p", title: "P", parentId: null, x: 0, y: 0, ...live };
const target = { id: "t", title: "T", parentId: null, x: 1, y: 0, ...live };

const dnd = vi.hoisted(() => ({ over: null as { data: { current: unknown } } | null }));
vi.mock("@dnd-kit/core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@dnd-kit/core")>()),
  useDndContext: () => dnd,
}));

const read = vi.hoisted(() => ({
  store: {} as Record<string, unknown>,
  /** Runs the read again, as a change of the snapshot does. */
  again: null as (() => Promise<void>) | null,
  stopped: 0,
}));
vi.mock("@/lib/db/datastore", () => ({
  liveRead: (run: (store: unknown) => Promise<unknown>) => ({
    subscribe: ({ next }: { next: (value: unknown) => void }) => {
      read.again = async () => next(await run(read.store));
      void read.again();
      return {
        unsubscribe: () => {
          read.again = null;
          read.stopped += 1;
        },
      };
    },
  }),
}));

beforeEach(() => {
  dnd.over = null;
  Object.assign(read, { again: null, stopped: 0 });
  read.store = {
    getAllActiveNodes: async () => [project],
    getAllActiveBits: async () => [],
    getTrashedItems: async () => ({ nodes: [{ ...project, id: "trashed", deletedAt: 1 }], bits: [] }),
    getArchivedItems: async () => ({ nodes: [{ ...project, id: "archived", archivedAt: 1 }], bits: [] }),
  };
});
afterEach(cleanup);

describe("useDropFacts", () => {
  it("reads only during a drag, what is in Trash and in the Archive too, and forgets it after", async () => {
    const { result, rerender } = renderHook(({ on }) => useDropFacts(on), { initialProps: { on: false } });
    expect(read.again).toBeNull();
    await act(async () => rerender({ on: true }));
    expect(result.current?.nodes.map(({ id }) => id)).toEqual(["p", "trashed", "archived"]);
    rerender({ on: false });
    expect([result.current, read.stopped]).toEqual([null, 1]);
  });

  it("follows a change of the account during the drag", async () => {
    const { result } = renderHook(() => useDropFacts(true));
    await act(async () => {});
    read.store.getAllActiveNodes = async () => [];
    await act(async () => void (await read.again?.()));
    expect(result.current?.nodes.map(({ id }) => id)).toEqual(["trashed", "archived"]);
  });
});

describe("DropAnswerProvider", () => {
  const seen = vi.fn();
  const Reader = () => (seen(useDropAnswer()), null);
  const show = (facts: DropFacts | null, over: object | null, card: { id: string; type: "node" } | null = { id: "p", type: "node" }) => {
    dnd.over = over && { data: { current: over } };
    render(<DropAnswerProvider card={card} facts={facts}><Reader /></DropAnswerProvider>);
    return seen.mock.lastCall?.[0];
  };
  const facts = { nodes: [project, target], bits: [] } as unknown as DropFacts;

  it("gives the answer for what the card is over, and changes it with the account though the card is still", () => {
    const over = { kind: "grid-cell", parentId: null, x: 1, y: 0 };
    expect(show(facts, over)).toMatchObject({ kind: "into", into: { id: "t" } });
    expect(show({ ...facts, nodes: [project] } as unknown as DropFacts, over)).toMatchObject({ kind: "move" });
  });

  it("gives none without a drag or before the account is read, and never judges another screen's target", () => {
    const over = { kind: "grid-cell", parentId: null, x: 1, y: 0 };
    expect(show(facts, over, null)).toBeNull();
    expect(show(null, over)).toBeNull();
    expect(show(facts, { kind: "calendar-date", timestamp: 1, dateKey: "d" })).toEqual({ kind: "none" });
  });
});
