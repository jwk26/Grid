import { readFileSync } from "node:fs";
import path from "node:path";
import type { Client } from "pg";
import { beforeAll, describe, expect, it } from "vitest";
import { findNearestEmptyCell } from "@/lib/utils/bfs";
import { findCreateCell } from "@/lib/utils/create-placement";
import { assertChangeSet, type Envelope as ChangeEnvelope } from "./helpers/change-set";
import { connect, withActor } from "./helpers/db";
import {
  account, addBit, addNode, authed, call, committed, grow, openSession, pass, sql, stored, waitForLockWait, type Envelope, type Plan, type Row,
} from "./helpers/lifecycle";
import { aged, DAY, LEVEL1, LEVEL2, MINUTE, now, scene, still, undoOf, written, type RestoreValue, type Scene } from "./helpers/scene";
import { createTestUser, signedInClient, type TestUser } from "./helpers/users";

// Task 319: a project archived on its own stays in the Archive when the one above it goes to Trash or is
// deleted for good (SCHEMA Hooks 4, 6, 7 and 10). `home` is 집안일, `move` is 이사 inside it, archived on
// its own, `quote` is its task 이사 업체 비교. The states are made by the real functions; pass() lets time go by
// between two calls. The last part writes the rule once more, apart from the SQL, and compares the two
// on made-up trees.

let user: TestUser;
let stranger: TestUser;

beforeAll(async () => {
  user = await createTestUser("as");
  stranger = await createTestUser("as-other");
});

const run = (db: Client, fn: string, id?: string) => call(db, fn, id === undefined ? [] : [id]);
const gone = (e: Envelope) => [...(e.changes.nodes?.deleted ?? []), ...(e.changes.bits?.deleted ?? [])].sort();
const inScene = <const P extends Plan>(plan: P, test: (s: Scene<P>) => Promise<void>) => scene(user, plan, test);

describe("sending: a project archived on its own stays", () => {
  it("inside a live project, with what is below it, its rows unchanged and not in `changes`", async () => {
    await inScene(LEVEL1, async ({ go, wait, rows, db }) => {
      await go("archive_node", "move");
      await wait(MINUTE);
      const before = await rows();
      const e = await go("soft_delete_node", "home");
      expect(e.status).toBe("applied");
      expect(written(e)).toEqual(["dishes", "home"]);
      const after = await rows();
      for (const name of ["move", "quote", "room", "paint"] as const) expect(after[name], name).toEqual(still(before[name]));
      const t = await now(db);
      expect(after.home).toMatchObject({ deleted_at: t, version: 2 });
      expect(after.dishes).toMatchObject({ deleted_at: t, version: 2 });
    });
  });

  it("on level 2, and the parent of the trashed project gets its mtime", async () => {
    await inScene(LEVEL2, async ({ go, wait, rows, db }) => {
      await go("archive_node", "move");
      await wait(MINUTE);
      const before = await rows();
      const e = await go("soft_delete_node", "home");
      expect(written(e)).toEqual(["dishes", "home", "top"]);
      const after = await rows();
      expect(after.move).toEqual(still(before.move));
      expect(after.quote).toEqual(still(before.quote));
      expect(after.top).toEqual({ ...before.top, mtime: await now(db) });
    });
  });

  it("inside an archived project that is trashed: what was archived with it goes along, a task archived on its own too", async () => {
    const plan = [...LEVEL1, ["alone", "home", "bit"], ["shed", "home"], ["tool", "shed", "bit"]] as const satisfies Plan;
    await inScene(plan, async ({ go, wait, rows }) => {
      await go("archive_bit", "alone");
      await wait(MINUTE);
      await go("archive_node", "move");
      await wait(MINUTE);
      await go("archive_node", "home");
      await wait(MINUTE);
      const before = await rows();
      const e = await go("soft_delete_node", "home");
      expect(written(e)).toEqual(["alone", "dishes", "home", "shed", "tool"]);
      const after = await rows();
      for (const name of ["move", "quote", "room", "paint"] as const) expect(after[name], name).toEqual(still(before[name]));
      for (const name of ["alone", "dishes", "home", "shed", "tool"] as const) {
        expect(after[name].deleted_at, name).not.toBeNull();
        expect(after[name].archived_at, name).toBe(before[name].archived_at);
      }
    });
  });

  it("below a project that is in Trash already: the walk goes on through that one", async () => {
    await inScene(LEVEL2, async ({ go, wait, rows }) => {
      await go("archive_node", "move");
      await wait(MINUTE);
      await go("soft_delete_node", "home");
      await wait(MINUTE);
      const before = await rows();
      const e = await go("soft_delete_node", "top");
      expect(written(e)).toEqual(["top"]);
      const after = await rows();
      for (const name of ["home", "dishes", "move", "quote"] as const) expect(after[name], name).toEqual(still(before[name]));
    });
  });

  it("one inside another, each archived on its own, on levels 1 and 2", async () => {
    await inScene(LEVEL1, async ({ go, wait, rows }) => {
      await go("archive_node", "room");
      await wait(MINUTE);
      await go("archive_node", "move");
      await wait(MINUTE);
      const before = await rows();
      expect(written(await go("soft_delete_node", "home"))).toEqual(["dishes", "home"]);
      const after = await rows();
      for (const name of ["move", "quote", "room", "paint"] as const) expect(after[name], name).toEqual(still(before[name]));
      // The project that stayed is then trashed by itself: the one inside it stays in its turn.
      expect(written(await go("soft_delete_node", "move"))).toEqual(["home", "move", "quote"]);
      const later = await rows();
      expect(later.move.archived_at).toBe(before.move.archived_at);
      for (const name of ["room", "paint"] as const) expect(later[name], name).toEqual(still(before[name]));
    });
  });

  it.each([
    ["5,000 ms before the outer one: together, goes along", ["move", "home"], 5000, false],
    ["5,001 ms before the outer one: on its own, stays", ["move", "home"], 5001, true],
  ] as const)("the inner project archived %s", async (_name, [first, second], ms, stays) => {
    await inScene(LEVEL1, async ({ go, wait, row }) => {
      await go("archive_node", first);
      await wait(ms);
      await go("archive_node", second);
      await wait(MINUTE);
      await go("soft_delete_node", "home");
      expect((await row("move")).deleted_at === null).toBe(stays);
      expect((await row("quote")).deleted_at === null).toBe(stays);
    });
  });

  // The walk goes on through one in Trash for what it takes along too: three calls within 5 seconds make 이사
  // count as archived together with 집안일, which is in Trash without it.
  it.each([[1000, true], [6000, false]])(
    "below a project in Trash, the one above both archived %i ms after it: goes along is %s",
    async (ms, goes) => {
      await inScene(LEVEL2, async ({ go, wait, rows }) => {
        await go("archive_node", "move");
        await go("soft_delete_node", "home");
        await wait(ms);
        await go("archive_node", "top");
        await wait(MINUTE);
        expect((await rows()).move.deleted_at).toBeNull();
        expect(written(await go("soft_delete_node", "top"))).toEqual(goes ? ["move", "quote", "top"] : ["top"]);
      });
    },
  );

  // No function archives the inner one later while the outer one is archived with an earlier time but through
  // a restore; the window is symmetric all the same, so the time is written by hand.
  it.each([[5000, false], [5001, true]])("the inner project archived %i ms after the outer one (by hand): stays is %s", async (ms, stays) => {
    await inScene(LEVEL1, async ({ go, wait, row, owner, db, i }) => {
      await go("archive_node", "home");
      await owner(() => sql(db, "update app.nodes set archived_at = archived_at + $2::bigint where id = $1", [i.move, ms]));
      await wait(MINUTE);
      await go("soft_delete_node", "home");
      expect((await row("move")).deleted_at === null).toBe(stays);
    });
  });
});

describe("deleting for good", () => {
  // How each function is brought to delete `home`: by hand, by Empty Trash, or 31 days later.
  const ways = [["hard_delete_node", "home"], ["empty_trash", undefined], ["cleanup_expired_trash", undefined]] as const;

  it.each(ways)("%s leaves a project on level 1 in the Archive, on level 0, with the levels below it", async (fn, name) => {
    await inScene(LEVEL1, async ({ go, wait, rows, i }) => {
      await go("archive_node", "move");
      await wait(MINUTE);
      await go("soft_delete_node", "home");
      await wait(31 * DAY);
      const before = await rows();
      const e = await go(fn, name);
      expect(e.status).toBe("applied");
      expect(gone(e)).toEqual([i.home, i.dishes].sort());
      expect(written(e)).toEqual(["move", "room"]);
      if (name === undefined) expect(e.result).toEqual({ nodes: 1, bits: 1 });
      const after = await rows();
      expect(after.home).toBeUndefined();
      expect(after.move).toEqual({ ...still(before.move), parent_id: null, level: 0, x: 0, y: 0, version: Number(before.move.version) + 1 });
      expect(after.room).toEqual({ ...still(before.room), level: 1, version: Number(before.room.version) + 1 });
      expect(after.quote).toEqual(still(before.quote));
      expect(after.paint).toEqual(still(before.paint));
    });
  });

  it.each(ways)("%s: on level 2, and two that stay side by side", async (fn, name) => {
    const plan = [...LEVEL2, ["shed", "home"], ["tool", "shed", "bit"]] as const satisfies Plan;
    await inScene(plan, async ({ go, wait, rows, i, db }) => {
      await go("archive_node", "move");
      await wait(MINUTE);
      await go("archive_node", "shed");
      await wait(MINUTE);
      await go("soft_delete_node", "home");
      await wait(31 * DAY);
      const before = await rows();
      const e = await go(fn, name);
      expect(gone(e)).toEqual([i.home, i.dishes].sort());
      expect(written(e)).toEqual(["move", "shed", "top"]);
      const after = await rows();
      for (const kept of ["move", "shed"] as const) {
        expect(after[kept]).toEqual({ ...still(before[kept]), parent_id: null, level: 0, x: 0, y: 0, version: Number(before[kept].version) + 1 });
      }
      expect(after.top).toEqual({ ...still(before.top), mtime: await now(db) });
    });
  });

  // `paint` and then `room` were trashed inside `move` before it was archived.
  const inTrashInside = async (s: Scene<typeof LEVEL1>) => {
    await s.go("soft_delete_node", "room");
    await s.wait(MINUTE);
    await s.go("archive_node", "move");
    await s.wait(MINUTE);
    await s.go("soft_delete_node", "home");
  };

  it("what is in Trash inside the project that stays is left alone by the permanent delete of the outer one", async () => {
    await inScene(LEVEL1, async (s) => {
      await inTrashInside(s);
      const before = await s.rows();
      const e = await s.go("hard_delete_node", "home");
      expect(gone(e)).toEqual([s.i.home, s.i.dishes].sort());
      const after = await s.rows();
      expect(after.room).toEqual({ ...still(before.room), level: 1, version: Number(before.room.version) + 1 });
      expect(after.paint).toEqual(still(before.paint));
      expect(after.move.mtime).toBe(1);
    });
  });

  it.each(["empty_trash", "cleanup_expired_trash"])("%s deletes it by itself, and the project that stays gets one version and its mtime", async (fn) => {
    await inScene(LEVEL1, async (s) => {
      await inTrashInside(s);
      await s.wait(31 * DAY);
      const before = await s.rows();
      const e = await s.go(fn);
      expect(gone(e)).toEqual([s.i.home, s.i.dishes, s.i.room, s.i.paint].sort());
      expect(e.result).toEqual({ nodes: 2, bits: 2 });
      expect(written(e)).toEqual(["move"]);
      expect(await s.row("move")).toEqual({
        ...before.move, parent_id: null, level: 0, x: 0, y: 0, version: Number(before.move.version) + 1, mtime: await now(s.db),
      });
    });
  });

  it("the cleanup deletes it by its own date: the outer project still fresh", async () => {
    await inScene(LEVEL1, async (s) => {
      await s.go("soft_delete_node", "room");
      await s.wait(20 * DAY);
      await s.go("archive_node", "move");
      await s.wait(MINUTE);
      await s.go("soft_delete_node", "home");
      await s.wait(11 * DAY);
      const before = await s.rows();
      const e = await s.go("cleanup_expired_trash");
      expect(gone(e)).toEqual([s.i.room, s.i.paint].sort());
      const after = await s.rows();
      expect(after.move).toEqual({ ...before.move, mtime: await now(s.db) });
      expect(after.home).toEqual(still(before.home));
    });
  });

  describe("a project that is archived and in Trash too", () => {
    // When `move`, archived on its own, was sent to Trash: before `home`, or after it.
    const orders = [["before", ["move", "home"]], ["after", ["home", "move"]]] as const;
    it.each(orders.flatMap(([when, order]) => [["hard_delete_node", when, order], ["empty_trash", when, order]] as const))(
      "%s deletes it, sent there %s the outer one",
      async (fn, _when, order) => {
        await inScene(LEVEL1, async ({ go, wait, rows, i }) => {
          await go("archive_node", "move");
          for (const name of order) {
            await wait(MINUTE);
            await go("soft_delete_node", name);
          }
          const e = await go(fn, fn === "hard_delete_node" ? "home" : undefined);
          expect(gone(e)).toEqual(Object.values(i).sort());
          expect(Object.values(await rows()).filter(Boolean)).toEqual([]);
        });
      },
    );

    it.each(["hard_delete_node", "empty_trash", "cleanup_expired_trash"])("%s deletes it, archived and sent together with the outer one", async (fn) => {
      await inScene(LEVEL1, async ({ go, wait, i }) => {
        await go("archive_node", "home");
        await wait(MINUTE);
        await go("soft_delete_node", "home");
        await wait(31 * DAY);
        expect(gone(await go(fn, fn === "hard_delete_node" ? "home" : undefined))).toEqual(Object.values(i).sort());
      });
    });

    it.each([[29, false], [30, false], [31, true]])("the cleanup goes by its own date: %i days, deleted is %s", async (days, deleted) => {
      await inScene(LEVEL1, async ({ go, wait, rows, i, row }) => {
        await go("archive_node", "move");
        await wait(MINUTE);
        await go("soft_delete_node", "home");
        await wait(5 * DAY);
        await go("soft_delete_node", "move");
        await wait(days * DAY);
        const before = await rows();
        const e = await go("cleanup_expired_trash");
        if (deleted) {
          expect(gone(e)).toEqual(Object.values(i).sort());
          return;
        }
        expect(gone(e)).toEqual([i.home, i.dishes].sort());
        expect(e.result).toEqual({ nodes: 1, bits: 1 });
        const after = await rows();
        expect(after.move).toEqual({ ...still(before.move), parent_id: null, level: 0, x: 0, y: 0, version: Number(before.move.version) + 1 });
        expect(after.room).toEqual({ ...still(before.room), level: 1, version: Number(before.room.version) + 1 });
        expect(after.quote).toEqual(still(before.quote));
        // It can be restored: it goes back to the Archive.
        expect((await go("restore_node", "move")).status).toBe("applied");
        expect(await row("move")).toMatchObject({ deleted_at: null, archived_at: before.move.archived_at });
        expect(await row("quote")).toMatchObject({ deleted_at: null, archived_at: before.quote.archived_at });
      });
    });

    it("an expired project inside a fresh one inside an expired one: the fresh one loses its parent and gets its mtime in one write", async () => {
      await inScene(LEVEL1, async ({ go, wait, rows, i, db }) => {
        await go("soft_delete_node", "room");
        await wait(MINUTE);
        await go("archive_node", "move");
        await wait(MINUTE);
        await go("soft_delete_node", "home");
        await wait(20 * DAY);
        await go("soft_delete_node", "move");
        await wait(11 * DAY);
        const before = await rows();
        const e = await go("cleanup_expired_trash");
        expect(gone(e)).toEqual([i.home, i.dishes, i.room, i.paint].sort());
        const after = await rows();
        expect(after.move).toEqual({
          ...before.move, parent_id: null, level: 0, x: 0, y: 0, version: Number(before.move.version) + 1, mtime: await now(db),
        });
        expect(after.quote).toEqual(still(before.quote));
      });
    });
  });
});

describe("another account and the deployed calls", () => {
  it("leaves another account's rows untouched, the same tree in the same states beside it", async () => {
    await withActor(authed(user), async (db, owner) => {
      const trees = await owner(async () => {
        const made = [];
        for (const u of [user, stranger]) {
          await account(db, u.id);
          const i = await grow(db, u.id, LEVEL1);
          await sql(db, "update app.nodes set archived_at = 1000 where id in ($1, $2); update app.bits set archived_at = 1000 where parent_id in ($1, $2); update app.nodes set deleted_at = 100000 where id = $3; update app.bits set deleted_at = 100000 where parent_id = $3", [i.move, i.room, i.home]);
          made.push(i);
        }
        return made;
      });
      const theirs = () => owner(async () => (await db.query("select to_jsonb(n) as r from app.nodes n where user_id = $1 union all select to_jsonb(b) from app.bits b where user_id = $1 order by 1", [stranger.id])).rows);
      const before = await theirs();
      for (const [fn, name] of [["soft_delete_node", "move"], ["archive_node", "home"], ["archive_bit", "dishes"], ["hard_delete_node", "home"], ["hard_delete_bit", "dishes"]] as const) {
        expect(await run(db, fn, trees[1][name]), fn).toMatchObject({ status: "rejected", rejection: { code: "not_found" }, changes: {} });
      }
      expect((await run(db, "cleanup_expired_trash")).result).toEqual({ nodes: 1, bits: 1 });
      expect((await run(db, "empty_trash")).status).toBe("applied");
      expect(await stored(db, "nodes", trees[0].move)).toMatchObject({ parent_id: null, level: 0, deleted_at: null });
      expect(await theirs()).toEqual(before);
    });
  });

  it("answers the calls of the deployed code through REST, with their arguments", async () => {
    const u = await createTestUser("as-rest");
    const client = await signedInClient(u);
    const rpc = async (fn: string, args: Record<string, unknown>) => {
      const { data, error } = await client.rpc(fn, args);
      expect(error, fn).toBeNull();
      return data as Envelope;
    };
    await rpc("ensure_account", {});
    const make = async (x: number, parent: string | null) => {
      const id = crypto.randomUUID();
      const e = await rpc("create_node", { p_id: id, p_values: { title: "t", color: "hsl(1, 50%, 50%)", icon: "Home", parent_id: parent, x, y: 8 } });
      expect(e.status, JSON.stringify(e)).toBe("applied");
      return id;
    };
    const home = await make(17, null);
    const move = await make(3, home);
    const task = crypto.randomUUID();
    expect((await rpc("create_bit", { p_id: task, p_values: { title: "b", icon: "Home", parent_id: home, x: 5, y: 5 } })).status).toBe("applied");
    expect((await rpc("archive_bit", { p_id: task })).status).toBe("applied");
    expect((await rpc("soft_delete_bit", { p_id: task })).status).toBe("applied");
    expect(await rpc("archive_bit", { p_id: task })).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
    expect((await rpc("hard_delete_bit", { p_id: task })).changes.bits?.deleted).toEqual([task]);
    expect((await rpc("archive_node", { p_id: move })).status).toBe("applied");
    const sent = await rpc("soft_delete_node", { p_id: home });
    expect(sent.changes.nodes?.upserted.map((r) => r.id)).toEqual([home]);
    expect((await rpc("hard_delete_node", { p_id: home })).changes).toMatchObject({ nodes: { deleted: [home], upserted: [{ id: move, parent_id: null, level: 0 }] } });
    expect((await rpc("soft_delete_node", { p_id: move })).status).toBe("applied");
    expect((await rpc("cleanup_expired_trash", {})).result).toEqual({ nodes: 0, bits: 0 });
    expect((await rpc("empty_trash", {})).result).toMatchObject({ nodes: 1 });
  }, 30_000);
});

// ---------------------------------------------------------------------------------------------
// The repair (SCHEMA Hook 4, "What had gone along before"). The rows are written by hand as the functions of
// before left them; the run on rows that those functions really made is in the ledger.
const REPAIR = readFileSync(path.resolve(__dirname, "../migrations/20261054000000_archive_repair.sql"), "utf8");
const COUNT = readFileSync(path.resolve(__dirname, "fixtures/archive-repair-count.sql"), "utf8");
const TASKS_LEFT = readFileSync(path.resolve(__dirname, "fixtures/archive-tasks-in-trash-count.sql"), "utf8");

describe("the repair of what had gone along before", () => {
  const D = 1_700_000_000_000; // the move to Trash
  const OUTER = D - DAY; // an outer project's own archive
  const OLD = D - 9 * DAY;
  // name, above, kind, archived_at, deleted_at, and whether it comes back.
  const ROWS: [string, string | null, "node" | "bit", number | null, number | null, boolean][] = [
    // 이사 inside 집안일, with its tasks, one of them and a project archived on their own inside it.
    ["home", null, "node", null, D, false],
    ["dishes", "home", "bit", null, D, false],
    ["alone", "home", "bit", OLD, D, false], // a task archived on its own, directly in 집안일
    ["move", "home", "node", OLD, D, true],
    ["quote", "move", "bit", OLD, D, true],
    ["early", "move", "bit", OLD - DAY, D, true],
    ["room", "move", "node", OLD - DAY, D, true],
    ["paint", "room", "bit", OLD - DAY, D, true],
    ["thrown", "move", "bit", OLD, D - DAY, false], // in Trash before, by itself
    ["cellar", "move", "node", OLD, D - DAY, false],
    ["wine", "cellar", "bit", OLD, D, false], // by hand: nothing comes out below one that stays in Trash
    // Below a live project that went along.
    ["top", null, "node", null, D, false],
    ["attic", "top", "node", null, D, false],
    ["shed", "attic", "node", OLD, D, true],
    ["tool", "shed", "bit", OLD, D, true],
    // The outer project archived as well; the 5 seconds from both sides.
    ["outer", null, "node", OUTER, D, false],
    ["inner", "outer", "node", OLD, D, true],
    ["below", "inner", "node", OLD, D, true],
    ["with", "outer", "node", OUTER, D, false],
    ["near", "outer", "node", OUTER - 5000, D, false],
    ["far", "outer", "node", OUTER - 5001, D, true],
    ["nearafter", "outer", "node", OUTER + 5000, D, false],
    ["farafter", "outer", "node", OUTER + 5001, D, true],
    ["withbit", "outer", "bit", OUTER, D, false],
    // Trashed from the Archive by itself, under a live parent and under one trashed at another time.
    ["live", null, "node", null, null, false],
    ["byitself", "live", "node", OLD, D, false],
    ["earlier", "home", "node", OLD, D - DAY, false],
    ["later", "home", "node", OLD, D + DAY, false],
    // Archived after the trash; on Home without a parent; never archived; in the Archive already.
    ["after", "home", "node", D + 60_000, D, false],
    ["single", null, "node", OLD, D, false],
    ["plain", "home", "node", null, D, false],
    ["kept", "live", "node", OLD, null, false],
  ];
  const BACK = ROWS.filter((r) => r[5]).map((r) => r[0]).sort();

  async function old(db: Client, u: TestUser) {
    await account(db, u.id);
    const ids = await grow(db, u.id, ROWS.map(([name, above, kind]) => (kind === "bit" ? [name, above, "bit"] as const : [name, above] as const)));
    for (const [name, , kind, archived, deleted] of ROWS) {
      await db.query(`update app.${kind}s set archived_at = $2, deleted_at = $3 where id = $1`, [ids[name], archived, deleted]);
    }
  }
  const everything = async (db: Client) =>
    (await db.query("select to_jsonb(n) as r from app.nodes n union all select to_jsonb(b) from app.bits b")).rows.map(({ r }) => r as Row);

  it("puts back exactly what the rule would have kept, in two accounts at once, and nothing when it runs again", async () => {
    await withActor({ role: "owner" }, async (db) => {
      const left = async () => Number((await db.query(TASKS_LEFT)).rows[0].tasks_left);
      const leftElsewhere = await left();
      for (const u of [user, stranger]) await old(db, u);
      // `alone`, once in each account; `early` was archived on its own too, but the repair brings it back.
      expect(await left()).toBe(leftElsewhere + 2);
      const count = async () => (await db.query(COUNT)).rows[0];
      const before = new Map((await everything(db)).map((r) => [r.id, r]));
      const counted = await count();
      // The one number that must be 0 before the push sees a row that is not archived.
      await db.query("savepoint s");
      await db.query("update app.bits set archived_at = null where user_id = $1 and title = 'quote'", [user.id]);
      expect((await count()).not_archived).toBe(counted.not_archived + 1);
      await db.query("rollback to savepoint s");
      await db.query(REPAIR);
      const after = await everything(db);
      const moved = after.filter((r) => JSON.stringify(r) !== JSON.stringify(before.get(r.id)));
      for (const u of [user, stranger]) expect(moved.filter((r) => r.user_id === u.id).map((r) => r.title).sort()).toEqual(BACK);
      for (const r of moved) {
        const was = before.get(r.id)!;
        expect(r).toEqual({ ...was, deleted_at: null, version: Number(was.version) + 1 });
      }
      expect(after.length).toBe(before.size);
      // Its numbers are the rows written. In each account move, room, shed, inner, far and farafter were
      // archived on their own; below went into the Archive with inner.
      expect(counted.projects + counted.projects_below).toBe(moved.filter((r) => "level" in r).length);
      expect(counted.tasks_below).toBe(moved.filter((r) => !("level" in r)).length);
      expect(counted.projects).toBeGreaterThanOrEqual(12);
      expect(counted.projects_below).toBeGreaterThanOrEqual(2);
      expect(await left()).toBe(leftElsewhere + 2);
      expect(await count()).toEqual({ projects: 0, projects_below: 0, tasks_below: 0, not_archived: 0 });
      await db.query(REPAIR);
      expect(await everything(db)).toEqual(after);
    });
  });

  it("the count of the close is the condition of the repair, and calls nothing that production lacks", () => {
    const condition = (text: string) => {
      const from = text.indexOf("with recursive back as (");
      const end = "group by user_id, id, deleted_at\n  )";
      expect(from).toBeGreaterThan(0);
      expect(text.indexOf(end, from)).toBeGreaterThan(0);
      return text.slice(from, text.indexOf(end, from) + end.length);
    };
    expect(condition(COUNT)).toBe(condition(REPAIR));
    expect(condition(TASKS_LEFT)).toBe(condition(REPAIR));
    for (const text of [COUNT, TASKS_LEFT, REPAIR]) expect(text.replace(/^--.*$/gm, "")).not.toMatch(/internal\.|public\./);
  });

  it("waits for a live restore of the outer project, then finds nothing left to do in it", async () => {
    const { u, owner } = await committed("as-repair");
    try {
      const i = await grow(owner, u.id, LEVEL1);
      await owner.query("update app.nodes set deleted_at = $2, archived_at = case when id = $3 or parent_id = $3 then $4::bigint end where user_id = $1", [u.id, D, i.move, OLD]);
      await owner.query("update app.bits set deleted_at = $2, archived_at = case when parent_id = $3 then null else $4::bigint end where user_id = $1", [u.id, D, i.home, OLD]);
      const [restore, repair, watcher] = [await openSession(u), await connect(), await connect()];
      try {
        expect((await call(restore, "restore_node", [i.home])).status).toBe("applied");
        await repair.query("begin");
        const pending = repair.query(REPAIR);
        await waitForLockWait(watcher, "Task 319, the repair");
        // A read goes on meanwhile.
        expect((await owner.query("select count(*)::int as n from app.nodes where user_id = $1", [u.id])).rows[0].n).toBe(3);
        await restore.query("commit");
        await pending;
        const { rows } = await repair.query("select title, version, deleted_at from app.nodes where user_id = $1 union all select title, version, deleted_at from app.bits where user_id = $1", [u.id]);
        // Written once, by the restore.
        for (const r of rows) expect(r, r.title).toMatchObject({ version: 2, deleted_at: null });
      } finally {
        for (const s of [restore, repair]) {
          await s.query("rollback").catch(() => undefined);
          await s.end();
        }
        await watcher.end();
      }
    } finally {
      await owner.end();
    }
  }, 60_000);
});

// ---------------------------------------------------------------------------------------------
// The rule once more, apart from the SQL: read upwards from each item instead of downwards from the root.
type Item = Row & { kind: "nodes" | "bits" };
type World = Map<string, Item>;

async function read(db: Client, userId: string): Promise<World> {
  const { rows } = await db.query(
    `select 'nodes' as kind, to_jsonb(n) as r from app.nodes n where user_id = $1
     union all select 'bits', to_jsonb(b) from app.bits b where user_id = $1`,
    [userId],
  );
  // The ids differ in every run: by title, the same trees and steps are made each time.
  rows.sort((a, b) => (a.r.title < b.r.title ? -1 : a.r.title > b.r.title ? 1 : a.r.id < b.r.id ? -1 : 1));
  return new Map(rows.map(({ kind, r }) => [r.id as string, { ...r, kind }]));
}
const num = (v: unknown) => v as number | null;
const above = (w: World, item: Item) => (item.parent_id === null ? undefined : w.get(item.parent_id as string));
const alone = (w: World, item: Item) => {
  if (item.kind === "bits" || item.archived_at === null) return false;
  const over = above(w, item)?.archived_at ?? null;
  return over === null || Math.abs(Number(over) - Number(item.archived_at)) > 5000;
};

function expectSend(w: World, root: string, column: "deleted_at" | "archived_at", at: number): World {
  // Up from the item: on the way to the root nothing may stand that was archived on its own (Trash only).
  const goes = (item: Item | undefined): boolean => {
    if (!item) return false;
    if (item.id === root) return true;
    return !(column === "deleted_at" && alone(w, item)) && goes(above(w, item));
  };
  const out: World = new Map();
  for (const [id, item] of w) {
    const next = { ...item };
    if (goes(item) && item[column] === null) {
      next[column] = at;
      next.version = Number(item.version) + 1;
      if (item.kind === "nodes") next.favorite_order = null;
    }
    if (w.get(root)!.parent_id === id) next.mtime = at;
    out.set(id, next);
  }
  return out;
}

/** A project that the cleanup leaves, since a task directly in it has not had its own 30 days (Task 335). */
const waits = (w: World, item: Item, cutoff: number | null) =>
  cutoff !== null && item.kind === "nodes" && [...w.values()].some((i) => i.kind === "bits" && i.parent_id === item.id && i.deleted_at !== null && Number(i.deleted_at) >= cutoff);

function expectDelete(w: World, isRoot: (item: Item) => boolean, cutoff: number | null, at: number): World {
  const goes = (item: Item | undefined): boolean => {
    if (!item) return false;
    if (isRoot(item)) return true;
    if (item.kind === "nodes") {
      if (item.archived_at !== null && item.deleted_at === null) return false;
      if (cutoff !== null && item.deleted_at !== null && Number(item.deleted_at) >= cutoff) return false;
      if (waits(w, item, cutoff)) return false;
    }
    return goes(above(w, item));
  };
  const out: World = new Map();
  for (const [id, item] of w) if (!goes(item)) out.set(id, { ...item });
  const depth = (item: Item): number => (above(out, item) ? depth(above(out, item)!) + 1 : 0);
  const touched = new Set([...w.values()].filter(isRoot).map((item) => item.parent_id));
  const levels = new Map([...out.values()].filter((i) => i.kind === "nodes").map((i) => [i.id, depth(i)]));
  for (const [id, item] of out) {
    if (item.kind === "bits") continue;
    if (levels.get(id) !== item.level) item.version = Number(item.version) + 1;
    if (item.parent_id !== null && !out.has(item.parent_id as string)) Object.assign(item, { parent_id: null, x: 0, y: 0 });
    item.level = levels.get(id);
    if (touched.has(id)) item.mtime = at;
  }
  return out;
}

// Task 320: what a restore of `asked` leaves. From the item up: which Nodes come along; from every other item
// up: does it reach one of those within its 5 seconds. Then the cells, by the app's own functions.
const near = (a: unknown, b: unknown) => Math.abs(Number(a) - Number(b)) <= 5000;
function expectRestore(w: World, asked: Item, column: "deleted_at" | "archived_at", at: number, saw: (what: string, yes: boolean) => void, movedAt?: number): World {
  // The Undo of an archive (Task 336): the time of an archive is given. It goes up through every archived Node, and
  // leaves no task in the Archive in one that comes back.
  const through = column === "archived_at" && movedAt !== undefined;
  const other = column === "deleted_at" ? "archived_at" : "deleted_at";
  const out: World = new Map([...w].map(([id, item]) => [id, { ...item }]));
  const along: Item[] = [];
  for (let cur = asked, over = above(w, cur); asked[column] !== null && over && (through || !alone(w, cur)); cur = over, over = above(w, cur)) {
    if (column === "deleted_at" ? over.deleted_at === null : over.archived_at === null || over.deleted_at !== null) break;
    along.unshift(over);
  }
  const list = asked.kind === "nodes" ? [...along, asked] : along;
  const leaves = list[0] && above(w, list[0]);
  const home = column === "archived_at" && leaves !== undefined && (leaves.deleted_at !== null || leaves.archived_at !== null);
  saw("goes to Home", home);
  const back = new Set<unknown>();
  const tasks = new Set<Item>();
  const cellOf = (item: Item) => {
    const now = out.get(item.id as string)!;
    if (now[other] !== null) return;
    const taken = new Set([...out.values()].filter((i) => i.id !== item.id && i.parent_id === now.parent_id && i.deleted_at === null && i.archived_at === null).map((i) => `${i.x},${i.y}`));
    const isHome = home && item.id === list[0].id;
    const free = !taken.has(`${item.x},${item.y}`);
    saw("own cell taken", !free);
    const cell = isHome || (column === "archived_at" && item.kind === "nodes" && !free)
      ? findCreateCell(taken, "node")!
      : findNearestEmptyCell(taken, item.x as number, item.y as number)!;
    Object.assign(now, { x: cell.x, y: cell.y });
  };
  const bring = (item: Item) => {
    const now = out.get(item.id as string)!;
    now[column] = null;
    now.version = Number(now.version) + 1;
    if (home && item.id === list[0].id) now.parent_id = null;
    cellOf(item);
    back.add(item.id);
  };
  const touched = new Set<unknown>();
  for (const from of list) {
    if (from[column] !== null && !back.has(from.id) && !(home && from.id === list[0].id)) touched.add(from.parent_id);
    // The Undo of a move goes by the time of that move, and only backwards from it.
    const inTime = (item: Item) => movedAt === undefined || from.id !== asked.id
      ? near(item[column], from[column])
      : Number(item[column]) <= movedAt && Number(item[column]) >= movedAt - 5000;
    const whole = column === "archived_at" || from.id === asked.id;
    const place = (item: Item): string => {
      const now = out.get(item.id as string)!;
      const own = [now.y, now.x].map((n) => String(n).padStart(2, "0")).join("") + item.id;
      return item.id === from.id ? own : `${place(above(w, item)!)}/${own}`;
    };
    const comes = (item: Item): boolean => {
      if (item.id === from.id) return true;
      if (!whole || item[column] === null || !(inTime(item) || (through && item.kind === "bits"))) return false;
      const over = above(w, item);
      return over !== undefined && (item[other] !== null || over[other] === null) && reaches(over);
    };
    const reaches = (item: Item | undefined): boolean =>
      item !== undefined && (item.id === from.id || ((back.has(item.id) || item[column] === null || comes(item)) && reaches(above(w, item))));
    const mine = [...w.values()].filter((item) => item[column] !== null && !back.has(item.id) && comes(item));
    saw("stays under one in Trash within 5 seconds", column === "archived_at" && [...w.values()].some((item) =>
      item.kind === "nodes" && item.deleted_at === null && item.archived_at !== null && near(item.archived_at, from.archived_at)
      && above(w, item)?.deleted_at != null && mine.includes(above(w, item)!)));
    const order = new Map(mine.filter((item) => item.kind === "nodes").map((item) => [item.id, place(item)]));
    for (const item of mine.filter((i) => i.kind === "nodes").sort((a, b) => (order.get(a.id)! < order.get(b.id)! ? -1 : 1))) bring(item);
    for (const item of mine) if (item.kind === "bits") tasks.add(item);
  }
  if (asked.kind === "bits" && !tasks.has(asked)) {
    touched.add(asked.parent_id);
    tasks.add(asked);
  }
  // Every task after every project.
  for (const item of [...tasks].sort((a, b) => Number(a.y) - Number(b.y) || Number(a.x) - Number(b.x) || (String(a.id) < String(b.id) ? -1 : 1))) bring(item);
  if (home) {
    const depth = (item: Item): number => (item.id === list[0].id ? 0 : depth(above(w, item)!) + 1);
    const below = (item: Item | undefined): boolean => item !== undefined && (item.id === list[0].id || below(above(w, item)));
    for (const item of w.values()) {
      if (item.kind === "bits" || !below(item)) continue;
      const now = out.get(item.id as string)!;
      now.level = depth(item);
      if (!back.has(item.id)) now.version = Number(now.version) + 1;
      saw("only its level changes", !back.has(item.id));
    }
  }
  if (movedAt !== undefined && !through) for (const id of back) if (!back.has(w.get(id as string)!.parent_id)) touched.add(w.get(id as string)!.parent_id);
  for (const [id, item] of out) if (touched.has(id)) item.mtime = at;
  saw("undoes a move of a project that is back", movedAt !== undefined && !through && asked[column] === null && back.size > 0);
  if (through) {
    const inside = (i: Item | undefined): boolean => i !== undefined && (i.id === list[0].id || inside(above(w, i)));
    saw("an archive undone: two come back, one archived on its own", list.length === 2 && alone(w, asked));
    saw("an archive undone: three come back", list.length === 3);
    saw("an archive undone: alone to Home", home && list.length === 1);
    saw("an archive undone: one above goes to Home", home && list.length > 1);
    saw("an archive undone: a project stays archived on its own", [...w.values()].some((i) => i.kind === "nodes" && i.archived_at !== null && inside(i) && !back.has(i.id)));
    saw("an archive undone: a task that was archived alone", [...w.values()].some((i) => i.kind === "bits" && back.has(i.id) && !near(i.archived_at, above(w, i)?.archived_at ?? 0)));
  }
  saw("leaves the one above in Trash", list.length > 0 && leaves?.deleted_at != null);
  return out;
}

// Task 335: what the Undo of a restore leaves (SCHEMA Hook 5), asked of each item from itself upwards. Null: the
// item is gone.
function expectUndoRestore(w: World, value: RestoreValue, at: number, saw: (what: string, yes: boolean) => void): World | null {
  const trash = value.state === "trash";
  const column = trash ? "deleted_at" : "archived_at";
  const entries = new Map([...value.nodes, ...value.bits].map((e) => [e.id as unknown, e]));
  const item = w.get(value.id);
  if (!item) return null;
  const own = entries.get(item.id)!;
  if (item.deleted_at !== null || num(item.archived_at) !== (trash ? own.archived_at : null)) return w;
  const out: World = new Map([...w].map(([id, i]) => [id, { ...i }]));
  /** From an item up to the one that is undone, both included; null when it is not inside. */
  const way = (i: Item | undefined): Item[] | null => {
    if (!i) return null;
    if (i.id === item.id) return [i];
    const rest = way(above(w, i));
    return rest && [i, ...rest];
  };
  const since = (i: Item) => i.archived_at !== null && entries.has(i.id) && num(i.archived_at) !== entries.get(i.id)!.archived_at;
  // Went to Trash from the Archive with the rest: the restore left it in the Archive, where it had been before.
  const wasThere = (i: Item, path: Item[]) =>
    entries.has(i.id) && i.archived_at !== null && !since(i) && !path.slice(path.indexOf(i) + 1, -1).some(since);
  const goes = (i: Item): boolean => {
    const path = way(i);
    if (!path || i[column] !== null) return false;
    if (!trash || i.id === item.id) return true;
    for (const p of path) {
      if (p.id === item.id || (wasThere(p, path) && (p.kind === "nodes" || p.id === i.id))) return true;
      if (alone(w, p)) return false;
    }
    return false;
  };
  const time = (i: Item): number => {
    const over = above(w, i);
    if (goes(i) && entries.has(i.id)) return entries.get(i.id)![column]!;
    return time(over!);
  };
  const back = new Set<unknown>();
  const cell = (i: Item, now: Item) => {
    const e = entries.get(i.id);
    if (e && e.parent_id === i.parent_id) Object.assign(now, { x: e.x, y: e.y });
  };
  for (const i of w.values()) {
    if (!goes(i)) continue;
    const now = out.get(i.id as string)!;
    now[column] = time(i);
    cell(i, now);
    back.add(i.id);
  }
  if (!trash) {
    // No task on its own.
    for (const i of w.values()) {
      if (i.kind === "nodes" || !way(i) || !(back.has(i.id) || back.has(i.parent_id))) continue;
      const [now, over] = [out.get(i.id as string)!, out.get(i.parent_id as string)!];
      if (!near(now.archived_at, over.archived_at)) {
        saw("a task gets its project's time", i.archived_at !== null);
        now.archived_at = over.archived_at;
        back.add(i.id);
      }
    }
  }
  let left: unknown = item.parent_id;
  if (!trash && item.parent_id === null && own.parent_id !== null) {
    const under = w.get(own.parent_id);
    const below = [...w.values()].filter((i) => i.kind === "nodes" && way(i));
    const deep = Math.max(...below.map((i) => way(i)!.length));
    const fits = under !== undefined && !way(under) && Number(under.level) + deep <= 2;
    saw("goes back under its former project", fits);
    saw("finds no way back under it", !fits);
    Object.assign(out.get(value.id)!, fits ? { parent_id: own.parent_id, x: own.x, y: own.y } : { x: 0, y: 0 });
    if (fits) {
      left = null;
      for (const i of below) {
        out.get(i.id as string)!.level = Number(under.level) + way(i)!.length;
        back.add(i.id);
      }
    }
  }
  const touched = new Set<unknown>([left]);
  for (let e = entries.get(own.parent_id); trash && e; e = entries.get(e.parent_id)) {
    const [was, now] = [w.get(e.id), out.get(e.id)];
    if (!was || !now || now.deleted_at !== null || since(was)) continue;
    // Whatever in it is not in Trash has one archived on its own above it, or is one.
    const free = (i: Item | undefined): boolean => i !== undefined && i.id !== e!.id && (alone(out, i) || free(above(out, i)));
    const under = (i: Item | undefined): boolean => i !== undefined && (i.id === e!.id || under(above(out, i)));
    const empty = [...out.values()].every((i) => i.id === e!.id || !under(i) || i.deleted_at !== null || free(i));
    saw("one above goes back too", empty);
    saw("one above stays, since something is in it", !empty);
    if (!empty) continue;
    now.deleted_at = e.deleted_at;
    cell(was, now);
    back.add(e.id);
    touched.add(was.parent_id);
  }
  for (const [id, i] of out) {
    if (back.has(id)) {
      i.version = Number(i.version) + 1;
      if (i.kind === "nodes") i.favorite_order = null;
    }
    if (touched.has(id) && i.deleted_at === null && i.archived_at === null) i.mtime = at;
  }
  const inside = [...w.values()].filter((i) => way(i) && i.id !== item.id);
  saw("something new goes along", inside.some((i) => back.has(i.id) && !entries.has(i.id)));
  saw("an entry that left stays", [...entries.keys()].some((id) => w.has(id as string) && !way(w.get(id as string)) && value.bits.concat(value.nodes).length > 1 && !back.has(id)));
  saw("an entry archived meanwhile stays", inside.some((i) => since(i) && !back.has(i.id)));
  saw("one that stood in the Archive goes back to Trash", trash && inside.some((i) => back.has(i.id) && (alone(w, i) || way(i)!.slice(0, -1).some((p) => alone(w, p)))));
  saw("its project has no entry", trash && inside.some((i) => back.has(i.id) && entries.has(i.id) && !entries.has(i.parent_id) && alone(w, above(w, i)!)));
  saw("an old one under one archived meanwhile stays", trash && inside.some((i) => entries.has(i.id) && !since(i) && i.archived_at !== null && way(i)!.slice(1, -1).some(since)));
  saw("one that is in Trash again keeps its time", inside.some((i) => i.deleted_at !== null && entries.has(i.id)));
  saw("on Home by hand, its former project archived", trash && item.parent_id === null && own.parent_id !== null && w.get(own.parent_id)?.archived_at != null);
  return out;
}

/** What the shared rules of Phase 72 do not allow (PLANNING_STANDARD §6, "Nothing out of sight"). */
const broken = (w: World): string[] => [...w.values()].flatMap((i) => {
  const over = above(w, i);
  return [
    over && over.archived_at !== null && i.archived_at === null ? `${i.title}: no archivedAt under ${over.title}` : "",
    over && over.deleted_at !== null && i.deleted_at === null && !alone(w, i) ? `${i.title}: not in Trash under ${over.title}` : "",
    i.kind === "bits" && i.archived_at !== null && !near(i.archived_at, over?.archived_at ?? 0) ? `${i.title}: archived on its own` : "",
  ].filter(Boolean);
});

const lone = (w: World) => broken(w).filter((b) => b.endsWith("archived on its own"));
/** What the cleanup leaves (Task 337, SCHEMA Hook 10). */
const expectSettled = (w: World): World => new Map([...w].flatMap(([id, i]): [typeof id, Item][] => {
  const over = above(w, i);
  if (i.kind === "nodes" || i.archived_at === null || (over!.archived_at !== null && near(i.archived_at, over!.archived_at))) return [[id, i]];
  return i.deleted_at === null ? [] : [[id, { ...i, archived_at: over!.archived_at, version: Number(i.version) + 1 }]];
}));

/** mulberry32: a row of chance in exact integers, the same in every run. */
const chance = (next: () => number) => () => {
  let t = next();
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
};

describe("the rule, written apart from the SQL", () => {
  it("agrees on 700 made-up trees, step by step, with nothing live under Trash or the Archive", async () => {
    const seen: Record<string, number> = {};
    const saw = (what: string, yes: boolean) => { if (yes) seen[what] = (seen[what] ?? 0) + 1; };
    // 25 trees to a transaction: the rows of the ones before slow down the next ones.
    // Four accounts beside each other, each with transactions and a row of chance of its own.
    const part = (user: TestUser, from: number) => withActor(authed(user), async (db, owner) => {
      let state = 319 + from;
      const random = chance(() => (state = (state + 0x6d2b79f5) | 0));
      const one = <T,>(of: readonly T[]): T => of[Math.floor(random() * of.length)];
      await owner(async () => {
        await account(db, user.id);
        // Restores each item by itself and takes it back; returns what was refused.
        await db.query(`create function pg_temp.not_restorable(p_nodes uuid[], p_bits uuid[]) returns table (id uuid, answer jsonb)
          language plpgsql as $$
          declare v record;
          begin
            for v in select n as item, true as node from unnest(p_nodes) n union all select b, false from unnest(p_bits) b loop
              begin
                answer := case when v.node then public.restore_node(v.item) else public.restore_bit(v.item) end;
                raise exception 'back' using errcode = 'GDBAK';
              exception when sqlstate 'GDBAK' then null;
              end;
              if answer ->> 'status' <> 'applied' then id := v.item; return next; end if;
            end loop;
          end $$`);
        await db.query("grant execute on function pg_temp.not_restorable(uuid[], uuid[]) to authenticated");
      });
      const at = await now(db);
      for (let tree = from; tree < from + 25; tree += 1) {
        // In every third tree no task is ever archived by itself: then none is archived on its own after any step.
        const kept = tree % 3 === 0;
        const plan: [string, string | null, "bit"?][] = [];
        const fill = (name: string, level: number) => {
          for (let n = Math.floor(random() * 3); n > 0; n -= 1) plan.push([`${name}b${n}`, name, "bit"]);
          if (level < 2) for (let n = Math.floor(random() * 3); n > 0; n -= 1) {
            plan.push([`${name}n${n}`, name]);
            fill(`${name}n${n}`, level + 1);
          }
        };
        for (const root of ["r", "s"]) { plan.push([root, null]); fill(root, 0); }
        await owner(async () => {
          await sql(db, "delete from app.bits where user_id = $1; delete from app.nodes where user_id = $1", [user.id]);
          const ids = await grow(db, user.id, plan);
          let place = 0;
          for (const [name, , kind] of plan) if (!kind && random() < 0.3) await db.query("update app.nodes set favorite_order = $2 where id = $1", [ids[name], place++]);
        });
        // Most trees begin with what the task is about: an inner project archived, the one above it trashed,
        // and in half of them the inner one trashed weeks later too, then a cleanup between the two dates.
        // Everything after that is by chance.
        const inner = plan.filter(([, over, kind]) => over !== null && !kind);
        const deep = inner.filter(([, over]) => plan.some(([name, higher]) => name === over && higher !== null));
        const inside = (name: string) => plan.find(([, over, kind]) => over === name && kind)?.[0];
        const script: [what: string, title: string, wait?: number][] = [];
        // What the restores of this tree answered, with what was broken before each and the account as it was.
        let values: { value: RestoreValue; broken: string[]; was: World; next: boolean }[] = [];
        // The archives of this tree: the project, the time it got, and the account before it.
        let archives: { id: string; title: string; at: number; broken: string[]; was: World; next: boolean }[] = [];
        const start = random();
        // The project comes back alone and goes to Trash once more, then the Undo of its first move.
        if (inner.length > 0 && random() < 0.15) {
          const [name, over] = one(inner);
          script.push(["trash", over!], ["restore", name, MINUTE], ["trash", over!, MINUTE], ["undo", over!, MINUTE]);
        }
        if (inner.length > 0 && start < 0.4) {
          const [name, over] = one(inner);
          if (random() < 0.4) script.push(["trash", name], ["trash", over!, one([1, 3000, 5000, 5001])], ["restore", name, 1], ["undo", over!, 1]);
          else script.push(["archive", name], ["trash", over!]);
          if (random() < 0.5) script.push(["trash", name, 16 * DAY], ["cleanup", "", 16 * DAY]);
        } else if (inner.length > 0 && start < 0.6) {
          // A restore under a Node that stays in Trash or in the Archive.
          const holding = inner.filter(([title]) => plan.some(([, higher, kind]) => higher === title && !kind));
          const [name, over] = one(holding.length > 0 && random() < 0.5 ? holding : inner);
          if (inside(name)) script.push(["trash", inside(name)!]);
          const lower = plan.find(([, higher, kind]) => higher === name && !kind)?.[0];
          if (lower) script.push(["archive", lower, MINUTE]);
          script.push(["archive", name, MINUTE], [one(["trash", "archive"]), over!, MINUTE]);
          if (random() < 0.4) script.push(["trash", name, MINUTE], ["restore", name, MINUTE]);
          script.push(["fill", ""], inside(name) && random() < 0.5 ? ["restore", inside(name)!, MINUTE] : ["unarchive", name, MINUTE]);
        } else if (deep.length > 0 && start < 0.85) {
          // Three steps within 5 seconds.
          const [name, over] = one(deep);
          const higher = plan.find(([title]) => title === over)![1]!;
          if (inside(name)) script.push(["trash", inside(name)!, MINUTE]);
          script.push(["archive", name, MINUTE], ["trash", over!, 1], ["archive", higher, 1]);
          script.push(inside(name) && random() < 0.6 ? ["restore", inside(name)!] : ["unarchive", one([name, higher, higher])]);
        }
        if (tree % 2 === 0 && inner.length > 0) {
          // A restore, something meanwhile, and its Undo.
          script.length = 0;
          const [name, over] = one(inner);
          const lower = plan.find(([, higher, kind]) => higher === name && !kind)?.[0];
          const task = inside(name);
          const send = one(["trash", "archive"]);
          const restore = send === "trash" ? "restore" : "unarchive";
          const kinds: (typeof script)[] = [
            [[send, over!], [restore, over!, MINUTE], [one(["archive", "trash", "new", "move"]), one([name, over!]), MINUTE]],
            [[send, over!], [restore, over!, MINUTE], ["move", name, MINUTE], ["archive", name, MINUTE]],
            [[send, name], [restore, name, MINUTE], ["trash", name, MINUTE], ["empty", "", MINUTE]],
            [["trash", name], ["restore", name, MINUTE], ["home", name, MINUTE], ["archive", over!, MINUTE]],
            [["archive", name], [send, over!, MINUTE], ["unarchive", name, MINUTE], [one(["move", "new", "restore", "unarchive"]), over!, MINUTE]],
            [["archive", name], ["trash", over!, MINUTE], ["unarchive", name, MINUTE], ["empty", "", MINUTE]],
            [["trash", over!], ["restore", name, MINUTE], ["new", over!, MINUTE]],
          ];
          if (task) kinds.push(
            [["trash", over!], ["restore", name, 20 * DAY], ["trash", task, MINUTE], ["back", "", MINUTE], ["cleanup", "", 16 * DAY]],
            [["trash", task], ["archive", name, 2000], ["trash", over!, 1000], ["restore", over!, MINUTE]],
            [[send, over!], ["trash", over!, MINUTE], ["restore", task, MINUTE], [one(["new", "move", "restore"]), one([name, over!, task]), MINUTE]],
          );
          // Few trees have three levels, so this one counts three times.
          if (lower) for (let n = 0; n < 3; n += 1) kinds.push([["archive", lower], ["trash", lower, MINUTE], ["trash", over!, 1000], ["restore", over!, MINUTE], ["archive", name, MINUTE]]);
          script.push(...one(kinds));
          if (!script.some(([what]) => what === "back")) script.push(["back", "", one([1, MINUTE, DAY])]);
        }
        if (tree % 4 === 1 && inner.length > 0) {
          // An archive, often one above it too, and the Undo of the first.
          script.length = 0;
          const [name, over] = one(deep.length > 0 && random() < 0.7 ? deep : inner);
          const higher = plan.find(([title]) => title === over)![1];
          const beside = inner.find(([title, above]) => above === over && title !== name)?.[0];
          const task = inside(name);
          const soon = () => one([1, 3000, 5000, 5001, MINUTE]);
          if (beside && random() < 0.6) script.push(["archive", beside, MINUTE]);
          if (task && random() < 0.3 && !kept) script.push(["archive", task, one([MINUTE, DAY])]);
          const kinds: (typeof script)[] = [
            [["archive", name, MINUTE], ["unsend", name, 1]],
            [["archive", name, MINUTE], ["archive", over!, soon()], ["unsend", name, soon()], ["unsend", over!, 1]],
            [["archive", name, MINUTE], ["archive", over!, soon()], ["unsend", over!, soon()], ["unsend", name, 1]],
            [["archive", name, MINUTE], ["trash", over!, soon()], ["unsend", name, soon()]],
            // Archived twice, and the Undo of the first time.
            [["archive", name, MINUTE], ["unarchive", name, soon()], ["archive", name, soon()], ["unsend-first", name, soon()]],
          ];
          if (higher) kinds.push(
            [["archive", name, MINUTE], ["archive", over!, soon()], ["archive", higher, soon()], ["unsend", name, soon()]],
            [["archive", name, MINUTE], ["archive", over!, soon()], ["archive", higher, soon()], ["unsend", name, soon()]],
            [["archive", name, MINUTE], ["archive", over!, MINUTE], ["trash", higher, soon()], ["unsend", name, soon()]],
            [["archive", name, MINUTE], ["archive", over!, MINUTE], ["trash", higher, soon()], ["unsend", name, soon()]],
          );
          const chosen = one(kinds);
          // Something new on the cell that the first one left.
          if (random() < 0.4) chosen.splice(1, 0, ["fill", ""]);
          script.push(...chosen);
        }
        // The last hundred: two tasks archived by themselves, one of them in Trash then, and the cleanup.
        const tasks = plan.filter(([, , kind]) => kind).map(([title]) => title);
        if (tree >= 600 && !kept && tasks.length > 1) script.unshift(["archive", tasks[0]], ["archive", tasks[1]], ["trash", tasks[1], MINUTE], ["clean", "", MINUTE]);
        for (let step = 0; step < 9; step += 1) {
          const last = values.at(-1);
          const next = script.shift() ?? (last?.next && random() < 0.4 ? (["back", "", 1] as const) : archives.at(-1)?.next && random() < 0.4 ? (["unsend", "", 1] as const) : undefined);
          const ms = next?.[2] ?? one([1, 3000, 5000, 5001, 20_000, DAY, 16 * DAY, 31 * DAY]);
          await owner(() => pass(db, user.id, ms));
          values = values.map((v) => ({ ...v, value: aged(v.value, ms) }));
          archives = archives.map((a) => ({ ...a, at: a.at - ms }));
          const w = await read(db, user.id);
          if (kept) expect(lone(w), `tree ${tree}, before step ${step}`).toEqual([]);
          saw("a tree without a task archived by itself", kept && [...w.values()].some((i) => i.kind === "bits" && i.archived_at !== null));
          const nodes = [...w.values()].filter((i) => i.kind === "nodes");
          const bits = [...w.values()].filter((i) => i.kind === "bits");
          if (nodes.length === 0) break;
          // Something was done since the last restore or archive, so its Undo does not come at once any more.
          const settle = () => {
            values = values.map((v) => ({ ...v, next: false }));
            archives = archives.map((a) => ({ ...a, next: false }));
          };
          const bare = (m: World) => [...m.values()].sort((a, b) => ((a.id as string) < (b.id as string) ? -1 : 1)).map((i) => ({
            ...i, version: 0, mtime: 0, favorite_order: null, deleted_at: 0, archived_at: 0, times: [i.deleted_at, i.archived_at].map((t) => t !== null),
          }));
          const what = next?.[0] ?? one(["trash", "trash", "archive", "archive", "bit", "bit", "hard", "empty", "cleanup", "cleanup", "restore", "restore", "restore", "unarchive", "unarchive", "unarchive", "undo", "undo", "fill", "back", "back", "back", "unsend", "unsend", "move", "move", "new", "clean"]);
          if (what === "clean") {
            const want = expectSettled(w);
            await owner(() => db.query("select internal.settle_lone_archives($1)", [user.id]));
            const got = await read(db, user.id);
            const list = (m: World) => [...m.values()].sort((a, b) => ((a.id as string) < (b.id as string) ? -1 : 1));
            expect(list(got), `tree ${tree}, step ${step}: the cleanup`).toEqual(list(want));
            expect(lone(got)).toEqual([]);
            saw("cleaned: a task deleted", want.size < w.size);
            saw("cleaned: a task in Trash corrected", [...want.values()].some((i) => i !== w.get(i.id as string)));
            settle();
            continue;
          }
          if (what === "move" || what === "home" || what === "new") {
            // Nobody else is asked: a move that is refused changes nothing.
            const live = nodes.filter((i) => i.deleted_at === null && i.archived_at === null);
            const target = [...w.values()].find((i) => i.title === next?.[1]) ?? one([...w.values()]);
            const [x, y] = [Math.floor(random() * 18), 5 + Math.floor(random() * 4)];
            const into = what === "home" ? null : what === "new" ? target : one([null, ...live]);
            if (what !== "new") {
              const e = await call(db, target.kind === "bits" ? "update_bit" : "update_node", [target.id, { parent_id: into?.id ?? null, x, y }]).catch(() => undefined);
              if (e === undefined) throw new Error(`a move failed: ${target.title}`);
              saw("a move of a task in the Archive refused", target.kind === "bits" && target.archived_at !== null && e.rejection?.code === "invalid_target");
            } else if (into && into.kind === "nodes" && live.includes(into)) {
              await owner(() => addBit(db, user.id, { title: `${into.title}*${step}`, parentId: into.id as string, x, y, mtime: 1 }));
            }
            settle();
            continue;
          }
          if (what === "back") {
            const chosen = next && last ? values.at(-1) : values.length > 0 ? one(values) : undefined;
            if (!chosen) continue;
            const label = `tree ${tree}, step ${step}: undo_restore (${chosen.value.state})`;
            const want = expectUndoRestore(w, chosen.value, at, saw);
            const e = await assertChangeSet(db, user.id, (c) => call(c, "undo_restore", [chosen.value]) as Promise<ChangeEnvelope>);
            expect(e.status, label).toBe(want === null ? "rejected" : "applied");
            const got = await read(db, user.id);
            const list = (m: World) => [...m.values()].sort((a, b) => ((a.id as string) < (b.id as string) ? -1 : 1));
            expect(list(got), label).toEqual(list(want ?? w));
            const before = new Set([...broken(w), ...chosen.broken]);
            expect(broken(got).filter((b) => !before.has(b)), label).toEqual([]);
            // At once: the account as it was, but for one that broke the shared rules already. Steps within 5 seconds
            // leave a project in the Archive under one in Trash, which then counts as something left in it, and a task
            // archived on its own gets its project's time.
            if (chosen.next && chosen.broken.length === 0) {
              expect(bare(got), label).toEqual(bare(chosen.was));
              saw("undone at once", true);
            } else saw("undone later", want !== null && want !== w);
            saw("nothing to undo", want === w);
            saw("the item is gone", want === null);
            const inTrash = [...got.values()].filter((i) => i.deleted_at !== null);
            const { rows: stuck } = await db.query("select * from pg_temp.not_restorable($1, $2)", [
              inTrash.filter((i) => i.kind === "nodes").map((i) => i.id), inTrash.filter((i) => i.kind === "bits").map((i) => i.id),
            ]);
            expect(stuck, `${label}: everything in Trash can be restored`).toEqual([]);
            settle();
            continue;
          }
          if (what === "fill") {
            settle();
            // A new item on the cell that one in Trash or in the Archive has left, in a live Grid.
            const left = one([...w.values()].filter((i) => {
              const over = above(w, i);
              return (i.deleted_at !== null || i.archived_at !== null) && (i.kind === "nodes" || over) && (!over || (over.deleted_at === null && over.archived_at === null))
                && ![...w.values()].some((o) => o.parent_id === i.parent_id && o.x === i.x && o.y === i.y && o.deleted_at === null && o.archived_at === null);
            }));
            const taken = left && { title: `${left.title}+${step}`, x: left.x as number, y: left.y as number, mtime: 1 };
            if (taken && left.kind === "bits") await owner(() => addBit(db, user.id, { ...taken, parentId: left.parent_id as string }));
            else if (taken) await owner(() => addNode(db, user.id, { ...taken, parentId: left.parent_id as string | null, level: left.level as number }));
            continue;
          }
          const unsent = !what.startsWith("unsend") ? undefined : what === "unsend-first" ? archives.find((a) => a.title === next![1]) : next?.[1] ? archives.findLast((a) => a.title === next[1]) : next ? archives.at(-1) : archives.length > 0 ? one(archives) : undefined;
          if (what.startsWith("unsend") && !unsent) continue;
          const inState = [...w.values()].filter((i) => (what === "restore" ? i.deleted_at !== null : what === "unarchive" && i.archived_at !== null));
          const target = (unsent ? w.get(unsent.id) : undefined) ?? [...w.values()].find((i) => i.title === next?.[1])
            ?? one(inState.length > 0 && random() < 0.95 ? inState : what === "bit" && bits.length > 0 ? bits : nodes);
          let id = target.id as string;
          let fn: string;
          let want: World;
          let refused = false;
          let movedAt: number | undefined;
          if (what === "empty" || what === "cleanup") {
            const cutoff = what === "cleanup" ? at - 30 * DAY : null;
            fn = what === "empty" ? "empty_trash" : "cleanup_expired_trash";
            want = expectDelete(w, (i) => i.deleted_at !== null && (cutoff === null || num(i.deleted_at)! < cutoff) && !waits(w, i, cutoff), cutoff, at);
            saw("a project waits for its task", nodes.some((i) => i.deleted_at !== null && cutoff !== null && num(i.deleted_at)! < cutoff && waits(w, i, cutoff)));
          } else if (what === "hard") {
            const inTrash = nodes.filter((i) => i.deleted_at !== null);
            const chosen = inTrash.length > 0 ? one(inTrash) : target;
            fn = "hard_delete_node";
            refused = chosen.deleted_at === null;
            want = refused ? w : expectDelete(w, (i) => i.id === chosen.id, null, at);
            id = chosen.id as string;
          } else if (what === "undo") {
            // The Undo of the move that sent the project, or something in it, whatever came back since.
            const inside = (i: Item | undefined): boolean => i !== undefined && (i.id === target.id || inside(above(w, i)));
            const times = [...w.values()].filter((i) => i.deleted_at !== null && inside(i)).map((i) => Number(i.deleted_at));
            movedAt = times.length === 0 ? at : next ? Math.min(...times) : one(times);
            fn = "undo_trash_node";
            const later = target.deleted_at !== null && !(Number(target.deleted_at) <= movedAt && Number(target.deleted_at) >= movedAt - 5000);
            want = later ? w : expectRestore(w, target, "deleted_at", at, saw, movedAt);
            saw("a later move holds against an Undo", later);
          } else if (unsent) {
            fn = "undo_archive_node";
            id = unsent.id;
            movedAt = unsent.at;
            const item = w.get(id);
            refused = item === undefined || item.deleted_at !== null;
            const later = item !== undefined && item.archived_at !== null && !(Number(item.archived_at) <= movedAt && Number(item.archived_at) >= movedAt - 5000);
            want = refused || later || item!.archived_at === null ? w : expectRestore(w, item!, "archived_at", at, saw, movedAt);
            saw("an archive undone: archived again later", later);
            saw("an archive undone: nothing to do", !refused && !later && item!.archived_at === null);
          } else if (what === "restore" || what === "unarchive") {
            const column = what === "restore" ? "deleted_at" : "archived_at";
            fn = `${what}_${target.kind === "bits" ? "bit" : "node"}`;
            refused = what === "unarchive" && target.deleted_at !== null;
            want = refused || target[column] === null ? w : expectRestore(w, target, column, at, saw);
          } else {
            const column: "deleted_at" | "archived_at" = what === "trash" || (what === "bit" && (random() < 0.5 || kept)) ? "deleted_at" : "archived_at";
            fn = `${column === "deleted_at" ? "soft_delete" : "archive"}_${target.kind === "bits" ? "bit" : "node"}`;
            refused = column === "archived_at" && target.deleted_at !== null;
            want = refused || target[column] !== null ? w : expectSend(w, id, column, at);
          }
          const label = `tree ${tree}, step ${step}: ${fn}`;
          const e = await assertChangeSet(db, user.id, (c) =>
            (movedAt === undefined ? run(c, fn, what === "empty" || what === "cleanup" ? undefined : id) : call(c, fn, [id, movedAt])) as Promise<ChangeEnvelope>);
          expect(e.status, label).toBe(refused ? "rejected" : "applied");
          const answered = undoOf(e as unknown as Envelope);
          settle();
          if (fn === "archive_node" && !refused && want !== w) archives.push({ id, title: target.title as string, at, broken: broken(w), was: w, next: true });
          if (unsent && !refused) {
            const home = [...want.values()].find((i) => i.parent_id === null && w.get(i.id as string)!.parent_id !== null);
            expect(e.result, label).toEqual({ id, went_home: home?.id ?? null });
          }
          if (answered && what !== "undo") values.push({ value: answered, broken: broken(w), was: w, next: true });
          const got = await read(db, user.id);
          const byId = (m: World) => [...m.values()].sort((a, b) => ((a.id as string) < (b.id as string) ? -1 : 1));
          expect(byId(got), label).toEqual(byId(want));
          if (unsent) {
            // Apart from the rule above: at once gives the account as it was, and no task stays in the Archive in a project
            // that came back. Two archives within 5 seconds come back together, so those are left out.
            const ofIts = [...unsent.was.values()].some((i) => i.archived_at !== null && near(i.archived_at, at));
            if (unsent.next && unsent.broken.length === 0 && !ofIts) {
              expect(bare(got), label).toEqual(bare(unsent.was));
              saw("an archive undone at once", true);
            }
            const before = new Set(broken(w));
            expect(broken(got).filter((b) => !before.has(b)), label).toEqual([]);
            for (const item of got.values()) {
              const over = above(got, item);
              const cameBack = over !== undefined && over.archived_at === null && w.get(over.id as string)!.archived_at !== null;
              if (item.kind === "bits" && cameBack) expect(item.archived_at, `${label}: ${item.title} left in the Archive`).toBeNull();
            }
          }
          for (const item of got.values()) {
            const over = above(got, item);
            if (over && (over.deleted_at !== null || over.archived_at !== null)) {
              expect(item.deleted_at !== null || item.archived_at !== null, `${label}: nothing live under ${over.title}`).toBe(true);
            }
            saw("stays under one in Trash", item.kind === "nodes" && item.deleted_at === null && over !== undefined && over.deleted_at !== null);
            saw("lost its parent", w.get(item.id as string)?.parent_id !== null && item.parent_id === null);
            saw("lost its parent in Trash", w.get(item.id as string)?.parent_id !== null && item.parent_id === null && item.deleted_at !== null);
          }
          const inTrash = [...got.values()].filter((i) => i.deleted_at !== null);
          const { rows: stuck } = await db.query("select * from pg_temp.not_restorable($1, $2)", [
            inTrash.filter((i) => i.kind === "nodes").map((i) => i.id), inTrash.filter((i) => i.kind === "bits").map((i) => i.id),
          ]);
          expect(stuck, `${label}: everything in Trash can be restored`).toEqual([]);
          saw("could be restored", inTrash.length > 0);
          saw("deleted", got.size < w.size);
          saw("refused", refused);
        }
      }
    });
    await Promise.all([0, 25, 50, 75].map(async (start) => {
      const own = await createTestUser(`as-trees-${start}`);
      for (let from = start; from < 700; from += 100) await part(own, from);
    }));
    // The trees really reach the states that the task is about.
    for (const what of ["stays under one in Trash", "lost its parent", "lost its parent in Trash", "deleted", "refused",
      "goes to Home", "own cell taken", "only its level changes", "leaves the one above in Trash", "stays under one in Trash within 5 seconds", "could be restored",
      "undoes a move of a project that is back", "a later move holds against an Undo",
      "undone at once", "undone later", "nothing to undo", "the item is gone", "something new goes along", "an entry that left stays", "an entry archived meanwhile stays",
      "one that stood in the Archive goes back to Trash", "its project has no entry", "an old one under one archived meanwhile stays", "one that is in Trash again keeps its time",
      "on Home by hand, its former project archived", "goes back under its former project", "finds no way back under it", "one above goes back too", "one above stays, since something is in it", "a project waits for its task",
      "an archive undone: two come back, one archived on its own", "an archive undone: three come back", "an archive undone: alone to Home", "an archive undone: one above goes to Home",
      "an archive undone: a project stays archived on its own", "an archive undone: a task that was archived alone", "an archive undone: archived again later", "an archive undone: nothing to do",
      "an archive undone at once", "a tree without a task archived by itself", "cleaned: a task deleted", "cleaned: a task in Trash corrected", "a move of a task in the Archive refused"]) {
      expect(seen[what] ?? 0, `${what} (${JSON.stringify(seen)})`).toBeGreaterThan(10);
    }
  }, 300_000);
});
