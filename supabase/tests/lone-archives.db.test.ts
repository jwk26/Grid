import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Client } from "pg";
import { beforeAll, describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { scratchBreakdownToRow, stagedCandidateToRow } from "@/lib/db/row-mapping";
import { assertChangeSet, type Envelope as ChangeEnvelope } from "./helpers/change-set";
import { connect, insertRow, withActor } from "./helpers/db";
import {
  account, addBit, addChunk, addNode, call, committed, grow, openSession, sql, stored, waitForLockWait, type Envelope, type Plan, type Row,
} from "./helpers/lifecycle";
import { run, restoreOf } from "./helpers/races";
import { DAY, LEVEL1, MINUTE, scene, sound } from "./helpers/scene";
import { createTestUser, type TestUser } from "./helpers/users";

// Task 337: no Bit stays archived on its own (SCHEMA Hook 10). What is in the Archive without its project is
// deleted with its steps, rows and candidates; what is in Trash is corrected; what was archived with its project
// is left as it is. `home` is 집안일, `move` is 이사 inside it, `quote` its task 이사 업체 비교.

const MIGRATION = readFileSync(path.resolve(__dirname, "../migrations/20261061000000_lone_archives.sql"), "utf8");
const COUNT = readFileSync(path.resolve(__dirname, "fixtures/lone-archives-count.sql"), "utf8");
// The run for every account, as the migration has it.
const BLOCK = /^do \$settle\$[\s\S]*^\$settle\$;/m.exec(MIGRATION)![0];

let user: TestUser;
let stranger: TestUser;
beforeAll(async () => {
  user = await createTestUser("la");
  stranger = await createTestUser("la-other");
});

/** A step, an idea's row and a candidate of it under a Bit. */
async function furnish(db: Client, userId: string, bit: string) {
  const row = randomUUID();
  await addChunk(db, userId, { parentId: bit });
  await insertRow(db, "scratch_breakdowns", scratchBreakdownToRow({ ...baseEntities.scratchBreakdown, id: row, scratchBitId: bit }, userId));
  await insertRow(db, "staged_candidates", stagedCandidateToRow({ ...baseEntities.stagedCandidate, id: randomUUID(), scratchBitId: bit, sourceBreakdownId: row }, userId));
}
/** Every row of the five tables, by id. */
const everything = async (db: Client, userId?: string): Promise<Map<string, Row>> =>
  new Map((await db.query(
    ["nodes", "bits", "chunks", "scratch_breakdowns", "staged_candidates"]
      .map((t) => `select to_jsonb(t) as r from app.${t} t where $1::uuid is null or user_id = $1`).join(" union all "), [userId ?? null],
  )).rows.map(({ r }) => [r.id as string, r as Row]));
const settle = (db: Client, userId: string | null) => db.query("select internal.settle_lone_archives($1)", [userId]);

const T = 1_700_000_000_000; // the project's own archive
const D = T + DAY; // a move to Trash
type Fate = "stays" | "deleted" | { archived_at: number | null };
// The project that holds the Bits: its name, the one above, archived_at, deleted_at.
const PROJECTS: [string, string | null, number | null, number | null][] = [
  ["live", null, null, null], ["filed", null, T, null], ["thrown", null, null, D], ["both", null, T, D],
  ["inner", "live", T, null], ["deep", "inner", T, null], // on three levels, archived on its own below a live one
];
// The Bit: its project, archived_at, deleted_at, and what becomes of it.
const BITS: [string, number | null, number | null, Fate][] = [
  ["live", null, null, "stays"], ["live", null, D, "stays"], ["live", T, null, "deleted"], ["live", T, D, { archived_at: null }],
  ["thrown", T, null, "deleted"], ["thrown", T, D, { archived_at: null }], ["thrown", null, D, "stays"],
  ...(["filed", "both", "inner", "deep"] as const).flatMap((p): [string, number | null, number | null, Fate][] => [
    [p, T, null, "stays"], [p, T, D, "stays"],
    [p, T - 5000, null, "stays"], [p, T + 5000, null, "stays"], [p, T - 5000, D, "stays"], [p, T + 5000, D, "stays"],
    [p, T - 5001, null, "deleted"], [p, T + 5001, null, "deleted"],
    [p, T - 5001, D, { archived_at: T }], [p, T + 5001, D, { archived_at: T }],
  ]),
  // An idea: the Inbox is never archived.
  ["inbox", null, null, "stays"], ["inbox", T, null, "deleted"], ["inbox", T, D, { archived_at: null }], ["inbox", null, D, "stays"],
];

async function old(db: Client, u: TestUser): Promise<Map<string, Fate>> {
  await account(db, u.id);
  const ids: Record<string, string> = { inbox: await addNode(db, u.id, { systemRole: "inbox", x: 17, y: 8 }) };
  for (const [n, [name, above, archivedAt, deletedAt]] of PROJECTS.entries()) {
    ids[name] = await addNode(db, u.id, { title: name, x: n, y: 0, parentId: above && ids[above], level: name === "deep" ? 2 : above ? 1 : 0, archivedAt, deletedAt });
  }
  const fates = new Map<string, Fate>();
  for (const [n, [project, archivedAt, deletedAt, fate]] of BITS.entries()) {
    const id = await addBit(db, u.id, { parentId: ids[project], x: n % 18, y: 1 + Math.floor(n / 18), archivedAt, deletedAt });
    await furnish(db, u.id, id);
    fates.set(id, fate);
  }
  return fates;
}
/** What the account has to be afterwards, by the fates written above. */
const expected = (before: Map<string, Row>, fates: Map<string, Fate>) => new Map([...before].flatMap(([id, r]): [string, Row][] => {
  const fate = fates.get((r.scratch_bit_id as string) ?? ("order" in r ? (r.parent_id as string) : id)) ?? "stays";
  if (fate === "deleted") return [];
  return [[id, typeof fate === "object" && fates.has(id) ? { ...r, ...fate, version: Number(r.version) + 1 } : r]];
}));

describe("every state, by hand", () => {
  it("the run for every account deletes and corrects exactly what counts, in two accounts at once, as the count said, and nothing when it runs again", async () => {
    await withActor({ role: "owner" }, async (db) => {
      const count = async () => (await db.query(COUNT)).rows[0] as Record<string, number>;
      await settle(db, null); // what other suites left
      const near = (await count()).bits_near_their_node;
      const fates = new Map([...(await old(db, user)), ...(await old(db, stranger))]);
      const before = await everything(db);
      const gone = [...fates.values()].filter((f) => f === "deleted").length;
      const ideas = 2;
      // The times of these rows are long before the two dates that stop the close.
      expect(await count()).toEqual({
        tasks: gone - ideas, ideas, steps: gone, rows: gone, candidates: gone,
        corrected_in_trash: [...fates.values()].filter((f) => typeof f === "object").length, tasks_since_phase_60: 0, ideas_since_approval: 0,
        // In each account the two that are archived at T, as four projects are, in a live one and in one in Trash.
        tasks_archived_with_a_project: 4,
        // 5,000 ms before and after its project, in the Archive and in Trash, in four projects of each account.
        bits_near_their_node: near + 32,
      });
      await db.query(BLOCK);
      const after = await everything(db);
      expect(after).toEqual(expected(before, fates));
      const { bits_near_their_node: left, ...rest } = await count();
      expect(Object.values(rest).every((n) => n === 0)).toBe(true);
      expect(left).toBe(near + 32);
      await db.query(BLOCK);
      expect(await everything(db)).toEqual(after);
    });
  });

  it("the two numbers that stop the close: a task since Phase 60 went live, an idea since the approval, none that is in Trash", async () => {
    await withActor({ role: "owner" }, async (db) => {
      const numbers = async () => {
        const { tasks_since_phase_60: tasks, ideas_since_approval: ideas } = (await db.query(COUNT)).rows[0];
        return [tasks, ideas] as [number, number];
      };
      const [tasks, ideas] = await numbers();
      await account(db, user.id);
      const inbox = await addNode(db, user.id, { systemRole: "inbox", x: 17, y: 8 });
      const project = await addNode(db, user.id, {});
      const live = Date.parse("2026-12-23T13:52:00Z");
      const approved = Date.parse("2026-12-30T00:00:00+09:00");
      const add = (parentId: string, archivedAt: number, deletedAt: number | null = null) => addBit(db, user.id, { parentId, x: 1, archivedAt, deletedAt });
      await add(project, live - 1);
      await add(project, live, live);
      await add(inbox, approved - 1);
      await add(inbox, approved, approved);
      expect(await numbers()).toEqual([tasks, ideas]);
      await add(project, live);
      expect(await numbers()).toEqual([tasks + 1, ideas]);
      await add(inbox, approved);
      expect(await numbers()).toEqual([tasks + 1, ideas + 1]);
    });
  });

  it("the third number that stops the close: a task with the very time of a project of its account, so one that was moved out of it", async () => {
    await withActor({ role: "owner" }, async (db) => {
      const number = async () => Number((await db.query(COUNT)).rows[0].tasks_archived_with_a_project);
      const was = await number();
      for (const u of [user, stranger]) await account(db, u.id);
      const inbox = await addNode(db, user.id, { systemRole: "inbox", x: 17, y: 8 });
      const project = await addNode(db, user.id, { x: 1 });
      const filed = await addNode(db, user.id, { x: 2, archivedAt: T });
      await addNode(db, stranger.id, { archivedAt: T + 7 });
      const add = (parentId: string, archivedAt: number, deletedAt: number | null = null) => addBit(db, user.id, { parentId, x: 1, archivedAt, deletedAt });
      await add(filed, T); // with its project still
      await add(project, T - 1);
      await add(project, T + 7); // another account's project
      await add(project, T, D);
      await add(inbox, T);
      expect(await number()).toBe(was);
      await add(project, T);
      expect(await number()).toBe(was + 1);
    });
  });

  it("the fourth number that stops the close: 1 to 5,000 ms from its project's time, not at it and not beyond", async () => {
    await withActor({ role: "owner" }, async (db) => {
      const number = async () => Number((await db.query(COUNT)).rows[0].bits_near_their_node);
      const was = await number();
      await account(db, user.id);
      const filed = await addNode(db, user.id, { archivedAt: T });
      const live = await addNode(db, user.id, { x: 1 });
      for (const at of [T, T - 5001, T + 5001, null]) await addBit(db, user.id, { parentId: filed, x: 1, archivedAt: at });
      await addBit(db, user.id, { parentId: live, x: 1, archivedAt: T });
      expect(await number()).toBe(was);
      for (const at of [T - 1, T + 1, T - 5000, T + 5000]) await addBit(db, user.id, { parentId: filed, x: 1, archivedAt: at });
      expect(await number()).toBe(was + 4);
    });
  });

  it("the run for one account leaves another's alone: called by the owner, and under RLS even without an account", async () => {
    for (const role of ["owner", "griddo_writer"] as const) {
      await withActor({ role: "owner" }, async (db) => {
        const fates = await old(db, user);
        await old(db, stranger);
        const [mine, theirs] = [await everything(db, user.id), await everything(db, stranger.id)];
        if (role === "owner") await settle(db, user.id);
        else {
          await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "authenticated", sub: user.id })]);
          await db.query("set local role griddo_writer");
          await settle(db, null);
          await db.query("reset role");
        }
        expect(await everything(db, user.id), role).toEqual(expected(mine, fates));
        expect(await everything(db, stranger.id), role).toEqual(theirs);
      });
    }
  });

  it("the count of the close has the condition of the function, and calls only what production has", () => {
    const condition = (text: string) => /from app\.bits b join app\.nodes n [\s\S]*?archived_on_its_own\([^)]*\)/.exec(text)?.[0].replace(/\s+/g, " ");
    expect(condition(COUNT)).toBeDefined();
    expect(condition(MIGRATION)).toBe(condition(COUNT));
    expect([...new Set(COUNT.replace(/^--.*$/gm, "").match(/(internal|public)\.\w+/g))]).toEqual(["internal.archived_on_its_own"]);
  });
});

describe("states that the functions make", () => {
  const PLAN = [...LEVEL1, ["shelf", "home", "bit"], ["tray", "home", "bit"]] as const satisfies Plan;

  it("a task archived by itself goes, one in Trash is an ordinary item of Trash and comes back into its project; 이사 stays whole", async () => {
    await scene(user, PLAN, async ({ db, owner, go, wait, rows, row }) => {
      await go("archive_bit", "shelf");
      await go("archive_bit", "tray");
      await wait(MINUTE);
      await go("soft_delete_bit", "tray");
      await go("archive_node", "move");
      await wait(MINUTE);
      const before = await rows();
      await owner(() => settle(db, user.id));
      expect(await rows()).toEqual({ ...before, shelf: undefined, tray: { ...before.tray, archived_at: null, version: Number(before.tray.version) + 1 } });
      await sound(db);
      expect((await go("restore_bit", "tray")).status).toBe("applied");
      expect(await row("tray")).toMatchObject({ deleted_at: null, archived_at: null, parent_id: before.home.id });
      expect((await go("unarchive_node", "move")).status).toBe("applied");
      expect(await row("paint")).toMatchObject({ archived_at: null });
    });
  });

  it("a task archived by itself before its project goes too; in Trash it gets its project's day and comes back with it", async () => {
    await scene(user, PLAN, async ({ db, owner, go, wait, row, rows }) => {
      await go("archive_bit", "shelf");
      await go("archive_bit", "tray");
      await wait(MINUTE);
      await go("archive_node", "home");
      await wait(MINUTE);
      await go("soft_delete_node", "home");
      const before = await rows();
      // In Trash with its project both are corrected, none is deleted.
      await owner(() => settle(db, user.id));
      for (const name of ["shelf", "tray"] as const) {
        expect(await row(name)).toEqual({ ...before[name], archived_at: before.home.archived_at, version: Number(before[name].version) + 1 });
      }
      await go("restore_node", "home");
      await go("unarchive_node", "home");
      expect(await row("shelf")).toMatchObject({ deleted_at: null, archived_at: null });
      await sound(db);
    });
    await scene(user, PLAN, async ({ db, owner, go, wait, rows }) => {
      await go("archive_bit", "shelf");
      await wait(5001);
      await go("archive_node", "home");
      const before = await rows();
      await owner(() => settle(db, user.id));
      expect(await rows()).toEqual({ ...before, shelf: undefined });
    });
  });
});

describe("a task in the Archive is not moved to another project (Hook 8)", () => {
  const PLAN = [...LEVEL1, ["other", null]] as const satisfies Plan;
  const change = (db: Client, id: string, changes: object) =>
    assertChangeSet(db, user.id, (c) => call(c, "update_bit", [id, changes]) as Promise<ChangeEnvelope>);

  it.each([false, true])("refused with its row, nothing written, in Trash too: %s; its own fields can still be written", async (trashed) => {
    await scene(user, PLAN, async ({ db, i, go, wait, rows, row }) => {
      await go("archive_node", "move");
      await wait(MINUTE);
      if (trashed) await go("soft_delete_node", "move");
      const before = await rows();
      const e = await change(db, i.quote, { parent_id: i.other, x: 9, y: 7 });
      expect(e).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
      expect(e.changes.bits?.upserted).toEqual([before.quote]);
      expect(await rows()).toEqual(before);
      expect((await change(db, i.quote, { title: "quotes", parent_id: i.move })).status).toBe("applied");
      expect(await row("quote")).toMatchObject({ title: "quotes", parent_id: i.move, archived_at: before.quote.archived_at });
    });
  });

  it("a live task and one that is only in Trash move as before", async () => {
    await scene(user, PLAN, async ({ db, i, go, row }) => {
      expect((await change(db, i.quote, { parent_id: i.other, x: 9, y: 7 })).status).toBe("applied");
      await go("soft_delete_bit", "dishes");
      expect((await change(db, i.dishes, { parent_id: i.other, x: 9, y: 8 })).status).toBe("applied");
      expect(await row("dishes")).toMatchObject({ parent_id: i.other, archived_at: null });
    });
  });
});

// ---------------------------------------------------------------------------------------------
// The run of the migration and a call of an open tab, in both orders, on committed data. `quote` was archived by
// itself 40 days ago, inside the live `move`; `idea` is a live idea with rows, `note` one in the Archive.
type Ids = Record<"home" | "dishes" | "move" | "quote" | "other" | "inbox" | "idea" | "note" | "row" | "s1" | "s2", string>;
type Race = {
  name: string;
  /** The function that waits when the run comes first. */
  fn: string;
  start?: (owner: Client, i: Ids, u: TestUser) => Promise<unknown>;
  call: (i: Ids, u: TestUser) => ((db: Client) => Promise<Envelope>) | Promise<(db: Client) => Promise<Envelope>>;
  /** The answer, and the Bits that are left: the call first, then the run first. */
  first: [answer: string, quote: Partial<Row> | null, others?: Partial<Record<keyof Ids, Partial<Row> | null>>];
  second: [answer: string, quote: Partial<Row> | null, others?: Partial<Record<keyof Ids, Partial<Row> | null>>];
};
const live = { archived_at: null, deleted_at: null };
const TRASH = "update app.bits set deleted_at = $2 where id = $1";
const RACES: Race[] = [
  { name: "an unarchive of the task: it is out first and stays", fn: "unarchive_bit", call: (i) => run("unarchive_bit", i.quote), first: ["applied", live], second: ["not_found", null] },
  { name: "a move to Trash of the task", fn: "soft_delete_bit", call: (i) => run("soft_delete_bit", i.quote), first: ["applied", { archived_at: null }], second: ["not_found", null] },
  { name: "a permanent delete of the task in Trash", fn: "hard_delete_bit", start: (o, i) => o.query(TRASH, [i.quote, Date.now() - DAY]), call: (i) => run("hard_delete_bit", i.quote), first: ["applied", null], second: ["applied", null] },
  { name: "a restore of the task in Trash", fn: "restore_bit", start: (o, i) => o.query(TRASH, [i.quote, Date.now() - DAY]), call: (i) => run("restore_bit", i.quote), first: ["applied", null], second: ["applied", live] },
  { name: "a move of the task to another project", fn: "update_bit", call: (i) => run("update_bit", i.quote, { parent_id: i.other, x: 3, y: 3 }), first: ["invalid_target", null], second: ["not_found", null] },
  { name: "an archive of its project", fn: "archive_node", call: (i) => run("archive_node", i.move), first: ["applied", null], second: ["applied", null] },
  { name: "a move to Trash of its project", fn: "soft_delete_node", call: (i) => run("soft_delete_node", i.move), first: ["applied", { archived_at: null }], second: ["applied", null] },
  // The last two are what an old tab can still do (the exception of PLANNING_STANDARD §6).
  { name: "an archive of a task by an old tab", fn: "archive_bit", call: (i) => run("archive_bit", i.dishes), first: ["applied", null, { dishes: null }], second: ["applied", null, { dishes: { deleted_at: null } }] },
  { name: "an archive of an idea", fn: "archive_scratch", call: (i) => run("archive_scratch", i.idea, 1), first: ["applied", null, { idea: null }], second: ["applied", null, { idea: { deleted_at: null } }] },
  { name: "a new step in the task", fn: "create_chunk", call: (i) => run("create_chunk", randomUUID(), { title: "s", parent_id: i.quote, order: 2 }), first: ["parent_inactive", null], second: ["not_found", null] },
  { name: "a new order of its steps", fn: "reorder_chunks", call: (i) => run("reorder_chunks", i.quote, [i.s2, i.s1]), first: ["applied", null], second: ["not_found", null] },
  { name: "a Stage of a live idea's row", fn: "stage_candidate", call: (i) => run("stage_candidate", randomUUID(), i.idea, i.row, 1, "bit"), first: ["applied", null, { idea: live }], second: ["applied", null, { idea: live }] },
  { name: "a restore of the account to what it was", fn: "restore_account", call: (_i, u) => restoreOf(u), first: ["applied", null, { idea: live }], second: ["account_changed", null, { idea: live }] },
];

describe("the run of the migration against a call of an open tab", () => {
  const inWorld = async (label: string, test: (w: { u: TestUser; owner: Client; i: Ids }) => Promise<void>) => {
    const { u, owner } = await committed(label);
    try {
      const i = await grow(owner, u.id, [["home", null], ["dishes", "home", "bit"], ["move", "home"], ["quote", "move", "bit"], ["other", null]]) as Ids;
      i.inbox = await addNode(owner, u.id, { systemRole: "inbox", x: 17, y: 8 });
      i.idea = await addBit(owner, u.id, { parentId: i.inbox, x: 0, y: 0 });
      i.note = await addBit(owner, u.id, { parentId: i.inbox, x: 0, y: 0, archivedAt: Date.now() - 40 * DAY });
      await furnish(owner, u.id, i.note);
      i.row = randomUUID();
      // A consumed row makes the idea one that can be archived; the other one can be staged.
      await insertRow(owner, "scratch_breakdowns", scratchBreakdownToRow({ ...baseEntities.scratchBreakdown, id: i.row, scratchBitId: i.idea }, u.id));
      i.s1 = await addChunk(owner, u.id, { parentId: i.quote, order: 0 });
      i.s2 = await addChunk(owner, u.id, { parentId: i.quote, order: 1 });
      await owner.query("update app.bits set archived_at = $2 where id = $1", [i.quote, Date.now() - 40 * DAY]);
      await test({ u, owner, i });
    } finally {
      await owner.end();
    }
  };

  it.each(RACES.flatMap((r) => [[r.name, "the call first", r, true], [r.name, "the run first", r, false]] as const))("%s, %s", async (_name, _order, r, callFirst) => {
    await inWorld(`la-${r.fn}-${callFirst ? 1 : 2}`, async ({ u, owner, i }) => {
      if (r.fn === "archive_scratch") await owner.query("update app.scratch_breakdowns set consumed_at = 200 where id = $1", [i.row]);
      await r.start?.(owner, i, u);
      const fn = await r.call(i, u);
      const [tab, push, watcher] = [await openSession(u), await connect(), await connect()];
      let e: Envelope;
      try {
        await push.query("begin");
        if (callFirst) {
          e = await fn(tab);
          const pending = push.query(BLOCK);
          await waitForLockWait(watcher, "$settle$");
          // Reads go on meanwhile.
          expect((await owner.query("select 1 from app.bits where id = $1", [i.idea])).rows).toHaveLength(1);
          await tab.query("commit");
          await pending;
          await push.query("commit");
        } else {
          await push.query(BLOCK);
          const pending = fn(tab);
          await waitForLockWait(watcher, r.fn);
          await push.query("commit");
          e = await pending;
          await tab.query("commit");
        }
      } finally {
        for (const s of [tab, push]) { await s.query("rollback").catch(() => undefined); await s.end(); }
        await watcher.end();
      }
      const [answer, quote, others] = callFirst ? r.first : r.second;
      expect(e.rejection?.code ?? e.status, JSON.stringify(e)).toBe(answer);
      for (const [name, want] of Object.entries({ quote, note: null, ...others }) as [keyof Ids, Partial<Row> | null][]) {
        const got = await stored(owner, "bits", i[name]);
        if (want === null) {
          expect(got, name).toBeUndefined();
          expect((await owner.query("select 1 from app.chunks where parent_id = $1 union all select 1 from app.scratch_breakdowns where scratch_bit_id = $1", [i[name]])).rows, name).toEqual([]);
        } else expect(got, name).toMatchObject(want);
      }
    });
  }, 30_000);

  // Either lock alone passes the races above, since a call and the run meet on a row as well.
  it("holds both tables against every write until it ends, and against no read", async () => {
    await withActor({ role: "owner" }, async (db) => {
      await db.query(BLOCK);
      const { rows } = await db.query(
        `select relation::regclass::text as name from pg_locks
          where pid = pg_backend_pid() and locktype = 'relation' and mode = 'ExclusiveLock' and granted order by 1`);
      expect(rows.map((r) => r.name)).toEqual(["app.bits", "app.nodes"]);
    });
  });

  // MI-2: until this task the move went through and left the task archived in a live project.
  it("a move of a task against the archive of its project: whoever comes first, no task is archived on its own", async () => {
    for (const moveFirst of [true, false]) {
      await inWorld(`la-move-${moveFirst ? 1 : 2}`, async ({ u, owner, i }) => {
        await sql(owner, "update app.bits set archived_at = null where id = $1", [i.quote]);
        const [move, archive] = [run("update_bit", i.quote, { parent_id: i.other, x: 3, y: 3 }), run("archive_node", i.move)];
        const [a, b, watcher] = [await openSession(u), await openSession(u), await connect()];
        try {
          const first = await (moveFirst ? move : archive)(a);
          expect(first.status).toBe("applied");
          const pending = (moveFirst ? archive : move)(b);
          await waitForLockWait(watcher, moveFirst ? "archive_node" : "update_bit");
          await a.query("commit");
          const second = await pending;
          await b.query("commit");
          expect(second.rejection?.code ?? second.status).toBe(moveFirst ? "applied" : "invalid_target");
        } finally {
          for (const s of [a, b]) { await s.query("rollback").catch(() => undefined); await s.end(); }
          await watcher.end();
        }
        const quote = await stored(owner, "bits", i.quote);
        const project = await stored(owner, "nodes", i.move);
        expect(quote).toMatchObject(moveFirst ? { parent_id: i.other, archived_at: null } : { parent_id: i.move, archived_at: project.archived_at });
      });
    }
  }, 30_000);
});
