import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { scratchBreakdownToRow, stagedCandidateToRow } from "@/lib/db/row-mapping";
import { insertRow } from "./helpers/db";
import { call, committed, race, type Envelope, type Row } from "./helpers/lifecycle";
import { restoreOf, settled } from "./helpers/races";

// Keep as done against another call on the same idea, in both orders (Task 381; SCHEMA Operation reconciliation, the
// conformance cases; S30). Whoever is second waits for the first and sees it: never a done idea with an open
// row or a candidate, and no deadlock.

type Call = (db: Client) => Promise<Envelope>;

// An idea at version 5 with one placed row and, when asked, an open one, in committed data.
async function fresh(label: string, open: boolean) {
  const c = await committed(label);
  const inbox = await c.node({ systemRole: "inbox", x: 8, y: 8 });
  const project = await c.node({ title: "Project", x: 1, y: 0 });
  const idea = await c.bit({ parentId: inbox, title: "Idea", version: 5 });
  const add = async (content: string, consumedAt: number | null) => {
    const id = randomUUID();
    await insertRow(c.owner, "scratch_breakdowns", scratchBreakdownToRow({ ...baseEntities.scratchBreakdown, id, scratchBitId: idea, content, consumedAt, version: 2 }, c.u.id));
    return id;
  };
  await add("placed", 9);
  return { ...c, inbox, project, idea, open: open ? await add("open", null) : "" };
}
type Fresh = Awaited<ReturnType<typeof fresh>>;

const keep = (t: Fresh): Call => (db) => call(db, "keep_scratch_done", [t.idea, 5]);
const place = (t: Fresh, id: string): Call => (db) =>
  call(db, "place_direct_breakdown", [id, t.idea, t.open, 2, "bit", "open", t.project, [t.project], 2, 2]);
const verdict = (e: Envelope) => e.rejection?.code ?? e.status;

async function both(
  label: string, open: boolean, other: (t: Fresh) => Call | Promise<Call>, fn: string,
  expected: { keepFirst: [keep: string, other: string]; otherFirst: [keep: string, other: string] },
  check?: (t: Fresh, keepFirst: boolean) => Promise<void>,
) {
  for (const keepFirst of [true, false]) {
    const t = await fresh(`dsr-${label}-${keepFirst ? 1 : 2}`, open);
    try {
      const call = await other(t);
      const [first, second] = keepFirst ? await race(t.u, keep(t), call, fn) : await race(t.u, call, keep(t), "keep_scratch_done");
      const [mine, theirs] = keepFirst ? [first, second] : [second, first];
      expect([verdict(mine), verdict(theirs)], keepFirst ? "Keep as done first" : `${fn} first`).toEqual(keepFirst ? expected.keepFirst : expected.otherFirst);
      const { rows } = await t.owner.query(
        `select b.id from app.bits b where b.user_id = $1 and b.status = 'complete' and b.id = $2
            and (exists (select 1 from app.scratch_breakdowns r where r.scratch_bit_id = b.id and r.consumed_at is null)
                 or exists (select 1 from app.staged_candidates c where c.scratch_bit_id = b.id))`, [t.u.id, t.idea]);
      expect(rows, "a done idea that is not finished").toEqual([]);
      await check?.(t, keepFirst);
    } finally {
      await t.owner.end();
    }
  }
}
const idea = (t: Fresh) => t.row("bits", t.idea);

describe("Keep as done and another call at once", () => {
  it("an Add: the idea is done and the row refused, or the row is there and the idea open", () =>
    both("add", false, (t) => (db) => call(db, "add_breakdown", [randomUUID(), t.idea, 5, "New"]), "add_breakdown",
      { keepFirst: ["applied", "invalid_target"], otherFirst: ["conflict", "applied"] },
      async (t, keepFirst) => expect(await idea(t)).toMatchObject({ status: keepFirst ? "complete" : "active", version: 6 })), 60_000);

  it("a Stage of an open row: Keep as done is refused in both orders", () =>
    both("stage", true, (t) => (db) => call(db, "stage_candidate", [randomUUID(), t.idea, t.open, 2, "bit"]), "stage_candidate",
      { keepFirst: ["invalid_target", "applied"], otherFirst: ["invalid_target", "applied"] }), 60_000);

  it("the placement of the last open row: placed first, the idea is done", () =>
    both("place", true, (t) => place(t, randomUUID()), "place_direct_breakdown",
      { keepFirst: ["invalid_target", "applied"], otherFirst: ["applied", "applied"] },
      async (t, keepFirst) => expect(await idea(t)).toMatchObject({ status: keepFirst ? "active" : "complete" })), 60_000);

  it("the Undo of a placement: one of the two is refused", () =>
    both("undo", true, async (t) => {
      const id = randomUUID();
      const e = await settled(t.u, place(t, id));
      const result = e.changes.bits!.upserted.find((r) => r.id === id);
      return (db) => call(db, "undo_direct_placement", [result, e.changes.scratch_breakdowns!.upserted[0]]);
    }, "undo_direct_placement",
      { keepFirst: ["applied", "invalid_target"], otherFirst: ["invalid_target", "applied"] }), 60_000);

  it("the Undo of a staged placement: one of the two is refused, and no candidate comes back to a done idea", () =>
    both("undo-staged", true, async (t) => {
      const [id, cand] = [randomUUID(), randomUUID()];
      await insertRow(t.owner, "staged_candidates", stagedCandidateToRow({ ...baseEntities.stagedCandidate, id: cand, scratchBitId: t.idea, sourceBreakdownId: t.open, resultType: "bit" }, t.u.id));
      const candidate = (await t.owner.query("select to_jsonb(c) as r from app.staged_candidates c where id = $1", [cand])).rows[0].r as Row;
      const e = await settled(t.u, (db) => call(db, "place_staged_candidate", [id, t.idea, t.open, 2, "bit", "open", t.project, [t.project], 2, 2, cand, 1]));
      const result = e.changes.bits!.upserted.find((r) => r.id === id);
      return (db) => call(db, "undo_staged_placement", [result, e.changes.scratch_breakdowns!.upserted[0], candidate]);
    }, "undo_staged_placement",
      { keepFirst: ["applied", "invalid_target"], otherFirst: ["invalid_target", "applied"] }), 60_000);

  it("a title save", () =>
    both("title", false, (t) => (db) => call(db, "save_scratch_title", [t.idea, 5, "Idea", "New"]), "save_scratch_title",
      { keepFirst: ["applied", "invalid_target"], otherFirst: ["conflict", "applied"] },
      async (t, keepFirst) => expect(await idea(t)).toMatchObject({ title: keepFirst ? "Idea" : "New", version: 6 })), 60_000);

  it("a move to Trash", () =>
    both("trash", false, (t) => (db) => call(db, "trash_scratch", [t.idea, 5, "[]"]), "trash_scratch",
      { keepFirst: ["applied", "conflict"], otherFirst: ["invalid_target", "applied"] },
      async (t, keepFirst) => expect(await idea(t)).toMatchObject({ status: keepFirst ? "complete" : "active", version: 6 })), 60_000);

  it("the same Keep as done twice: once applied, once already_applied", () =>
    both("twice", false, keep, "keep_scratch_done",
      { keepFirst: ["applied", "already_applied"], otherFirst: ["already_applied", "applied"] },
      async (t) => expect(await idea(t)).toMatchObject({ status: "complete", version: 6 })), 60_000);

  it("a step made in an older tab leaves the status", () =>
    both("step", false, (t) => (db) => call(db, "create_chunk", [randomUUID(), { title: "s", parent_id: t.idea, order: 0 }]), "create_chunk",
      { keepFirst: ["applied", "applied"], otherFirst: ["applied", "applied"] },
      async (t) => expect(await idea(t)).toMatchObject({ status: "complete", version: 6 })), 60_000);

  it("the circle of an older tab's task window leaves the status", () =>
    both("circle", false, (t) => (db) => call(db, "update_bit", [t.idea, { status: "active" }]), "update_bit",
      { keepFirst: ["applied", "applied"], otherFirst: ["applied", "applied"] },
      async (t) => expect(await idea(t)).toMatchObject({ status: "complete", version: 6 })), 60_000);

  it("a restore of the account: Keep as done finds the new row, and a restore that waited stops, since the account changed", () =>
    both("restore", false, (t) => restoreOf(t.u), "restore_account",
      { keepFirst: ["applied", "account_changed"], otherFirst: ["conflict", "applied"] },
      async (t, keepFirst) => expect(await idea(t)).toMatchObject({ status: keepFirst ? "complete" : "active", version: 6 })), 60_000);

  it("Reopen twice, and Reopen against a Keep as done of the older version", async () => {
    const t = await fresh("dsr-reopen", false);
    try {
      await settled(t.u, keep(t));
      const reopen: Call = (db) => call(db, "reopen_scratch", [t.idea, 6]);
      const [a, b] = await race(t.u, reopen, reopen, "reopen_scratch");
      expect([a.status, b.status]).toEqual(["applied", "already_applied"]);
      const [c, d] = await race(t.u, (db) => call(db, "keep_scratch_done", [t.idea, 7]), reopen, "reopen_scratch");
      expect([c.status, d.status]).toEqual(["applied", "conflict"]);
      expect(await idea(t)).toMatchObject({ status: "complete", version: 8 });
    } finally {
      await t.owner.end();
    }
  }, 60_000);
});
