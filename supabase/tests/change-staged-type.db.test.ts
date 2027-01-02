import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { beforeAll, describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { scratchBreakdownToRow, stagedCandidateToRow } from "@/lib/db/row-mapping";
import type { ScratchBreakdown, StagedCandidate } from "@/lib/db/schema";
import { assertChangeSet, type Envelope as ChangeEnvelope } from "./helpers/change-set";
import { expectDbError, insertRow, withActor } from "./helpers/db";
import { account, addBit, addNode, authed, call, committed, race, sql, stored, type Owner, type Row } from "./helpers/lifecycle";
import { createTestUser, type TestUser } from "./helpers/users";

// The Change staged type command (Task 283; SCHEMA §Atomic command matrix: Change staged type,
// §Inbox/Triage command functions, §Locks). No reconcile function exists for it.

let user: TestUser;
let stranger: TestUser;

beforeAll(async () => {
  user = await createTestUser("cst");
  stranger = await createTestUser("cst-other");
});

const A = () => authed(user);

const change = (db: Client, cand: string, candVersion: number, source: string, sourceVersion: number, type: string | null) =>
  call(db, "change_staged_type", [cand, candVersion, source, sourceVersion, type]);
const unstage = (db: Client, cand: string, candVersion: number, source: string, sourceVersion: number) =>
  call(db, "unstage_candidate", [cand, candVersion, source, sourceVersion]);

async function candidate(db: Client, id: string): Promise<Row | undefined> {
  return (await db.query("select to_jsonb(r.*) as r from app.staged_candidates r where id = $1", [id])).rows[0]?.r;
}
async function source(db: Client, id: string): Promise<Row | undefined> {
  return (await db.query("select to_jsonb(r.*) as r from app.scratch_breakdowns r where id = $1", [id])).rows[0]?.r;
}
// internal.now_ms(), which a client role cannot call: the transaction time in milliseconds.
const nowMs = async (db: Client) =>
  Number((await db.query("select (extract(epoch from transaction_timestamp()) * 1000)::bigint as n")).rows[0].n);

// The account's Inbox with one Scratch (version 5).
async function setup(db: Client, owner: Owner, u = user) {
  return owner(async () => {
    await account(db, u.id);
    const inbox = await addNode(db, u.id, { systemRole: "inbox", x: 8, y: 8, version: 3, mtime: 7 });
    const scratch = await addBit(db, u.id, { parentId: inbox, title: "Scratch", x: 0, y: 0, version: 5, mtime: 7 });
    return { inbox, scratch };
  });
}
const seedRow = (db: Client, scratch: string, o: Partial<ScratchBreakdown> = {}, u = user) =>
  insertRow(db, "scratch_breakdowns", scratchBreakdownToRow({ ...baseEntities.scratchBreakdown, id: randomUUID(), scratchBitId: scratch, version: 2, ...o }, u.id));
const trashSet = (cand: string, candVersion: number, src: string, srcVersion: number) => [
  { candidate_id: cand, candidate_expected_version: candVersion, source_breakdown_id: src, source_expected_version: srcVersion },
];
const seedCandidate = (db: Client, scratch: string, sourceId: string, o: Partial<StagedCandidate> = {}, u = user) =>
  insertRow(db, "staged_candidates", stagedCandidateToRow({ ...baseEntities.stagedCandidate, id: randomUUID(), scratchBitId: scratch, sourceBreakdownId: sourceId, ...o }, u.id));

// A source at version 2 ("Idea", order 4, created 50) with a staged Node candidate at version 1
// (created and updated 100) on the Scratch.
async function staged(db: Client, owner: Owner, o: { type?: "node" | "bit"; source?: Partial<ScratchBreakdown> } = {}) {
  const t = await setup(db, owner);
  const src = randomUUID();
  const cand = randomUUID();
  await owner(async () => {
    await seedRow(db, t.scratch, { id: src, content: "Idea", order: 4, createdAt: 50, ...o.source });
    await seedCandidate(db, t.scratch, src, { id: cand, resultType: o.type ?? "node", createdAt: 100, updatedAt: 100, version: 1 });
  });
  return { ...t, src, cand };
}

describe("change_staged_type: applied", () => {
  it.each([
    ["node", "bit"],
    ["bit", "node"],
  ] as const)("changes a %s candidate to %s in one call, keeping its id and moving each row one version", async (from, to) => {
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner, { type: from });
      const beforeSource = await source(db, t.src);
      const beforeCandidate = await candidate(db, t.cand);
      const now = await nowMs(db);
      const envelope = await change(db, t.cand, 1, t.src, 2, to);
      expect(envelope).toMatchObject({ status: "applied", result: { id: t.cand } });
      const after = await candidate(db, t.cand);
      expect(after).toEqual({ ...beforeCandidate, result_type: to, created_at: now, updated_at: now, version: 2 });
      expect(await source(db, t.src)).toEqual({ ...beforeSource, version: 3 });
      expect(await stored(db, "bits", t.scratch)).toMatchObject({ version: 5, mtime: 7 });
      expect(envelope.changes.bits).toBeUndefined();
      expect(envelope.changes.scratch_breakdowns).toEqual({ upserted: [{ ...beforeSource, version: 3 }], deleted: [] });
      expect(envelope.changes.staged_candidates).toEqual({ upserted: [after], deleted: [] });
    });
  });

  it("puts the candidate first among the candidates of its new subsection", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner, { type: "node" });
      await owner(async () => {
        for (const createdAt of [300, 200]) {
          const other = randomUUID();
          await seedRow(db, t.scratch, { id: other });
          await seedCandidate(db, t.scratch, other, { resultType: "bit", createdAt, updatedAt: createdAt });
        }
      });
      const order = async () =>
        (await db.query(
          "select id from app.staged_candidates where scratch_bit_id = $1 and result_type = 'bit' order by created_at desc, id",
          [t.scratch],
        )).rows.map((r) => r.id as string);
      expect(await order()).not.toContain(t.cand);
      expect(await change(db, t.cand, 1, t.src, 2, "bit")).toMatchObject({ status: "applied" });
      const ids = await order();
      expect(ids).toHaveLength(3);
      expect(ids[0]).toBe(t.cand);
    });
  });

  it("answers already_applied when it finds its postcondition, and writes nothing more", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner);
      expect(await change(db, t.cand, 1, t.src, 2, "bit")).toMatchObject({ status: "applied" });
      const cand = await candidate(db, t.cand);
      const src = await source(db, t.src);
      const repeat = await change(db, t.cand, 1, t.src, 2, "bit");
      expect(repeat).toMatchObject({ status: "already_applied", result: { id: t.cand } });
      expect(repeat.changes.staged_candidates?.upserted).toEqual([cand]);
      expect(repeat.changes.scratch_breakdowns?.upserted).toEqual([src]);
      expect(await candidate(db, t.cand)).toEqual(cand);
      expect(await source(db, t.src)).toEqual(src);
      // The same base versions with the other type are neither the postcondition nor the precondition.
      expect(await change(db, t.cand, 1, t.src, 2, "node")).toMatchObject({ status: "conflict" });
      // A second change from the new base goes back, and the first request is then a conflict.
      expect(await change(db, t.cand, 2, t.src, 3, "node")).toMatchObject({ status: "applied" });
      expect(await change(db, t.cand, 1, t.src, 2, "bit")).toMatchObject({ status: "conflict" });
      expect(await candidate(db, t.cand)).toMatchObject({ result_type: "node", version: 3 });
      expect(await source(db, t.src)).toMatchObject({ version: 4 });
    });
  });
});

describe("change_staged_type: refusals, in SCHEMA's order", () => {
  it("rejects a type other than node or bit with invalid_input before any other check", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner);
      for (const type of ["chunk", "Node", ""]) {
        expect(await change(db, t.cand, 1, t.src, 2, type)).toEqual({
          status: "rejected", result: null, changes: {}, rejection: { code: "invalid_input" },
        });
      }
      // Also with a missing source, which would otherwise be a conflict.
      expect(await change(db, randomUUID(), 1, randomUUID(), 2, "chunk")).toMatchObject({ rejection: { code: "invalid_input" } });
      expect(await candidate(db, t.cand)).toMatchObject({ result_type: "node", version: 1 });
      expect(await source(db, t.src)).toMatchObject({ version: 2 });
    });
  });

  it.each([0, 1, 2, 3, 4])("rejects a null argument (position %i) with 22023", async (position) => {
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner);
      const args: unknown[] = [t.cand, 1, t.src, 2, "bit"];
      args[position] = null;
      expect(await expectDbError(() => call(db, "change_staged_type", args))).toBe("22023");
    });
  });

  it("rejects a caller with no account with account_missing, and an account in deletion with account_deleting", async () => {
    await withActor(A(), async (db) => {
      expect(await change(db, randomUUID(), 1, randomUUID(), 2, "bit")).toEqual({
        status: "rejected", result: null, changes: {}, rejection: { code: "account_missing" },
      });
    });
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner);
      await owner(() => sql(db, "update app.accounts set deletion_requested_at = 9 where user_id = $1", [user.id]));
      expect(await change(db, t.cand, 1, t.src, 2, "bit")).toEqual({
        status: "rejected", result: null, changes: {}, rejection: { code: "account_deleting" },
      });
      expect(await candidate(db, t.cand)).toMatchObject({ result_type: "node", version: 1 });
    });
  });

  it("is invalid_target for a missing source when the candidate sits on another source, and a conflict otherwise", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner);
      const missing = await change(db, t.cand, 1, randomUUID(), 2, "bit");
      expect(missing).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
      expect(missing.changes).toEqual({ staged_candidates: { upserted: [await candidate(db, t.cand)], deleted: [] } });
      expect(await change(db, randomUUID(), 1, randomUUID(), 2, "bit")).toEqual({ status: "conflict", result: null, changes: {} });
      expect(await candidate(db, t.cand)).toMatchObject({ result_type: "node", version: 1 });
    });
  });

  // trash_scratch leaves the candidates since Phase 77; soft_delete_bit and archive_bit refuse an Inbox
  // Bit and archive_scratch needs none. The check runs after the Scratch lock.
  it("is invalid_target for a trashed Scratch that still holds the candidate, even when the postcondition holds", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner);
      expect(await change(db, t.cand, 1, t.src, 2, "bit")).toMatchObject({ status: "applied" });
      await owner(() => sql(db, "update app.bits set deleted_at = 9 where id = $1", [t.scratch]));
      const cand = await candidate(db, t.cand);
      expect(cand).toMatchObject({ version: 2 });
      // The postcondition holds, the precondition of the next change holds, nothing holds: all refused.
      for (const [cv, sv, type] of [[1, 2, "bit"], [2, 3, "node"], [7, 7, "node"]] as const) {
        const envelope = await change(db, t.cand, cv, t.src, sv, type);
        expect(envelope).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
        expect(envelope.changes.bits?.upserted[0]).toMatchObject({ id: t.scratch, deleted_at: 9 });
        expect(envelope.changes.staged_candidates?.upserted).toEqual([cand]);
        expect(envelope.changes.scratch_breakdowns?.upserted[0]).toMatchObject({ id: t.src, version: 3 });
      }
      expect(await candidate(db, t.cand)).toEqual(cand);
      expect(await source(db, t.src)).toMatchObject({ version: 3 });
    });
  });

  it("is invalid_target for a Scratch trashed by trash_scratch, whose candidate stays as it was", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner);
      expect(await call(db, "trash_scratch", [t.scratch, 5, trashSet(t.cand, 1, t.src, 2)])).toMatchObject({ status: "applied" });
      const cand = await candidate(db, t.cand);
      const envelope = await change(db, t.cand, 1, t.src, 2, "bit");
      expect(envelope).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
      expect(envelope.changes.staged_candidates?.upserted).toEqual([cand]);
      expect(cand).toMatchObject({ result_type: "node", version: 1 });
      expect(await source(db, t.src)).toMatchObject({ version: 2 });
    });
  });

  it("is invalid_target for an archived Scratch and for a Scratch outside the Inbox", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner);
      await owner(() => sql(db, "update app.bits set archived_at = 5 where id = $1", [t.scratch]));
      expect(await change(db, t.cand, 1, t.src, 2, "bit")).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
      expect(await candidate(db, t.cand)).toMatchObject({ result_type: "node", version: 1 });
    });
    await withActor(A(), async (db, owner) => {
      await setup(db, owner);
      const src = randomUUID();
      const cand = randomUUID();
      const plain = await owner(async () => {
        const grid = await addNode(db, user.id, { x: 3, y: 3 });
        const bit = await addBit(db, user.id, { parentId: grid, title: "Plain", x: 0, y: 0, version: 1 });
        await seedRow(db, bit, { id: src });
        await seedCandidate(db, bit, src, { id: cand });
        return bit;
      });
      const envelope = await change(db, cand, 1, src, 2, "bit");
      expect(envelope).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
      expect(envelope.changes.bits?.upserted[0]).toMatchObject({ id: plain });
      expect(await candidate(db, cand)).toMatchObject({ result_type: "node", version: 1 });
      expect(await source(db, src)).toMatchObject({ version: 2 });
    });
  });

  it("is invalid_target for a candidate of another source, before any version check", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner);
      const other = randomUUID();
      await owner(() => seedRow(db, t.scratch, { id: other }));
      for (const [cv, sv] of [[1, 2], [9, 9]]) {
        const envelope = await change(db, t.cand, cv, other, sv, "bit");
        expect(envelope).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
        expect(envelope.changes.staged_candidates?.upserted[0]).toMatchObject({ id: t.cand });
      }
      expect(await candidate(db, t.cand)).toMatchObject({ result_type: "node", version: 1 });
      expect(await source(db, other)).toMatchObject({ version: 2 });
    });
  });

  it("is invalid_input for the candidate's own type only when both versions match, and a conflict otherwise", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner, { type: "node" });
      const same = await change(db, t.cand, 1, t.src, 2, "node");
      expect(same).toMatchObject({ status: "rejected", rejection: { code: "invalid_input" } });
      expect(same.changes.staged_candidates?.upserted[0]).toMatchObject({ id: t.cand, version: 1 });
      expect(same.changes.scratch_breakdowns?.upserted[0]).toMatchObject({ id: t.src, version: 2 });
      expect(await change(db, t.cand, 2, t.src, 2, "node")).toMatchObject({ status: "conflict" });
      expect(await change(db, t.cand, 1, t.src, 1, "node")).toMatchObject({ status: "conflict" });
      expect(await candidate(db, t.cand)).toMatchObject({ result_type: "node", version: 1 });
      expect(await source(db, t.src)).toMatchObject({ version: 2 });
    });
  });
});

describe("change_staged_type: conflicts", () => {
  it.each([
    ["a different candidate version", [2, 2]],
    ["a different source version", [1, 3]],
    ["both versions different", [3, 5]],
  ] as const)("is a conflict for %s and writes nothing", async (_label, [cv, sv]) => {
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner);
      const envelope = await change(db, t.cand, cv, t.src, sv, "bit");
      expect(envelope.status).toBe("conflict");
      expect(envelope.changes.staged_candidates?.upserted[0]).toMatchObject({ id: t.cand, version: 1 });
      expect(envelope.changes.scratch_breakdowns?.upserted[0]).toMatchObject({ id: t.src, version: 2 });
      expect(await candidate(db, t.cand)).toMatchObject({ result_type: "node", version: 1 });
      expect(await source(db, t.src)).toMatchObject({ version: 2 });
    });
  });

  it("is a conflict for a candidate gone after Unstage, with the source in changes", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner);
      expect(await unstage(db, t.cand, 1, t.src, 2)).toMatchObject({ status: "applied" });
      for (const [cv, sv] of [[1, 2], [1, 3]]) {
        const envelope = await change(db, t.cand, cv, t.src, sv, "bit");
        expect(envelope.status).toBe("conflict");
        expect(envelope.changes.staged_candidates).toBeUndefined();
        expect(envelope.changes.scratch_breakdowns?.upserted[0]).toMatchObject({ id: t.src, version: 3 });
      }
      expect(await candidate(db, t.cand)).toBeUndefined();
      expect(await source(db, t.src)).toMatchObject({ version: 3 });
    });
  });

  it("is a conflict for a consumed source", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner);
      await owner(() => sql(db, "update app.scratch_breakdowns set consumed_at = 200 where id = $1", [t.src]));
      expect(await change(db, t.cand, 1, t.src, 2, "bit")).toMatchObject({ status: "conflict" });
      expect(await candidate(db, t.cand)).toMatchObject({ result_type: "node", version: 1 });
      expect(await source(db, t.src)).toMatchObject({ version: 2, consumed_at: 200 });
    });
  });
});

describe("change_staged_type: atomicity", () => {
  it("rolls the candidate update back when the source version write fails", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner);
      await owner(async () => {
        await db.query(`create function app.refuse_breakdown_update() returns trigger language plpgsql as $f$ begin raise exception 'refused' using errcode = 'P0001'; end $f$`);
        await db.query("create trigger refuse_breakdowns before update on app.scratch_breakdowns for each row execute function app.refuse_breakdown_update()");
      });
      await db.query("savepoint s");
      expect(await expectDbError(() => change(db, t.cand, 1, t.src, 2, "bit"))).toBe("P0001");
      await db.query("rollback to savepoint s");
      expect(await candidate(db, t.cand)).toMatchObject({ result_type: "node", version: 1, created_at: 100 });
      expect(await source(db, t.src)).toMatchObject({ version: 2 });
    });
  });
});

describe("change_staged_type: cross-account and change set", () => {
  it("is refused for another account's candidate and source, with nothing of theirs in changes", async () => {
    await withActor(A(), async (db, owner) => {
      const mine = await staged(db, owner);
      const theirs = await setup(db, owner, stranger);
      const theirSource = randomUUID();
      const theirCand = randomUUID();
      await owner(async () => {
        await seedRow(db, theirs.scratch, { id: theirSource }, stranger);
        await seedCandidate(db, theirs.scratch, theirSource, { id: theirCand }, stranger);
      });
      expect(await change(db, theirCand, 1, theirSource, 2, "bit")).toEqual({ status: "conflict", result: null, changes: {} });
      // My candidate with their source, and their candidate with my source.
      const mixed = await change(db, mine.cand, 1, theirSource, 2, "bit");
      expect(mixed).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
      expect(mixed.changes).toEqual({ staged_candidates: { upserted: [await candidate(db, mine.cand)], deleted: [] } });
      const mixed2 = await change(db, theirCand, 1, mine.src, 2, "bit");
      expect(mixed2.status).toBe("conflict");
      for (const rows of Object.values(mixed2.changes)) {
        for (const row of rows?.upserted ?? []) expect(row.user_id).toBe(user.id);
      }
      expect(await owner(() => candidate(db, theirCand))).toMatchObject({ result_type: "node", version: 1 });
      expect(await owner(() => source(db, theirSource))).toMatchObject({ version: 2 });
      expect(await candidate(db, mine.cand)).toMatchObject({ result_type: "node", version: 1 });
    });
  });

  it("before + changes equals after for Change staged type and its refusals", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner);
      const other = randomUUID();
      await owner(() => seedRow(db, t.scratch, { id: other }));
      const run = (cv: number, sv: number, type: string, src = t.src) =>
        assertChangeSet(db, user.id, (d) => change(d, t.cand, cv, src, sv, type) as Promise<ChangeEnvelope>);
      expect((await run(1, 2, "chunk")).rejection?.code).toBe("invalid_input");
      expect((await run(1, 2, "node")).rejection?.code).toBe("invalid_input");
      expect((await run(1, 2, "bit", other)).rejection?.code).toBe("invalid_target");
      expect((await run(1, 2, "bit", randomUUID())).rejection?.code).toBe("invalid_target");
      expect((await run(5, 2, "bit")).status).toBe("conflict");
      expect((await run(1, 2, "bit")).status).toBe("applied");
      expect((await run(1, 2, "bit")).status).toBe("already_applied");
      expect((await run(2, 3, "node")).status).toBe("applied");
      expect(await call(db, "trash_scratch", [t.scratch, 5, trashSet(t.cand, 3, t.src, 4)])).toMatchObject({ status: "applied" });
      expect((await run(3, 4, "bit")).rejection?.code).toBe("invalid_target");
    });
  });

  it("the change-set check fails when a row is dropped from changes", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await staged(db, owner);
      await expect(
        assertChangeSet(db, user.id, async (d) => {
          const envelope = (await change(d, t.cand, 1, t.src, 2, "bit")) as ChangeEnvelope;
          return { ...envelope, changes: { ...envelope.changes, scratch_breakdowns: undefined } };
        }),
      ).rejects.toThrow(/change set does not match/);
    });
  });
});

describe("change_staged_type: concurrency (S30)", () => {
  // A committed Inbox with one Scratch (version 5), a source at version 1 and its Node candidate.
  async function fresh(label: string) {
    const c = await committed(label);
    const inbox = await c.node({ systemRole: "inbox", x: 8, y: 8 });
    const scratch = await c.bit({ parentId: inbox, title: "Scratch", x: 0, y: 0, version: 5 });
    const target = await c.node({ x: 2, y: 2 });
    const src = randomUUID();
    const cand = randomUUID();
    await insertRow(c.owner, "scratch_breakdowns", scratchBreakdownToRow({ ...baseEntities.scratchBreakdown, id: src, scratchBitId: scratch, content: "Idea", version: 1 }, c.u.id));
    await insertRow(c.owner, "staged_candidates", stagedCandidateToRow({ ...baseEntities.stagedCandidate, id: cand, scratchBitId: scratch, sourceBreakdownId: src, resultType: "node" }, c.u.id));
    return { ...c, inbox, scratch, target, src, cand };
  }
  const rowOf = async (owner: Client, table: string, id: string) =>
    (await owner.query(`select to_jsonb(r.*) as r from app.${table} r where id = $1`, [id])).rows[0]?.r;
  type Fresh = Awaited<ReturnType<typeof fresh>>;
  // Places the Node candidate at cell (0, 0) of a level-1 Node at L0.
  const place = (db: Client, t: Fresh, result: string) =>
    call(db, "place_staged_candidate", [result, t.scratch, t.src, 1, "node", "Idea", null, [], 0, 0, t.cand, 1]);
  const doChange = (t: Fresh) => (db: Client) => change(db, t.cand, 1, t.src, 1, "bit");

  async function withFresh(label: string, run: (t: Fresh) => Promise<void>) {
    const t = await fresh(label);
    try {
      await run(t);
    } finally {
      await t.owner.end();
    }
  }

  it("two identical changes: the second is already_applied, each row moved once", () =>
    withFresh("cst-race-same", async (t) => {
      const [first, second] = await race(t.u, doChange(t), doChange(t), "change_staged_type");
      expect([first.status, second.status]).toEqual(["applied", "already_applied"]);
      const cand = await rowOf(t.owner, "staged_candidates", t.cand);
      const src = await rowOf(t.owner, "scratch_breakdowns", t.src);
      expect(cand).toMatchObject({ result_type: "bit", version: 2 });
      expect(src).toMatchObject({ version: 2 });
      // The second tab's snapshot catches up from the already_applied envelope alone.
      expect(second.changes.staged_candidates).toEqual({ upserted: [cand], deleted: [] });
      expect(second.changes.scratch_breakdowns).toEqual({ upserted: [src], deleted: [] });
    }), 30_000);

  it("the Scratch trashed while the call waits: invalid_target, the Scratch checked after its lock", () =>
    withFresh("cst-race-trash", async (t) => {
      const doTrash = (db: Client) => call(db, "trash_scratch", [t.scratch, 5, trashSet(t.cand, 1, t.src, 1)]);
      const [first, second] = await race(t.u, doTrash, doChange(t), "change_staged_type");
      expect(first.status).toBe("applied");
      expect(second).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
      expect(await rowOf(t.owner, "staged_candidates", t.cand)).toMatchObject({ result_type: "node", version: 1 });
      expect(await rowOf(t.owner, "scratch_breakdowns", t.src)).toMatchObject({ version: 1 });
    }), 30_000);

  it.each([["the set that was shown", false, "conflict"], ["null", true, "applied"]] as const)("a trash with %s waits for the change and sees it", (_label, none, status) =>
    withFresh("cst-race-trash-2", async (t) => {
      const doTrash = (db: Client) => call(db, "trash_scratch", [t.scratch, 5, none ? null : trashSet(t.cand, 1, t.src, 1)]);
      const [first, second] = await race(t.u, doChange(t), doTrash, "trash_scratch");
      expect([first.status, second.status]).toEqual(["applied", status]);
      expect(await rowOf(t.owner, "staged_candidates", t.cand)).toMatchObject({ result_type: "bit", version: 2 });
    }), 30_000);

  it.each([true, false])("Change and Unstage on one base (Change first: %s): one wins, no deadlock", (changeFirst) =>
    withFresh(`cst-race-unstage-${changeFirst}`, async (t) => {
      const doUnstage = (db: Client) => unstage(db, t.cand, 1, t.src, 1);
      if (changeFirst) {
        const [first, second] = await race(t.u, doChange(t), doUnstage, "unstage_candidate");
        expect([first.status, second.status]).toEqual(["applied", "conflict"]);
        expect(await rowOf(t.owner, "staged_candidates", t.cand)).toMatchObject({ result_type: "bit", version: 2 });
      } else {
        const [first, second] = await race(t.u, doUnstage, doChange(t), "change_staged_type");
        expect([first.status, second.status]).toEqual(["applied", "conflict"]);
        expect(await rowOf(t.owner, "staged_candidates", t.cand)).toBeUndefined();
      }
      expect(await rowOf(t.owner, "scratch_breakdowns", t.src)).toMatchObject({ version: 2, consumed_at: null });
    }), 30_000);

  it.each([true, false])("Change and staged placement on one base (Change first: %s): one wins, no deadlock", (changeFirst) =>
    withFresh(`cst-race-place-${changeFirst}`, async (t) => {
      const result = randomUUID();
      if (changeFirst) {
        const [first, second] = await race(t.u, doChange(t), (db) => place(db, t, result), "place_staged_candidate");
        expect(first.status).toBe("applied");
        expect(second.status).toBe("conflict");
        expect(await rowOf(t.owner, "staged_candidates", t.cand)).toMatchObject({ result_type: "bit", version: 2 });
        expect(await rowOf(t.owner, "nodes", result)).toBeUndefined();
        expect(await rowOf(t.owner, "scratch_breakdowns", t.src)).toMatchObject({ version: 2, consumed_at: null });
      } else {
        const [first, second] = await race(t.u, (db) => place(db, t, result), doChange(t), "change_staged_type");
        expect(first.status).toBe("applied");
        expect(second.status).toBe("conflict");
        expect(await rowOf(t.owner, "staged_candidates", t.cand)).toBeUndefined();
        expect(await rowOf(t.owner, "nodes", result)).toBeDefined();
        expect((await rowOf(t.owner, "scratch_breakdowns", t.src)).consumed_at).not.toBeNull();
      }
    }), 30_000);

  it("the source deleted while the call waits: conflict, with only the Scratch in changes", () =>
    withFresh("cst-race-deleted", async (t) => {
      const unstageAndDelete = async (db: Client) => {
        expect(await unstage(db, t.cand, 1, t.src, 1)).toMatchObject({ status: "applied" });
        return call(db, "delete_breakdown", [t.src, 2, t.scratch, 5]);
      };
      const [first, second] = await race(t.u, unstageAndDelete, doChange(t), "change_staged_type");
      expect(first.status).toBe("applied");
      expect(second).toEqual({
        status: "conflict", result: null,
        changes: { bits: { upserted: [await rowOf(t.owner, "bits", t.scratch)], deleted: [] } },
      });
      expect(await rowOf(t.owner, "scratch_breakdowns", t.src)).toBeUndefined();
    }), 30_000);

  it("the source's Scratch permanently deleted while the call waits: not_found", () =>
    withFresh("cst-race-gone", async (t) => {
      await t.owner.query("delete from app.staged_candidates where id = $1", [t.cand]);
      await t.owner.query("update app.bits set deleted_at = 9 where id = $1", [t.scratch]);
      // A trashed Scratch is permanently deleted with its rows; the change read the source before.
      const [first, second] = await race(t.u, (db) => call(db, "hard_delete_bit", [t.scratch]), doChange(t), "change_staged_type");
      expect(first.status).toBe("applied");
      expect(second).toEqual({ status: "rejected", result: null, changes: {}, rejection: { code: "not_found" } });
      expect(await rowOf(t.owner, "bits", t.scratch)).toBeUndefined();
    }), 30_000);
});
