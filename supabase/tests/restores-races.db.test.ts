import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { describe, expect, it } from "vitest";
import { connect } from "./helpers/db";
import { openSession, race, waitForLockWait, type Envelope } from "./helpers/lifecycle";
import { asWriter, bothOrders, DAY, end, free, inWorld, restoreOf, run, settled, type Side, type World } from "./helpers/races";

// Task 320 under concurrency (SCHEMA Locks): the restores against what they meet on one tree, in both orders,
// on committed data. The pairs that other suites hold are named in the ledger; an unarchive of 이사 against the
// permanent deletes and the cleanup is in archive-stays-races.db.test.ts.

const HOME = { parent_id: null, level: 0, deleted_at: null, archived_at: null };
const changed = { status: "rejected", rejection: { code: "account_changed" } };
const applied = (e: Envelope[]) => expect(e.map((x) => x.status)).toEqual(["applied", "applied"]);

describe("an unarchive of 이사", () => {
  it("against a trash of 집안일: it goes along with it, or goes to Home", async () => {
    // 이사 comes back inside the live 집안일, which is then trashed with it.
    await inWorld("rr-ut-1", { archived: true }, async ({ u, i, row }) => {
      applied(await race(u, run("unarchive_node", i.move), run("soft_delete_node", i.home), "soft_delete_node"));
      expect(await row("move")).toMatchObject({ parent_id: i.home, archived_at: null, version: 3 });
      expect((await row("move")).deleted_at).not.toBeNull();
    });
    await inWorld("rr-ut-2", { archived: true }, async ({ u, i, row }) => {
      applied(await race(u, run("soft_delete_node", i.home), run("unarchive_node", i.move), "unarchive_node"));
      expect(await row("move")).toMatchObject({ ...HOME, version: 2 });
      expect((await row("home")).deleted_at).not.toBeNull();
    });
  }, 60_000);

  it("against an archive of 집안일: it is archived with it again, or goes to Home", async () => {
    await inWorld("rr-ux-1", { archived: true }, async ({ u, i, row }) => {
      applied(await race(u, run("unarchive_node", i.move), run("archive_node", i.home), "archive_node"));
      expect(await row("move")).toMatchObject({ parent_id: i.home, deleted_at: null, version: 3 });
      expect((await row("move")).archived_at).toBe((await row("home")).archived_at);
    });
    await inWorld("rr-ux-2", { archived: true }, async ({ u, i, row }) => {
      applied(await race(u, run("archive_node", i.home), run("unarchive_node", i.move), "unarchive_node"));
      expect(await row("move")).toMatchObject({ ...HOME, version: 2 });
      expect((await row("home")).archived_at).not.toBeNull();
    });
  }, 60_000);

  it("against a restore of 집안일: 이사 is on Home, or back inside it", async () => {
    await inWorld("rr-ur-1", { archived: true, trashed: true }, async ({ u, i, row }) => {
      applied(await race(u, run("unarchive_node", i.move), run("restore_node", i.home), "restore_node"));
      expect(await row("move")).toMatchObject({ ...HOME, version: 2 });
      expect(await row("home")).toMatchObject({ deleted_at: null, version: 2 });
    });
    await inWorld("rr-ur-2", { archived: true, trashed: true }, async ({ u, i, row }) => {
      applied(await race(u, run("restore_node", i.home), run("unarchive_node", i.move), "unarchive_node"));
      expect(await row("move")).toMatchObject({ parent_id: i.home, level: 2, deleted_at: null, archived_at: null, version: 2 });
    });
  }, 60_000);

  it("against another unarchive that wants the same cell of Home: each gets one of its own", async () => {
    for (const moveFirst of [true, false]) {
      await inWorld(`rr-uu-${moveFirst}`, { archived: true, trashed: true }, async ({ u, owner, i, row }) => {
        await owner.query("update app.nodes set archived_at = 5, x = 0, y = 0 where id = $1", [i.other]);
        const both = [run("unarchive_node", i.move), run("unarchive_node", i.other)];
        const [first, second] = moveFirst ? both : [both[1], both[0]];
        applied(await race(u, first, second, "unarchive_node"));
        const cells = [await row("move"), await row("other")].map((r) => `${r.x},${r.y}`);
        expect(cells).toEqual(moveFirst ? ["0,0", "1,0"] : ["1,0", "0,0"]);
      });
    }
  }, 60_000);

  it("against a create on Home in the cell that it takes", async () => {
    const create = (db: Client) => run("create_node", randomUUID(), JSON.stringify({ title: "n", color: "hsl(1, 50%, 50%)", icon: "Home", parent_id: null, x: 0, y: 0 }))(db);
    await inWorld("rr-uc-1", { archived: true, trashed: true }, async ({ u, i, row }) => {
      const [a, b] = await race(u, run("unarchive_node", i.move), create, "create_node");
      expect(a.status).toBe("applied");
      expect(b).toMatchObject({ status: "rejected", rejection: { code: "cell_taken" } });
      expect(await row("move")).toMatchObject({ ...HOME, x: 0, y: 0 });
    });
    await inWorld("rr-uc-2", { archived: true, trashed: true }, async ({ u, i, row }) => {
      applied(await race(u, create, run("unarchive_node", i.move), "unarchive_node"));
      expect(await row("move")).toMatchObject({ ...HOME, x: 1, y: 0 });
    });
  }, 60_000);

  it("against set_favorite, which renumbers the Node above: no deadlock", async () => {
    for (const favoriteFirst of [true, false]) {
      await inWorld(`rr-uf-${favoriteFirst}`, { archived: true, trashed: true }, async ({ u, i, row }) => {
        const pair = [run("set_favorite", i.other, 0), run("unarchive_node", i.move)];
        applied(favoriteFirst ? await race(u, pair[0], pair[1], "unarchive_node") : await race(u, pair[1], pair[0], "set_favorite"));
        expect(await row("move")).toMatchObject({ ...HOME, version: 2 });
        expect(await row("top")).toMatchObject({ favorite_order: 1, version: 2 });
      });
    }
  }, 60_000);

  it("against restore_account: the later one sees the earlier one", async () => {
    await inWorld("rr-ua-1", { archived: true, trashed: true }, async ({ u, i, row }) => {
      const [a, b] = await race(u, run("unarchive_node", i.move), await restoreOf(u), "restore_account");
      expect(a.status).toBe("applied");
      expect(b).toMatchObject(changed);
      expect(await row("move")).toMatchObject(HOME);
    });
    await inWorld("rr-ua-2", { archived: true, trashed: true }, async ({ u, i, row }) => {
      applied(await race(u, await restoreOf(u), run("unarchive_node", i.move), "unarchive_node"));
      expect(await row("move")).toMatchObject(HOME);
    });
  }, 60_000);
});

describe("a restore from Trash", () => {
  // 이사 went to Trash today, 집안일 35 days ago.
  const both = "update app.nodes set deleted_at = $2 where id = $1";
  it("of 이사 against the cleanup that takes it out from under 집안일", async () => {
    await inWorld("rr-tc-1", { archived: true, trashed: true }, async ({ u, owner, i, row }) => {
      await owner.query(both, [i.move, Date.now() - DAY]);
      applied(await race(u, run("restore_node", i.move), run("cleanup_expired_trash"), "cleanup_expired_trash"));
      expect(await row("home")).toBeUndefined();
      expect(await row("move")).toMatchObject({ parent_id: null, level: 0, deleted_at: null, version: 3 });
      expect((await row("move")).archived_at).not.toBeNull();
    });
    await inWorld("rr-tc-2", { archived: true, trashed: true }, async ({ u, owner, i, row }) => {
      await owner.query(both, [i.move, Date.now() - DAY]);
      applied(await race(u, run("cleanup_expired_trash"), run("restore_node", i.move), "restore_node"));
      expect(await row("move")).toMatchObject({ parent_id: null, level: 0, deleted_at: null, version: 3 });
      expect((await row("move")).archived_at).not.toBeNull();
    });
  }, 60_000);

  it("against an archive of its project: back live and archived with it, or straight to the Archive", async () => {
    await inWorld("rr-ta-1", {}, async ({ u, owner, i, row }) => {
      await owner.query("update app.bits set deleted_at = 5 where id = $1", [i.quote]);
      applied(await race(u, run("restore_bit", i.quote), run("archive_node", i.move), "archive_node"));
      expect(await row("quote")).toMatchObject({ deleted_at: null, version: 3 });
      expect((await row("quote")).archived_at).toBe((await row("move")).archived_at);
    });
    await inWorld("rr-ta-2", {}, async ({ u, owner, i, row }) => {
      await owner.query("update app.bits set deleted_at = 5 where id = $1", [i.quote]);
      applied(await race(u, run("archive_node", i.move), run("restore_bit", i.quote), "restore_bit"));
      expect(await row("quote")).toMatchObject({ deleted_at: null, version: 3 });
      expect((await row("quote")).archived_at).toBe((await row("move")).archived_at);
    });
  }, 60_000);

  it("against restore_account: the later one sees the earlier one", async () => {
    await inWorld("rr-tr-1", { trashed: true }, async ({ u, i, row }) => {
      const [a, b] = await race(u, run("restore_bit", i.dishes), await restoreOf(u), "restore_account");
      expect(a.status).toBe("applied");
      expect(b).toMatchObject(changed);
      expect(await row("home")).toMatchObject({ deleted_at: null });
    });
    await inWorld("rr-tr-2", { trashed: true }, async ({ u, i, row }) => {
      applied(await race(u, await restoreOf(u), run("restore_bit", i.dishes), "restore_bit"));
      expect(await row("home")).toMatchObject({ deleted_at: null });
      expect(await row("dishes")).toMatchObject({ deleted_at: null });
    });
  }, 60_000);
});

// Task 336: the Undo of the archive of 이사, whose project was archived after it. Alone it brings both back.
describe("the Undo of an archive", () => {
  const start = async (w: World) => {
    await settled(w.u, run("archive_node", w.i.move));
    await w.owner.query("update app.nodes set archived_at = archived_at - $2::bigint where id = $1", [w.i.move, DAY]);
    await w.owner.query("update app.bits set archived_at = archived_at - $2::bigint where parent_id = $1", [w.i.move, DAY]);
    await settled(w.u, run("archive_node", w.i.home));
    return Number((await w.row("move")).archived_at);
  };
  const inTrash = async (w: World) => {
    const at = await start(w);
    await settled(w.u, run("soft_delete_node", w.i.home));
    const old = Date.now() - 35 * DAY;
    await w.owner.query("update app.nodes set deleted_at = $2 where id = $1", [w.i.home, old]);
    await w.owner.query("update app.bits set deleted_at = $2 where parent_id = $1", [w.i.home, old]);
    return at;
  };
  const undoOf = (at: number, w: World) => run("undo_archive_node", w.i.move, at);
  const pair = (label: string, from: typeof start, other: Parameters<typeof bothOrders>[3], waiting: string, check: (side: Side<number>, e: { undo: Envelope; other: Envelope }) => Promise<void>) =>
    bothOrders(`rr-a${label}`, from, ["undo_archive_node", undoOf], other, waiting, check);
  const live = async (w: World, names: readonly ("home" | "move" | "dishes" | "quote")[]) => {
    for (const n of names) expect(await w.row(n), n).toMatchObject({ deleted_at: null, archived_at: null });
  };
  const ALL = ["home", "move", "dishes", "quote"] as const;

  it("against a trash of 집안일: 이사 goes along with it, or to Home", async () => {
    await pair("t", start, (w) => run("soft_delete_node", w.i.home), "soft_delete_node", async ({ undoFirst, w }, e) => {
      applied([e.undo, e.other]);
      expect((await w.row("home")).deleted_at).not.toBeNull();
      expect(e.undo.result).toMatchObject({ went_home: undoFirst ? null : w.i.move });
      if (undoFirst) expect((await w.row("move")).deleted_at).toBe((await w.row("home")).deleted_at);
      else expect(await w.row("move")).toMatchObject(HOME);
    });
  }, 60_000);

  it("against a trash of 이사 itself: it goes to Trash live, or is refused there", async () => {
    await pair("s", start, (w) => run("soft_delete_node", w.i.move), "soft_delete_node", async ({ undoFirst, w }, e) => {
      expect(e.other.status).toBe("applied");
      if (undoFirst) expect(await w.row("move")).toMatchObject({ parent_id: w.i.home, archived_at: null });
      else expect(e.undo).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
      expect((await w.row("move")).deleted_at).not.toBeNull();
      expect((await w.row("home")).archived_at === null).toBe(undoFirst);
    });
  }, 60_000);

  it("against an archive of 집안일: both are archived together, or both come back", async () => {
    const alone = async (w: World) => {
      const at = await start(w);
      await settled(w.u, run("unarchive_node", w.i.home));
      return at;
    };
    await pair("x", alone, (w) => run("archive_node", w.i.home), "archive_node", async ({ undoFirst, w }, e) => {
      applied([e.undo, e.other]);
      if (undoFirst) for (const n of ALL) expect((await w.row(n)).archived_at, n).toBe((await w.row("home")).archived_at);
      else await live(w, ALL);
      expect((await w.row("home")).archived_at === null).toBe(!undoFirst);
    });
  }, 60_000);

  it("against a restore of 집안일 from Trash: 이사 is on Home, or back inside it", async () => {
    await pair("r", inTrash, (w) => run("restore_node", w.i.home), "restore_node", async ({ undoFirst, w }, e) => {
      applied([e.undo, e.other]);
      if (undoFirst) expect(await w.row("move")).toMatchObject(HOME);
      else await live(w, ALL);
      expect(await w.row("move")).toMatchObject({ parent_id: undoFirst ? null : w.i.home });
    });
  }, 60_000);

  it("against an unarchive of 집안일: both are back, each row written once", async () => {
    await pair("u", start, (w) => run("unarchive_node", w.i.home), "unarchive_node", async ({ w }, e) => {
      applied([e.undo, e.other]);
      await live(w, ALL);
      for (const n of ALL) expect(await w.row(n), n).toMatchObject({ version: 3 });
    });
  }, 60_000);

  it("against the Undo of the archive of 집안일, and the same Undo in two tabs", async () => {
    for (const name of ["home", "move"] as const) {
      await pair(`o-${name}`, start, async (w) => run("undo_archive_node", w.i[name], (await w.row(name)).archived_at), "undo_archive_node", async ({ w }, e) => {
        applied([e.undo, e.other]);
        await live(w, ALL);
        for (const n of ALL) expect(await w.row(n), n).toMatchObject({ version: 3 });
      });
    }
  }, 60_000);

  // The other Undos of Phases 69 and 72 on one tree: 집안일 was restored, or sent to Trash, and that is undone too.
  it("against the Undo of a restore of 집안일: the later one decides, or 이사 is on Home", async () => {
    for (const from of ["archive", "trash"] as const) {
      let value: unknown;
      const restored = async (w: World) => {
        const at = await (from === "archive" ? start : inTrash)(w);
        value = (await settled(w.u, run(from === "archive" ? "unarchive_node" : "restore_node", w.i.home))).result;
        return at;
      };
      await pair(`e-${from}`, restored, () => run("undo_restore", (value as { undo: unknown }).undo), "undo_restore", async ({ undoFirst, w }, e) => {
        applied([e.undo, e.other]);
        const [home, move] = [await w.row("home"), await w.row("move")];
        if (from === "archive") {
          // The later one decides: the Undo of the restore takes both, that of the archive brings both.
          for (const r of [home, move]) expect(r.archived_at === null).toBe(!undoFirst);
        } else {
          // 집안일 had gone back to the Archive. Live by then, it is not as the restore left it, and stays.
          expect(home.deleted_at === null).toBe(undoFirst);
          if (undoFirst) await live(w, ALL);
          else expect(move).toMatchObject(HOME);
        }
      });
    }
  }, 60_000);

  it("against the Undo of a move of 집안일 to Trash: both are back, or 이사 went to Home before", async () => {
    await pair("v", inTrash, async (w) => run("undo_trash_node", w.i.home, (await w.row("home")).deleted_at), "undo_trash_node", async ({ undoFirst, w }, e) => {
      applied([e.undo, e.other]);
      await live(w, undoFirst ? ["move", "quote"] : ALL);
      expect(await w.row("home")).toMatchObject({ deleted_at: null });
      expect((await w.row("move")).parent_id).toBe(undoFirst ? null : w.i.home);
    });
  }, 60_000);

  it.each([["hard_delete_node", "h"], ["cleanup_expired_trash", "c"]])("against %s of 집안일: 이사 is on Home", async (fn, label) => {
    await pair(label, inTrash, (w) => (fn === "hard_delete_node" ? run(fn, w.i.home) : run(fn)), fn, async ({ undoFirst, w }, e) => {
      applied([e.undo, e.other]);
      expect(await w.row("home")).toBeUndefined();
      expect(await w.row("move")).toMatchObject(HOME);
      await live(w, ["quote"]);
      // Later it was there already: the delete had put it on Home.
      expect(e.undo.result).toMatchObject({ went_home: undoFirst ? w.i.move : null });
    });
  }, 60_000);

  const create = (parent: string, x: number, y: number) => run("create_node", randomUUID(), JSON.stringify({ title: "n", color: "hsl(1, 50%, 50%)", icon: "Home", parent_id: parent, x, y }));
  it("against a create in the cell of 이사, and in another cell of 집안일", async () => {
    const onlyMove = async (w: World) => {
      const at = await start(w);
      await settled(w.u, run("unarchive_node", w.i.home));
      return at;
    };
    for (const own of [true, false]) {
      await pair(`n-${own}`, onlyMove, async (w) => {
        const r = await w.row("move");
        return own ? create(w.i.home, r.x as number, r.y as number) : create(w.i.home, 11, 7);
      }, "create_node", async ({ undoFirst, w }, e) => {
        expect(e.undo.status).toBe("applied");
        await live(w, ALL);
        if (own && undoFirst) expect(e.other).toMatchObject({ status: "rejected", rejection: { code: "cell_taken" } });
        else expect(e.other.status).toBe("applied");
        expect([(await w.row("move")).x, (await w.row("move")).y]).toEqual(own && !undoFirst ? [0, 0] : [4, 1]);
      });
      // 집안일 still in the Archive: the create comes in once it is back, and is refused before.
      await pair(`m-${own}`, start, async (w) => {
        const r = await w.row("move");
        return own ? create(w.i.home, r.x as number, r.y as number) : create(w.i.home, 11, 7);
      }, "create_node", async ({ undoFirst, w }, e) => {
        expect(e.undo.status).toBe("applied");
        await live(w, ALL);
        if (undoFirst && !own) expect(e.other.status).toBe("applied");
        else expect(e.other).toMatchObject({ status: "rejected", rejection: { code: undoFirst ? "cell_taken" : "parent_inactive" } });
      });
    }
  }, 120_000);

  it("against set_favorite, which renumbers the Node above: no deadlock", async () => {
    await pair("f", start, (w) => run("set_favorite", w.i.other, 0), "set_favorite", async ({ w }, e) => {
      applied([e.undo, e.other]);
      await live(w, ALL);
      expect(await w.row("top")).toMatchObject({ favorite_order: 1 });
    });
  }, 60_000);

  it("against restore_account: the later one sees the earlier one", async () => {
    await pair("a", start, (w) => restoreOf(w.u), "restore_account", async ({ undoFirst, w }, e) => {
      expect(e.undo.status).toBe("applied");
      if (undoFirst) expect(e.other).toMatchObject(changed);
      else expect(e.other.status).toBe("applied");
      await live(w, ALL);
    });
  }, 60_000);

  // A race with something in 집안일 itself does not show this: 집안일 is above 이사, so its row is held either way.
  it("holds the whole tree of the topmost project that comes back; a restore of 이사 alone does not", async () => {
    for (const through of [true, false]) {
      await inWorld(`rr-al-${through}`, {}, async (w) => {
        await start(w);
        const db = await asWriter(w.u);
        try {
          await db.query("select internal.lock_restore($1, $2, false, p_through => $3)", [w.u.id, w.i.move, through]);
          for (const n of ["top", "home", "move"] as const) expect(await free(w.i[n]), n).toBe(false);
          expect(await free(w.i.quote, "bits")).toBe(false);
          expect(await free(w.i.dishes, "bits")).toBe(!through);
        } finally {
          await end(db);
        }
      });
    }
  }, 60_000);

  it("takes the Grid of a project beside 이사 too, and nothing of a live project above", async () => {
    await inWorld("rr-ag", {}, async (w) => {
      const shed = randomUUID();
      await w.owner.query("insert into app.nodes select (jsonb_populate_record(n, jsonb_build_object('id', $2::text, 'x', 9, 'y', 7))).* from app.nodes n where id = $1", [w.i.move, shed]);
      const at = await start(w);
      const db = await openSession(w.u);
      try {
        expect((await run("undo_archive_node", w.i.move, at)(db)).status).toBe("applied");
        const { rows } = await w.owner.query("select pg_try_advisory_xact_lock(hashtextextended('grid:' || $1::text || ':' || $2::text, 0)) as got", [w.u.id, shed]);
        expect(rows).toEqual([{ got: false }]);
      } finally {
        await end(db);
      }
      await settled(w.u, run("unarchive_node", w.i.home));
      const writer = await asWriter(w.u);
      try {
        await writer.query("select internal.lock_restore($1, $2, false, p_through => true)", [w.u.id, w.i.move]);
        expect(await free(w.i.move)).toBe(false);
        expect(await free(w.i.dishes, "bits")).toBe(true);
      } finally {
        await end(writer);
      }
    });
  }, 60_000);

  it("집안일 is archived while the Undo of 이사 waits: it goes on with the locks of 집안일", async () => {
    await inWorld("rr-as", {}, async (w) => {
      await start(w);
      await settled(w.u, run("unarchive_node", w.i.home));
      const [first, second, watcher] = [await openSession(w.u), await asWriter(w.u), await connect()];
      try {
        await run("archive_node", w.i.home)(first);
        const pending = second.query("select internal.lock_restore($1, $2, false, p_through => true)", [w.u.id, w.i.move]);
        await waitForLockWait(watcher, "lock_restore");
        await first.query("commit");
        await pending;
        expect(await free(w.i.dishes, "bits")).toBe(false);
      } finally {
        await end(first, second);
        await watcher.end();
      }
    });
  }, 60_000);
});

// The first locks go before the next try: what only the first try needed is free while the call is still open.
describe("a try that does not settle lets its locks go", () => {
  it("internal.lock_restore(): 집안일 comes back while the restore of 이사 waits for it", async () => {
    await inWorld("rr-l1", { trashed: true }, async ({ u, owner, i }) => {
      await owner.query("update app.nodes set deleted_at = 5 where id = $1", [i.move]);
      const [first, second, watcher] = [await connect(), await asWriter(u), await connect()];
      try {
        await first.query("begin");
        await first.query("update app.nodes set deleted_at = null where id = $1", [i.home]);
        const pending = second.query("select internal.lock_restore($1, $2, true)", [u.id, i.move]);
        await waitForLockWait(watcher, "lock_restore");
        await first.query("commit");
        await pending;
        for (const name of ["top", "home", "move"] as const) expect(await free(i[name]), name).toBe(false);
        expect(await free(i.quote, "bits")).toBe(false);
        // The first try went from 집안일 down.
        expect(await free(i.dishes, "bits")).toBe(true);
      } finally {
        await end(first, second);
        await watcher.end();
      }
    });
  }, 60_000);

  // `early` has the lowest id, so the first try locks it before it waits for `held`. A third session waits for
  // `early` by then; it must get it when that try is given up, not at the end of the whole call.
  const passesOn = async (label: string, above: "home" | "move", before: (w: World) => Promise<unknown>, change: (db: Client, w: World) => Promise<unknown>, call: (db: Client, w: World) => Promise<unknown>, waiting: string) =>
    inWorld(label, {}, async (w) => {
      const { u, owner, i } = w;
      await before(w);
      const early = "00000000-0000-4000-8000-" + randomUUID().slice(24);
      await owner.query("insert into app.nodes select (jsonb_populate_record(n, jsonb_build_object('id', $2::text, 'parent_id', n.id, 'level', n.level + 1, 'favorite_order', null, 'x', 9, 'y', 7))).* from app.nodes n where id = $1", [i[above], early]);
      const [first, second, third, watcher] = [await connect(), await asWriter(u), await connect(), await connect()];
      try {
        await first.query("begin");
        await first.query("select 1 from app.nodes where id = $1 for update", [i[above]]);
        await change(first, w);
        const pending = call(second, w);
        await waitForLockWait(watcher, waiting);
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

  it("internal.lock_restore(): a call that waits already for a row of the first try gets it", async () => {
    await passesOn("rr-l3", "home",
      ({ owner, i }) => owner.query("update app.nodes set deleted_at = 5 where id = any ($1)", [[i.home, i.move]]),
      (db, { i }) => db.query("update app.nodes set deleted_at = null where id = $1", [i.home]),
      (db, { u, i }) => db.query("select internal.lock_restore($1, $2, true)", [u.id, i.move]), "lock_restore");
  }, 60_000);

  it("internal.lock_restore() for a task that moves meanwhile: the same", async () => {
    await passesOn("rr-l4", "move",
      ({ owner, i }) => owner.query("update app.nodes set parent_id = null, level = 0, x = 9 where id = $1", [i.move]),
      (db, { i }) => db.query("update app.bits set parent_id = $2 where id = $1", [i.quote, i.other]),
      (db, { u, i }) => db.query("select internal.lock_restore($1, null, true, $2)", [u.id, i.quote]), "lock_restore");
  }, 60_000);

  it.each([["restore_bit", "deleted_at"], ["unarchive_bit", "archived_at"]])("%s(): its task is moved to another project meanwhile", async (fn, column) => {
    await inWorld(`rr-l2-${fn}`, {}, async ({ u, owner, i }) => {
      await owner.query(`update app.bits set ${column} = 5 where id = $1`, [i.quote]);
      const [first, second, watcher] = [await connect(), await openSession(u), await connect()];
      try {
        await first.query("begin");
        await first.query("select 1 from app.nodes where id = $1 for update", [i.move]);
        await first.query("update app.bits set parent_id = $2 where id = $1", [i.quote, i.other]);
        const pending = run(fn, i.quote)(second);
        await waitForLockWait(watcher, fn);
        await first.query("commit");
        expect(await pending).toMatchObject({ status: "applied", changes: { bits: { upserted: [{ id: i.quote, parent_id: i.other, [column]: null }] } } });
        expect(await free(i.other)).toBe(false);
        for (const name of ["top", "home", "move"] as const) expect(await free(i[name]), name).toBe(true);
      } finally {
        await end(first, second);
        await watcher.end();
      }
    });
  }, 60_000);
});
