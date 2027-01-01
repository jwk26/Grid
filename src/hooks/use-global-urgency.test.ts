import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { Bit, Node } from "@/types";

type Observer = { next: (value: unknown) => void };
const harness = vi.hoisted(() => ({ read: null as unknown, observer: null as unknown, reads: 0, unsubscribe: vi.fn() }));

vi.mock("@/lib/db/datastore", () => ({
  liveRead: (read: unknown) => ({
    subscribe: (observer: unknown) => {
      harness.reads += 1;
      Object.assign(harness, { read, observer });
      return { unsubscribe: harness.unsubscribe };
    },
  }),
}));

const { useGlobalUrgency } = await import("@/hooks/use-global-urgency");

const HOUR = 3_600_000;
const day = (n: number, hour = 0) => new Date(2026, 5, 10 + n, hour).getTime();
const NOW = day(0, 9);

const node = (over: Partial<Node>): Node => ({ ...baseEntities.node, systemRole: null, ...over });
const bit = (over: Partial<Bit>): Bit => ({ ...baseEntities.bit, priority: null, status: "active", parentId: "home", ...over });

/** What the account holds now, as a snapshot change delivers it. */
const emit = (nodes: Node[], bits: Bit[] = []) =>
  act(async () => {
    const store = { getAllActiveNodes: async () => nodes, getAllActiveBits: async () => bits };
    (harness.observer as Observer).next(await (harness.read as (s: unknown) => Promise<unknown>)(store));
  });

/** Hour by hour, since a screen draws again only when an `act` ends. */
const until = (time: number) => {
  while (Date.now() < time) act(() => void vi.advanceTimersByTime(Math.min(HOUR, time - Date.now())));
};

async function levelOf(nodes: Node[], bits: Bit[] = []) {
  const view = renderHook(() => useGlobalUrgency());
  await emit(nodes, bits);
  return view.result.current;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
  harness.reads = 0;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("useGlobalUrgency", () => {
  it("is null before the first read, without a deadline, and with one eight days on", async () => {
    expect(renderHook(() => useGlobalUrgency()).result.current).toBeNull();
    expect(await levelOf([node({ id: "home" })], [bit({}), bit({ deadline: day(8), deadlineAllDay: true })])).toBeNull();
  });

  it("gives the most urgent level of the account, tasks and projects alike", async () => {
    const near = bit({ id: "a", deadline: day(7), deadlineAllDay: true });
    const soon = node({ id: "p", parentId: "home", level: 1, deadline: day(3, 23) });
    const past = bit({ id: "c", deadline: day(0, 8) });
    expect(await levelOf([], [near])).toBe("near");
    expect(await levelOf([soon], [near])).toBe("soon");
    expect(await levelOf([soon], [past, near])).toBe("overdue");
  });

  it("does not call a deadline due today all day overdue (Phase 57 mi-7)", async () => {
    expect(await levelOf([], [bit({ deadline: day(0), deadlineAllDay: true })])).toBe("soon");
  });

  it("leaves a complete task out (R11)", async () => {
    const done = bit({ id: "done", status: "complete", deadline: day(-1) });
    expect(await levelOf([], [done])).toBeNull();
    expect(await levelOf([], [done, bit({ id: "open", deadline: day(5) })])).toBe("near");
  });

  it.each(["inbox", "archive_view"] as const)("leaves the built-in %s out", async (systemRole) => {
    expect(await levelOf([node({ systemRole, deadline: day(-1) })])).toBeNull();
  });

  it("leaves an idea out, whatever date it has", async () => {
    const inbox = node({ id: "inbox", systemRole: "inbox" });
    const idea = bit({ id: "idea", parentId: "inbox", deadline: day(-1) });
    expect(await levelOf([inbox], [idea])).toBeNull();
    expect(await levelOf([inbox, node({ id: "home" })], [idea, bit({ id: "task", deadline: day(5) })])).toBe("near");
  });

  it.each([
    ["on Home", { id: "p", parentId: null, level: 0 }],
    ["inside another", { id: "p", parentId: "home", level: 1 }],
  ])("a project %s counts while it is empty or has something open, and not once all is done", async (_, place) => {
    const project = node({ ...place, deadline: day(-1) });
    const task = (id: string, status: Bit["status"]) => bit({ id, parentId: "p", status });
    const { result } = renderHook(() => useGlobalUrgency());
    await emit([project]);
    expect(result.current).toBe("overdue");
    await emit([project], [task("a", "complete"), task("b", "active")]);
    expect(result.current).toBe("overdue");
    await emit([project], [task("a", "complete"), task("b", "complete")]);
    expect(result.current).toBeNull();
    await emit([project], [task("a", "complete"), task("b", "complete"), task("new", "active")]);
    expect(result.current).toBe("overdue");
  });

  it("changes by time alone, with no other read", async () => {
    const { result, unmount } = renderHook(() => useGlobalUrgency());
    await emit([], [bit({ deadline: day(4, 12) })]);
    const seen = [result.current];
    until(day(1));
    seen.push(result.current);
    until(day(4, 12));
    seen.push(result.current);
    until(day(4, 12) + 1);
    seen.push(result.current);
    expect(seen).toEqual(["near", "soon", "soon", "overdue"]);
    expect(harness.reads).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("sees at once a deadline that arrives when it has already passed", async () => {
    const { result } = renderHook(() => useGlobalUrgency());
    await emit([]);
    act(() => void vi.advanceTimersByTime(6 * HOUR));
    await emit([], [bit({ deadline: NOW + 5 * HOUR })]);
    act(() => void vi.advanceTimersByTime(0));
    expect(result.current).toBe("overdue");
  });
});
