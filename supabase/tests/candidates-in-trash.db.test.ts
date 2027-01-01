import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import type { Client } from "pg";
import { beforeAll, describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { scratchBreakdownToRow, stagedCandidateToRow } from "@/lib/db/row-mapping";
import type { Bit } from "@/lib/db/schema";
import { assertChangeSet, type Envelope as ChangeEnvelope } from "./helpers/change-set";
import { connect, expectDbError, insertRow, withActor } from "./helpers/db";
import { account, addBit, addNode, authed, call, pass, sql, stored, type Envelope, type Owner, type Row } from "./helpers/lifecycle";
import { ageRestore, authedUser, beginRestore, commitAs, exportOf, fingerprintOf, restoreAs, stageRestore } from "./helpers/restore";
import { createTestUser, signedInClient, type TestUser } from "./helpers/users";

// Task 382: an idea in Trash keeps its candidates (SCHEMA Hook 4, "From Phase 77"; Hooks 5, 6 and 13; the matrix row
// Trash Scratch). `idea` is a Scratch at version 5, `mtime` 7; its rows are given by kind: "open", "node" and "bit"
// (open, with a candidate of that type) and "placed", each at version 2, each candidate at version 1.

const file = (name: string) => readFileSync(path.resolve(__dirname, "../migrations", name), "utf8");
const FIRST = file("20261063000000_done_scratch.sql");
const SECOND = file("20261064000000_candidates_stay.sql");
const blockOf = (text: string) => /^do \$reopen\$[\s\S]*^\$reopen\$;/m.exec(text)?.[0];

let user: TestUser;
let stranger: TestUser;
beforeAll(async () => {
  user = await createTestUser("cit");
  stranger = await createTestUser("cit-other");
});
const A = () => authed(user);
const DAY = 86_400_000;

type Kind = "open" | "node" | "bit" | "placed";
type Made = { row: string; cand: string; kind: Kind };
type Item = { candidate_id: string; candidate_expected_version: number; source_breakdown_id: string; source_expected_version: number };

const everything = async (db: Client) =>
  (await db.query(
    `select (select json_agg(n order by id) from app.nodes n) n, (select json_agg(b order by id) from app.bits b) b,
            (select json_agg(s order by id) from app.scratch_breakdowns s) s, (select json_agg(c order by id) from app.staged_candidates c) c`,
  )).rows[0] as Record<"n" | "b" | "s" | "c", Row[] | null>;

async function addRow(db: Client, scratch: string, kind: Kind, n = 0, u = user): Promise<Made> {
  const [row, cand] = [randomUUID(), randomUUID()];
  await insertRow(db, "scratch_breakdowns", scratchBreakdownToRow({ ...baseEntities.scratchBreakdown, id: row, scratchBitId: scratch, content: `${kind} ${n}`, order: n, createdAt: 100 + n, version: 2, consumedAt: kind === "placed" ? 9 : null }, u.id));
  if (kind === "node" || kind === "bit") {
    await insertRow(db, "staged_candidates", stagedCandidateToRow({ ...baseEntities.stagedCandidate, id: cand, scratchBitId: scratch, sourceBreakdownId: row, resultType: kind, createdAt: 200 + n, updatedAt: 300 + n, version: 1 }, u.id));
  }
  return { row, cand, kind };
}
async function addIdea(db: Client, inbox: string, kinds: Kind[], o: Partial<Bit> = {}, u = user) {
  const idea = await addBit(db, u.id, { parentId: inbox, title: "Idea", x: 0, y: 0, version: 5, mtime: 7, ...o });
  const rows: Made[] = [];
  for (const [n, kind] of kinds.entries()) rows.push(await addRow(db, idea, kind, n, u));
  return { idea, rows };
}
async function setup(db: Client, owner: Owner, kinds: Kind[], o: Partial<Bit> = {}, u = user) {
  return owner(async () => {
    await account(db, u.id);
    const inbox = await addNode(db, u.id, { systemRole: "inbox", x: 8, y: 8, version: 3, mtime: 7 });
    const project = await addNode(db, u.id, { title: "Project", x: 1, y: 0, mtime: 7 });
    return { inbox, project, ...(await addIdea(db, inbox, kinds, o, u)) };
  });
}
const itemsOf = (rows: Made[], cv = 1, sv = 2): Item[] =>
  rows.filter((r) => r.kind === "node" || r.kind === "bit").map((r) => ({ candidate_id: r.cand, candidate_expected_version: cv, source_breakdown_id: r.row, source_expected_version: sv }));
/** A set as the page sends it, or null, which is SQL's null. */
const set = (items: unknown) => (items === null ? null : JSON.stringify(items));
const trash = (db: Client, id: string, version: number, items: unknown) => call(db, "trash_scratch", [id, version, set(items)]);
const reconcile = (db: Client, id: string, version: number, items: unknown) => call(db, "reconcile_trash_scratch", [id, version, set(items)]);
const bit = (db: Client, id: string) => stored(db, "bits", id);
const nowMs = async (db: Client) => Number((await db.query("select (extract(epoch from transaction_timestamp()) * 1000)::bigint as n")).rows[0].n);
const checked = (db: Client, run: (c: Client) => Promise<Envelope>) => assertChangeSet(db, user.id, run as unknown as (c: Client) => Promise<ChangeEnvelope>) as unknown as Promise<Envelope>;
/** Runs a call and takes it back. */
async function tried<T>(db: Client, run: () => Promise<T>): Promise<T> {
  await db.query("savepoint tried");
  try {
    return await run();
  } finally {
    // Released too, since one of these runs inside another.
    await db.query("rollback to savepoint tried");
    await db.query("release savepoint tried");
  }
}
const patched = (rows: Row[] | null, id: string, values: Row) => rows!.map((r) => (r.id === id ? { ...r, ...values } : r));

const MANY: Kind[] = ["node", "open", "bit", "placed", "bit", "node"];
const KINDS: [string, Kind[]][] = [
  ["no row at all", []], ["no candidate", ["open", "placed"]], ["one candidate alone", ["bit"]], ["four of both types beside an open and a placed row", MANY],
];

describe("there and back", () => {
  it.each(KINDS)("an idea with %s: only the idea's version and the Inbox Node's time are other, twice in a row", async (_label, kinds) => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner, kinds);
      await owner(() => addIdea(db, t.inbox, ["bit"], { title: "Another" }));
      const [before, now] = [await everything(db), await nowMs(db)];
      const inbox = { ...(await stored(db, "nodes", t.inbox)), mtime: now };
      for (const [round, items] of [itemsOf(t.rows), null].entries()) {
        const version = 5 + 2 * round;
        const gone = await checked(db, (c) => trash(c, t.idea, version, items));
        const idea = { ...(before.b!.find((b) => b.id === t.idea)), deleted_at: now, version: version + 1 };
        expect(gone).toEqual({
          status: "applied", result: { id: t.idea },
          changes: { nodes: { upserted: [inbox], deleted: [] }, bits: { upserted: [idea], deleted: [] } },
        });
        expect(await everything(db)).toEqual({ ...before, n: patched(before.n, t.inbox, { mtime: now }), b: patched(before.b, t.idea, idea) });
        expect((await checked(db, (c) => call(c, "restore_bit", [t.idea]))).status).toBe("applied");
        expect(await everything(db)).toEqual({ ...before, n: patched(before.n, t.inbox, { mtime: now }), b: patched(before.b, t.idea, { version: version + 2 }) });
      }
    });
  });

  it("the Undo of a placement made before it works after the restore, and brings its candidate back beside the others", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner, ["bit", "node"]);
      const candidate = (await db.query("select to_jsonb(c) as r from app.staged_candidates c where id = $1", [t.rows[0].cand])).rows[0].r as Row;
      const result = randomUUID();
      const placed = await call(db, "place_staged_candidate", [result, t.idea, t.rows[0].row, 2, "bit", "bit 0", t.project, [t.project], 2, 2, t.rows[0].cand, 1]);
      expect(placed.status).toBe("applied");
      expect((await trash(db, t.idea, 5, itemsOf([t.rows[1]]))).status).toBe("applied");
      const undo = () => checked(db, (c) => call(c, "undo_staged_placement", [placed.changes.bits!.upserted.find((r) => r.id === result), placed.changes.scratch_breakdowns!.upserted[0], candidate]));
      expect((await tried(db, undo)).rejection?.code).toBe("invalid_target");
      expect((await call(db, "restore_bit", [t.idea])).status).toBe("applied");
      expect((await undo()).status).toBe("applied");
      const { rows } = await db.query("select id, result_type, created_at::int as created_at, version from app.staged_candidates order by created_at");
      expect(rows).toEqual([
        { id: t.rows[0].cand, result_type: "bit", created_at: 200, version: 2 }, { id: t.rows[1].cand, result_type: "node", created_at: 201, version: 1 },
      ]);
    });
  });
});

describe("the set", () => {
  it("right or null is applied; another one is a conflict and a malformed one an error, with nothing written; afterwards each of the right shape is already_applied", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner, MANY);
      const other = await owner(() => addIdea(db, t.inbox, ["bit"]));
      const right = itemsOf(t.rows);
      const spare = { ...right[0], candidate_id: randomUUID(), source_breakdown_id: randomUUID() };
      const wrong: Record<string, unknown> = {
        "another candidate version": itemsOf(t.rows, 2), "another source version": itemsOf(t.rows, 1, 3), incomplete: right.slice(1), empty: [],
        "one more": [...right, spare], "another in its place": [spare, ...right.slice(1)], "of another idea": itemsOf(other.rows),
        "sources exchanged": [{ ...right[0], source_breakdown_id: right[1].source_breakdown_id }, { ...right[1], source_breakdown_id: right[0].source_breakdown_id }, ...right.slice(2)],
      };
      const malformed: Record<string, string> = {
        "JSON's null": "null", "no array": "{}", "no object in it": "[1]", "a key left out": JSON.stringify([{ candidate_id: right[0].candidate_id }]), "one twice": JSON.stringify([right[0], right[0]]),
      };
      const before = await everything(db);
      const refused = async (version: number) => {
        for (const [name, text] of Object.entries(malformed)) {
          expect(await tried(db, () => expectDbError(() => call(db, "trash_scratch", [t.idea, version, text]))), name).toBe("22023");
          expect((await call(db, "reconcile_trash_scratch", [t.idea, version, text])).status, name).toBe("conflict");
        }
      };
      for (const [name, items] of Object.entries(wrong)) {
        expect((await checked(db, (c) => trash(c, t.idea, 5, items))).status, name).toBe("conflict");
        expect((await checked(db, (c) => reconcile(c, t.idea, 5, items))).status, name).toBe("conflict");
      }
      await refused(5);
      for (const items of [right, null]) {
        expect((await checked(db, (c) => reconcile(c, t.idea, 5, items))).status).toBe("not_applied");
        for (const version of [4, 6]) {
          expect((await trash(db, t.idea, version, items)).status).toBe("conflict");
          expect((await reconcile(db, t.idea, version, items)).status).toBe("conflict");
        }
      }
      expect(await everything(db)).toEqual(before);
      for (const items of [right, null]) {
        await tried(db, async () => {
          expect((await trash(db, t.idea, 5, items)).status).toBe("applied");
          const after = await everything(db);
          for (const again of [right, null, ...Object.values(wrong)]) {
            expect((await checked(db, (c) => trash(c, t.idea, 5, again))).status).toBe("already_applied");
            expect((await checked(db, (c) => reconcile(c, t.idea, 5, again))).status).toBe("already_applied");
            for (const version of [4, 6]) {
              expect((await trash(db, t.idea, version, again)).status).toBe("conflict");
              expect((await reconcile(db, t.idea, version, again)).status).toBe("conflict");
            }
          }
          await refused(5);
          // The answer has the candidates that stayed, with their rows, so that an older tab keeps them.
          const e = await trash(db, t.idea, 5, null);
          expect(e.changes.staged_candidates?.upserted).toHaveLength(4);
          expect(e.changes.scratch_breakdowns?.upserted).toHaveLength(4);
          expect(await everything(db)).toEqual(after);
        });
      }
    });
  });

  it("null asks for the Scratch and its version still, and takes no idea of another account, none that is archived and no task", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner, ["bit"]);
      const theirs = await setup(db, owner, ["bit"], {}, stranger);
      const [archived, both, task] = await owner(async () => [
        (await addIdea(db, t.inbox, ["placed"], { archivedAt: 9 })).idea, (await addIdea(db, t.inbox, ["placed"], { archivedAt: 9, deletedAt: 9 })).idea,
        await addBit(db, user.id, { parentId: t.project, x: 3, version: 5 }),
      ]);
      const before = await owner(() => everything(db));
      for (const args of [[null, 5, null], [t.idea, null, null]]) expect(await tried(db, () => expectDbError(() => call(db, "trash_scratch", args)))).toBe("22023");
      for (const args of [[null, 5, null], [t.idea, null, null]]) expect((await call(db, "reconcile_trash_scratch", args)).status).toBe("conflict");
      for (const fn of [trash, reconcile]) {
        expect(await fn(db, theirs.idea, 5, null)).toEqual({ status: "conflict", result: null, changes: {} });
        // Neither what it asks for (version 5) nor what it leaves (4): an idea in the Archive, also one in Trash there.
        for (const id of [archived, both]) for (const version of [4, 5]) expect((await fn(db, id, version, null)).status).toBe("conflict");
      }
      expect((await trash(db, task, 5, null)).rejection?.code).toBe("invalid_target");
      expect((await reconcile(db, task, 5, null)).status).toBe("conflict");
      expect(await owner(() => everything(db))).toEqual(before);
    });
  });
});

// Each Inbox command on an idea, its rows and its candidates, sent at the versions that hold.
type Sends = Record<string, () => Promise<Envelope>>;
async function verdicts(db: Client, sends: Sends): Promise<Record<string, string>> {
  const found: Record<string, string> = {};
  const before = await everything(db);
  for (const [name, send] of Object.entries(sends)) {
    found[name] = await tried(db, async () => {
      const e = await checked(db, send);
      return `${e.rejection?.code ?? e.status}${isDeepStrictEqual(await everything(db), before) ? "" : ", written"}`;
    });
  }
  return found;
}
const each = (sends: Sends, verdict: string) => Object.fromEntries(Object.keys(sends).map((name) => [name, verdict]));

describe("an idea in Trash, and one that is archived", () => {
  // Three ideas, so that nothing but the lifecycle refuses: one with an open row, a candidate and two placements to
  // undo, one whose rows are all placed, and a done one.
  it.each(["in Trash", "archived"] as const)("%s: every command is refused with nothing written, and taken again afterwards", async (where) => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner, ["open", "node", "open", "bit"]);
      const [open, staged, first, second] = t.rows;
      const [finished, done] = await owner(async () => [await addIdea(db, t.inbox, ["placed"]), await addIdea(db, t.inbox, ["placed"], { status: "complete" })]);
      const candidate = (await db.query("select to_jsonb(c) as r from app.staged_candidates c where id = $1", [second.cand])).rows[0].r as Row;
      const ids = [randomUUID(), randomUUID()];
      const direct = await call(db, "place_direct_breakdown", [ids[0], t.idea, first.row, 2, "bit", "open 2", t.project, [t.project], 2, 2]);
      const placed = await call(db, "place_staged_candidate", [ids[1], t.idea, second.row, 2, "bit", "bit 3", t.project, [t.project], 3, 2, second.cand, 1]);
      expect([direct.status, placed.status]).toEqual(["applied", "applied"]);
      const undo = (e: Envelope, n: number) => [e.changes.bits!.upserted.find((r) => r.id === ids[n]), e.changes.scratch_breakdowns!.upserted[0]];
      const sends = (v: number): Sends => ({
        add_breakdown: () => call(db, "add_breakdown", [randomUUID(), t.idea, v, "New"]),
        save_scratch_title: () => call(db, "save_scratch_title", [t.idea, v, "Idea", "Renamed"]),
        save_breakdown: () => call(db, "save_breakdown", [open.row, 2, "open 0", 0, "changed", 0]),
        delete_breakdown: () => call(db, "delete_breakdown", [open.row, 2, t.idea, v]),
        stage_candidate: () => call(db, "stage_candidate", [randomUUID(), t.idea, open.row, 2, "bit"]),
        unstage_candidate: () => call(db, "unstage_candidate", [staged.cand, 1, staged.row, 2]),
        change_staged_type: () => call(db, "change_staged_type", [staged.cand, 1, staged.row, 2, "bit"]),
        place_staged_candidate: () => call(db, "place_staged_candidate", [randomUUID(), t.idea, staged.row, 2, "node", "node 1", t.project, [t.project], 4, 2, staged.cand, 1]),
        place_direct_breakdown: () => call(db, "place_direct_breakdown", [randomUUID(), t.idea, open.row, 2, "bit", "open 0", t.project, [t.project], 4, 2]),
        undo_direct_placement: () => call(db, "undo_direct_placement", undo(direct, 0)),
        undo_staged_placement: () => call(db, "undo_staged_placement", [...undo(placed, 1), candidate]),
        archive_scratch: () => call(db, "archive_scratch", [finished.idea, v]),
        keep_scratch_done: () => call(db, "keep_scratch_done", [finished.idea, v]),
        reopen_scratch: () => call(db, "reopen_scratch", [done.idea, v]),
      });
      const ideas = [t.idea, finished.idea, done.idea];
      const unstaged = () => call(db, "reconcile_unstage_candidate", [staged.cand, 1, staged.row, 2]);
      expect((await unstaged()).status).toBe("not_applied");
      if (where === "in Trash") for (const id of ideas) expect((await trash(db, id, 5, null)).status).toBe("applied");
      else await owner(() => sql(db, "update app.bits set archived_at = 9, version = 6 where id = any ($1)", [ideas]));
      expect(await verdicts(db, sends(6))).toEqual(each(sends(6), "invalid_target"));
      // An Unstage without an answer: it did not run, and it cannot run now.
      expect((await unstaged()).status).toBe("conflict");
      // The idea is in the answer, so an older tab learns where it is.
      expect((await sends(6).unstage_candidate()).changes.bits?.upserted).toEqual([await bit(db, t.idea)]);
      if (where === "in Trash") for (const id of ideas) expect((await call(db, "restore_bit", [id])).status).toBe("applied");
      else await owner(() => sql(db, "update app.bits set archived_at = null, version = 7 where id = any ($1)", [ideas]));
      expect((await unstaged()).status).toBe("not_applied");
      expect(await verdicts(db, sends(7))).toEqual(each(sends(7), "applied, written"));
    });
  });

  it("an Unstage that ran before the idea went to Trash is still already_applied for its reconcile", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner, ["node", "bit"]);
      const [gone] = t.rows;
      expect((await call(db, "unstage_candidate", [gone.cand, 1, gone.row, 2])).status).toBe("applied");
      expect((await trash(db, t.idea, 5, itemsOf([t.rows[1]]))).status).toBe("applied");
      expect((await call(db, "reconcile_unstage_candidate", [gone.cand, 1, gone.row, 2])).status).toBe("already_applied");
      // A done idea has no candidate; one that the owner gives it cannot be taken out either.
      const done = await owner(() => addIdea(db, t.inbox, ["bit"], { status: "complete" }));
      expect((await call(db, "reconcile_unstage_candidate", [done.rows[0].cand, 1, done.rows[0].row, 2])).status).toBe("conflict");
    });
  });
});

describe("undo_restore()", () => {
  it("of an idea restored with candidates: it is in Trash as it was, with them, and a second restore brings them back", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner, MANY);
      await trash(db, t.idea, 5, null);
      await owner(() => pass(db, user.id, DAY));
      const inTrash = await everything(db);
      const restored = await call(db, "restore_bit", [t.idea]);
      const value = (restored.result as { undo: unknown }).undo;
      const e = await checked(db, (c) => call(c, "undo_restore", [value]));
      expect(e).toMatchObject({ status: "applied" });
      expect(Object.keys(e.changes).sort()).toEqual(["bits", "nodes"]);
      expect(await everything(db)).toEqual({ ...inTrash, b: patched(inTrash.b, t.idea, { version: 8 }) });
      expect((await call(db, "restore_bit", [t.idea])).status).toBe("applied");
      expect((await everything(db)).c).toEqual(inTrash.c);
    });
  });

  it("of an idea in which a row was staged after the restore: that candidate goes along, and comes back too", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner, ["open", "node"]);
      await trash(db, t.idea, 5, null);
      const value = ((await call(db, "restore_bit", [t.idea])).result as { undo: unknown }).undo;
      const late = randomUUID();
      expect((await call(db, "stage_candidate", [late, t.idea, t.rows[0].row, 2, "bit"])).status).toBe("applied");
      const before = await everything(db);
      expect(Object.keys((await checked(db, (c) => call(c, "undo_restore", [value]))).changes).sort()).toEqual(["bits", "nodes"]);
      expect(await bit(db, t.idea)).toMatchObject({ deleted_at: await nowMs(db), version: 8, mtime: 7 });
      const after = await everything(db);
      expect([after.s, after.c]).toEqual([before.s, before.c]);
      expect(after.c).toHaveLength(2);
      await call(db, "restore_bit", [t.idea]);
      expect((await everything(db)).c).toEqual(before.c);
    });
  });
});

describe("gone for good", () => {
  it.each([["hard_delete_bit", 0], ["empty_trash", 0], ["cleanup_expired_trash", 31]] as const)("%s takes the idea with its rows and candidates, and nothing of another idea", async (fn, days) => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner, MANY);
      const kept = await owner(() => addIdea(db, t.inbox, ["bit", "open"]));
      await trash(db, t.idea, 5, null);
      if (days) {
        expect((await checked(db, (c) => call(c, fn, []))).changes).toEqual({});
        expect((await everything(db)).c).toHaveLength(5);
        await owner(() => pass(db, user.id, days * DAY));
      }
      const e = await checked(db, (c) => call(c, fn, fn === "hard_delete_bit" ? [t.idea] : []));
      expect(e.status).toBe("applied");
      expect(e.changes.staged_candidates?.deleted.toSorted()).toEqual(itemsOf(t.rows).map((i) => i.candidate_id).sort());
      const left = await everything(db);
      expect(left.b!.map((b) => b.id)).toEqual([kept.idea]);
      expect(left.s!.map((s) => s.id).sort()).toEqual(kept.rows.map((r) => r.row).sort());
      expect(left.c!.map((c) => c.id)).toEqual([kept.rows[0].cand]);
    });
  });

  it("delete_my_account(), and the cleanup a day later: no row of the account is left", async () => {
    const u = await createTestUser("cit-gone");
    const db = await connect();
    try {
      const t = await setup(db, (run) => run(), MANY, {}, u);
      expect((await commitAs(authedUser(u), (c) => trash(c, t.idea, 5, null))).status).toBe("applied");
      expect((await commitAs(authedUser(u), (c) => call(c, "delete_my_account", []))).status).toBe("applied");
      const count = async () => (await db.query(
        `select (select count(*)::int from app.bits where user_id = $1) b, (select count(*)::int from app.scratch_breakdowns where user_id = $1) s,
                (select count(*)::int from app.staged_candidates where user_id = $1) c`, [u.id])).rows[0];
      expect(await count()).toEqual({ b: 1, s: 6, c: 4 });
      await db.query("update app.accounts set deletion_requested_at = deletion_requested_at - $2::bigint where user_id = $1", [u.id, DAY + 60_000]);
      await db.query("select internal.cleanup_guests()");
      expect(await count()).toEqual({ b: 0, s: 0, c: 0 });
    } finally {
      await db.end();
    }
  });
});

describe("a backup", () => {
  it("holds an idea in Trash with its candidates, and one that the old function emptied; restored, each comes back from Trash as it went", async () => {
    const u = await createTestUser("cit-backup");
    const db = await connect();
    try {
      const t = await setup(db, (run) => run(), MANY, {}, u);
      // What the function of before this task left: no candidate, each of its rows one version further.
      const old = await addIdea(db, t.inbox, ["open", "open", "placed"], { title: "Old", deletedAt: 9, version: 6 }, u);
      expect((await commitAs(authedUser(u), (c) => trash(c, t.idea, 5, itemsOf(t.rows)))).status).toBe("applied");
      const was = await exportOf(u.id);
      expect(was.staged_candidates).toHaveLength(4);
      expect((await commitAs(authedUser(u), (c) => call(c, "hard_delete_bit", [t.idea]))).status).toBe("applied");
      const id = randomUUID();
      expect((await beginRestore(u.id, id)).status).toBe("applied");
      expect((await stageRestore(u.id, id, was)).status).toBe("applied");
      expect((await restoreAs(u, id, await fingerprintOf(u.id))).status).toBe("applied");
      await ageRestore(u.id, id, 11 * 60_000);
      expect(await fingerprintOf(u.id)).toBe(was.fingerprint);
      for (const idea of [t.idea, old.idea]) expect((await commitAs(authedUser(u), (c) => call(c, "restore_bit", [idea]))).status).toBe("applied");
      const bare = (rows: Row[]) => rows.map((r) => ({ ...r, version: 0 })).sort((a, b) => (String((a as Row).id) < String((b as Row).id) ? -1 : 1));
      const now = await exportOf(u.id);
      expect(bare(now.staged_candidates)).toEqual(bare(was.staged_candidates));
      expect(bare(now.scratch_breakdowns)).toEqual(bare(was.scratch_breakdowns));
      expect(bare(now.bits)).toEqual(bare(was.bits).map((b) => ({ ...b, deleted_at: null })));
      // And they can be used: the candidate is taken out again.
      const [row] = now.scratch_breakdowns.filter((r: Row) => r.id === t.rows[0].row);
      const [cand] = now.staged_candidates.filter((c: Row) => c.id === t.rows[0].cand);
      expect((await commitAs(authedUser(u), (c) => call(c, "unstage_candidate", [cand.id, cand.version, row.id, row.version]))).status).toBe("applied");
    } finally {
      await db.end();
    }
  });
});

describe("the one-time step of Task 381 again", () => {
  it("is the same text, at the end of the migration, and opens an idea that was finished between the two", async () => {
    expect(blockOf(FIRST)).toBeDefined();
    expect(blockOf(SECOND)).toBe(blockOf(FIRST));
    expect(SECOND.trimEnd().endsWith("$reopen$;")).toBe(true);
    await withActor({ role: "owner" }, async (db) => {
      const t = await setup(db, (run) => run(), ["placed", "bit"], { status: "complete" });
      const other = await addIdea(db, t.inbox, ["bit"], { status: "complete", deletedAt: 9 });
      const task = await addBit(db, user.id, { parentId: t.project, x: 3, status: "complete", version: 5 });
      await db.query(blockOf(SECOND)!);
      for (const id of [t.idea, other.idea]) expect(await bit(db, id)).toMatchObject({ status: "active", version: 6, mtime: 7 });
      expect(await bit(db, task)).toMatchObject({ status: "complete", version: 5 });
    });
  });
});

describe("the calls of the deployed code through REST", () => {
  it("answer as today with their arguments, and take null in place of the set", async () => {
    const u = await createTestUser("cit-rest");
    const db = await connect();
    try {
      const t = await setup(db, (run) => run(), MANY, {}, u);
      const client = await signedInClient(u);
      const rpc = async (fn: string, args: object) => {
        const { data, error } = await client.rpc(fn, args);
        expect(error, fn).toBeNull();
        return data as Envelope;
      };
      const args = (version: number, items: unknown) => ({ p_scratch_id: t.idea, p_expected_version: version, p_candidates: items });
      const items = itemsOf(t.rows);
      expect((await rpc("reconcile_trash_scratch", args(5, items))).status).toBe("not_applied");
      expect((await rpc("trash_scratch", args(5, items.slice(1)))).status).toBe("conflict");
      expect(await rpc("trash_scratch", args(5, items))).toMatchObject({ status: "applied", result: { id: t.idea }, changes: { bits: { upserted: [{ version: 6, mtime: 7 }] } } });
      expect((await rpc("reconcile_trash_scratch", args(5, items))).status).toBe("already_applied");
      const unstage = { p_candidate_id: t.rows[0].cand, p_candidate_expected_version: 1, p_source_id: t.rows[0].row, p_source_expected_version: 2 };
      expect((await rpc("unstage_candidate", unstage)).rejection?.code).toBe("invalid_target");
      expect((await rpc("reconcile_unstage_candidate", unstage)).status).toBe("conflict");
      const back = await rpc("restore_bit", { p_id: t.idea });
      expect(back.status).toBe("applied");
      expect((await rpc("undo_restore", { p_undo: (back.result as { undo: unknown }).undo })).status).toBe("applied");
      expect((await rpc("restore_bit", { p_id: t.idea })).status).toBe("applied");
      expect((await rpc("reconcile_trash_scratch", args(9, null))).status).toBe("not_applied");
      expect((await rpc("trash_scratch", args(9, null))).status).toBe("applied");
      expect((await rpc("reconcile_trash_scratch", args(9, null))).status).toBe("already_applied");
      const snapshot = (await rpc("get_snapshot", {})) as unknown as { staged_candidates: Row[] };
      expect(snapshot.staged_candidates).toHaveLength(4);
      expect((await rpc("restore_bit", { p_id: t.idea })).status).toBe("applied");
      expect((await rpc("unstage_candidate", unstage)).status).toBe("applied");
    } finally {
      await db.end();
    }
  });
});
