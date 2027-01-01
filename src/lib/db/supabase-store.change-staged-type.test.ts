import { describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";
import { baseEntities } from "@/lib/db/boundary-cases";
import { bitToRow, scratchBreakdownToRow, stagedCandidateToRow } from "@/lib/db/row-mapping";
import type { ScratchBreakdown, StagedCandidate } from "@/lib/db/schema";
import { SnapshotStore, type Envelope } from "@/lib/db/snapshot-store";
import type { GriddoSupabaseClient } from "@/lib/db/supabase-client";
import { createSupabaseStore } from "@/lib/db/supabase-store";

// Change staged type against a fake client (Task 284): the request, Zod before any call, the
// answers, and the unknown outcome, which has no reconcile function: the store classifies the
// snapshot store's settled refetch by the matrix rule, or answers `unknown`. Never a second call.
// The real function is covered by supabase/tests/change-staged-type.db.test.ts.

const USER = "00000000-0000-4000-8000-0000000000aa";
const id = (n: number) => `00000000-0000-4000-8000-${n.toString(16).padStart(12, "0")}`;
const [OP, SCRATCH, SOURCE, CANDIDATE] = [id(1), id(2), id(3), id(4)];

type RpcResult = { data: unknown; error: { message: string } | null; status: number };
const ok = (envelope: Partial<Envelope> & { status: Envelope["status"] }): RpcResult => ({
  data: { result: null, changes: {}, ...envelope },
  error: null,
  status: 200,
});
const LOST: RpcResult = { data: null, error: { message: "Failed to fetch" }, status: 0 };

const scratch = { ...baseEntities.bit, id: SCRATCH, version: 5 };
const sourceBefore: ScratchBreakdown = { ...baseEntities.scratchBreakdown, id: SOURCE, scratchBitId: SCRATCH, version: 4 };
const candidateBefore: StagedCandidate = {
  ...baseEntities.stagedCandidate,
  id: CANDIDATE,
  scratchBitId: SCRATCH,
  sourceBreakdownId: SOURCE,
  resultType: "node",
  version: 2,
};
const sourceAfter: ScratchBreakdown = { ...sourceBefore, version: 5 };
const candidateAfter: StagedCandidate = { ...candidateBefore, resultType: "bit", version: 3, createdAt: 9, updatedAt: 9 };

const command = {
  operationId: OP,
  candidateId: CANDIDATE,
  candidateExpectedVersion: 2,
  sourceBreakdownId: SOURCE,
  sourceExpectedVersion: 4,
  resultType: "bit" as const,
};

type Rows = { candidate: StagedCandidate | null; source: ScratchBreakdown | null; trashed?: true };
const snapshotValue = ({ candidate, source, trashed }: Rows) => ({
  nodes: [],
  bits: [bitToRow({ ...scratch, ...(trashed && { deletedAt: 9, version: 6 }) } as never, USER)],
  chunks: [],
  scratch_breakdowns: source ? [scratchBreakdownToRow(source, USER)] : [],
  staged_candidates: candidate ? [stagedCandidateToRow(candidate, USER)] : [],
});
const BEFORE: Rows = { candidate: candidateBefore, source: sourceBefore };
const AFTER: Rows = { candidate: candidateAfter, source: sourceAfter };

/**
 * `reads` answers each snapshot read in turn after the first (the load): a row set, a thrown
 * failure, an account rejection, or a promise the test settles. `fetches` counts every read.
 */
function setup(
  answer: () => RpcResult | Promise<RpcResult>,
  reads: Array<Rows | "fail" | "rejected" | Promise<Rows>> = [],
  requestTimeoutMs = 1_000,
) {
  const rpc = vi.fn((...call: [name: string, args: Record<string, unknown>]) => {
    void call;
    return Promise.resolve(answer());
  });
  const client = { rpc } as unknown as GriddoSupabaseClient;
  let fetches = 0;
  const fetchSnapshot = vi.fn(async () => {
    fetches += 1;
    if (fetches === 1) return snapshotValue(BEFORE);
    const next = reads.shift() ?? AFTER;
    if (next === "fail") throw new Error("read failed");
    if (next === "rejected") return { rejection: { code: "account_missing" } };
    return snapshotValue(await next);
  });
  const snapshot = new SnapshotStore({ fetchSnapshot, requestTimeoutMs });
  return { rpc, snapshot, fetchSnapshot, store: createSupabaseStore(snapshot, () => client) };
}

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

describe("changeStagedType: the request", () => {
  it("sends one call with the snake_case arguments and no operation id", async () => {
    const { rpc, store, snapshot } = setup(() => ok({ status: "applied", result: { id: CANDIDATE } }));
    await snapshot.load();
    await store.changeStagedType(command);
    expect(rpc.mock.calls).toEqual([
      [
        "change_staged_type",
        {
          p_candidate_id: CANDIDATE,
          p_candidate_expected_version: 2,
          p_source_id: SOURCE,
          p_source_expected_version: 4,
          p_result_type: "bit",
        },
      ],
    ]);
  });

  it.each([
    ["a candidate id that is not a uuid", { candidateId: "x" }],
    ["a source id that is not a uuid", { sourceBreakdownId: "x" }],
    ["an operation id that is not a uuid", { operationId: "x" }],
    ["a candidate version 0", { candidateExpectedVersion: 0 }],
    ["a source version that is not an integer", { sourceExpectedVersion: 1.5 }],
    ["a type other than node or bit", { resultType: "chunk" }],
    ["an extra key", { scratchBitId: SCRATCH }],
  ])("refuses %s with Zod before any call", async (_label, change) => {
    const { rpc, store, snapshot } = setup(() => ok({ status: "applied" }));
    await snapshot.load();
    await expect(store.changeStagedType({ ...command, ...change } as never)).rejects.toBeInstanceOf(ZodError);
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe("changeStagedType: an answer", () => {
  const changesAfter = {
    staged_candidates: { upserted: [stagedCandidateToRow(candidateAfter, USER)], deleted: [] },
    scratch_breakdowns: { upserted: [scratchBreakdownToRow(sourceAfter, USER)], deleted: [] },
  };

  it.each(["applied", "already_applied"] as const)(
    "%s carries the current rows from the envelope, with no refetch",
    async (status) => {
      const { rpc, store, snapshot, fetchSnapshot } = setup(() =>
        ok({ status, result: { id: CANDIDATE }, changes: changesAfter }),
      );
      await snapshot.load();
      const result = await store.changeStagedType(command);
      expect(result).toEqual({ operationId: OP, status, candidate: candidateAfter, source: sourceAfter });
      expect(rpc).toHaveBeenCalledTimes(1);
      expect(fetchSnapshot).toHaveBeenCalledTimes(1);
    },
  );

  it("a rejection is a result with its code, not a throw, and invalid_input reads nothing again", async () => {
    const { store, snapshot, fetchSnapshot } = setup(() =>
      ok({ status: "rejected", rejection: { code: "invalid_input" } }),
    );
    await snapshot.load();
    const result = await store.changeStagedType(command);
    expect(result).toEqual({
      operationId: OP,
      status: "rejected",
      candidate: candidateBefore,
      source: sourceBefore,
      rejection: { code: "invalid_input" },
    });
    expect(fetchSnapshot).toHaveBeenCalledTimes(1);
  });

  it("a conflict reads the snapshot once before it answers, so deleted rows do not linger", async () => {
    // A later Unstage removed the candidate; the function's conflict carries no deleted id.
    const { rpc, store, snapshot, fetchSnapshot } = setup(
      () => ok({ status: "conflict" }),
      [{ candidate: null, source: { ...sourceBefore, version: 6 } }],
    );
    await snapshot.load();
    const result = await store.changeStagedType(command);
    expect(result).toEqual({
      operationId: OP,
      status: "conflict",
      candidate: null,
      source: { ...sourceBefore, version: 6 },
    });
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(fetchSnapshot).toHaveBeenCalledTimes(2);
  });

  it.each(["not_found", "invalid_target"])(
    "a %s refusal answers with the rows of the read the snapshot store starts, and adds none",
    async (code) => {
      // The Scratch's rows are gone on the server; the refusal's envelope removes nothing. The read
      // answers late, so an answer built before it would still carry the gone rows.
      const read = deferred<Rows>();
      const { rpc, store, snapshot, fetchSnapshot } = setup(
        () => ok({ status: "rejected", rejection: { code } }),
        [read.promise],
      );
      await snapshot.load();
      const run = store.changeStagedType(command);
      await flush();
      read.resolve({ candidate: null, source: null });
      const result = await run;
      expect(result).toEqual({ operationId: OP, status: "rejected", candidate: null, source: null, rejection: { code } });
      expect(rpc).toHaveBeenCalledTimes(1);
      expect(fetchSnapshot).toHaveBeenCalledTimes(2);
    },
  );

  it("waits behind an earlier command on the same Scratch (the source's Scratch chain)", async () => {
    const first = deferred<RpcResult>();
    const answers = [() => first.promise, () => Promise.resolve(ok({ status: "applied" }))];
    const { rpc, store, snapshot } = setup(() => answers.shift()!());
    await snapshot.load();
    const unstage = store.unstageCandidate({
      operationId: id(9),
      candidateId: CANDIDATE,
      candidateExpectedVersion: 2,
      sourceBreakdownId: SOURCE,
      sourceExpectedVersion: 4,
    });
    const change = store.changeStagedType(command);
    await flush();
    expect(rpc.mock.calls.map(([name]) => name)).toEqual(["unstage_candidate"]);
    first.resolve(ok({ status: "applied" }));
    await Promise.all([unstage, change]);
    expect(rpc.mock.calls.map(([name]) => name)).toEqual(["unstage_candidate", "change_staged_type"]);
  });

  it("a conflict that carries both rows answers with them and reads nothing again", async () => {
    const moved = { ...candidateBefore, version: 7 };
    const { store, snapshot, fetchSnapshot } = setup(() =>
      ok({
        status: "conflict",
        changes: {
          staged_candidates: { upserted: [stagedCandidateToRow(moved, USER)], deleted: [] },
          scratch_breakdowns: { upserted: [scratchBreakdownToRow(sourceBefore, USER)], deleted: [] },
        },
      }),
    );
    await snapshot.load();
    expect(await store.changeStagedType(command)).toEqual({
      operationId: OP,
      status: "conflict",
      candidate: moved,
      source: sourceBefore,
    });
    expect(fetchSnapshot).toHaveBeenCalledTimes(1);
  });

  it("a conflict that carries the source but not the candidate reads the snapshot once", async () => {
    // A later Unstage: the source moved on and the candidate is gone, with no deleted id.
    const sourceLater = { ...sourceBefore, version: 6 };
    const { store, snapshot, fetchSnapshot } = setup(
      () =>
        ok({
          status: "conflict",
          changes: { scratch_breakdowns: { upserted: [scratchBreakdownToRow(sourceLater, USER)], deleted: [] } },
        }),
      [{ candidate: null, source: sourceLater }],
    );
    await snapshot.load();
    expect(await store.changeStagedType(command)).toEqual({
      operationId: OP,
      status: "conflict",
      candidate: null,
      source: sourceLater,
    });
    expect(fetchSnapshot).toHaveBeenCalledTimes(2);
  });

  it("a conflict that carries the candidate but not the source reads the snapshot once", async () => {
    const moved = { ...candidateBefore, version: 7 };
    const { store, snapshot, fetchSnapshot } = setup(
      () =>
        ok({
          status: "conflict",
          changes: { staged_candidates: { upserted: [stagedCandidateToRow(moved, USER)], deleted: [] } },
        }),
      [{ candidate: moved, source: null }],
    );
    await snapshot.load();
    expect(await store.changeStagedType(command)).toMatchObject({ status: "conflict", candidate: moved, source: null });
    expect(fetchSnapshot).toHaveBeenCalledTimes(2);
  });

  it("a state-dependent refusal whose read has already landed still answers with the new rows", async () => {
    const { store, snapshot } = setup(
      () => ok({ status: "rejected", rejection: { code: "not_found" } }),
      [{ candidate: null, source: null }],
    );
    await snapshot.load();
    expect(await store.changeStagedType(command)).toMatchObject({ status: "rejected", candidate: null, source: null });
  });

  it("an API error throws and is sent once", async () => {
    const { rpc, store, snapshot } = setup(() => ({ data: null, error: { message: "boom" }, status: 500 }));
    await snapshot.load();
    await expect(store.changeStagedType(command)).rejects.toThrow(/boom/);
    expect(rpc).toHaveBeenCalledTimes(1);
  });
});

describe("changeStagedType: an unknown outcome", () => {
  it.each([
    ["applied", AFTER, { candidate: candidateAfter, source: sourceAfter }],
    ["not_applied", BEFORE, { candidate: candidateBefore, source: sourceBefore }],
    // The idea went to Trash in another tab, where it keeps its candidates.
    ["conflict", { ...BEFORE, trashed: true }, { candidate: candidateBefore, source: sourceBefore }],
    ["conflict", { candidate: null, source: { ...sourceBefore, version: 5 } }, { candidate: null, source: { ...sourceBefore, version: 5 } }],
  ] as const)(
    "a lost answer is classified %s from the settled refetch, with the rows it read",
    async (status, read, rows) => {
      const { rpc, store, snapshot, fetchSnapshot } = setup(() => LOST, [read]);
      await snapshot.load();
      const result = await store.changeStagedType(command);
      expect(result).toEqual({ operationId: OP, status, ...rows });
      expect(rpc).toHaveBeenCalledTimes(1);
      // The load and the snapshot store's own refetch; the method reads nothing more.
      expect(fetchSnapshot).toHaveBeenCalledTimes(2);
    },
  );

  it("a failed refetch leaves the outcome unknown", async () => {
    const { rpc, store, snapshot, fetchSnapshot } = setup(() => LOST, ["fail"]);
    await snapshot.load();
    expect(await store.changeStagedType(command)).toEqual({ operationId: OP, outcome: "unknown" });
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(fetchSnapshot).toHaveBeenCalledTimes(2);
  });

  it("a refetch answered with an account rejection leaves the outcome unknown", async () => {
    const { rpc, store, snapshot } = setup(() => LOST, ["rejected"]);
    await snapshot.load();
    expect(await store.changeStagedType(command)).toEqual({ operationId: OP, outcome: "unknown" });
    expect(rpc).toHaveBeenCalledTimes(1);
  });

  it("a store reset while the request is open leaves the outcome unknown, with no read", async () => {
    const answer = deferred<RpcResult>();
    const { rpc, store, snapshot, fetchSnapshot } = setup(() => answer.promise);
    await snapshot.load();
    const run = store.changeStagedType(command);
    await flush();
    snapshot.reset();
    answer.resolve(LOST);
    expect(await run).toEqual({ operationId: OP, outcome: "unknown" });
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(fetchSnapshot).toHaveBeenCalledTimes(1);
  });

  it("a timed-out request still open when the read answers is unsettled: unknown", async () => {
    const answer = deferred<RpcResult>();
    const { rpc, store, snapshot } = setup(() => answer.promise, [BEFORE, AFTER], 20);
    await snapshot.load();
    const result = await store.changeStagedType(command);
    expect(result).toEqual({ operationId: OP, outcome: "unknown" });
    expect(rpc).toHaveBeenCalledTimes(1);
    answer.resolve(ok({ status: "applied" }));
    await flush();
  });

  it("a timed-out request that ends before the read answers is classified from the read after it", async () => {
    // The first read started before the commit and shows the old rows; the request then ends, so
    // the snapshot store discards that read and reads again, which shows the new rows.
    const answer = deferred<RpcResult>();
    const firstRead = deferred<Rows>();
    const { rpc, store, snapshot, fetchSnapshot } = setup(() => answer.promise, [firstRead.promise, AFTER], 20);
    await snapshot.load();
    const run = store.changeStagedType(command);
    await vi.waitFor(() => expect(fetchSnapshot).toHaveBeenCalledTimes(2));
    answer.resolve(ok({ status: "applied", result: { id: CANDIDATE } }));
    await flush();
    firstRead.resolve(BEFORE);
    expect(await run).toEqual({ operationId: OP, status: "applied", candidate: candidateAfter, source: sourceAfter });
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(fetchSnapshot).toHaveBeenCalledTimes(3);
  });
});
