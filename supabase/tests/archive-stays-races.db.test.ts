import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { describe, expect, it } from "vitest";
import { connect } from "./helpers/db";
import { call, committed, grow, openSession, race, sql, waitForLockWait, type Envelope, type Row } from "./helpers/lifecycle";
import { beginRestore, exportOf, fingerprintOf, stageRestore } from "./helpers/restore";
import type { TestUser } from "./helpers/users";

// Task 319 under concurrency (SCHEMA Locks): each pair of functions that meet on one tree, in both
// orders, on committed data. `home` is 집안일 and `move` is 이사 inside it, archived on its own where the
// pair needs it; `top` is the Node above, a Favorite. The pairs that other suites hold (a create inside,
// a restore) are named in the ledger.

const PLAN = [["top", null], ["home", "top"], ["dishes", "home", "bit"], ["move", "home"], ["quote", "move", "bit"], ["other", null]] as const;
type Names = (typeof PLAN)[number][0];
type World = { u: TestUser; owner: Client; i: Record<Names, string>; row: (name: Names) => Promise<Row> };

const DAY = 86_400_000;
const ARCHIVED = "update app.nodes set archived_at = $4::bigint where id = $1; update app.bits set archived_at = $4::bigint where parent_id = $1;";
const TRASHED = "update app.nodes set deleted_at = $5::bigint where id = $2; update app.bits set deleted_at = $5::bigint where parent_id = $2;";

// `move`: archived 40 days ago; `home`: in Trash for 35 days.
async function inWorld(label: string, states: { archived?: boolean; trashed?: boolean }, test: (w: World) => Promise<void>) {
  const { u, owner, row } = await committed(label);
  try {
    const i = await grow(owner, u.id, PLAN);
    const now = Date.now();
    await sql(owner, `${states.archived ? ARCHIVED : ""}${states.trashed ? TRASHED : ""} update app.nodes set favorite_order = 0 where id = $3`,
      [i.move, i.home, i.top, now - 40 * DAY, now - 35 * DAY]);
    await test({ u, owner, i, row: (name) => row(name === "dishes" || name === "quote" ? "bits" : "nodes", i[name]) });
  } finally {
    await owner.end();
  }
}

const run = (fn: string, ...args: unknown[]) => (db: Client): Promise<Envelope> => call(db, fn, args);
// A restore of the account to what it is now, staged and ready to be called.
async function restoreOf(u: TestUser) {
  const id = randomUUID();
  const backup = await exportOf(u.id);
  await beginRestore(u.id, id);
  await stageRestore(u.id, id, backup);
  return run("restore_account", id, await fingerprintOf(u.id));
}
const invalid = { status: "rejected", rejection: { code: "invalid_target" } };
const changed = { status: "rejected", rejection: { code: "account_changed" } };

describe("a trash of the outer project", () => {
  it("against an archive of the inner one: the archive first, it stays; the trash first, the archive is refused", async () => {
    await inWorld("ar-ta-1", {}, async ({ u, i, row }) => {
      const [a, b] = await race(u, run("archive_node", i.move), run("soft_delete_node", i.home), "soft_delete_node");
      expect([a.status, b.status]).toEqual(["applied", "applied"]);
      expect(await row("move")).toMatchObject({ deleted_at: null, version: 2 });
      expect(await row("quote")).toMatchObject({ deleted_at: null, version: 2 });
      expect((await row("home")).deleted_at).not.toBeNull();
    });
    await inWorld("ar-ta-2", {}, async ({ u, i, row }) => {
      const [a, b] = await race(u, run("soft_delete_node", i.home), run("archive_node", i.move), "archive_node");
      expect(a.status).toBe("applied");
      expect(b).toMatchObject(invalid);
      expect(await row("move")).toMatchObject({ archived_at: null, version: 2 });
    });
  }, 60_000);

  it.each(["soft_delete_node", "archive_node"])("%s against set_favorite: no deadlock, and the Node ends as no Favorite", async (send) => {
    await inWorld(`ar-fav-1-${send}`, {}, async ({ u, i, row }) => {
      const [a, b] = await race(u, run("set_favorite", i.home, 0), run(send, i.home), send);
      expect([a.status, b.status]).toEqual(["applied", "applied"]);
      expect((await row("home")).favorite_order).toBeNull();
      expect((await row("top")).favorite_order).toBe(1);
    });
    await inWorld(`ar-fav-2-${send}`, {}, async ({ u, i, row }) => {
      const [a, b] = await race(u, run(send, i.home), run("set_favorite", i.home, 0), "set_favorite");
      expect(a.status).toBe("applied");
      expect(b).toMatchObject(invalid);
      expect((await row("home")).favorite_order).toBeNull();
      expect((await row("top")).favorite_order).toBe(0);
    });
  }, 60_000);

  it.each(["soft_delete_node", "archive_node"])("%s against restore_account: the later one sees the earlier one", async (send) => {
    const column = send === "archive_node" ? "archived_at" : "deleted_at";
    await inWorld(`ar-ra-1-${send}`, { archived: true }, async ({ u, i, row }) => {
      const [a, b] = await race(u, run(send, i.home), await restoreOf(u), "restore_account");
      expect(a.status).toBe("applied");
      expect(b).toMatchObject(changed);
      expect((await row("home"))[column]).not.toBeNull();
    });
    await inWorld(`ar-ra-2-${send}`, { archived: true }, async ({ u, i, row }) => {
      const [a, b] = await race(u, await restoreOf(u), run(send, i.home), send);
      expect([a.status, b.status]).toEqual(["applied", "applied"]);
      expect((await row("home"))[column]).not.toBeNull();
      expect((await row("move")).deleted_at).toBeNull();
    });
  }, 60_000);
});

describe.each(["hard_delete_node", "empty_trash", "cleanup_expired_trash"])("%s of the outer project", (fn) => {
  const purge = (i: Record<Names, string>) => (fn === "hard_delete_node" ? run(fn, i.home) : run(fn));

  // Until Task 320 an unarchive of a project whose parent is in Trash answers parent_inactive.
  it("against an unarchive of the one that stays: it is kept in both orders", async () => {
    await inWorld(`ar-un-1-${fn}`, { archived: true, trashed: true }, async ({ u, i, row }) => {
      const [a, b] = await race(u, run("unarchive_node", i.move), purge(i), fn);
      expect(a).toMatchObject({ status: "rejected", rejection: { code: "parent_inactive" } });
      expect(b.status).toBe("applied");
      expect(await row("home")).toBeUndefined();
      expect(await row("move")).toMatchObject({ parent_id: null, level: 0, deleted_at: null });
      expect((await row("move")).archived_at).not.toBeNull();
    });
    await inWorld(`ar-un-2-${fn}`, { archived: true, trashed: true }, async ({ u, i, row }) => {
      const [a, b] = await race(u, purge(i), run("unarchive_node", i.move), "unarchive_node");
      expect([a.status, b.status]).toEqual(["applied", "applied"]);
      expect(await row("move")).toMatchObject({ parent_id: null, level: 0, deleted_at: null, archived_at: null });
      expect(await row("quote")).toMatchObject({ deleted_at: null, archived_at: null });
    });
  }, 60_000);

  it("against a trash of the one that stays: only the cleanup keeps one that was sent a moment before", async () => {
    await inWorld(`ar-tr-1-${fn}`, { archived: true, trashed: true }, async ({ u, i, row }) => {
      const [a, b] = await race(u, run("soft_delete_node", i.move), purge(i), fn);
      expect([a.status, b.status]).toEqual(["applied", "applied"]);
      if (fn === "cleanup_expired_trash") {
        expect(await row("move")).toMatchObject({ parent_id: null, level: 0 });
        expect((await row("move")).deleted_at).not.toBeNull();
        expect((await row("quote")).deleted_at).not.toBeNull();
      } else {
        expect(await row("move")).toBeUndefined();
        expect(await row("quote")).toBeUndefined();
      }
    });
    await inWorld(`ar-tr-2-${fn}`, { archived: true, trashed: true }, async ({ u, i, row }) => {
      const [a, b] = await race(u, purge(i), run("soft_delete_node", i.move), "soft_delete_node");
      expect([a.status, b.status]).toEqual(["applied", "applied"]);
      expect(await row("move")).toMatchObject({ parent_id: null, level: 0 });
      expect((await row("move")).deleted_at).not.toBeNull();
    });
  }, 60_000);

  it("against set_favorite, which renumbers the parent that the delete touches: no deadlock", async () => {
    for (const favoriteFirst of [true, false]) {
      await inWorld(`ar-pf-${favoriteFirst}-${fn}`, { archived: true, trashed: true }, async ({ u, i, row }) => {
        const favorite = run("set_favorite", i.other, 0);
        const out = favoriteFirst ? await race(u, favorite, purge(i), fn) : await race(u, purge(i), favorite, "set_favorite");
        expect(out.map((e) => e.status)).toEqual(["applied", "applied"]);
        expect((await row("other")).favorite_order).toBe(0);
        expect(await row("top")).toMatchObject({ favorite_order: 1, version: 2 });
        expect(await row("move")).toMatchObject({ parent_id: null, version: 2 });
      });
    }
  }, 60_000);

  it("against restore_account: the later one sees the earlier one", async () => {
    await inWorld(`ar-pr-1-${fn}`, { archived: true, trashed: true }, async ({ u, i, row }) => {
      const [a, b] = await race(u, purge(i), await restoreOf(u), "restore_account");
      expect(a.status).toBe("applied");
      expect(b).toMatchObject(changed);
      expect(await row("home")).toBeUndefined();
    });
    await inWorld(`ar-pr-2-${fn}`, { archived: true, trashed: true }, async ({ u, i, row }) => {
      const [a, b] = await race(u, await restoreOf(u), purge(i), fn);
      expect([a.status, b.status]).toEqual(["applied", "applied"]);
      expect(await row("home")).toBeUndefined();
      expect(await row("move")).toMatchObject({ parent_id: null, level: 0, deleted_at: null });
    });
  }, 60_000);
});

// Two open tabs: both send the cleanup at their start, and one can empty the Trash meanwhile.
// Two cleanups meet on the account's row (last_visit_at) already, before lock_purge(); the pairs with
// empty_trash() are the ones that meet on the Nodes.
describe("two permanent deletes, and a task's archive", () => {
  it.each([
    ["cleanup_expired_trash", "cleanup_expired_trash"], ["empty_trash", "cleanup_expired_trash"], ["cleanup_expired_trash", "empty_trash"],
  ])("%s, then %s: the project that stays is written once", async (first, second) => {
    await inWorld(`ar-two-${first}-${second}`, { archived: true, trashed: true }, async ({ u, row }) => {
      const [a, b] = await race(u, run(first), run(second), second);
      expect(a.result).toEqual({ nodes: 1, bits: 1 });
      expect(b).toMatchObject({ status: "applied", result: { nodes: 0, bits: 0 } });
      expect(await row("home")).toBeUndefined();
      expect(await row("move")).toMatchObject({ parent_id: null, level: 0, version: 2, deleted_at: null });
    });
  }, 60_000);

  it("a trash of a project against an archive of its task: the task goes along, and a later archive is refused", async () => {
    await inWorld("ar-bit-1", {}, async ({ u, i, row }) => {
      const [a, b] = await race(u, run("archive_bit", i.dishes), run("soft_delete_node", i.home), "soft_delete_node");
      expect([a.status, b.status]).toEqual(["applied", "applied"]);
      expect(await row("dishes")).toMatchObject({ version: 3 });
      expect((await row("dishes")).deleted_at).not.toBeNull();
    });
    await inWorld("ar-bit-2", {}, async ({ u, i, row }) => {
      const [a, b] = await race(u, run("soft_delete_node", i.home), run("archive_bit", i.dishes), "archive_bit");
      expect(a.status).toBe("applied");
      expect(b).toMatchObject(invalid);
      expect(await row("dishes")).toMatchObject({ archived_at: null, version: 2 });
    });
  }, 60_000);
});

// The two helpers called by themselves: what they hold cannot be told from the public functions, which
// write or delete most of it anyway.
describe("internal.lock_tree() and internal.lock_purge()", () => {
  const helpers = [
    ["lock_tree", (u: TestUser, i: Record<Names, string>) => ["select internal.lock_tree($1, $2, false)", [u.id, i.home]] as const],
    ["lock_purge", (u: TestUser) => ["select internal.lock_purge($1, null)", [u.id]] as const],
  ] as const;
  const asWriter = async (u: TestUser) => {
    const db = await openSession(u);
    // The claims stay; only the role changes to the one that runs the helpers.
    await db.query("reset role");
    await db.query("set local role griddo_writer");
    return db;
  };
  const free = async (id: string) => {
    const db = await connect();
    try {
      await db.query("select 1 from app.nodes where id = $1 for update nowait", [id]);
      return true;
    } catch (error) {
      expect((error as { code?: string }).code).toBe("55P03");
      return false;
    } finally {
      await db.end();
    }
  };
  const end = async (...sessions: Client[]) => {
    for (const s of sessions) {
      await s.query("rollback").catch(() => undefined);
      await s.end();
    }
  };

  it.each(helpers)("%s holds the rows that a restore put in place of the ones it waited for", async (name, statement) => {
    await inWorld(`ar-h1-${name}`, { archived: true, trashed: true }, async ({ u, i }) => {
      const restore = await restoreOf(u);
      const [first, second, watcher] = [await openSession(u), await asWriter(u), await connect()];
      try {
        expect((await restore(first)).status).toBe("applied");
        const [text, values] = statement(u, i);
        const pending = second.query(text, [...values]);
        await waitForLockWait(watcher, name);
        await first.query("commit");
        await pending;
        for (const held of ["top", "home", "move"] as const) expect(await free(i[held]), held).toBe(false);
        expect(await free(i.other)).toBe(true);
      } finally {
        await end(first, second);
        await watcher.end();
      }
    });
  }, 60_000);

  // `late` comes into the set while the helper waits, and another session holds it by then: the helper has
  // to wait for it, and must not keep its first locks meanwhile.
  it.each(helpers)("%s lets its first locks go before it tries again", async (name, statement) => {
    await inWorld(`ar-h2-${name}`, { archived: true, trashed: true }, async ({ u, owner, i }) => {
      const late = "00000000-0000-4000-8000-" + randomUUID().slice(24);
      await owner.query("insert into app.nodes select (jsonb_populate_record(n, jsonb_build_object('id', $2::text, 'parent_id', null, 'level', 0, 'deleted_at', null, 'archived_at', null, 'favorite_order', null))).* from app.nodes n where id = $1", [i.move, late]);
      const [first, second, third, watcher] = [await connect(), await asWriter(u), await connect(), await connect()];
      try {
        await first.query("begin");
        await first.query("select 1 from app.nodes where id = any ($1) order by id for update", [[i.home, late]]);
        // One change brings `late` into both sets: inside `home`, and in Trash.
        await first.query("update app.nodes set parent_id = $2, level = 2, deleted_at = 5 where id = $1", [late, i.home]);
        await third.query("begin");
        const held = third.query("select 'third' from app.nodes where id = $1 for update", [late]);
        await waitForLockWait(watcher, "'third'");
        const [text, values] = statement(u, i);
        const pending = second.query(text, [...values]);
        await waitForLockWait(watcher, name);
        await first.query("commit");
        await held;
        await waitForLockWait(watcher, name);
        await new Promise((resolve) => setTimeout(resolve, 300));
        await waitForLockWait(watcher, name);
        // `late` has the lowest id, so the second try waits for it before it takes anything else.
        expect(await free(i.home)).toBe(true);
        await third.query("commit");
        await pending;
        expect(await free(i.home)).toBe(false);
        expect(await free(late)).toBe(false);
      } finally {
        await end(first, third, second);
        await watcher.end();
      }
    });
  }, 60_000);
});
