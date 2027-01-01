import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { scratchBreakdownToRow } from "@/lib/db/row-mapping";
import { connect, insertRow } from "./helpers/db";
import { race, waitForLockWait, type Envelope } from "./helpers/lifecycle";
import { asWriter, DAY, end, free, inWorld, restoreOf, run, settled, type World } from "./helpers/races";
import { undoOf, type RestoreValue } from "./helpers/scene";

// Task 335 under concurrency (SCHEMA Locks): the Undo of a restore against what it meets on one tree, in both
// orders, on committed data. 집안일 went to Trash 35 days ago with 이사 in it; 이사 is restored, which brings 집안일
// back alone, and its Undo meets the other call.

const applied = (e: Envelope[]) => expect(e.map((x) => [x.status, x.rejection?.code])).toEqual([["applied", undefined], ["applied", undefined]]);
const undo = (value: RestoreValue) => (db: Client) => run("undo_restore", value)(db);

type Side = { undoFirst: boolean; w: World; value: RestoreValue };
/** The two calls in both orders, each on a tree of its own. */
async function both(
  label: string, start: (w: World) => Promise<RestoreValue>, other: (w: World) => ((db: Client) => Promise<Envelope>) | Promise<(db: Client) => Promise<Envelope>>,
  waiting: string, check: (side: Side, e: { undo: Envelope; other: Envelope }) => Promise<void>,
) {
  for (const undoFirst of [true, false]) {
    await inWorld(`urr-${label}-${undoFirst ? 1 : 2}`, {}, async (w) => {
      const value = await start(w);
      const call = await other(w);
      const [a, b] = undoFirst ? await race(w.u, undo(value), call, waiting) : await race(w.u, call, undo(value), "undo_restore");
      const e = undoFirst ? { undo: a, other: b } : { undo: b, other: a };
      await check({ undoFirst, w, value }, e);
      // Nothing live under one in Trash or in the Archive; undo-restore.db.test.ts and the made-up trees have all the rules.
      const { rows } = await w.owner.query(
        `with item as (select id, title, parent_id, deleted_at, archived_at from app.nodes where user_id = $1
                       union all select id, title, parent_id, deleted_at, archived_at from app.bits where user_id = $1)
         select i.title from item i join app.nodes o on o.id = i.parent_id
          where (o.deleted_at is not null or o.archived_at is not null) and i.deleted_at is null and i.archived_at is null`, [w.u.id]);
      expect(rows).toEqual([]);
    });
  }
}
const old = async (w: World, column: "deleted_at" | "archived_at", ...names: (keyof World["i"])[]) => {
  const time = Date.now() - 35 * DAY;
  for (const table of ["nodes", "bits"]) await w.owner.query(`update app.${table} set ${column} = $2 where id = any ($1)`, [names.map((n) => w.i[n]), time]);
};
const fromTrash = async (w: World) => {
  await old(w, "deleted_at", "home", "dishes", "move", "quote");
  return undoOf(await settled(w.u, run("restore_node", w.i.move)))!;
};
const fromArchive = async (w: World) => {
  await old(w, "archived_at", "home", "dishes", "move", "quote");
  return undoOf(await settled(w.u, run("unarchive_node", w.i.home)))!;
};
const at = (value: RestoreValue) => value.nodes[0].deleted_at;

describe("against the lifecycle calls on the same tree", () => {
  it("a trash of 집안일: the Undo after it finds 이사 in Trash and leaves it", async () => {
    await both("trash", fromTrash, (w) => run("soft_delete_node", w.i.home), "soft_delete_node", async ({ undoFirst, w, value }, e) => {
      applied([e.undo, e.other]);
      expect((await w.row("move")).deleted_at === at(value)).toBe(undoFirst);
      expect((await w.row("home")).deleted_at === at(value)).toBe(undoFirst);
      expect(await w.row("home")).toMatchObject({ version: 3 });
    });
  }, 60_000);

  it("a restore of a task beside it: 집안일 stays for the task, or comes back for it", async () => {
    await both("restore", fromTrash, (w) => run("restore_bit", w.i.dishes), "restore_bit", async ({ undoFirst, w, value }, e) => {
      applied([e.undo, e.other]);
      expect((await w.row("move")).deleted_at).toBe(at(value));
      expect(await w.row("home")).toMatchObject({ deleted_at: null, version: undoFirst ? 4 : 2 });
      expect(await w.row("dishes")).toMatchObject({ deleted_at: null });
    });
  }, 60_000);

  it("a second restore of the item itself", async () => {
    await both("again", fromTrash, (w) => run("restore_node", w.i.move), "restore_node", async ({ undoFirst, w, value }, e) => {
      applied([e.undo, e.other]);
      expect((await w.row("move")).deleted_at).toBe(undoFirst ? null : at(value));
      expect((await w.row("home")).deleted_at).toBe(undoFirst ? null : at(value));
    });
  }, 60_000);

  it("the same Undo pressed in two tabs: written once", async () => {
    await both("twice", fromTrash, async (w) => undo(await valueNow(w)), "undo_restore", async ({ w, value }, e) => {
      applied([e.undo, e.other]);
      expect(await w.row("move")).toMatchObject({ deleted_at: at(value), version: 3 });
      expect(await w.row("home")).toMatchObject({ deleted_at: at(value), version: 3 });
    });
  }, 60_000);

  it("an archive of 이사", async () => {
    await both("archive", fromTrash, (w) => run("archive_node", w.i.move), "archive_node", async ({ undoFirst, w, value }, e) => {
      expect(e.undo.status).toBe("applied");
      if (undoFirst) expect(e.other).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
      else expect(await w.row("move")).toMatchObject({ deleted_at: null });
      expect((await w.row("home")).deleted_at).toBe(undoFirst ? at(value) : null);
    });
  }, 60_000);

  it("an unarchive of 이사 against the Undo of a restore from the Archive", async () => {
    await both("unarchive", fromArchive, (w) => run("unarchive_node", w.i.move), "unarchive_node", async ({ undoFirst, w, value }, e) => {
      applied([e.undo, e.other]);
      for (const n of ["home", "move", "dishes", "quote"] as const) {
        expect((await w.row(n)).archived_at, n).toBe(undoFirst ? null : value.nodes[0].archived_at);
      }
    });
  }, 60_000);

  it("the permanent delete of 집안일", async () => {
    await both("hard", fromTrash, (w) => run("hard_delete_node", w.i.home), "hard_delete_node", async ({ undoFirst, w, value }, e) => {
      expect(e.undo.status).toBe("applied");
      if (undoFirst) for (const n of ["home", "move", "quote", "dishes"] as const) expect(await w.row(n), n).toBeUndefined();
      else {
        expect(e.other).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
        expect((await w.row("home")).deleted_at).toBe(at(value));
      }
    });
  }, 60_000);

  it.each([["empty_trash", "empty"], ["cleanup_expired_trash", "cleanup"]])("%s: what the Undo sent is deleted by it, or stays when it comes later", async (fn, label) => {
    await both(label, fromTrash, () => run(fn), fn, async ({ undoFirst, w, value }, e) => {
      applied([e.undo, e.other]);
      expect(await w.row("dishes")).toBeUndefined();
      if (undoFirst) for (const n of ["home", "move", "quote"] as const) expect(await w.row(n), n).toBeUndefined();
      else expect((await w.row("home")).deleted_at).toBe(at(value));
    });
  }, 60_000);
});

// MI-1: the cleanup leaves a project until a task in it has had its own 30 days. 이사 is restored, its task sent to Trash.
describe("the cleanup that waits for a task", () => {
  const withTask = async (w: World) => {
    const value = await fromTrash(w);
    await settled(w.u, run("soft_delete_bit", w.i.quote));
    return value;
  };

  it("an Undo that commits while the cleanup waits: 이사 stays for its task, without the 집안일 that goes", async () => {
    await both("waits-undo", withTask, () => run("cleanup_expired_trash"), "cleanup_expired_trash", async ({ undoFirst, w, value }, e) => {
      applied([e.undo, e.other]);
      expect(await w.row("dishes")).toBeUndefined();
      if (undoFirst) expect(await w.row("home")).toBeUndefined();
      expect(await w.row("move")).toMatchObject({ deleted_at: at(value), parent_id: undoFirst ? null : w.i.home });
      expect(Number((await w.row("quote")).deleted_at)).toBeGreaterThan(Number(at(value)));
    });
  }, 60_000);

  it.each([true, false])("a permanent delete of that task and the cleanup, the delete first: %s", async (deleteFirst) => {
    await inWorld(`urr-waits-hard-${deleteFirst}`, {}, async (w) => {
      await settled(w.u, undo(await withTask(w)));
      const [del, clean] = [run("hard_delete_bit", w.i.quote), run("cleanup_expired_trash")];
      applied(deleteFirst ? await race(w.u, del, clean, "cleanup_expired_trash") : await race(w.u, clean, del, "hard_delete_bit"));
      expect(await w.row("quote")).toBeUndefined();
      if (deleteFirst) expect(await w.row("move")).toBeUndefined();
      else expect((await w.row("move")).deleted_at).not.toBeNull();
    });
  }, 60_000);

  it("a restore of that task while the cleanup waits for it: both are live", async () => {
    await inWorld("urr-waits-restore", {}, async (w) => {
      await settled(w.u, undo(await withTask(w)));
      applied(await race(w.u, run("restore_bit", w.i.quote), run("cleanup_expired_trash"), "cleanup_expired_trash"));
      for (const n of ["move", "quote"] as const) expect(await w.row(n), n).toMatchObject({ deleted_at: null });
    });
  }, 60_000);
});

describe("back under the former project, against what happens to that one", () => {
  // 이사 was archived 35 days ago, 집안일 is in Trash or live: its restore took 이사 to Home, or 집안일 was restored since.
  const onHome = (trashed: boolean) => async (w: World) => {
    await old(w, "archived_at", "move", "quote");
    await settled(w.u, run("soft_delete_node", w.i.home));
    const value = undoOf(await settled(w.u, run("unarchive_node", w.i.move)))!;
    if (!trashed) await settled(w.u, run("restore_node", w.i.home));
    return value;
  };

  it("its permanent delete: 이사 is in the Archive without a parent, whichever came first", async () => {
    await both("former-hard", onHome(true), (w) => run("hard_delete_node", w.i.home), "hard_delete_node", async ({ w, value }, e) => {
      applied([e.undo, e.other]);
      expect(await w.row("home")).toBeUndefined();
      expect(await w.row("move")).toMatchObject({ parent_id: null, level: 0, x: 0, y: 0, deleted_at: null, archived_at: value.nodes[0].archived_at });
    });
  }, 60_000);

  it("its move: 이사 is under it, on the level that follows", async () => {
    await both("former-move", onHome(false), (w) => run("update_node", w.i.home, JSON.stringify({ parent_id: null, x: 9, y: 7 })), "update_node", async ({ w, value }, e) => {
      applied([e.undo, e.other]);
      expect(await w.row("home")).toMatchObject({ parent_id: null, level: 0 });
      expect(await w.row("move")).toMatchObject({ parent_id: w.i.home, level: 1, archived_at: value.nodes[0].archived_at });
    });
  }, 60_000);
});

describe("against the other writes", () => {
  it("a create inside 이사: refused after the Undo, taken along before it", async () => {
    const id = randomUUID();
    await both("create", fromTrash, (w) => run("create_bit", id, JSON.stringify({ title: "n", icon: "Home", parent_id: w.i.move, x: 7, y: 7 })), "create_bit", async ({ undoFirst, w, value }, e) => {
      expect(e.undo.status).toBe("applied");
      if (undoFirst) expect(e.other).toMatchObject({ status: "rejected", rejection: { code: "parent_inactive" } });
      else expect((await w.owner.query("select deleted_at::float8 as d from app.bits where id = $1", [id])).rows).toEqual([{ d: at(value) }]);
    });
  }, 60_000);

  it("a create beside it in 집안일, which keeps 집안일", async () => {
    await both("beside", fromTrash, (w) => run("create_bit", randomUUID(), JSON.stringify({ title: "n", icon: "Home", parent_id: w.i.home, x: 7, y: 7 })), "create_bit", async ({ undoFirst, w, value }, e) => {
      if (undoFirst) expect(e.other).toMatchObject({ status: "rejected", rejection: { code: "parent_inactive" } });
      expect((await w.row("home")).deleted_at).toBe(undoFirst ? at(value) : null);
      expect((await w.row("move")).deleted_at).toBe(at(value));
    });
  }, 60_000);

  it("a move of 이사 to another project: it goes back from where it is, and 집안일 with it", async () => {
    await both("move", fromTrash, (w) => run("update_node", w.i.move, JSON.stringify({ parent_id: w.i.other, x: 7, y: 7 })), "update_node", async ({ w, value }, e) => {
      applied([e.undo, e.other]);
      expect(await w.row("move")).toMatchObject({ parent_id: w.i.other, x: 7, y: 7, deleted_at: at(value) });
      expect((await w.row("quote")).deleted_at).toBe(at(value));
      expect((await w.row("home")).deleted_at).toBe(at(value));
    });
  }, 60_000);

  it("a move of another project into 집안일, which keeps it", async () => {
    await both("into", fromTrash, (w) => run("update_node", w.i.other, JSON.stringify({ parent_id: w.i.home, x: 7, y: 7 })), "update_node", async ({ undoFirst, w, value }, e) => {
      expect(e.undo.status).toBe("applied");
      if (undoFirst) expect(e.other.status).toBe("rejected");
      expect((await w.row("home")).deleted_at).toBe(undoFirst ? at(value) : null);
    });
  }, 60_000);

  it("set_favorite() of 집안일: refused after the Undo, taken out by it", async () => {
    await both("favorite", fromTrash, (w) => run("set_favorite", w.i.home, 0), "set_favorite", async ({ undoFirst, w }, e) => {
      expect(e.undo.status).toBe("applied");
      expect(e.other.status).toBe(undoFirst ? "rejected" : "applied");
      expect(await w.row("home")).toMatchObject({ favorite_order: null });
    });
  }, 60_000);

  it("set_favorite() that renumbers the Node above: no deadlock", async () => {
    await both("renumber", fromTrash, (w) => run("set_favorite", w.i.other, 0), "set_favorite", async ({ w }, e) => {
      applied([e.undo, e.other]);
      expect(await w.row("top")).toMatchObject({ favorite_order: 1 });
    });
  }, 60_000);

  it("a Stage of the idea: refused after the Undo, its candidate taken away by it", async () => {
    const row = new Map<string, string>();
    await both("stage", async (w) => {
      const inbox = randomUUID();
      await insertInbox(w, inbox);
      await w.owner.query("update app.bits set parent_id = $2, x = 0, y = 0, deleted_at = 5 where id = $1", [w.i.quote, inbox]);
      row.set(w.u.id, randomUUID());
      await insertRow(w.owner, "scratch_breakdowns", scratchBreakdownToRow({ ...baseEntities.scratchBreakdown, id: row.get(w.u.id)!, scratchBitId: w.i.quote, order: 0, version: 1, consumedAt: null }, w.u.id));
      return undoOf(await settled(w.u, run("restore_bit", w.i.quote)))!;
    }, (w) => run("stage_candidate", randomUUID(), w.i.quote, row.get(w.u.id), 1, "bit"), "stage_candidate", async ({ undoFirst, w }, e) => {
      expect(e.undo.status).toBe("applied");
      expect(e.other.status === "applied").toBe(!undoFirst);
      expect(await w.row("quote")).toMatchObject({ deleted_at: 5 });
      expect((await w.owner.query("select 1 from app.staged_candidates where user_id = $1", [w.u.id])).rowCount).toBe(0);
      expect((await w.owner.query("select version from app.scratch_breakdowns where user_id = $1", [w.u.id])).rows).toEqual([{ version: undoFirst ? 1 : 3 }]);
    });
  }, 60_000);

  it.each([["from Trash", fromTrash, "deleted_at"], ["from the Archive", fromArchive, "archived_at"]] as const)("restore_account(), %s: the later one sees the earlier one", async (label, start, column) => {
    await both(`account-${column}`, start, (w) => restoreOf(w.u), "restore_account", async ({ undoFirst, w, value }, e) => {
      expect(e.undo.status).toBe("applied");
      if (undoFirst) expect(e.other).toMatchObject({ status: "rejected", rejection: { code: "account_changed" } });
      else expect(e.other.status).toBe("applied");
      for (const n of ["home", "move"] as const) expect((await w.row(n))[column], n).toBe(value.nodes[0][column]);
    });
  }, 90_000);
});

describe("internal.lock_undo()", () => {
  const lock = (w: World, nodes: string[], bit: string | null, former: string | null) => (db: Client) =>
    db.query("select internal.lock_undo($1, $2::uuid[], $3::uuid, $4::uuid)", [w.u.id, nodes, bit, former]);

  it("holds the tree of each Node named with those above, the former parent with those above, and the Bits; for a task its project too", async () => {
    await inWorld("urr-l1", {}, async (w) => {
      const db = await asWriter(w.u);
      try {
        await lock(w, [w.i.home], null, w.i.other)(db);
        for (const n of ["top", "home", "move", "other"] as const) expect(await free(w.i[n]), n).toBe(false);
        for (const n of ["dishes", "quote"] as const) expect(await free(w.i[n], "bits"), n).toBe(false);
        await db.query("rollback");
      } finally { await end(db); }
      const second = await asWriter(w.u);
      try {
        await lock(w, [], w.i.quote, null)(second);
        for (const n of ["top", "home", "move"] as const) expect(await free(w.i[n]), n).toBe(false);
        expect(await free(w.i.other)).toBe(true);
        expect(await free(w.i.quote, "bits")).toBe(false);
        expect(await free(w.i.dishes, "bits")).toBe(true);
      } finally { await end(second); }
    });
  }, 60_000);

  // `early` has the lowest id, so the first try locks it before it waits for 집안일. A third session waits for it by then.
  it("a call that waits already for a row of the first try gets it", async () => {
    await inWorld("urr-l2", {}, async (w) => {
      const early = "00000000-0000-4000-8000-" + randomUUID().slice(24);
      await w.owner.query("insert into app.nodes select (jsonb_populate_record(n, jsonb_build_object('id', $2::text, 'x', 9, 'y', 7))).* from app.nodes n where id = $1", [w.i.move, early]);
      await w.owner.query("update app.bits set parent_id = $2 where id = $1", [w.i.quote, early]);
      const [first, second, third, watcher] = [await connect(), await asWriter(w.u), await connect(), await connect()];
      try {
        await first.query("begin");
        await first.query("select 1 from app.nodes where id = $1 for update", [w.i.home]);
        await first.query("update app.bits set parent_id = $2 where id = $1", [w.i.quote, w.i.other]);
        const pending = lock(w, [], w.i.quote, null)(second);
        await waitForLockWait(watcher, "lock_undo");
        await third.query("begin");
        const got = third.query("select 'third' from app.nodes where id = $1 for update", [early]);
        await waitForLockWait(watcher, "'third'");
        await first.query("commit");
        await pending;
        expect((await got).rowCount).toBe(1);
      } finally {
        await end(first, second, third);
        await watcher.end();
      }
    });
  }, 60_000);

  it("a task that moves meanwhile: the locks of the new project are held, those of the old one are free", async () => {
    await inWorld("urr-l3", {}, async (w) => {
      const [first, second, watcher] = [await connect(), await asWriter(w.u), await connect()];
      try {
        await first.query("begin");
        await first.query("select 1 from app.nodes where id = $1 for update", [w.i.move]);
        await first.query("update app.bits set parent_id = $2 where id = $1", [w.i.quote, w.i.other]);
        const pending = lock(w, [], w.i.quote, null)(second);
        await waitForLockWait(watcher, "lock_undo");
        await first.query("commit");
        await pending;
        expect(await free(w.i.other)).toBe(false);
        for (const n of ["top", "home", "move"] as const) expect(await free(w.i[n]), n).toBe(true);
      } finally {
        await end(first, second);
        await watcher.end();
      }
    });
  }, 60_000);

  it("a project made inside meanwhile is held too", async () => {
    await inWorld("urr-l4", {}, async (w) => {
      const made = randomUUID();
      const [first, second, watcher] = [await connect(), await asWriter(w.u), await connect()];
      try {
        await first.query("begin");
        await first.query("select 1 from app.nodes where id = $1 for update", [w.i.home]);
        await first.query("insert into app.nodes select (jsonb_populate_record(n, jsonb_build_object('id', $2::text, 'x', 9, 'y', 7))).* from app.nodes n where id = $1", [w.i.move, made]);
        const pending = lock(w, [w.i.home], null, null)(second);
        await waitForLockWait(watcher, "lock_undo");
        await first.query("commit");
        await pending;
        expect(await free(made)).toBe(false);
      } finally {
        await end(first, second);
        await watcher.end();
      }
    });
  }, 60_000);
});

async function insertInbox(w: World, id: string) {
  await w.owner.query(
    `insert into app.nodes (id, user_id, title, color, icon, mtime, created_at, level, x, y, system_role, hidden_from_grid)
     values ($1, $2, 'inbox', 'hsl(210, 80%, 55%)', 'folder', 1, 1, 0, 0, 0, 'inbox', true)`, [id, w.u.id]);
}
/** The value of the one restore of this tree, made up again from the rows. */
async function valueNow(w: World): Promise<RestoreValue> {
  const entry = async (n: "home" | "move" | "quote") => {
    const r = await w.row(n);
    return { id: r.id as string, parent_id: r.parent_id as string | null, x: r.x as number, y: r.y as number, deleted_at: (await w.row("dishes")).deleted_at as number, archived_at: null };
  };
  return { state: "trash", id: w.i.move, nodes: [await entry("home"), await entry("move")], bits: [await entry("quote")] };
}
