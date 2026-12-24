import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getConnectionMonitor } from "@/lib/db/connection";
import type {
  AddBreakdownCommand,
  DataStore,
  DeleteBreakdownCommand,
} from "@/lib/db/datastore";
import type { ScratchBreakdown } from "@/lib/db/schema";
import {
  useTriageOperationLock,
  type TriageOperationLock,
} from "@/hooks/use-triage-operation-lock";
import type { Bit } from "@/types";
import type { CreatedAtSortDirection } from "@/stores/triage-preferences-store";
import { useScratchBreakdowns } from "./use-scratch-breakdowns";
import { createScratchTitleBlockerHandle } from "./use-scratch-breakdowns";

const getDataStoreMock = vi.hoisted(() => vi.fn());
const liveReadMock = vi.hoisted(() => vi.fn());
// The toast helper raises the toast part through `toast.custom()` (Task 282); this records the
// part's text, tone and glyph with the sonner options.
const toastWarning = vi.hoisted(() => vi.fn());

vi.mock("sonner", () => ({
  toast: {
    custom: (jsx: (id: string) => { props: { text: string; tone: string; glyph?: string } }, options: { id: string }) => {
      const { props } = jsx(options.id);
      if (props.tone === "warning") toastWarning(props.text, { ...options, glyph: props.glyph });
      return options.id;
    },
    dismiss: vi.fn(),
  },
}));

vi.mock("@/lib/db/datastore", () => ({
  getDataStore: getDataStoreMock,
  liveRead: (read: (store: unknown) => Promise<unknown>) =>
    liveReadMock(() => getDataStoreMock().then(read)),
}));

type BreakdownQueryResult = {
  scratchBitId: string;
  rows: ScratchBreakdown[];
  archiveEligible: boolean;
};

type LiveQueryObserver = {
  next: (value: BreakdownQueryResult) => void;
  error: (error: unknown) => void;
};

type LiveQuerySubscription = {
  observer?: LiveQueryObserver;
  query: () => Promise<BreakdownQueryResult>;
  unsubscribe: ReturnType<typeof vi.fn>;
};

const subscriptions: LiveQuerySubscription[] = [];

function createScratchBreakdown(
  overrides: Partial<ScratchBreakdown> = {},
): ScratchBreakdown {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    scratchBitId: overrides.scratchBitId ?? "scratch-bit-1",
    content: overrides.content ?? "breakdown content",
    order: overrides.order ?? 0,
    createdAt: overrides.createdAt ?? 1,
    consumedAt: overrides.consumedAt ?? null,
    version: overrides.version ?? 1,
  };
}

function createScratch(overrides: Partial<Bit> = {}): Bit {
  return {
    id: overrides.id ?? "scratch-1",
    title: overrides.title ?? "Original title",
    description: overrides.description ?? "",
    icon: overrides.icon ?? "sparkles",
    deadline: overrides.deadline ?? null,
    deadlineAllDay: overrides.deadlineAllDay ?? false,
    priority: overrides.priority ?? null,
    status: overrides.status ?? "active",
    mtime: overrides.mtime ?? 1,
    createdAt: overrides.createdAt ?? 1,
    parentId: overrides.parentId ?? "inbox",
    x: overrides.x ?? 0,
    y: overrides.y ?? 0,
    deletedAt: overrides.deletedAt ?? null,
    archivedAt: overrides.archivedAt ?? null,
    version: overrides.version ?? 3,
    pastDeadlineDismissed: overrides.pastDeadlineDismissed ?? false,
  };
}

function createOperationLock(): TriageOperationLock & {
  acquire: ReturnType<typeof vi.fn>;
  release: ReturnType<typeof vi.fn>;
} {
  let activeOperation: TriageOperationLock["activeOperation"] = null;
  const acquire = vi.fn((kind, operationId) => {
    if (activeOperation !== null) return false;
    activeOperation = { kind, operationId };
    return true;
  });
  const release = vi.fn((operationId, status) => {
    if (
      activeOperation?.operationId !== operationId ||
      !["applied", "already_applied", "not_applied", "rejected", "conflict"].includes(status)
    ) {
      return false;
    }
    activeOperation = null;
    return true;
  });
  return {
    get activeOperation() {
      return activeOperation;
    },
    isLocked: () => activeOperation !== null,
    acquire,
    release,
  };
}

function createDataStore() {
  return {
    getScratchBreakdowns: vi.fn().mockResolvedValue([]),
    getScratchArchiveEligibility: vi.fn().mockResolvedValue({
      eligible: false,
      scratch: null,
      consumedCount: 0,
      unconsumedCount: 0,
      stagedCandidateCount: 0,
    }),
    addBreakdown: vi.fn(),
    reconcileAddBreakdown: vi.fn(),
    deleteBreakdown: vi.fn(),
    reconcileDeleteBreakdown: vi.fn(),
    saveScratchTitle: vi.fn(),
    reconcileSaveScratchTitle: vi.fn(),
    saveBreakdown: vi.fn(),
    reconcileSaveBreakdown: vi.fn(),
  } as unknown as DataStore & {
    getScratchBreakdowns: ReturnType<typeof vi.fn>;
    getScratchArchiveEligibility: ReturnType<typeof vi.fn>;
    addBreakdown: ReturnType<typeof vi.fn>;
    reconcileAddBreakdown: ReturnType<typeof vi.fn>;
    deleteBreakdown: ReturnType<typeof vi.fn>;
    reconcileDeleteBreakdown: ReturnType<typeof vi.fn>;
    saveScratchTitle: ReturnType<typeof vi.fn>;
    reconcileSaveScratchTitle: ReturnType<typeof vi.fn>;
    saveBreakdown: ReturnType<typeof vi.fn>;
    reconcileSaveBreakdown: ReturnType<typeof vi.fn>;
  };
}

function addCommand(): AddBreakdownCommand {
  return {
    operationId: "11111111-1111-4111-8111-111111111111",
    breakdownId: "22222222-2222-4222-8222-222222222222",
    scratchBitId: "33333333-3333-4333-8333-333333333333",
    scratchExpectedVersion: 4,
    content: "first note",
  };
}

function deleteCommand(): DeleteBreakdownCommand {
  return {
    operationId: "44444444-4444-4444-8444-444444444444",
    breakdownId: "55555555-5555-4555-8555-555555555555",
    expectedVersion: 2,
    scratchBitId: "33333333-3333-4333-8333-333333333333",
    scratchExpectedVersion: 4,
  };
}

function emitBreakdowns(
  value: ScratchBreakdown[],
  archiveEligible = false,
  scratchBitId = "scratch-1",
) {
  act(() => {
    subscriptions.at(-1)?.observer?.next({
      scratchBitId,
      rows: value,
      archiveEligible,
    });
  });
}

describe("useScratchBreakdowns", () => {
  let dataStore: ReturnType<typeof createDataStore>;

  beforeEach(() => {
    getConnectionMonitor().setForced(null);
    vi.clearAllMocks();
    subscriptions.length = 0;
    dataStore = createDataStore();
    getDataStoreMock.mockResolvedValue(dataStore);
    liveReadMock.mockImplementation(
      (query: () => Promise<BreakdownQueryResult>) => {
        const subscription: LiveQuerySubscription = {
          query,
          unsubscribe: vi.fn(),
        };
        subscriptions.push(subscription);

        return {
          subscribe: (observer: LiveQueryObserver) => {
            subscription.observer = observer;
            void query().then(observer.next).catch(observer.error);
            return { unsubscribe: subscription.unsubscribe };
          },
        };
      },
    );
  });

  it("returns an empty list without subscribing when scratchBitId is null", () => {
    const { result } = renderHook(() => useScratchBreakdowns(null));

    expect(result.current.breakdowns).toEqual([]);
    expect(result.current.isReady).toBe(false);
    expect(result.current.isArchiveEligible).toBe(false);
    expect(result.current.editor).toEqual(
      expect.objectContaining({
        snapshot: null,
        titleBlocker: null,
        openScratchTitle: expect.any(Function),
        openBreakdown: expect.any(Function),
        changeDraft: expect.any(Function),
        save: expect.any(Function),
        reconcile: expect.any(Function),
        useMine: expect.any(Function),
        useLatest: expect.any(Function),
        cancel: expect.any(Function),
        invalidate: expect.any(Function),
        stayHere: expect.any(Function),
      }),
    );
    expect(liveReadMock).not.toHaveBeenCalled();
    expect(getDataStoreMock).not.toHaveBeenCalled();
  });

  it("distinguishes the first current snapshot from an authoritative empty snapshot", () => {
    const { result } = renderHook(() => useScratchBreakdowns("scratch-1"));

    expect(result.current.breakdowns).toEqual([]);
    expect(result.current.isReady).toBe(false);

    emitBreakdowns([], false, "scratch-other");
    expect(result.current.isReady).toBe(false);

    emitBreakdowns([], false, "scratch-1");
    expect(result.current.breakdowns).toEqual([]);
    expect(result.current.isReady).toBe(true);
  });

  it("subscribes to scratch breakdowns for the selected scratch bit", async () => {
    const rows = [
      createScratchBreakdown({
        id: "row-1",
        scratchBitId: "scratch-1",
        content: "first row",
      }),
    ];

    const { result } = renderHook(() => useScratchBreakdowns("scratch-1"));

    await waitFor(() => {
      expect(dataStore.getScratchBreakdowns).toHaveBeenCalledWith("scratch-1");
      expect(dataStore.getScratchArchiveEligibility).toHaveBeenCalledWith(
        "scratch-1",
      );
    });

    emitBreakdowns(rows);

    expect(liveReadMock).toHaveBeenCalledTimes(1);
    expect(result.current.breakdowns).toEqual(rows);
  });

  it("dispatches the authoritative Add command and retains its terminal state slot", async () => {
    const command = addCommand();
    dataStore.addBreakdown.mockResolvedValue({
      operationId: command.operationId,
      status: "applied",
      breakdown: null,
      scratch: null,
    });
    const { result } = renderHook(() =>
      useScratchBreakdowns(command.scratchBitId),
    );

    await waitFor(() => {
      expect(dataStore.getScratchBreakdowns).toHaveBeenCalledWith(
        command.scratchBitId,
      );
    });

    await act(async () => {
      await expect(result.current.addBreakdown(command)).resolves.toMatchObject({
        status: "applied",
      });
    });

    expect(dataStore.addBreakdown).toHaveBeenCalledWith(command);
    expect(result.current.operations).toEqual([
      expect.objectContaining({
        kind: "add",
        operationId: command.operationId,
        phase: "terminal",
        status: "applied",
      }),
    ]);
  });

  it("preserves an unknown Add identity and reconciles without resending Add", async () => {
    const command = addCommand();
    dataStore.addBreakdown.mockRejectedValue(new Error("unknown transport outcome"));
    dataStore.reconcileAddBreakdown.mockResolvedValue({
      operationId: command.operationId,
      status: "not_applied",
      breakdown: null,
      scratch: null,
    });
    const { result } = renderHook(() =>
      useScratchBreakdowns(command.scratchBitId),
    );

    await act(async () => {
      await expect(result.current.addBreakdown(command)).resolves.toEqual({
        operationId: command.operationId,
        outcome: "unknown",
      });
    });
    expect(result.current.operations).toEqual([
      expect.objectContaining({ phase: "unknown", operationId: command.operationId }),
    ]);

    await act(async () => {
      await expect(
        result.current.reconcileAddBreakdown(command),
      ).resolves.toMatchObject({ status: "not_applied" });
    });

    expect(dataStore.addBreakdown).toHaveBeenCalledTimes(1);
    expect(dataStore.reconcileAddBreakdown).toHaveBeenCalledWith(command);
    expect(result.current.operations).toEqual([
      expect.objectContaining({ phase: "terminal", status: "not_applied" }),
    ]);
  });

  it("keeps the account_limit rejection on the terminal Add operation", async () => {
    const command = addCommand();
    const rejection = { code: "account_limit", table: "scratch_breakdowns", limit: 300 };
    dataStore.addBreakdown.mockResolvedValue({
      operationId: command.operationId,
      status: "rejected",
      breakdown: null,
      scratch: null,
      rejection,
    });
    const { result } = renderHook(() => useScratchBreakdowns(command.scratchBitId));

    await act(async () => {
      await result.current.addBreakdown(command);
    });

    expect(result.current.operations).toEqual([
      expect.objectContaining({ phase: "terminal", status: "rejected", rejection }),
    ]);
  });

  it("dispatches and reconciles the authoritative Delete command identity", async () => {
    const command = deleteCommand();
    dataStore.deleteBreakdown.mockRejectedValue(new Error("unknown transport outcome"));
    dataStore.reconcileDeleteBreakdown.mockResolvedValue({
      operationId: command.operationId,
      status: "applied",
      breakdown: null,
      candidate: null,
      scratch: null,
    });
    const { result } = renderHook(() => useScratchBreakdowns("scratch-1"));

    await act(async () => {
      await expect(result.current.deleteBreakdown(command)).resolves.toEqual({
        operationId: command.operationId,
        outcome: "unknown",
      });
      await expect(
        result.current.reconcileDeleteBreakdown(command),
      ).resolves.toMatchObject({ status: "applied" });
    });

    expect(dataStore.deleteBreakdown).toHaveBeenCalledWith(command);
    expect(dataStore.reconcileDeleteBreakdown).toHaveBeenCalledWith(command);
  });

  it("retains the Delete source snapshot when reactive truth disappears during an unknown outcome", async () => {
    const command = deleteCommand();
    const source = createScratchBreakdown({
      id: command.breakdownId,
      scratchBitId: command.scratchBitId,
      content: "Retained source",
      version: command.expectedVersion,
    });
    dataStore.deleteBreakdown.mockRejectedValue(
      new Error("commit may have applied before transport failed"),
    );
    const { result } = renderHook(() =>
      useScratchBreakdowns(command.scratchBitId),
    );
    emitBreakdowns([source], false, command.scratchBitId);

    await act(async () => {
      await expect(result.current.deleteBreakdown(command)).resolves.toEqual({
        operationId: command.operationId,
        outcome: "unknown",
      });
    });
    emitBreakdowns([], false, command.scratchBitId);

    expect(result.current.operations).toEqual([
      expect.objectContaining({
        kind: "delete",
        phase: "unknown",
        sourceSnapshot: source,
      }),
    ]);
    expect(result.current.breakdowns).toEqual([source]);
  });

  it.each([
    ["DESC", ["newer-low-order-a", "newer-low-order-b", "newer-high-order", "older"]],
    ["ASC", ["older", "newer-low-order-a", "newer-low-order-b", "newer-high-order"]],
  ] as const)(
    "sorts active rows by createdAt %s then order and stable id",
    (sort, expectedIds) => {
      const { result } = renderHook(() =>
        useScratchBreakdowns("scratch-1", sort as CreatedAtSortDirection),
      );
      emitBreakdowns([
        createScratchBreakdown({
          id: "newer-high-order",
          createdAt: 20,
          order: 2,
        }),
        createScratchBreakdown({ id: "older", createdAt: 10, order: 8 }),
        createScratchBreakdown({
          id: "newer-low-order-b",
          createdAt: 20,
          order: 1,
        }),
        createScratchBreakdown({
          id: "newer-low-order-a",
          createdAt: 20,
          order: 1,
        }),
      ]);

      expect(result.current.breakdowns.map(({ id }) => id)).toEqual(
        expectedIds,
      );
    },
  );

  it("removes consumed rows from the active projection while retaining completion evidence", () => {
    const { result } = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC"),
    );

    emitBreakdowns([
      createScratchBreakdown({ id: "active", consumedAt: null }),
      createScratchBreakdown({ id: "consumed", consumedAt: 25 }),
    ]);

    expect(result.current.breakdowns.map(({ id }) => id)).toEqual(["active"]);
    expect(result.current.consumedBreakdownCount).toBe(1);
    expect(result.current.hasObservedBreakdownHistory).toBe(true);
  });

  it("distinguishes an observed all-deleted history from a never-used empty snapshot", () => {
    const { result } = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC"),
    );

    emitBreakdowns([], false, "scratch-a");
    expect(result.current.hasObservedBreakdownHistory).toBe(false);

    emitBreakdowns([createScratchBreakdown({ id: "row-1" })]);
    emitBreakdowns([], false, "scratch-b");

    expect(result.current.breakdowns).toEqual([]);
    expect(result.current.consumedBreakdownCount).toBe(0);
    expect(result.current.hasObservedBreakdownHistory).toBe(true);
  });

  it("retains observed deletion history per Scratch across selection switches", () => {
    const { result, rerender } = renderHook(
      ({ scratchBitId }: { scratchBitId: string }) =>
        useScratchBreakdowns(scratchBitId, "DESC"),
      { initialProps: { scratchBitId: "scratch-a" } },
    );

    emitBreakdowns(
      [createScratchBreakdown({ id: "row-a", scratchBitId: "scratch-a" })],
      false,
      "scratch-a",
    );
    emitBreakdowns([], false, "scratch-a");
    expect(result.current.hasObservedBreakdownHistory).toBe(true);

    rerender({ scratchBitId: "scratch-b" });
    emitBreakdowns([]);
    expect(result.current.hasObservedBreakdownHistory).toBe(false);

    rerender({ scratchBitId: "scratch-a" });
    emitBreakdowns([]);
    expect(result.current.hasObservedBreakdownHistory).toBe(true);
  });

  it("fails completion closed until repository archive eligibility is authoritative", () => {
    const { result } = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC"),
    );

    expect(result.current.isArchiveEligible).toBe(false);

    emitBreakdowns(
      [createScratchBreakdown({ id: "consumed", consumedAt: 25 })],
      true,
    );

    expect(result.current.isArchiveEligible).toBe(true);
  });

  it("opens a Scratch-title editor, tracks dirty validation, and exposes a synchronous blocker", async () => {
    const lock = createOperationLock();
    const scratch = createScratch();
    const { result } = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC", { operationLock: lock }),
    );

    act(() => {
      expect(result.current.editor.openScratchTitle(scratch)).toBe(true);
    });
    expect(result.current.editor.snapshot).toMatchObject({
      target: { kind: "scratch-title", id: scratch.id },
      phase: "pristine",
      base: { value: scratch.title, version: scratch.version },
      draft: scratch.title,
      focusIntent: "field-end",
    });
    expect(result.current.editor.titleBlocker).toBe("open");

    act(() => result.current.editor.changeDraft("Changed title"));
    expect(result.current.editor.snapshot).toMatchObject({
      phase: "dirty",
      draft: "Changed title",
    });
    expect(result.current.editor.titleBlocker).toBe("dirty");

    act(() => result.current.editor.changeDraft("   "));
    await act(async () => {
      expect(await result.current.editor.save()).toBe(false);
    });
    expect(result.current.editor.snapshot).toMatchObject({ phase: "validation" });
    expect(dataStore.saveScratchTitle).not.toHaveBeenCalled();
  });

  it("blocks Edit open/save behind the shared lock and acquires edit synchronously before dispatch", async () => {
    const lock = createOperationLock();
    expect(lock.acquire("add", "add-1")).toBe(true);
    const { result } = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC", { operationLock: lock }),
    );

    act(() => {
      expect(result.current.editor.openScratchTitle(createScratch())).toBe(false);
    });
    expect(result.current.editor.snapshot).toBeNull();

    expect(lock.release("add-1", "applied")).toBe(true);
    act(() => {
      expect(result.current.editor.openScratchTitle(createScratch())).toBe(true);
      result.current.editor.changeDraft("Changed title");
      expect(
        result.current.editor.openBreakdown(
          createScratchBreakdown({ id: "row-competing" }),
          false,
        ),
      ).toBe(false);
    });
    expect(result.current.editor.snapshot).toMatchObject({
      target: { kind: "scratch-title" },
      draft: "Changed title",
    });
    expect(lock.acquire("delete", "delete-1")).toBe(true);
    await act(async () => {
      expect(await result.current.editor.save()).toBe(false);
    });
    expect(dataStore.saveScratchTitle).not.toHaveBeenCalled();
    expect(lock.release("delete-1", "not_applied")).toBe(true);
    dataStore.saveScratchTitle.mockImplementation(async (command) => {
      expect(lock.activeOperation).toEqual({
        kind: "edit",
        operationId: command.operationId,
      });
      return {
        operationId: command.operationId,
        status: "applied",
        scratch: createScratch({ title: command.title, version: 4 }),
      };
    });

    await act(async () => {
      expect(await result.current.editor.save()).toBe(true);
    });
    expect(dataStore.saveScratchTitle).toHaveBeenCalledTimes(1);
    expect(result.current.editor.snapshot).toBeNull();
    expect(result.current.editor.focusIntent).toBe("edit-trigger");
    expect(lock.activeOperation).toBeNull();
  });

  it("retains edit identity through unknown reconciliation and releases only at terminal conflict", async () => {
    const lock = createOperationLock();
    const scratch = createScratch({ title: "A", version: 3 });
    dataStore.saveScratchTitle.mockRejectedValue(new Error("unknown outcome"));
    dataStore.reconcileSaveScratchTitle.mockResolvedValue({
      operationId: "unused",
      status: "conflict",
      scratch: createScratch({ title: "A", version: 5 }),
    });
    const { result } = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC", { operationLock: lock }),
    );
    act(() => {
      result.current.editor.openScratchTitle(scratch);
      result.current.editor.changeDraft("Mine");
    });

    await act(async () => {
      expect(await result.current.editor.save()).toBe(false);
    });
    const operationId = lock.activeOperation?.operationId;
    expect(operationId).toBeTruthy();
    expect(result.current.editor.snapshot).toMatchObject({ phase: "unknown" });
    expect(result.current.editor.titleBlocker).toBe("reconciling");
    expect(lock.release).not.toHaveBeenCalledWith(operationId, expect.anything());

    dataStore.reconcileSaveScratchTitle.mockImplementation(async (command) => ({
      operationId: command.operationId,
      status: "conflict",
      scratch: createScratch({ title: "A", version: 5 }),
    }));
    await act(async () => {
      expect(await result.current.editor.reconcile()).toBe(false);
    });
    expect(result.current.editor.snapshot).toMatchObject({
      phase: "conflict",
      latest: { value: "A", version: 5 },
      draft: "Mine",
    });
    expect(result.current.editor.titleBlocker).toBe("conflicted");
    expect(lock.release).toHaveBeenCalledWith(operationId, "conflict");
  });

  it("enters unknown on a thrown save, never resends it, and keeps the lock", async () => {
    const lock = createOperationLock();
    dataStore.saveScratchTitle.mockRejectedValue(new Error("request lost"));
    const { result } = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC", { operationLock: lock }),
    );
    const navigate = vi.fn();
    act(() => {
      result.current.editor.openScratchTitle(createScratch({ title: "A", version: 3 }));
      result.current.editor.changeDraft("Mine");
    });
    await act(async () => {
      expect(await result.current.editor.save(navigate)).toBe(false);
    });
    expect(result.current.editor.snapshot).toMatchObject({
      phase: "unknown",
      draft: "Mine",
      pendingIntent: false,
      command: expect.objectContaining({ title: "Mine" }),
    });
    expect(result.current.editor.titleBlocker).toBe("reconciling");
    expect(lock.activeOperation).not.toBeNull();

    // Save, Cancel and edits do nothing in unknown; nothing is resent.
    await act(async () => {
      expect(await result.current.editor.save()).toBe(false);
    });
    act(() => {
      expect(result.current.editor.cancel()).toBe(false);
      result.current.editor.changeDraft("Other");
    });
    expect(dataStore.saveScratchTitle).toHaveBeenCalledTimes(1);
    expect(result.current.editor.snapshot).toMatchObject({
      phase: "unknown",
      draft: "Mine",
    });
    expect(navigate).not.toHaveBeenCalled();
  });

  it("reconciles from unknown through reconciling, and a throw returns to unknown", async () => {
    const lock = createOperationLock();
    dataStore.saveBreakdown.mockRejectedValue(new Error("request lost"));
    const { result } = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC", { operationLock: lock }),
    );
    act(() => {
      result.current.editor.openBreakdown(
        createScratchBreakdown({ id: "row-1", content: "A", version: 2 }),
        false,
      );
      result.current.editor.changeDraft("Mine");
    });
    await act(async () => void (await result.current.editor.save()));
    const operationId = lock.activeOperation?.operationId;
    expect(result.current.editor.snapshot).toMatchObject({ phase: "unknown" });

    let rejectReconcile: (error: Error) => void = () => {};
    dataStore.reconcileSaveBreakdown.mockImplementationOnce(
      () => new Promise((_, reject) => (rejectReconcile = reject)),
    );
    let pending: Promise<boolean> = Promise.resolve(false);
    await act(async () => {
      pending = result.current.editor.reconcile();
      await vi.waitFor(() =>
        expect(dataStore.reconcileSaveBreakdown).toHaveBeenCalledTimes(1),
      );
    });
    expect(result.current.editor.snapshot).toMatchObject({ phase: "reconciling" });
    await act(async () => {
      rejectReconcile(new Error("still lost"));
      await pending;
    });
    expect(result.current.editor.snapshot).toMatchObject({ phase: "unknown" });
    expect(lock.activeOperation?.operationId).toBe(operationId);

    dataStore.reconcileSaveBreakdown.mockImplementationOnce(async (command) => ({
      operationId: command.operationId,
      status: "not_applied",
      breakdown: null,
    }));
    await act(async () => {
      expect(await result.current.editor.reconcile()).toBe(false);
    });
    expect(result.current.editor.snapshot).toMatchObject({
      phase: "not_applied",
      draft: "Mine",
    });
    expect(lock.activeOperation).toBeNull();
    expect(dataStore.saveBreakdown).toHaveBeenCalledTimes(1);
  });

  it("closes with the applied answer of a reconcile from unknown", async () => {
    const lock = createOperationLock();
    dataStore.saveScratchTitle.mockRejectedValue(new Error("request lost"));
    const { result } = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC", { operationLock: lock }),
    );
    act(() => {
      result.current.editor.openScratchTitle(createScratch({ title: "A", version: 3 }));
      result.current.editor.changeDraft("Mine");
    });
    await act(async () => void (await result.current.editor.save()));
    dataStore.reconcileSaveScratchTitle.mockImplementationOnce(async (command) => ({
      operationId: command.operationId,
      status: "applied",
      scratch: createScratch({ title: "Mine", version: 4 }),
    }));
    await act(async () => {
      expect(await result.current.editor.reconcile()).toBe(true);
    });
    expect(result.current.editor.snapshot).toBeNull();
    expect(lock.activeOperation).toBeNull();
  });

  describe("invalidation while a save is unconfirmed (mi-3)", () => {
    async function openUnknown(lock: ReturnType<typeof createOperationLock>) {
      dataStore.saveScratchTitle.mockRejectedValue(new Error("request lost"));
      const hook = renderHook(() =>
        useScratchBreakdowns("scratch-1", "DESC", { operationLock: lock }),
      );
      act(() => {
        hook.result.current.editor.openScratchTitle(createScratch({ title: "A", version: 3 }));
        hook.result.current.editor.changeDraft("Mine");
      });
      await act(async () => void (await hook.result.current.editor.save()));
      return hook;
    }

    it("sends exactly one read-only reconcile when invalidated offline, keeps Close unavailable and offers Check again", async () => {
      const lock = createOperationLock();
      const { result } = await openUnknown(lock);
      dataStore.reconcileSaveScratchTitle.mockRejectedValue(new Error("offline"));
      await act(async () => {
        result.current.editor.invalidate();
        result.current.editor.invalidate();
      });
      await act(async () => {});
      expect(dataStore.reconcileSaveScratchTitle).toHaveBeenCalledTimes(1);
      expect(dataStore.saveScratchTitle).toHaveBeenCalledTimes(1);
      expect(result.current.editor.snapshot).toMatchObject({
        phase: "invalidated",
        command: expect.objectContaining({ title: "Mine" }),
        copyableDraft: "Mine",
      });
      expect(lock.activeOperation).not.toBeNull();
      act(() => {
        expect(result.current.editor.cancel()).toBe(false);
        result.current.editor.invalidate();
      });
      await act(async () => {});
      expect(dataStore.reconcileSaveScratchTitle).toHaveBeenCalledTimes(1);

      dataStore.reconcileSaveScratchTitle.mockImplementationOnce(async (command) => ({
        operationId: command.operationId,
        status: "conflict",
        scratch: null,
      }));
      await act(async () => {
        await result.current.editor.reconcile();
      });
      expect(lock.activeOperation).toBeNull();
      expect(result.current.editor.snapshot).toMatchObject({
        phase: "invalidated",
        command: null,
      });
      act(() => {
        expect(result.current.editor.cancel()).toBe(true);
      });
      expect(result.current.editor.snapshot).toBeNull();
    });

    it("a terminal background answer releases the lock so other writes work again", async () => {
      const lock = createOperationLock();
      const { result } = await openUnknown(lock);
      dataStore.reconcileSaveScratchTitle.mockImplementation(async (command) => ({
        operationId: command.operationId,
        status: "conflict",
        scratch: null,
      }));
      await act(async () => {
        result.current.editor.invalidate();
      });
      await act(async () => {});
      expect(lock.activeOperation).toBeNull();
      expect(lock.acquire("add", "add-1")).toBe(true);
      expect(result.current.editor.snapshot).toMatchObject({
        phase: "invalidated",
        command: null,
      });
    });

    it("invalidation during saving followed by a thrown request takes the same path", async () => {
      const lock = createOperationLock();
      let rejectSave: (error: Error) => void = () => {};
      dataStore.saveScratchTitle.mockImplementation(
        () => new Promise((_, reject) => (rejectSave = reject)),
      );
      const { result } = renderHook(() =>
        useScratchBreakdowns("scratch-1", "DESC", { operationLock: lock }),
      );
      act(() => {
        result.current.editor.openScratchTitle(createScratch({ title: "A", version: 3 }));
        result.current.editor.changeDraft("Mine");
      });
      await act(async () => {
        void result.current.editor.save();
        await vi.waitFor(() => expect(dataStore.saveScratchTitle).toHaveBeenCalledTimes(1));
      });
      act(() => result.current.editor.invalidate());
      expect(result.current.editor.snapshot).toMatchObject({ phase: "invalidated" });
      expect(dataStore.reconcileSaveScratchTitle).not.toHaveBeenCalled();
      // Check again waits while the original request is out.
      await act(async () => {
        expect(await result.current.editor.reconcile()).toBe(false);
      });
      expect(dataStore.reconcileSaveScratchTitle).not.toHaveBeenCalled();
      dataStore.reconcileSaveScratchTitle.mockImplementation(async (command) => ({
        operationId: command.operationId,
        status: "applied",
        scratch: createScratch({ title: "Mine", version: 4 }),
      }));
      await act(async () => {
        rejectSave(new Error("request lost"));
      });
      await act(async () => {});
      expect(dataStore.reconcileSaveScratchTitle).toHaveBeenCalledTimes(1);
      expect(dataStore.saveScratchTitle).toHaveBeenCalledTimes(1);
      expect(lock.activeOperation).toBeNull();
      expect(result.current.editor.snapshot).toMatchObject({
        phase: "invalidated",
        command: null,
      });
    });
  });

  it("uses only the acknowledged ABA latest version for Use mine and Use latest writes nothing", async () => {
    const lock = createOperationLock();
    dataStore.saveScratchTitle
      .mockImplementationOnce(async (command) => ({
        operationId: command.operationId,
        status: "conflict",
        scratch: createScratch({ title: "A", version: 5 }),
      }))
      .mockImplementationOnce(async (command) => ({
        operationId: command.operationId,
        status: "applied",
        scratch: createScratch({ title: command.title, version: 6 }),
      }));
    const { result } = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC", { operationLock: lock }),
    );
    act(() => {
      result.current.editor.openScratchTitle(createScratch({ title: "A", version: 3 }));
      result.current.editor.changeDraft("Mine");
    });
    await act(async () => void (await result.current.editor.save()));
    await act(async () => {
      expect(await result.current.editor.useMine()).toBe(true);
    });
    expect(dataStore.saveScratchTitle).toHaveBeenLastCalledWith(
      expect.objectContaining({ expectedVersion: 5, baseTitle: "A", title: "Mine" }),
    );

    dataStore.saveScratchTitle.mockImplementationOnce(async (command) => ({
      operationId: command.operationId,
      status: "conflict",
      scratch: createScratch({ title: "Latest", version: 7 }),
    }));
    act(() => {
      result.current.editor.openScratchTitle(createScratch({ title: "Base", version: 6 }));
      result.current.editor.changeDraft("Draft");
    });
    await act(async () => void (await result.current.editor.save()));
    const callsBeforeUseLatest = dataStore.saveScratchTitle.mock.calls.length;
    act(() => expect(result.current.editor.useLatest()).toBe(true));
    expect(dataStore.saveScratchTitle).toHaveBeenCalledTimes(callsBeforeUseLatest);
    expect(result.current.editor.snapshot).toBeNull();
  });

  it("keeps the draft and shows the offline toast, without a phase change, an RPC or a lock, when saving offline", async () => {
    const lock = createOperationLock();
    const acquire = vi.spyOn(lock, "acquire");
    getConnectionMonitor().setForced("offline");
    const { result } = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC", { operationLock: lock }),
    );
    act(() => {
      result.current.editor.openScratchTitle(createScratch());
      result.current.editor.changeDraft("Offline draft");
    });
    const before = result.current.editor.snapshot;
    await act(async () => expect(await result.current.editor.save()).toBe(false));
    await act(async () => expect(await result.current.editor.save()).toBe(false));
    expect(result.current.editor.snapshot).toEqual(before);
    expect(result.current.editor.snapshot).toMatchObject({
      phase: "dirty",
      draft: "Offline draft",
      focusIntent: before?.focusIntent,
    });
    expect(dataStore.saveScratchTitle).not.toHaveBeenCalled();
    expect(acquire).not.toHaveBeenCalled();
    // One shared toast: a repeat updates the one visible toast and counts the attempts.
    expect(toastWarning).toHaveBeenCalledTimes(2);
    expect(toastWarning).toHaveBeenNthCalledWith(
      1,
      "You're offline. Changes can't be saved right now.",
      expect.objectContaining({ glyph: "wifi-off" }),
    );
    expect(toastWarning).toHaveBeenNthCalledWith(
      2,
      "You're offline. 2 changes weren't saved.",
      expect.objectContaining({ id: toastWarning.mock.calls[0][1]?.id, glyph: "wifi-off" }),
    );

    act(() => getConnectionMonitor().setForced(null));
    dataStore.saveScratchTitle.mockImplementation(async (command) => ({
      operationId: command.operationId,
      status: "not_applied",
      scratch: createScratch(),
    }));
    await act(async () => expect(await result.current.editor.save()).toBe(false));
    expect(result.current.editor.snapshot).toMatchObject({
      phase: "not_applied",
      draft: "Offline draft",
    });
  });

  it("rejects staged row saves and preserves a copyable draft on lifecycle invalidation", async () => {
    const lock = createOperationLock();
    const row = createScratchBreakdown({ id: "row-1", content: "Base", version: 2 });
    const { result } = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC", { operationLock: lock }),
    );

    act(() => expect(result.current.editor.openBreakdown(row, true)).toBe(false));
    expect(result.current.editor.snapshot).toBeNull();
    act(() => {
      expect(result.current.editor.openBreakdown(row, false)).toBe(true);
      result.current.editor.changeDraft("Protected draft");
      result.current.editor.invalidate();
    });
    expect(result.current.editor.snapshot).toMatchObject({
      phase: "invalidated",
      draft: "Protected draft",
      copyableDraft: "Protected draft",
      focusIntent: "active-scratch-fallback",
    });
    await act(async () => expect(await result.current.editor.save()).toBe(false));
    expect(dataStore.saveBreakdown).not.toHaveBeenCalled();
  });

  it("runs one save-before-action intent only after success and Stay here cancels only the intent", async () => {
    const lock = createOperationLock();
    const continueAction = vi.fn();
    dataStore.saveScratchTitle.mockImplementation(async (command) => ({
      operationId: command.operationId,
      status: "applied",
      scratch: createScratch({ title: command.title, version: 4 }),
    }));
    const { result } = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC", { operationLock: lock }),
    );
    act(() => {
      result.current.editor.openScratchTitle(createScratch());
      result.current.editor.changeDraft("Changed");
    });
    await act(async () => {
      expect(await result.current.editor.save(continueAction)).toBe(true);
    });
    expect(continueAction).toHaveBeenCalledTimes(1);

    let resolveSave: ((value: unknown) => void) | undefined;
    dataStore.saveScratchTitle.mockImplementation(
      () => new Promise((resolve) => { resolveSave = resolve; }),
    );
    act(() => {
      result.current.editor.openScratchTitle(createScratch());
      result.current.editor.changeDraft("Another");
    });
    let pendingSave: Promise<boolean> | undefined;
    act(() => {
      pendingSave = result.current.editor.save(continueAction);
    });
    await waitFor(() => expect(resolveSave).toBeTypeOf("function"));
    expect(result.current.editor.snapshot).toMatchObject({
      phase: "saving",
      pendingIntent: true,
    });
    act(() => result.current.editor.stayHere());
    expect(result.current.editor.snapshot).toMatchObject({
      phase: "saving",
      pendingIntent: false,
    });
    await act(async () => {
      resolveSave?.({
        operationId: lock.activeOperation?.operationId,
        status: "applied",
        scratch: createScratch({ title: "Another", version: 4 }),
      });
      await pendingSave;
    });
    expect(continueAction).toHaveBeenCalledTimes(1);
  });

  it("conditionally saves a row base snapshot and classifies already-applied and rejected results", async () => {
    const lock = createOperationLock();
    const row = createScratchBreakdown({
      id: "row-1",
      content: "Base row",
      order: 4,
      version: 2,
    });
    dataStore.saveBreakdown
      .mockImplementationOnce(async (command) => ({
        operationId: command.operationId,
        status: "already_applied",
        breakdown: createScratchBreakdown({
          ...row,
          content: command.content,
          version: 3,
        }),
        candidate: null,
        scratch: createScratch(),
      }))
      .mockImplementationOnce(async (command) => ({
        operationId: command.operationId,
        status: "rejected",
        breakdown: null,
        candidate: null,
        scratch: null,
      }));
    const { result } = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC", { operationLock: lock }),
    );

    act(() => {
      result.current.editor.openBreakdown(row, false);
      result.current.editor.changeDraft("Changed row");
    });
    await act(async () => expect(await result.current.editor.save()).toBe(true));
    expect(dataStore.saveBreakdown).toHaveBeenLastCalledWith(
      expect.objectContaining({
        breakdownId: row.id,
        expectedVersion: 2,
        baseContent: "Base row",
        baseOrder: 4,
        content: "Changed row",
        order: 4,
      }),
    );

    act(() => {
      result.current.editor.openBreakdown(row, false);
      result.current.editor.changeDraft("Copy me");
    });
    await act(async () => expect(await result.current.editor.save()).toBe(false));
    expect(result.current.editor.snapshot).toMatchObject({
      phase: "invalidated",
      copyableDraft: "Copy me",
    });
  });

  it("publishes every Scratch-title blocker transition through the synchronous mounted-page handle", async () => {
    const lock = createOperationLock();
    const blockerHandle = createScratchTitleBlockerHandle("scratch-1");
    let resolveSave: ((value: unknown) => void) | undefined;
    dataStore.saveScratchTitle.mockImplementation(
      () => new Promise((resolve) => { resolveSave = resolve; }),
    );
    const { result } = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC", {
        operationLock: lock,
        titleBlockerHandle: blockerHandle,
      }),
    );

    act(() => result.current.editor.openScratchTitle(createScratch()));
    expect(blockerHandle.getSnapshot()).toBe("open");
    act(() => result.current.editor.changeDraft("Dirty"));
    expect(blockerHandle.getSnapshot()).toBe("dirty");
    let pendingSave: Promise<boolean> | undefined;
    act(() => { pendingSave = result.current.editor.save(); });
    await waitFor(() => expect(resolveSave).toBeTypeOf("function"));
    expect(blockerHandle.getSnapshot()).toBe("saving");
    await act(async () => {
      resolveSave?.({
        operationId: lock.activeOperation?.operationId,
        status: "conflict",
        scratch: createScratch({ title: "Latest", version: 4 }),
      });
      await pendingSave;
    });
    expect(blockerHandle.getSnapshot()).toBe("conflicted");
  });

  it("publishes pristine, dirty, saving, conflicted, and resolved breakdown-row intent through the mounted handle", async () => {
    const lock = createOperationLock();
    const blockerHandle = createScratchTitleBlockerHandle("scratch-1");
    const row = createScratchBreakdown({
      id: "row-edit-intent",
      content: "Base row",
      version: 2,
    });
    let resolveSave: ((value: unknown) => void) | undefined;
    dataStore.saveBreakdown.mockImplementation(
      () => new Promise((resolve) => { resolveSave = resolve; }),
    );
    const { result } = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC", {
        operationLock: lock,
        titleBlockerHandle: blockerHandle,
      }),
    );

    act(() => expect(result.current.editor.openBreakdown(row, false)).toBe(true));
    expect(blockerHandle.getSnapshot()).toBe("open");
    act(() => result.current.editor.changeDraft("Dirty row"));
    expect(blockerHandle.getSnapshot()).toBe("dirty");
    let pendingSave: Promise<boolean> | undefined;
    act(() => { pendingSave = result.current.editor.save(); });
    await waitFor(() => expect(resolveSave).toBeTypeOf("function"));
    expect(blockerHandle.getSnapshot()).toBe("saving");
    await act(async () => {
      resolveSave?.({
        operationId: lock.activeOperation?.operationId,
        status: "conflict",
        breakdown: { ...row, content: "Latest row", version: 3 },
      });
      await pendingSave;
    });
    expect(blockerHandle.getSnapshot()).toBe("conflicted");
    act(() => expect(result.current.editor.cancel()).toBe(true));
    expect(blockerHandle.getSnapshot()).toBeNull();
  });
});

// Hand-off to the real lock owner (stabilization ST24, ST33, ST37, ST38; Task 254). The owner is
// the real hook, so a command that never registers its check cannot pass.
describe("held commands handed to the lock owner (Task 254)", () => {
  let dataStore: ReturnType<typeof createDataStore>;
  const monitor = () => getConnectionMonitor();
  const settle = () =>
    act(async () => {
      for (let tick = 0; tick < 10; tick++) await Promise.resolve();
    });

  beforeEach(() => {
    vi.clearAllMocks();
    subscriptions.length = 0;
    dataStore = createDataStore();
    getDataStoreMock.mockResolvedValue(dataStore);
    liveReadMock.mockImplementation((query: () => Promise<BreakdownQueryResult>) => ({
      subscribe: (observer: LiveQueryObserver) => {
        void query().then(observer.next).catch(observer.error);
        return { unsubscribe: vi.fn() };
      },
    }));
    monitor().setForced(null);
    monitor().report("reachable");
    monitor().start();
  });
  afterEach(() => {
    // Unmount every owner so none of them keeps listening to the shared monitor.
    cleanup();
    monitor().stop();
    monitor().report("reachable");
  });

  function render() {
    const owner = renderHook(() => useTriageOperationLock());
    const breakdowns = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC", { operationLock: owner.result.current }),
    );
    return { owner, breakdowns };
  }

  async function holdEditorSave() {
    dataStore.saveScratchTitle.mockRejectedValue(new Error("request lost"));
    dataStore.reconcileSaveScratchTitle.mockRejectedValue(new Error("offline"));
    const ctx = render();
    act(() => {
      ctx.breakdowns.result.current.editor.openScratchTitle(
        createScratch({ title: "A", version: 3 }),
      );
      ctx.breakdowns.result.current.editor.changeDraft("Mine");
    });
    await act(async () => void (await ctx.breakdowns.result.current.editor.save()));
    expect(ctx.owner.result.current.activeOperation?.kind).toBe("edit");
    return ctx;
  }

  it("an editor save whose panel remounts sends exactly one check, and a terminal answer unlocks", async () => {
    const { owner, breakdowns } = await holdEditorSave();
    dataStore.reconcileSaveScratchTitle.mockImplementationOnce(async (c) => ({
      operationId: c.operationId,
      status: "applied",
      scratch: null,
    }));
    breakdowns.unmount();
    await settle();
    expect(dataStore.reconcileSaveScratchTitle).toHaveBeenCalledTimes(1);
    expect(dataStore.saveScratchTitle).toHaveBeenCalledTimes(1);
    expect(owner.result.current.activeOperation).toBeNull();
  });

  it("the editor's invalidation check counts: the remount sends no second check", async () => {
    const { owner, breakdowns } = await holdEditorSave();
    await act(async () => {
      breakdowns.result.current.editor.invalidate();
    });
    await settle();
    expect(dataStore.reconcileSaveScratchTitle).toHaveBeenCalledTimes(1);
    breakdowns.unmount();
    await settle();
    expect(dataStore.reconcileSaveScratchTitle).toHaveBeenCalledTimes(1);
    expect(owner.result.current.activeOperation).not.toBeNull();
  });

  it("invalidated while saving, the request fails, the automatic check runs, then unmount: one check", async () => {
    let failSave!: (error: Error) => void;
    dataStore.saveScratchTitle.mockImplementation(
      () => new Promise((_, reject) => (failSave = reject)),
    );
    dataStore.reconcileSaveScratchTitle.mockRejectedValue(new Error("offline"));
    const { owner, breakdowns } = render();
    act(() => {
      breakdowns.result.current.editor.openScratchTitle(
        createScratch({ title: "A", version: 3 }),
      );
      breakdowns.result.current.editor.changeDraft("Mine");
    });
    let saving!: Promise<boolean>;
    act(() => {
      saving = breakdowns.result.current.editor.save();
    });
    await settle();
    act(() => breakdowns.result.current.editor.invalidate());
    await act(async () => {
      failSave(new Error("request lost"));
      await saving;
    });
    await settle();
    expect(dataStore.reconcileSaveScratchTitle).toHaveBeenCalledTimes(1);
    breakdowns.unmount();
    await settle();
    expect(dataStore.reconcileSaveScratchTitle).toHaveBeenCalledTimes(1);
    expect(owner.result.current.activeOperation).not.toBeNull();
  });

  it("a request that fails after the hook already unmounted still gets one check", async () => {
    let failSave!: (error: Error) => void;
    dataStore.saveScratchTitle.mockImplementation(
      () => new Promise((_, reject) => (failSave = reject)),
    );
    dataStore.reconcileSaveScratchTitle.mockRejectedValue(new Error("offline"));
    const { breakdowns } = render();
    act(() => {
      breakdowns.result.current.editor.openScratchTitle(
        createScratch({ title: "A", version: 3 }),
      );
      breakdowns.result.current.editor.changeDraft("Mine");
    });
    let saving!: Promise<boolean>;
    act(() => {
      saving = breakdowns.result.current.editor.save();
    });
    await settle();
    breakdowns.unmount();
    await settle();
    expect(dataStore.reconcileSaveScratchTitle).not.toHaveBeenCalled();
    await act(async () => {
      failSave(new Error("request lost"));
      await saving;
    });
    await settle();
    expect(dataStore.reconcileSaveScratchTitle).toHaveBeenCalledTimes(1);
  });

  it("an invalidated editor that stays mounted drops its command on the owner's terminal answer: Close works", async () => {
    const { owner, breakdowns } = await holdEditorSave();
    await act(async () => {
      breakdowns.result.current.editor.invalidate();
    });
    await settle();
    expect(dataStore.reconcileSaveScratchTitle).toHaveBeenCalledTimes(1);
    act(() => {
      expect(breakdowns.result.current.editor.cancel()).toBe(false);
    });
    dataStore.reconcileSaveScratchTitle.mockImplementationOnce(async (c) => ({
      operationId: c.operationId,
      status: "conflict",
      scratch: null,
    }));
    act(() => {
      window.dispatchEvent(new Event("offline"));
    });
    act(() => monitor().report("reachable"));
    await settle();
    expect(dataStore.reconcileSaveScratchTitle).toHaveBeenCalledTimes(2);
    expect(owner.result.current.activeOperation).toBeNull();
    expect(breakdowns.result.current.editor.snapshot).toMatchObject({
      phase: "invalidated",
      command: null,
    });
    act(() => {
      expect(breakdowns.result.current.editor.cancel()).toBe(true);
    });
  });

  async function holdAdd() {
    const command = addCommand();
    dataStore.addBreakdown.mockRejectedValue(new Error("request lost"));
    dataStore.reconcileAddBreakdown.mockRejectedValue(new Error("offline"));
    const ctx = render();
    act(() => {
      ctx.owner.result.current.acquire("add", command.operationId);
    });
    await act(async () => {
      await ctx.breakdowns.result.current.addBreakdown(command);
    });
    return { ...ctx, command };
  }

  it("an Add whose panel remounts sends one per-path check; a terminal answer unlocks", async () => {
    const { owner, breakdowns, command } = await holdAdd();
    dataStore.reconcileAddBreakdown.mockImplementationOnce(async (c) => ({
      operationId: c.operationId,
      status: "not_applied",
      breakdown: null,
      scratch: null,
    }));
    breakdowns.unmount();
    await settle();
    expect(dataStore.reconcileAddBreakdown).toHaveBeenCalledTimes(1);
    expect(dataStore.reconcileAddBreakdown).toHaveBeenCalledWith(command);
    expect(dataStore.addBreakdown).toHaveBeenCalledTimes(1);
    expect(owner.result.current.activeOperation).toBeNull();
  });

  it("an Add whose Check again failed while mounted still gets exactly one per-path check on remount", async () => {
    const { breakdowns, command } = await holdAdd();
    await act(async () => {
      await breakdowns.result.current.reconcileAddBreakdown(command);
    });
    expect(dataStore.reconcileAddBreakdown).toHaveBeenCalledTimes(1);
    breakdowns.unmount();
    await settle();
    expect(dataStore.reconcileAddBreakdown).toHaveBeenCalledTimes(2);
  });

  it("a Check again still out when the panel remounts and answers terminal adds no second check", async () => {
    const { owner, breakdowns, command } = await holdAdd();
    let answer!: (value: unknown) => void;
    dataStore.reconcileAddBreakdown.mockImplementationOnce(
      () => new Promise((resolve) => (answer = resolve)),
    );
    let checking!: Promise<unknown>;
    act(() => {
      checking = breakdowns.result.current.reconcileAddBreakdown(command);
    });
    await settle();
    breakdowns.unmount();
    await settle();
    await act(async () => {
      answer({ operationId: command.operationId, status: "applied", breakdown: null, scratch: null });
      await checking;
    });
    await settle();
    expect(dataStore.reconcileAddBreakdown).toHaveBeenCalledTimes(1);
    expect(owner.result.current.activeOperation).toBeNull();
  });

  it("a Check again pressed while the owner's check is out sends nothing", async () => {
    const { owner, breakdowns, command } = await holdAdd();
    let answer!: (value: unknown) => void;
    dataStore.reconcileAddBreakdown.mockImplementationOnce(
      () => new Promise((resolve) => (answer = resolve)),
    );
    breakdowns.unmount();
    await settle();
    expect(dataStore.reconcileAddBreakdown).toHaveBeenCalledTimes(1);
    const second = renderHook(() =>
      useScratchBreakdowns("scratch-1", "DESC", { operationLock: owner.result.current }),
    );
    await act(async () => {
      await second.result.current.reconcileAddBreakdown(command);
    });
    expect(dataStore.reconcileAddBreakdown).toHaveBeenCalledTimes(1);
    await act(async () => {
      answer({ operationId: command.operationId, status: "applied", breakdown: null, scratch: null });
    });
  });

  it("a Delete whose panel remounts sends one per-path check", async () => {
    const command = deleteCommand();
    dataStore.deleteBreakdown.mockRejectedValue(new Error("request lost"));
    dataStore.reconcileDeleteBreakdown.mockResolvedValue({
      operationId: command.operationId,
      status: "applied",
      breakdown: null,
      scratch: null,
    });
    const { owner, breakdowns } = render();
    act(() => {
      owner.result.current.acquire("delete", command.operationId);
    });
    await act(async () => {
      await breakdowns.result.current.deleteBreakdown(command);
    });
    breakdowns.unmount();
    await settle();
    expect(dataStore.reconcileDeleteBreakdown).toHaveBeenCalledTimes(1);
    expect(owner.result.current.activeOperation).toBeNull();
  });

  it("a failed gone-check earns exactly one more after outage evidence and a return to normal", async () => {
    const { breakdowns } = await holdAdd();
    breakdowns.unmount();
    await settle();
    expect(dataStore.reconcileAddBreakdown).toHaveBeenCalledTimes(1);
    act(() => {
      window.dispatchEvent(new Event("offline"));
    });
    act(() => monitor().report("reachable"));
    await settle();
    expect(dataStore.reconcileAddBreakdown).toHaveBeenCalledTimes(2);
    act(() => monitor().report("unreachable"));
    act(() => monitor().report("reachable"));
    await settle();
    expect(dataStore.reconcileAddBreakdown).toHaveBeenCalledTimes(2);
  });

  it("leaving the Inbox (lock and hook unmount together) sends nothing", async () => {
    dataStore.saveScratchTitle.mockRejectedValue(new Error("request lost"));
    const both = renderHook(() => {
      const lock = useTriageOperationLock();
      return { lock, bd: useScratchBreakdowns("scratch-1", "DESC", { operationLock: lock }) };
    });
    act(() => {
      both.result.current.bd.editor.openScratchTitle(createScratch({ title: "A", version: 3 }));
      both.result.current.bd.editor.changeDraft("Mine");
    });
    await act(async () => void (await both.result.current.bd.editor.save()));
    both.unmount();
    await settle();
    expect(dataStore.reconcileSaveScratchTitle).not.toHaveBeenCalled();
  });
});
