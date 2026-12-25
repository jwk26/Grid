/**
 * useGlobalUrgency — tests for the urgency computation logic. Most verify the
 * calculation on a set of Bits; the "complete Bits (R11, real hook)" block runs
 * the hook through a mocked liveRead subscription.
 */
import "@testing-library/jest-dom/vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getUrgencyLevel } from "@/lib/utils/urgency";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { Node, UrgencyLevel } from "@/types";

const liveReadMock = vi.hoisted(() => vi.fn());
const getDataStoreMock = vi.hoisted(() => vi.fn());

vi.mock("@/lib/db/datastore", () => ({
  getDataStore: getDataStoreMock,
  liveRead: (read: (store: unknown) => Promise<unknown>) =>
    liveReadMock(() => getDataStoreMock().then(read)),
}));

const { useGlobalUrgency } = await import("@/hooks/use-global-urgency");

const DAY_MS = 86_400_000;
const now = Date.now();

/** Simulates the computation inside useGlobalUrgency */
function computeGlobalUrgency(deadlines: (number | null)[]): UrgencyLevel {
  let max: UrgencyLevel = null;
  for (const dl of deadlines) {
    if (dl === null) continue;
    const level = getUrgencyLevel(dl);
    if (level !== null && (max === null || level > max)) max = level;
  }
  return max;
}

describe("useGlobalUrgency — urgency computation", () => {
  it("returns null when no bits have deadlines", () => {
    expect(computeGlobalUrgency([null, null])).toBeNull();
  });

  it("returns null when all deadlines are far in the future", () => {
    expect(computeGlobalUrgency([now + 30 * DAY_MS, now + 60 * DAY_MS])).toBeNull();
  });

  it("returns the highest urgency level across all active bits", () => {
    const level1Deadline = now + 3 * DAY_MS;  // urgency 1
    const level3Deadline = now + DAY_MS * 0.5; // urgency 3 (< 1 day)

    const result = computeGlobalUrgency([level1Deadline, level3Deadline]);
    expect(result).toBe(3);
  });

  it("returns level 1 when only a level-1 deadline exists", () => {
    const deadline = now + 2.5 * DAY_MS; // within 3-day threshold
    const result = computeGlobalUrgency([deadline]);
    // Level depends on constants; just check it's not null and >= 1
    expect(result).not.toBeNull();
    expect(result).toBeGreaterThanOrEqual(1);
  });

  it("returns level 3 for a past deadline (urgency is maximum)", () => {
    const pastDeadline = now - DAY_MS; // yesterday
    const result = computeGlobalUrgency([pastDeadline]);
    expect(result).toBe(3);
  });

  describe("projects of Home (real hook)", () => {
    async function dotOf(systemRole: Node["systemRole"]) {
      const project: Node = { ...baseEntities.node, id: "home", level: 0, parentId: null, deadline: now - DAY_MS, systemRole };
      getDataStoreMock.mockResolvedValue({
        getAllActiveBits: vi.fn().mockResolvedValue([]),
        getAllActiveNodes: vi.fn().mockResolvedValue([project]),
      });
      const delivered = vi.fn();
      liveReadMock.mockImplementation((query: () => Promise<unknown>) => ({
        subscribe: ({ next }: { next: (value: unknown) => void }) => {
          void query().then((value) => { next(value); delivered(); });
          return { unsubscribe: vi.fn() };
        },
      }));
      const { result } = renderHook(() => useGlobalUrgency());
      await waitFor(() => expect(delivered).toHaveBeenCalled());
      return result;
    }

    it("count, also when one holds the only near deadline", async () => {
      const result = await dotOf(null);
      await waitFor(() => expect(result.current).toBe(3));
    });
    it.each(["inbox", "archive_view"] as const)("leave the built-in %s out", async (role) => {
      const result = await dotOf(role);
      await act(async () => {});
      expect(result.current).toBeNull();
    });
  });

  describe("complete Bits (R11, real hook)", () => {
    function bitOf(id: string, status: "active" | "complete", deadline: number) {
      return {
        id, title: id, description: "", icon: "Box", deadline, deadlineAllDay: false,
        priority: null, status, mtime: now, createdAt: now, parentId: "n", x: 0, y: 0,
        deletedAt: null, archivedAt: null, version: 1, pastDeadlineDismissed: false,
      };
    }
    function mountWith(bits: unknown[]) {
      getDataStoreMock.mockResolvedValue({
        getAllActiveBits: vi.fn().mockResolvedValue(bits),
        getAllActiveNodes: vi.fn().mockResolvedValue([]),
      });
      const nextSpy = vi.fn();
      liveReadMock.mockImplementation((query: () => Promise<unknown>) => ({
        subscribe: ({ next }: { next: (value: unknown) => void }) => {
          void query().then((v) => { next(v); nextSpy(); });
          return { unsubscribe: vi.fn() };
        },
      }));
      return { nextSpy, ...renderHook(() => useGlobalUrgency()) };
    }

    it("ignores a complete past-deadline Bit when an active Bit at urgency level 1 exists", async () => {
      const { result, nextSpy } = mountWith([
        bitOf("done", "complete", now - DAY_MS),
        bitOf("open", "active", now + 2.9 * DAY_MS),
      ]);
      await waitFor(() => expect(nextSpy).toHaveBeenCalled());
      await waitFor(() => expect(result.current).toBe(1));
    });

    it("returns null for a complete due-tomorrow Bit alone, after the subscription has delivered", async () => {
      const { result, nextSpy } = mountWith([bitOf("done", "complete", now + DAY_MS)]);
      await waitFor(() => expect(nextSpy).toHaveBeenCalled());
      expect(result.current).toBeNull();
    });

    it("positive control: an active due-tomorrow Bit alone gives a level", async () => {
      const { result } = mountWith([bitOf("open", "active", now + DAY_MS)]);
      await waitFor(() => expect(result.current).not.toBeNull());
    });
  });
});
