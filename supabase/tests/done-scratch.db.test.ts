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
import { account, addBit, addChunk, addNode, authed, call, sql, stored, type Envelope, type Owner, type Row } from "./helpers/lifecycle";
import { ageRestore, authedUser, beginRestore, commitAs, exportOf, fingerprintOf, restoreAs, stageRestore } from "./helpers/restore";
import { createTestUser, signedInClient, type TestUser } from "./helpers/users";

// Task 381: an idea kept as done and reopened (SCHEMA Atomic command matrix; Inbox/Triage command functions; Hooks 3
// and 15). `idea` is a Scratch at version 5; its rows are given by kind: "open", "staged" (open, with a candidate) and
// "placed". The owner makes the states that no command makes; what the commands do is done by the commands.

const MIGRATION = readFileSync(path.resolve(__dirname, "../migrations/20261063000000_done_scratch.sql"), "utf8");
const COUNT = readFileSync(path.resolve(__dirname, "fixtures/complete-scratches-count.sql"), "utf8");
// The one-time step, as the migration has it.
const BLOCK = /^do \$reopen\$[\s\S]*^\$reopen\$;/m.exec(MIGRATION)?.[0] ?? "select 'the migration has no one-time step' / 0";

let user: TestUser;
let stranger: TestUser;
beforeAll(async () => {
  user = await createTestUser("ds");
  stranger = await createTestUser("ds-other");
});
const A = () => authed(user);

type Kind = "open" | "staged" | "placed";
type Made = { id: string; row: string; cand: string };

const everything = async (db: Client) =>
  (await db.query(
    `select (select json_agg(n order by id) from app.nodes n) n, (select json_agg(b order by id) from app.bits b) b,
            (select json_agg(k order by id) from app.chunks k) k, (select json_agg(s order by id) from app.scratch_breakdowns s) s,
            (select json_agg(c order by id) from app.staged_candidates c) c`,
  )).rows[0];

async function addRow(db: Client, scratch: string, kind: Kind, n = 0, u = user): Promise<Made> {
  const row = randomUUID();
  const cand = randomUUID();
  await insertRow(db, "scratch_breakdowns", scratchBreakdownToRow({ ...baseEntities.scratchBreakdown, id: row, scratchBitId: scratch, content: `${kind} ${n}`, order: n, version: 2, consumedAt: kind === "placed" ? 9 : null }, u.id));
  if (kind === "staged") await addCandidate(db, scratch, row, cand, u);
  return { id: scratch, row, cand };
}
const addCandidate = (db: Client, scratch: string, row: string, id: string = randomUUID(), u = user) =>
  insertRow(db, "staged_candidates", stagedCandidateToRow({ ...baseEntities.stagedCandidate, id, scratchBitId: scratch, sourceBreakdownId: row, resultType: "bit" }, u.id));

async function setup(db: Client, owner: Owner, kinds: Kind[] = ["placed"], o: Partial<Bit> = {}, u = user) {
  return owner(async () => {
    await account(db, u.id);
    const inbox = await addNode(db, u.id, { systemRole: "inbox", x: 8, y: 8, version: 3, mtime: 7 });
    const project = await addNode(db, u.id, { title: "Project", x: 1, y: 0, mtime: 7 });
    const idea = await addBit(db, u.id, { parentId: inbox, title: "Idea", version: 5, mtime: 7, ...o });
    const rows: Made[] = [];
    for (const [n, kind] of kinds.entries()) rows.push(await addRow(db, idea, kind, n, u));
    return { inbox, project, idea, rows };
  });
}
const keep = (db: Client, id: string | null, version: number | null) => call(db, "keep_scratch_done", [id, version]);
const reopen = (db: Client, id: string | null, version: number | null) => call(db, "reopen_scratch", [id, version]);
const bit = (db: Client, id: string) => stored(db, "bits", id);
const nowMs = async (db: Client) =>
  Number((await db.query("select (extract(epoch from transaction_timestamp()) * 1000)::bigint as n")).rows[0].n);
/** Runs a call and takes it back. */
async function tried<T>(db: Client, run: () => Promise<T>): Promise<T> {
  await db.query("savepoint tried");
  try {
    return await run();
  } finally {
    await db.query("rollback to savepoint tried");
  }
}
const TWO = [["keep_scratch_done", keep, "active", "complete"], ["reopen_scratch", reopen, "complete", "active"]] as const;

describe.each(TWO)("%s", (_name, command, from, to) => {
  const start = (db: Client, owner: Owner, kinds: Kind[] = ["placed", "placed"], o: Partial<Bit> = {}) => setup(db, owner, kinds, { status: from, ...o });

  it("applies: the status, the time and one version of the idea, and the time alone of the Inbox Node", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await start(db, owner);
      const [before, inbox, now] = [await bit(db, t.idea), await stored(db, "nodes", t.inbox), await nowMs(db)];
      const rest = (await everything(db)).s;
      const e = await command(db, t.idea, 5);
      const idea = { ...before, status: to, mtime: now, version: 6 };
      expect(e).toEqual({
        status: "applied", result: { id: t.idea },
        changes: { nodes: { upserted: [{ ...inbox, mtime: now }], deleted: [] }, bits: { upserted: [idea], deleted: [] } },
      });
      expect(await bit(db, t.idea)).toEqual(idea);
      expect(await stored(db, "nodes", t.inbox)).toEqual({ ...inbox, mtime: now });
      expect((await everything(db)).s).toEqual(rest);
    });
  });

  it("is already_applied when it finds its postcondition, with the same rows and no write", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await start(db, owner);
      const first = await command(db, t.idea, 5);
      await owner(() => sql(db, "update app.nodes set mtime = 7; update app.bits set mtime = 7"));
      const before = await everything(db);
      expect(await command(db, t.idea, 5)).toEqual({
        ...first, status: "already_applied",
        changes: { nodes: { upserted: [await stored(db, "nodes", t.inbox)], deleted: [] }, bits: { upserted: [await bit(db, t.idea)], deleted: [] } },
      });
      expect(await everything(db)).toEqual(before);
    });
  });

  it("is a conflict at another version, and in the wanted status at the very version sent, with the idea, its rows and candidates", async () => {
    for (const [status, versions] of [[from, [1, 4, 6]], [to, [5, 3, 6]]] as const) {
      await withActor(A(), async (db, owner) => {
        const t = await setup(db, owner, ["placed", "staged"], { status });
        const before = await everything(db);
        for (const version of versions) {
          const e = await command(db, t.idea, version);
          expect(e, `${status} at ${version}`).toMatchObject({ status: "conflict", result: null });
          expect(e.changes).toEqual({
            bits: { upserted: [await bit(db, t.idea)], deleted: [] },
            scratch_breakdowns: { upserted: before.s, deleted: [] },
            staged_candidates: { upserted: before.c, deleted: [] },
          });
        }
        expect(await everything(db)).toEqual(before);
      });
    }
  });

  it("is not_found for an idea that is missing, and invalid_target outside the Inbox, in Trash and archived, whatever the version", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await start(db, owner);
      const others = await owner(async () => {
        const made: Record<string, string> = {};
        for (const [name, o] of Object.entries({ outside: { parentId: t.project }, trashed: { deletedAt: 9 }, archived: { archivedAt: 9 } }) as [string, Partial<Bit>][]) {
          made[name] = await addBit(db, user.id, { parentId: t.inbox, status: from, version: 5, ...o });
          await addRow(db, made[name], "placed");
        }
        return made;
      });
      const before = await everything(db);
      expect(await command(db, randomUUID(), 5)).toEqual({ status: "rejected", result: null, changes: {}, rejection: { code: "not_found" } });
      for (const [name, id] of Object.entries(others)) {
        for (const version of [5, 4, 9]) {
          const e = await command(db, id, version);
          expect(e, `${name} at ${version}`).toMatchObject({ status: "rejected", result: null, rejection: { code: "invalid_target" } });
          expect(e.changes.bits?.upserted).toEqual([await bit(db, id)]);
          expect(e.changes.scratch_breakdowns?.upserted).toHaveLength(1);
        }
      }
      expect(await everything(db)).toEqual(before);
      // In Trash its own postcondition is no answer either.
      await owner(() => sql(db, "update app.bits set status = $2 where id = $1", [others.trashed, to]));
      expect(await command(db, others.trashed, 4)).toMatchObject({ rejection: { code: "invalid_target" } });
    });
  });

  it("refuses null arguments, an account that is missing and one in deletion", async () => {
    for (const args of [[null, 5], ["idea", null], [null, null]] as const) {
      await withActor(A(), async (db, owner) => {
        const t = await start(db, owner);
        expect(await expectDbError(() => command(db, args[0] === null ? null : t.idea, args[1]))).toBe("22023");
      });
    }
    await withActor(A(), async (db) => {
      expect(await command(db, randomUUID(), 5)).toEqual({ status: "rejected", result: null, changes: {}, rejection: { code: "account_missing" } });
    });
    await withActor(A(), async (db, owner) => {
      const t = await start(db, owner);
      await owner(() => sql(db, "update app.accounts set deletion_requested_at = 9 where user_id = $1", [user.id]));
      expect(await command(db, t.idea, 5)).toEqual({ status: "rejected", result: null, changes: {}, rejection: { code: "account_deleting" } });
      expect(await bit(db, t.idea)).toMatchObject({ status: from, version: 5 });
    });
  });
});

describe("keep_scratch_done and reopen_scratch", () => {
  it("leave another account's idea alone and see nothing of it", async () => {
    await withActor(A(), async (db, owner) => {
      await setup(db, owner);
      const open = await setup(db, owner, ["placed"], {}, stranger);
      const done = await owner(async () => {
        const id = await addBit(db, stranger.id, { parentId: open.inbox, status: "complete", version: 5 });
        await addRow(db, id, "placed", 0, stranger);
        return id;
      });
      const before = await owner(() => everything(db));
      for (const [command, id] of [[keep, open.idea], [reopen, open.idea], [keep, done], [reopen, done]] as const) {
        expect(await command(db, id, 5)).toEqual({ status: "rejected", result: null, changes: {}, rejection: { code: "not_found" } });
      }
      expect(await owner(() => everything(db))).toEqual(before);
    });
  });

  it("before + changes equals after for Keep as done, Reopen and their refusals", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner);
      const open = await owner(async () => {
        const id = await addBit(db, user.id, { parentId: t.inbox, version: 5 });
        await addRow(db, id, "staged");
        return id;
      });
      const run = (f: typeof keep, id: string, version: number) =>
        assertChangeSet(db, user.id, (d) => f(d, id, version) as Promise<ChangeEnvelope>).then((e) => e.rejection?.code ?? e.status);
      expect(await run(keep, open, 5)).toBe("invalid_target");
      expect(await run(keep, t.idea, 4)).toBe("conflict");
      expect(await run(keep, t.idea, 5)).toBe("applied");
      expect(await run(keep, t.idea, 5)).toBe("already_applied");
      expect(await run(reopen, t.idea, 5)).toBe("conflict");
      expect(await run(reopen, t.idea, 6)).toBe("applied");
      expect(await run(reopen, t.idea, 6)).toBe("already_applied");
      expect(await run(reopen, t.project, 1)).toBe("not_found");
    });
  });

  it("one after the other, twice: an older request of either is then a conflict", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner);
      for (const version of [5, 7]) {
        expect((await keep(db, t.idea, version)).status).toBe("applied");
        expect((await reopen(db, t.idea, version + 1)).status).toBe("applied");
        expect((await keep(db, t.idea, version)).status).toBe("conflict");
      }
      expect(await bit(db, t.idea)).toMatchObject({ status: "active", version: 9 });
      expect((await reopen(db, t.idea, 6)).status).toBe("conflict");
    });
  });

  it.each<[string, Kind[], "applied" | "invalid_target"]>([
    ["one placed row", ["placed"], "applied"],
    ["two placed rows", ["placed", "placed"], "applied"],
    ["an open row beside placed ones", ["placed", "open", "placed"], "invalid_target"],
    ["a candidate beside a placed row", ["placed", "staged"], "invalid_target"],
    ["open rows alone", ["open"], "invalid_target"],
    ["no row at all", [], "invalid_target"],
  ])("Keep as done of an idea with %s", async (_label, kinds, expected) => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner, kinds);
      const before = await everything(db);
      const e = await keep(db, t.idea, 5);
      expect(e.rejection?.code ?? e.status).toBe(expected);
      if (expected === "applied") return;
      expect(e.changes.bits?.upserted).toEqual(before.b);
      expect(e.changes.scratch_breakdowns?.upserted ?? null).toEqual(before.s);
      expect(e.changes.staged_candidates?.upserted ?? null).toEqual(before.c);
      expect(await everything(db)).toEqual(before);
    });
  });

  it("refuses an idea whose rows were all deleted, none placed", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner, ["open"]);
      expect((await call(db, "delete_breakdown", [t.rows[0].row, 2, t.idea, 5])).status).toBe("applied");
      expect(await keep(db, t.idea, 6)).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
      expect(await bit(db, t.idea)).toMatchObject({ status: "active", version: 6 });
    });
  });

  // No command leaves a candidate on a placed row; the owner does, so that the condition stands alone.
  it("refuses a candidate by itself, and looks at the rows and candidates of this idea only", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner);
      await owner(async () => {
        const other = await addBit(db, user.id, { parentId: t.inbox });
        for (const kind of ["open", "staged"] as const) await addRow(db, other, kind);
      });
      await db.query("savepoint s");
      expect((await keep(db, t.idea, 5)).status).toBe("applied");
      await db.query("rollback to savepoint s");
      await owner(() => addCandidate(db, t.idea, t.rows[0].row));
      expect(await keep(db, t.idea, 5)).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
    });
  });
});

// Each command that writes to an idea, sent at the versions that hold.
type Sends = Record<string, () => Promise<Envelope>>;
/** What each call answers from the same state, by name, so that a failure names every command that is let through. */
async function verdicts(db: Client, sends: Sends): Promise<Record<string, string>> {
  const found: Record<string, string> = {};
  const before = await everything(db);
  for (const [name, send] of Object.entries(sends)) {
    found[name] = await tried(db, async () => {
      const e = await assertChangeSet(db, user.id, send as unknown as () => Promise<ChangeEnvelope>);
      const written = !isDeepStrictEqual(await everything(db), before);
      return `${e.rejection?.code ?? e.status}${written ? ", written" : ""}`;
    });
  }
  return found;
}
const each = (sends: Sends, verdict: string) => Object.fromEntries(Object.keys(sends).map((name) => [name, verdict]));

describe("a done idea", () => {
  // An idea with an open, a staged and a placed row, done by the owner: kept as done it has placed rows alone, and
  // five of these commands refuse such a row whatever the idea's status is.
  it("refuses each of its nine commands with nothing written, and takes each again after Reopen", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner, ["open", "staged", "placed"], { status: "complete" });
      const [open, staged] = t.rows;
      const sends = (version: number): Sends => ({
        add_breakdown: () => call(db, "add_breakdown", [randomUUID(), t.idea, version, "New"]),
        save_scratch_title: () => call(db, "save_scratch_title", [t.idea, version, "Idea", "Renamed"]),
        save_breakdown: () => call(db, "save_breakdown", [open.row, 2, "open 0", 0, "changed", 0]),
        delete_breakdown: () => call(db, "delete_breakdown", [open.row, 2, t.idea, version]),
        stage_candidate: () => call(db, "stage_candidate", [randomUUID(), t.idea, open.row, 2, "bit"]),
        unstage_candidate: () => call(db, "unstage_candidate", [staged.cand, 1, staged.row, 2]),
        change_staged_type: () => call(db, "change_staged_type", [staged.cand, 1, staged.row, 2, "node"]),
        place_staged_candidate: () => call(db, "place_staged_candidate", [randomUUID(), t.idea, staged.row, 2, "bit", "staged 1", t.project, [t.project], 2, 2, staged.cand, 1]),
        place_direct_breakdown: () => call(db, "place_direct_breakdown", [randomUUID(), t.idea, open.row, 2, "bit", "open 0", t.project, [t.project], 2, 2]),
      });
      expect(await verdicts(db, sends(5))).toEqual(each(sends(5), "invalid_target"));
      // The idea is in the answer, so an older tab learns that it is done.
      for (const [name, send] of Object.entries(sends(5))) expect((await send()).changes.bits?.upserted, name).toEqual([await bit(db, t.idea)]);
      expect((await reopen(db, t.idea, 5)).status).toBe("applied");
      expect(await verdicts(db, sends(6))).toEqual(each(sends(6), "applied, written"));
    });
  });

  it("refuses the Undo of both placements and the Archive, and takes each again after Reopen", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner, ["open", "staged"]);
      const [open, staged] = t.rows;
      const candidate = (await db.query("select to_jsonb(c) as r from app.staged_candidates c")).rows[0].r as Row;
      const ids = [randomUUID(), randomUUID()];
      const direct = await call(db, "place_direct_breakdown", [ids[0], t.idea, open.row, 2, "bit", "open 0", t.project, [t.project], 2, 2]);
      const placed = await call(db, "place_staged_candidate", [ids[1], t.idea, staged.row, 2, "bit", "staged 1", t.project, [t.project], 3, 2, staged.cand, 1]);
      expect([direct.status, placed.status]).toEqual(["applied", "applied"]);
      const undo = (e: Envelope, n: number) => [e.changes.bits!.upserted.find((r) => r.id === ids[n]), e.changes.scratch_breakdowns!.upserted[0]];
      const sends = (version: number): Sends => ({
        undo_direct_placement: () => call(db, "undo_direct_placement", undo(direct, 0)),
        undo_staged_placement: () => call(db, "undo_staged_placement", [...undo(placed, 1), candidate]),
        archive_scratch: () => call(db, "archive_scratch", [t.idea, version]),
      });
      expect((await keep(db, t.idea, 5)).status).toBe("applied");
      expect(await verdicts(db, sends(6))).toEqual(each(sends(6), "invalid_target"));
      // The Archive asks before it compares versions, as for an idea in Trash.
      expect((await call(db, "archive_scratch", [t.idea, 2])).rejection?.code).toBe("invalid_target");
      expect((await reopen(db, t.idea, 6)).status).toBe("applied");
      expect(await verdicts(db, sends(7))).toEqual(each(sends(7), "applied, written"));
    });
  });

  it("goes to Trash and comes back still done, and can be reopened then", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner);
      await keep(db, t.idea, 5);
      expect((await call(db, "trash_scratch", [t.idea, 6, "[]"])).status).toBe("applied");
      expect(await bit(db, t.idea)).toMatchObject({ status: "complete", version: 7, deleted_at: expect.any(Number) });
      expect((await call(db, "restore_bit", [t.idea])).status).toBe("applied");
      expect(await bit(db, t.idea)).toMatchObject({ status: "complete", version: 8, deleted_at: null });
      expect((await reopen(db, t.idea, 8)).status).toBe("applied");
      expect((await call(db, "add_breakdown", [randomUUID(), t.idea, 9, "New"])).status).toBe("applied");
    });
  });
});

describe("no other way to it: update_bit()", () => {
  const update = (db: Client, id: string, changes: object, ...more: unknown[]) =>
    assertChangeSet(db, user.id, (d) => call(d, "update_bit", [id, changes, ...more]) as Promise<ChangeEnvelope>) as unknown as Promise<Envelope>;

  it.each(["active", "complete"] as const)("leaves the status of an idea that is %s: alone with the row and no write, beside other fields with those written", async (status) => {
    await withActor(A(), async (db, owner) => {
      for (const place of [{}, { deletedAt: 9 }, { archivedAt: 9 }] as Partial<Bit>[]) {
        await db.query("savepoint place");
        const t = await setup(db, owner, ["placed"], { status, ...place });
        const before = await everything(db);
        for (const sent of ["active", "complete"]) {
          for (const changes of [{ status: sent }, { status: sent, title: "Idea" }]) {
            const e = await update(db, t.idea, changes);
            expect(e).toEqual({ status: "applied", result: null, changes: { bits: { upserted: [await bit(db, t.idea)], deleted: [] } } });
            expect(await everything(db)).toEqual(before);
          }
        }
        const other = status === "active" ? "complete" : "active";
        const was = await bit(db, t.idea);
        const e = await update(db, t.idea, { status: other, title: "New", deadline: 5000, deadline_all_day: true, priority: "high" });
        expect(e.status).toBe("applied");
        expect(await bit(db, t.idea)).toEqual({ ...was, title: "New", deadline: 5000, deadline_all_day: true, priority: "high", mtime: await nowMs(db), version: 6 });
        await db.query("rollback to savepoint place");
      }
    });
  });

  it("goes on completing and reopening an ordinary task, and answers a status that it has already without rows", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner);
      const task = await owner(() => addBit(db, user.id, { parentId: t.project, x: 3 }));
      expect(await update(db, task, { status: "active" })).toEqual({ status: "applied", result: null, changes: {} });
      expect((await update(db, task, { status: "complete" })).changes.bits?.upserted[0]).toMatchObject({ status: "complete", version: 2 });
      expect((await update(db, task, { status: "active", title: "T" })).changes.bits?.upserted[0]).toMatchObject({ status: "active", title: "T", version: 3 });
    });
  });
});

describe("no other way to it: the steps of an idea", () => {
  it.each(["active", "complete"] as const)("a create, a check, an uncheck and a delete leave the status of an idea that is %s", async (status) => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner, ["placed"], { status });
      const still = async (e: Envelope, label: string) => {
        expect(e.status, label).toBe("applied");
        expect(e.changes.bits?.upserted, label).toEqual([await bit(db, t.idea)]);
        expect(await bit(db, t.idea), label).toMatchObject({ status, version: 5, mtime: await nowMs(db) });
      };
      const [a, b] = [randomUUID(), randomUUID()];
      await still(await call(db, "create_chunk", [a, { title: "a", parent_id: t.idea, order: 0 }]), "create");
      await still(await call(db, "update_chunk", [a, { status: "complete" }]), "check the only one");
      await still(await call(db, "create_chunk", [b, { title: "b", parent_id: t.idea, order: 1 }]), "create beside a checked one");
      await still(await call(db, "update_chunk", [b, { status: "complete" }]), "check the last one");
      await still(await call(db, "update_chunk", [a, { status: "incomplete" }]), "uncheck");
      await still(await call(db, "delete_chunk", [a]), "delete the unchecked one");
      await still(await call(db, "delete_chunk", [b]), "delete the last one");
    });
  });

  it("the steps of an ordinary task go on deciding its status", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await setup(db, owner);
      const [task, step] = await owner(async () => {
        const id = await addBit(db, user.id, { parentId: t.project, x: 3 });
        return [id, await addChunk(db, user.id, { parentId: id })];
      });
      await call(db, "update_chunk", [step, { status: "complete" }]);
      expect(await bit(db, task)).toMatchObject({ status: "complete", version: 2 });
      await call(db, "update_chunk", [step, { status: "incomplete" }]);
      expect(await bit(db, task)).toMatchObject({ status: "active", version: 3 });
    });
  });
});

describe("a backup", () => {
  const as = (u: TestUser) => authedUser(u);
  async function restored(u: TestUser, file: unknown) {
    const id = randomUUID();
    expect((await beginRestore(u.id, id)).status).toBe("applied");
    expect((await stageRestore(u.id, id, file)).status).toBe("applied");
    expect((await restoreAs(u, id, await fingerprintOf(u.id))).status).toBe("applied");
    await ageRestore(u.id, id, 11 * 60_000);
  }
  const rowsOf = async (u: TestUser) => new Map((await exportOf(u.id)).bits.map((r: Row) => [r.id, r])) as Map<string, Row>;

  it("holds a done idea, and its restore brings it back done, equal to the file", async () => {
    const u = await createTestUser("ds-backup");
    const db = await connect();
    try {
      const t = await setup(db, (run) => run(), ["placed"], {}, u);
      expect((await commitAs(as(u), (c) => keep(c, t.idea, 5))).status).toBe("applied");
      const file = await exportOf(u.id);
      expect((await commitAs(as(u), (c) => reopen(c, t.idea, 6))).status).toBe("applied");
      await restored(u, file);
      expect((await rowsOf(u)).get(t.idea)).toMatchObject({ status: "complete", version: 8 });
      expect(await fingerprintOf(u.id)).toBe(file.fingerprint);
      expect((await commitAs(as(u), (c) => reopen(c, t.idea, 8))).status).toBe("applied");
    } finally {
      await db.end();
    }
  });

  it("opens a complete idea of the file that is not finished, in Trash too, and leaves a finished one done and a task complete", async () => {
    const u = await createTestUser("ds-old-file");
    const db = await connect();
    try {
      const t = await setup(db, (run) => run(), ["placed"], { status: "complete" }, u);
      const made: Record<string, string> = { finished: t.idea };
      const add = async (name: string, kinds: Kind[], o: Partial<Bit>) => {
        made[name] = await addBit(db, u.id, { parentId: t.inbox, title: name, status: "complete", version: 5, mtime: 7, ...o });
        const rows = [];
        for (const [n, kind] of kinds.entries()) rows.push(await addRow(db, made[name], kind, n, u));
        return rows;
      };
      for (const [suffix, o] of [["", {}], [" in Trash", { deletedAt: 9 }]] as const) {
        await add(`open${suffix}`, ["placed", "open"], o);
        await add(`staged${suffix}`, ["placed", "staged"], o);
        await add(`empty${suffix}`, [], o);
        // A candidate on a placed row: the third condition by itself.
        const [row] = await add(`candidate alone${suffix}`, ["placed"], o);
        await addCandidate(db, made[`candidate alone${suffix}`], row.row, randomUUID(), u);
        if (suffix) await add(`finished${suffix}`, ["placed"], o);
      }
      // Archived by itself and in Trash: corrected there (Hook 10), which is a second change of its own.
      await add("archived, in Trash", ["open"], { deletedAt: 9, archivedAt: 5 });
      made.task = await addBit(db, u.id, { parentId: t.project, title: "task", status: "complete", version: 5, mtime: 7 });
      const was = await rowsOf(u);
      const others = async () => { const e = await exportOf(u.id); return e.scratch_breakdowns.length + e.staged_candidates.length; };
      const count = await others();
      for (const round of [1, 2]) {
        const before = await rowsOf(u);
        await restored(u, { ...(await exportOf(u.id)), bits: [...was.values()] });
        const now = await rowsOf(u);
        for (const [name, id] of Object.entries(made)) {
          const done = name.startsWith("finished") || name === "task";
          const lone = name.startsWith("archived");
          expect(now.get(id), `${name}, round ${round}`).toEqual({
            ...was.get(id), status: done ? "complete" : "active", ...(lone ? { archived_at: null } : {}),
            version: Number(before.get(id)!.version) + (lone ? 2 : 1),
          });
        }
        expect(await others()).toBe(count);
      }
    } finally {
      await db.end();
    }
  });
});

describe("once, at the migration", () => {
  it("opens every complete idea, in Trash and archived too, with one version, and nothing else; the count says how many", async () => {
    await withActor({ role: "owner" }, async (db) => {
      const count = async () => (await db.query(COUNT)).rows[0].complete_ideas as number;
      await db.query(BLOCK); // what other suites left
      expect(await count()).toBe(0);
      const direct: Owner = (run) => run();
      const ideas: string[] = [];
      for (const u of [user, stranger]) {
        const t = await setup(db, direct, ["placed", "open"], { status: "complete" }, u);
        ideas.push(t.idea, await addBit(db, u.id, { parentId: t.inbox, status: "complete", deletedAt: 9 }), await addBit(db, u.id, { parentId: t.inbox, status: "complete", archivedAt: 9 }));
        await addBit(db, u.id, { parentId: t.inbox });
        await addBit(db, u.id, { parentId: t.project, status: "complete" });
        await addBit(db, u.id, { parentId: t.project, x: 1, status: "complete", deletedAt: 9 });
      }
      await db.query("update app.bits set deadline = 9 where id = $1", [ideas[0]]);
      const before = await everything(db);
      expect((await db.query(COUNT)).rows).toEqual([{ complete_ideas: 6, with_a_date: 1 }]);
      await db.query(BLOCK);
      expect(await count()).toBe(0);
      const opened = (b: Row) => (ideas.includes(b.id as string) ? { ...b, status: "active", version: Number(b.version) + 1 } : b);
      const after = await everything(db);
      expect(after).toEqual({ ...before, b: before.b.map(opened) });
      await db.query(BLOCK);
      expect(await everything(db)).toEqual(after);
    });
  });

  it("the count has the condition of the step and calls no function", () => {
    const where = (text: string) => ["n.user_id = b.user_id", "n.id = b.parent_id", "n.system_role = 'inbox'", "b.status = 'complete'"].filter((c) => text.includes(c));
    expect(where(BLOCK)).toHaveLength(4);
    expect(where(COUNT)).toEqual(where(BLOCK));
    expect(COUNT.replace(/^--.*$/gm, "")).not.toMatch(/internal\.|public\./);
  });
});

describe("the calls of the deployed code through REST", () => {
  it("answer as today on an open idea, a status included, after which a row is still taken", async () => {
    const u = await createTestUser("ds-rest");
    const db = await connect();
    try {
      const t = await setup(db, (run) => run(), ["staged", "open"], {}, u);
      const client = await signedInClient(u);
      const rpc = async (fn: string, args: object) => {
        const { data, error } = await client.rpc(fn, args);
        expect(error, fn).toBeNull();
        return data as Envelope;
      };
      const circle = await rpc("update_bit", { p_id: t.idea, p_changes: { status: "complete" }, p_extend_parent: false });
      expect(circle).toMatchObject({ status: "applied", changes: { bits: { upserted: [{ id: t.idea, status: "active", version: 5 }] } } });
      expect((await rpc("update_bit", { p_id: t.idea, p_changes: { status: "complete", title: "New" } })).changes.bits?.upserted[0]).toMatchObject({ status: "active", title: "New", version: 6 });
      expect((await rpc("add_breakdown", { p_breakdown_id: randomUUID(), p_scratch_id: t.idea, p_scratch_expected_version: 6, p_content: "New" })).status).toBe("applied");
      const [staged] = t.rows;
      expect((await rpc("unstage_candidate", { p_candidate_id: staged.cand, p_candidate_expected_version: 1, p_source_id: staged.row, p_source_expected_version: 2 })).status).toBe("applied");
      const step = randomUUID();
      expect((await rpc("create_chunk", { p_id: step, p_values: { title: "s", parent_id: t.idea, order: 0 } })).status).toBe("applied");
      expect((await rpc("update_chunk", { p_id: step, p_changes: { status: "complete" }, p_extend_parent: false })).changes.bits?.upserted[0]).toMatchObject({ status: "active" });
      expect((await rpc("delete_chunk", { p_id: step })).status).toBe("applied");
      expect(await rpc("archive_scratch", { p_scratch_id: t.idea, p_expected_version: 7 })).toMatchObject({ rejection: { code: "invalid_target" } });
      await sql(db, "delete from app.scratch_breakdowns where scratch_bit_id = $1", [t.idea]);
      await addRow(db, t.idea, "placed", 0, u);
      expect((await rpc("keep_scratch_done", { p_scratch_id: t.idea, p_expected_version: 7 })).status).toBe("applied");
      expect((await rpc("reopen_scratch", { p_scratch_id: t.idea, p_expected_version: 8 })).status).toBe("applied");
      expect((await rpc("archive_scratch", { p_scratch_id: t.idea, p_expected_version: 9 })).status).toBe("applied");
    } finally {
      await db.end();
    }
  });
});
