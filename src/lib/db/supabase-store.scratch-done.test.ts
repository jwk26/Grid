import { describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";
import { baseEntities } from "@/lib/db/boundary-cases";
import { bitToRow } from "@/lib/db/row-mapping";
import type { Bit } from "@/lib/db/schema";
import { SnapshotStore, type Envelope } from "@/lib/db/snapshot-store";
import type { GriddoSupabaseClient } from "@/lib/db/supabase-client";
import { createSupabaseStore } from "@/lib/db/supabase-store";
import { isReportedFailure } from "@/lib/db/write-failure";

// Keep as done and Reopen against a fake client (Task 381): the request, Zod before any call, the answers, an outcome
// without an answer, and an account that was left. Never a second call. The real functions are covered by
// supabase/tests/done-scratch.db.test.ts, the two together by supabase-store-commands.db.test.ts.

const USER = "00000000-0000-4000-8000-0000000000aa";
const id = (n: number) => `00000000-0000-4000-8000-${n.toString(16).padStart(12, "0")}`;
const [OP, SCRATCH] = [id(1), id(2)];

type RpcResult = { data: unknown; error: { message: string } | null; status: number };
const ok = (envelope: Partial<Envelope> & { status: Envelope["status"] }): RpcResult => ({
  data: { result: null, changes: {}, ...envelope },
  error: null,
  status: 200,
});
const LOST: RpcResult = { data: null, error: { message: "Failed to fetch" }, status: 0 };
const command = { operationId: OP, scratchBitId: SCRATCH, expectedVersion: 5 };

/** `reads` answers each read after the load in turn: an idea, null for one that is gone, a failure or an account refusal. */
type Read = Bit | null | "fail" | "rejected";
const valueOf = (bit: Bit | null) => ({
  nodes: [], bits: bit ? [bitToRow(bit, USER)] : [], chunks: [], scratch_breakdowns: [], staged_candidates: [],
});

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}
const flush = async () => {
  for (let n = 0; n < 10; n += 1) await Promise.resolve();
};

describe.each([
  ["keepScratchDone", "keep_scratch_done", "active", "complete"],
  ["reopenScratch", "reopen_scratch", "complete", "active"],
] as const)("%s", (method, fn, from, to) => {
  const before: Bit = { ...baseEntities.bit, id: SCRATCH, version: 5, status: from };
  const after: Bit = { ...before, version: 6, status: to, mtime: 9 };

  async function setup(answer: () => RpcResult | Promise<RpcResult>, reads: (Read | Promise<Read>)[] = [], requestTimeoutMs = 1_000) {
    const rpc = vi.fn((...call: [name: string, args: Record<string, unknown>]) => {
      void call;
      return Promise.resolve(answer());
    });
    let fetches = 0;
    const fetchSnapshot = vi.fn(async () => {
      fetches += 1;
      if (fetches === 1) return valueOf(before);
      const next = await (reads.length > 0 ? reads.shift()! : after);
      if (next === "fail") throw new Error("read failed");
      if (next === "rejected") return { rejection: { code: "account_missing" } };
      return valueOf(next);
    });
    const snapshot = new SnapshotStore({ fetchSnapshot, requestTimeoutMs });
    const store = createSupabaseStore(snapshot, () => ({ rpc }) as unknown as GriddoSupabaseClient);
    await snapshot.load();
    return { rpc, snapshot, fetchSnapshot, store, run: () => store[method](command) };
  }

  it("sends one call with the snake_case arguments and no operation id", async () => {
    const t = await setup(() => ok({ status: "applied", result: { id: SCRATCH } }));
    await t.run();
    expect(t.rpc.mock.calls).toEqual([[fn, { p_scratch_id: SCRATCH, p_expected_version: 5 }]]);
  });

  it.each([
    ["an idea id that is not a uuid", { scratchBitId: "x" }],
    ["an operation id that is not a uuid", { operationId: "x" }],
    ["a version 0", { expectedVersion: 0 }],
    ["an extra key", { title: "x" }],
  ])("refuses %s with Zod before any call", async (_label, change) => {
    const t = await setup(() => ok({ status: "applied" }));
    await expect(t.store[method]({ ...command, ...change } as never)).rejects.toBeInstanceOf(ZodError);
    expect(t.rpc).not.toHaveBeenCalled();
  });

  it.each(["applied", "already_applied"] as const)("%s carries the idea from the envelope and reads nothing again", async (status) => {
    const t = await setup(() => ok({ status, result: { id: SCRATCH }, changes: { bits: { upserted: [bitToRow(after, USER)], deleted: [] } } }));
    expect(await t.run()).toEqual({ operationId: OP, status, scratch: after });
    expect(t.rpc).toHaveBeenCalledTimes(1);
    expect(t.fetchSnapshot).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["a conflict", ok({ status: "conflict" }), { status: "conflict" }],
    ["invalid_target", ok({ status: "rejected", rejection: { code: "invalid_target" } }), { status: "rejected", rejection: { code: "invalid_target" } }],
    ["not_found", ok({ status: "rejected", rejection: { code: "not_found" } }), { status: "rejected", rejection: { code: "not_found" } }],
  ])("%s is an answer, not a throw, after one more read", async (_label, answer, expected) => {
    for (const now of [{ ...before, version: 8 }, null]) {
      const read = deferred<Read>();
      const t = await setup(() => answer, [read.promise]);
      const run = t.run();
      let answered = false;
      void run.then(() => (answered = true));
      await flush();
      expect(answered).toBe(false);
      read.resolve(now);
      expect(await run).toEqual({ operationId: OP, ...expected, scratch: now });
      expect(t.rpc).toHaveBeenCalledTimes(1);
      expect(t.fetchSnapshot).toHaveBeenCalledTimes(2);
    }
  });

  it("a refusal of the account itself reads nothing", async () => {
    const t = await setup(() => ok({ status: "rejected", rejection: { code: "account_deleting" } }));
    expect(await t.run()).toMatchObject({ status: "rejected", rejection: { code: "account_deleting" } });
    expect(t.fetchSnapshot).toHaveBeenCalledTimes(1);
  });

  it("an API error throws and is sent once", async () => {
    const t = await setup(() => ({ data: null, error: { message: "boom" }, status: 500 }));
    await expect(t.run()).rejects.toThrow(/boom/);
    expect(t.rpc).toHaveBeenCalledTimes(1);
  });

  it("waits behind an earlier command on the same idea", async () => {
    const first = deferred<RpcResult>();
    const answers = [() => first.promise, () => Promise.resolve(ok({ status: "applied" }))];
    const t = await setup(() => answers.shift()!());
    const title = t.store.saveScratchTitle({ operationId: id(9), scratchBitId: SCRATCH, expectedVersion: 5, baseTitle: "Bit", title: "New" });
    const run = t.run();
    await flush();
    expect(t.rpc.mock.calls.map(([name]) => name)).toEqual(["save_scratch_title"]);
    first.resolve(ok({ status: "applied" }));
    await Promise.all([title, run]);
    expect(t.rpc.mock.calls.map(([name]) => name)).toEqual(["save_scratch_title", fn]);
  });

  it("answers with the idea as the server has it, not with a circle that is still on its way", async () => {
    const circle = deferred<RpcResult>();
    for (const answer of [ok({ status: "conflict" }), LOST]) {
      const t = await setup(() => answer, [before]);
      t.rpc.mockImplementationOnce(() => circle.promise);
      void t.store.updateBit(SCRATCH, { status: to }).catch(() => undefined);
      expect(t.snapshot.getState().view.bits.get(SCRATCH)).toMatchObject({ status: to });
      expect(await t.run()).toMatchObject({ scratch: before });
    }
    circle.resolve(ok({ status: "applied" }));
    await flush();
  });

  describe("without an answer", () => {
    it.each<[string, Bit | null]>([
      ["applied", after],
      ["not_applied", before],
      ["conflict", { ...before, version: 7 }],
      ["conflict", null],
    ])("is judged %s from the read that follows, with the idea it read", async (status, read) => {
      const t = await setup(() => LOST, [read]);
      expect(await t.run()).toEqual({ operationId: OP, status, scratch: read });
      expect(t.rpc).toHaveBeenCalledTimes(1);
      expect(t.fetchSnapshot).toHaveBeenCalledTimes(2);
    });

    // Offline too: the request fails at once, and so does the read.
    it.each(["fail", "rejected"] as const)("stays unknown when that read is %s", async (read) => {
      const t = await setup(() => LOST, [read]);
      expect(await t.run()).toEqual({ operationId: OP, outcome: "unknown" });
      expect(t.rpc).toHaveBeenCalledTimes(1);
      expect(t.fetchSnapshot).toHaveBeenCalledTimes(2);
    });

    it("stays unknown while the timed-out request is still open", async () => {
      const answer = deferred<RpcResult>();
      const t = await setup(() => answer.promise, [before, after], 20);
      expect(await t.run()).toEqual({ operationId: OP, outcome: "unknown" });
      expect(t.rpc).toHaveBeenCalledTimes(1);
      answer.resolve(ok({ status: "applied" }));
      await flush();
    });

    it("is judged from the read after the request's own end", async () => {
      const answer = deferred<RpcResult>();
      const firstRead = deferred<Read>();
      const t = await setup(() => answer.promise, [firstRead.promise, after], 20);
      const run = t.run();
      await vi.waitFor(() => expect(t.fetchSnapshot).toHaveBeenCalledTimes(2));
      answer.resolve(ok({ status: "applied" }));
      await flush();
      firstRead.resolve(before);
      expect(await run).toEqual({ operationId: OP, status: "applied", scratch: after });
      expect(t.fetchSnapshot).toHaveBeenCalledTimes(3);
    });
  });

  describe("once the account was left", () => {
    const left = async (run: Promise<unknown>) => {
      const error = await run.then(() => null, (e: unknown) => e);
      expect(error).toBeInstanceOf(Error);
      expect(isReportedFailure(error)).toBe(true);
    };

    it.each([
      ["applied", ok({ status: "applied", changes: { bits: { upserted: [bitToRow(after, USER)], deleted: [] } } })],
      ["refused", ok({ status: "rejected", rejection: { code: "invalid_target" } })],
      ["a conflict", ok({ status: "conflict" })],
      ["lost", LOST],
    ])("an answer that is %s is given to nobody, and nothing is read for the next account", async (_label, result) => {
      const answer = deferred<RpcResult>();
      const t = await setup(() => answer.promise);
      const run = left(t.run());
      await flush();
      t.snapshot.reset();
      answer.resolve(result);
      await run;
      expect(t.fetchSnapshot).toHaveBeenCalledTimes(1);
      expect(t.snapshot.getState().view.bits.size).toBe(0);
    });

    it.each([["a refusal", ok({ status: "conflict" })], ["a lost answer", LOST]])("left while the read after %s is under way: nothing either", async (_label, result) => {
      const read = deferred<Read>();
      const t = await setup(() => result, [read.promise]);
      const run = left(t.run());
      await flush();
      expect(t.fetchSnapshot).toHaveBeenCalledTimes(2);
      t.snapshot.reset();
      read.resolve(after);
      await run;
    });
  });
});
