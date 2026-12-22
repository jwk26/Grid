import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const innerSubscribe = vi.hoisted(() => vi.fn());
const innerUnsubscribe = vi.hoisted(() => vi.fn());
const storeLiveRead = vi.hoisted(() => vi.fn());
const fakeSupabaseStore = vi.hoisted(() => () => ({
  createSupabaseStore: () => ({ liveRead: storeLiveRead }),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionController: () => ({ whenReady: async () => undefined, store: {} }),
}));
vi.mock("@/lib/db/connection", () => ({ getConnectionMonitor: () => ({ isOffline: () => false }) }));
vi.mock("@/lib/feedback/offline-write", () => ({ reportOfflineWrite: () => undefined }));
vi.mock("@/lib/feedback/write-failure-toast", () => ({ reportWriteFailure: () => undefined }));
vi.mock("@/lib/db/supabase-store", fakeSupabaseStore);

// The default second runs out when the whole suite shares the machine (Phase 60 mi-7); a test has 5.
const UNDER_LOAD = { timeout: 4000 };

describe("liveRead helper", () => {
  beforeEach(() => {
    vi.resetModules();
    // A test may replace the fake. Put it back rather than unmock it: loading the real store takes
    // most of a second, and under full-suite load it passed the time limit (Phase 51 mi-1).
    vi.doMock("@/lib/db/supabase-store", fakeSupabaseStore);
    innerSubscribe.mockReset();
    innerUnsubscribe.mockReset();
    innerSubscribe.mockReturnValue({ unsubscribe: innerUnsubscribe });
    storeLiveRead.mockReset();
    storeLiveRead.mockReturnValue({ subscribe: innerSubscribe });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("subscribes the store's live read with the observer once the store resolves", async () => {
    const { liveRead } = await import("@/lib/db/datastore");
    const read = vi.fn(async () => 1);
    const observer = { next: vi.fn(), error: vi.fn() };

    liveRead(read).subscribe(observer);
    await vi.waitFor(() => expect(innerSubscribe).toHaveBeenCalledTimes(1), UNDER_LOAD);

    expect(storeLiveRead).toHaveBeenCalledWith(read);
    expect(innerSubscribe).toHaveBeenCalledWith(observer);
  });

  it("subscribes nothing when unsubscribed before the store resolves", async () => {
    const { liveRead } = await import("@/lib/db/datastore");

    const subscription = liveRead(async () => 1).subscribe({ next: vi.fn() });
    subscription.unsubscribe();
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(storeLiveRead).not.toHaveBeenCalled();
    expect(innerSubscribe).not.toHaveBeenCalled();
  });

  it("unsubscribes the inner subscription when unsubscribed after it started", async () => {
    const { liveRead } = await import("@/lib/db/datastore");

    const subscription = liveRead(async () => 1).subscribe({ next: vi.fn() });
    await vi.waitFor(() => expect(innerSubscribe).toHaveBeenCalledTimes(1), UNDER_LOAD);
    subscription.unsubscribe();
    subscription.unsubscribe();

    expect(innerUnsubscribe).toHaveBeenCalledTimes(1);
  });

  it("passes the inner observable's read errors to the observer's error", async () => {
    const { liveRead } = await import("@/lib/db/datastore");
    const failure = new Error("read failed");
    innerSubscribe.mockImplementation((observer: { error?: (e: unknown) => void }) => {
      observer.error?.(failure);
      return { unsubscribe: innerUnsubscribe };
    });
    const observer = { next: vi.fn(), error: vi.fn() };

    liveRead(async () => 1).subscribe(observer);
    await vi.waitFor(() => expect(observer.error).toHaveBeenCalledWith(failure), UNDER_LOAD);
    expect(observer.next).not.toHaveBeenCalled();
  });

  it("reports a rejected getDataStore() through error, and not after an unsubscribe", async () => {
    vi.resetModules();
    vi.doMock("@/lib/db/supabase-store", () => {
      throw new Error("store unavailable");
    });
    const { liveRead } = await import("@/lib/db/datastore");
    const observer = { next: vi.fn(), error: vi.fn() };
    liveRead(async () => 1).subscribe(observer);
    await vi.waitFor(() => expect(observer.error).toHaveBeenCalledTimes(1), UNDER_LOAD);
    expect(observer.next).not.toHaveBeenCalled();

    const closed = { next: vi.fn(), error: vi.fn() };
    liveRead(async () => 1).subscribe(closed).unsubscribe();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(closed.error).not.toHaveBeenCalled();
  });

  it("callers that ask before the account is ready share one store", async () => {
    const { getDataStore } = await import("@/lib/db/datastore");
    const [first, second] = await Promise.all([getDataStore(), getDataStore()]);
    expect(second).toBe(first);
    expect(await getDataStore()).toBe(first);
  });
});
