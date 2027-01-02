import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { bitToRow, nodeToRow, scratchBreakdownToRow, stagedCandidateToRow } from "@/lib/db/row-mapping";
import { SnapshotStore } from "@/lib/db/snapshot-store";
import { fetchSnapshotValue } from "@/lib/db/supabase-calls";
import type { GriddoSupabaseClient } from "@/lib/db/supabase-client";
import { createSupabaseStore } from "@/lib/db/supabase-store";
import { insertRow } from "./helpers/db";
import { addBit, addChunk, addNode, committed } from "./helpers/lifecycle";
import { signedInClient } from "./helpers/users";

// The snapshot verdict of getPlacementUndoTruth against the real reconcile_undo_* functions
// (Task 228): for every state a placed result can be in, the two give the same status. The functions are called by
// RPC, since the store's reconcile methods go (Phase 78).

type World = Awaited<ReturnType<typeof world>>;

async function world() {
  const t = await committed("undo-truth");
  const inbox = await t.node({ systemRole: "inbox", x: 8, y: 8 });
  const target = await t.node({ title: "Target", x: 1, y: 0 });
  const client = (await signedInClient(t.u)) as unknown as GriddoSupabaseClient;
  const snapshot = new SnapshotStore({ fetchSnapshot: () => fetchSnapshotValue(client) });
  const store = createSupabaseStore(snapshot, () => client);
  return { t, inbox, target, client, snapshot, store, next: 0 };
}

let w: World;
beforeAll(async () => {
  w = await world();
});

// One placed result per case, each in its own cell, with the Undo input the placement returned; `staged` from a
// candidate.
async function placed(type: "bit" | "node", staged = false) {
  const slot = w.next++;
  const scratch = await addBit(w.t.owner, w.t.u.id, { parentId: w.inbox, title: "Scratch", x: slot % 18, y: Math.floor(slot / 18), version: 5 });
  const source = randomUUID();
  await insertRow(
    w.t.owner,
    "scratch_breakdowns",
    scratchBreakdownToRow({ ...baseEntities.scratchBreakdown, id: source, scratchBitId: scratch, content: "Idea", order: 0 }, w.t.u.id),
  );
  const candidateId = randomUUID();
  if (staged) {
    await insertRow(w.t.owner, "staged_candidates", stagedCandidateToRow({ ...baseEntities.stagedCandidate, id: candidateId, scratchBitId: scratch, sourceBreakdownId: source, resultType: type, version: 1 }, w.t.u.id));
  }
  await w.snapshot.refetch();
  const [candidate] = await w.store.getStagedCandidates(scratch);
  const command = {
    operationId: randomUUID(),
    resultId: randomUUID(),
    scratchBitId: scratch,
    sourceBreakdownId: source,
    sourceExpectedVersion: 1,
    resultType: type,
    title: "Idea",
    targetParentId: type === "bit" ? w.target : null,
    expectedAncestorIds: type === "bit" ? [w.target] : [],
    x: slot % 18,
    y: 3 + Math.floor(slot / 18),
  };
  const outcome = staged
    ? await w.store.placeStagedCandidate({ ...command, candidateId, candidateExpectedVersion: 1 })
    : await w.store.placeDirectBreakdown(command);
  expect(outcome, JSON.stringify(outcome)).toMatchObject({ status: "applied" });
  const undo = { operationId: randomUUID(), resultSnapshot: outcome.result!, sourceSnapshot: outcome.source! };
  return { scratch, resultId: outcome.result!.id, undo, stagedUndo: { ...undo, candidateSnapshot: candidate } };
}

type Placed = Awaited<ReturnType<typeof placed>>;
const undone = (p: Placed, staged: boolean) => (staged ? w.store.undoStagedPlacement(p.stagedUndo) : w.store.undoDirectPlacement(p.undo));

/** What the reconcile function of the Undo says, called with the rows as the Undo itself sends them. */
async function serverSays(p: Placed, staged: boolean): Promise<string> {
  const bare = (row: object) => ({ ...row, user_id: undefined });
  const result = p.undo.resultSnapshot;
  const { data, error } = await w.client.rpc(
    (staged ? "reconcile_undo_staged_placement" : "reconcile_undo_direct_placement") as never,
    {
      p_result: bare("level" in result ? nodeToRow(result, "") : bitToRow(result, "")),
      p_source: bare(scratchBreakdownToRow(p.undo.sourceSnapshot, "")),
      ...(staged && { p_candidate: bare(stagedCandidateToRow(p.stagedUndo.candidateSnapshot, "")) }),
    } as never,
  );
  expect(error).toBeNull();
  return (data as unknown as { status: string }).status;
}

const cases: Array<[string, "bit" | "node", (p: Placed, staged: boolean) => Promise<void>]> = [
  ["untouched Bit", "bit", async () => {}],
  ["untouched Node", "node", async () => {}],
  ["a Chunk under the Bit", "bit", async (p) => void (await addChunk(w.t.owner, w.t.u.id, { parentId: p.resultId }))],
  ["a child Node under the Node", "node", async (p) => void (await addNode(w.t.owner, w.t.u.id, { parentId: p.resultId, level: 1 }))],
  ["a trashed child Node under the Node", "node", async (p) => void (await addNode(w.t.owner, w.t.u.id, { parentId: p.resultId, level: 1, deletedAt: 9 }))],
  ["a child Bit under the Node", "node", async (p) => void (await addBit(w.t.owner, w.t.u.id, { parentId: p.resultId }))],
  ["the result edited", "bit", async (p) => void (await w.t.owner.query("update app.bits set title = 'Edited' where id = $1", [p.resultId]))],
  ["the owning Scratch trashed", "bit", async (p) => void (await w.t.owner.query("update app.bits set deleted_at = 9 where id = $1", [p.scratch]))],
  ["the owning Scratch archived", "bit", async (p) => void (await w.t.owner.query("update app.bits set archived_at = 9 where id = $1", [p.scratch]))],
  ["the Undo already applied", "bit", async (p, staged) => void (await undone(p, staged))],
  // From Phase 77 the idea goes to Trash with what the Undo brought back.
  ["the Undo already applied and the Scratch then trashed", "bit", async (p, staged) => {
    await undone(p, staged);
    expect(await w.store.trashScratch({ operationId: randomUUID(), scratchBitId: p.scratch, expectedVersion: 5 })).toMatchObject({ status: "applied" });
  }],
];

describe("getPlacementUndoTruth matches the reconcile_undo_* functions", () => {
  describe.each([["a direct placement", false], ["a staged placement", true]] as const)("%s", (_kind, staged) => {
    it.each(cases)("%s", async (_label, type, mutate) => {
      const p = await placed(type, staged);
      await mutate(p, staged);
      await w.snapshot.refetch();
      const local = await w.store.getPlacementUndoTruth(staged ? p.stagedUndo : p.undo);
      expect(local.status).toBe(await serverSays(p, staged));
    });
  });

  it("covers every status the functions can answer for a direct placement", async () => {
    const seen = new Set<string>();
    for (const [, type, mutate] of cases) {
      const p = await placed(type);
      await mutate(p, false);
      await w.snapshot.refetch();
      seen.add((await w.store.getPlacementUndoTruth(p.undo)).status);
    }
    expect([...seen].sort()).toEqual(["already_applied", "conflict", "not_applied", "rejected"]);
  });
});
