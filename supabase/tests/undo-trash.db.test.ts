import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { beforeAll, describe, expect, it } from "vitest";
import { withActor } from "./helpers/db";
import { account, addNode, authed, call, grow, race, sql, stored, type Plan, type Row } from "./helpers/lifecycle";
import { inWorld, restoreOf, run } from "./helpers/races";
import { LEVEL1, LEVEL2, MINUTE, now, scene, still, written, type Scene } from "./helpers/scene";
import { createTestUser, type TestUser } from "./helpers/users";

// Task 320: undo_trash_node(), the Undo of a project's move to Trash (SCHEMA Hook 5, "The Undo of a move").
// `home` is 집안일, `move` is 이사 inside it, `top` is 살림 above. The moves of a scene are some seconds apart:
// every call of one transaction shares its time, so the stored times move back instead, and a move is named
// by the time that the row has when the Undo is pressed.

let user: TestUser;
let stranger: TestUser;

beforeAll(async () => {
  user = await createTestUser("ut");
  stranger = await createTestUser("ut-other");
});

const inScene = <const P extends Plan>(plan: P, test: (s: Scene<P>) => Promise<void>) => scene(user, plan, test);
const LIVE = { deleted_at: null, archived_at: null };
const up = (r: Row, n = 1) => Number(r.version) + n;
const sent = async <P extends Plan>(s: Scene<P>, name: P[number][0]) => (await s.row(name)).deleted_at;
const snapshot = async (db: Client) => (await db.query("select to_jsonb(n) as r from app.nodes n union all select to_jsonb(b) from app.bits b order by 1")).rows;
const fill = (s: Pick<Scene<Plan>, "db" | "owner">, parent: string | null, level: number) =>
  s.owner(() => s.db.query(
    `insert into app.nodes (id, user_id, title, color, icon, mtime, created_at, level, x, y, parent_id)
     select gen_random_uuid(), $1, 'f', 'hsl(210, 80%, 55%)', 'folder', 1, 1, $3, g % 18, g / 18, $2 from generate_series(0, 161) g`,
    [user.id, parent, level]));

describe("a whole move", () => {
  it("brings back what restore_node() brings back, row by row, with a project above in Trash too", async () => {
    const after: Record<string, Row>[] = [];
    for (const undo of [true, false]) {
      await inScene(LEVEL2, async (s) => {
        await s.go("soft_delete_node", "home");
        await s.wait(MINUTE);
        await s.go("soft_delete_node", "top");
        await s.wait(MINUTE);
        const e = undo ? await s.undo("home", await sent(s, "home")) : await s.go("restore_node", "home");
        expect(e.status).toBe("applied");
        expect(written(e)).toEqual(["dishes", "home", "move", "quote", "top"]);
        const t = await now(s.db);
        after.push(Object.fromEntries(Object.entries(await s.rows()).map(([name, r]) => [name, { ...r, id: name, parent_id: null, mtime: r.mtime === t }])));
      });
    }
    expect(after[0]).toEqual(after[1]);
  });
});

describe("what is left of a move, the project back already", () => {
  it("이사 undone first, then 집안일: everything is back, each row written once, and the parent gets its mtime", async () => {
    await inScene([...LEVEL1, ["shed", "home"], ["tool", "shed", "bit"]], async (s) => {
      await s.go("soft_delete_node", "move");
      await s.wait(3000);
      await s.go("soft_delete_node", "home");
      const movedAt = await sent(s, "home");
      await s.undo("move", await sent(s, "move"));
      expect(await s.row("home")).toMatchObject(LIVE);
      expect((await s.row("dishes")).deleted_at).toBe(movedAt);
      const before = await s.rows();
      const e = await s.undo("home", movedAt);
      expect(e).toMatchObject({ status: "applied", result: { id: s.i.home } });
      expect(written(e)).toEqual(["dishes", "home", "shed", "tool"]);
      const after = await s.rows();
      for (const n of ["dishes", "shed", "tool"] as const) expect(after[n], n).toEqual({ ...still(before[n]), deleted_at: null, version: up(before[n]) });
      expect(after.home).toEqual({ ...before.home, mtime: await now(s.db) });
      for (const n of ["move", "quote", "room", "paint"] as const) expect(after[n], n).toEqual(still(before[n]));
    });
  });

  it("a task undone first, deep inside: what is left at every depth comes back", async () => {
    await inScene([...LEVEL1, ["wall", "room", "bit"]], async (s) => {
      await s.go("soft_delete_node", "home");
      const movedAt = await sent(s, "home");
      await s.go("restore_bit", "paint");
      expect(written(await s.undo("home", movedAt))).toEqual(["dishes", "home", "move", "quote", "room", "wall"]);
      for (const r of Object.values(await s.rows())) expect(r).toMatchObject(LIVE);
    });
  });

  // Whichever toast is pressed first, the same is back in the end.
  it.each([
    ["the project's own first", ["home", "room", "move"]],
    ["the project's own last", ["room", "move", "home"]],
    ["the project's own second", ["move", "home", "room"]],
  ] as const)("three moves within 5 seconds, %s", async (_label, presses) => {
    await inScene(LEVEL1, async (s) => {
      await s.go("soft_delete_node", "room");
      await s.wait(2000);
      await s.go("soft_delete_node", "move");
      await s.wait(3000);
      await s.go("soft_delete_node", "home");
      const at = { room: await sent(s, "room"), move: await sent(s, "move"), home: await sent(s, "home") };
      const first = presses[0];
      if (first === "home") {
        await s.undo("home", at.home);
        for (const r of Object.values(await s.rows())) expect(r).toMatchObject(LIVE);
      }
      for (const name of presses) expect((await s.undo(name, at[name])).status).toBe("applied");
      for (const r of Object.values(await s.rows())) expect(r).toMatchObject({ ...LIVE, version: 3 });
    });
  });

  it.each([[5000, true], [5001, false]])("what was sent by itself %i ms before the project comes back: %s", async (ms, back) => {
    for (const homeLive of [false, true]) {
      await inScene([...LEVEL1, ["extra", "home", "bit"]], async (s) => {
        await s.go("soft_delete_node", "move");
        await s.wait(ms);
        await s.go("soft_delete_node", "home");
        const movedAt = await sent(s, "home");
        if (homeLive) await s.go("restore_bit", "extra");
        await s.undo("home", movedAt);
        expect((await s.row("dishes")).deleted_at).toBeNull();
        for (const n of ["move", "quote", "room", "paint"] as const) expect((await s.row(n)).deleted_at === null, `${n}, 집안일 live before: ${homeLive}`).toBe(back);
      });
    }
  });

  it("back in the Archive when the project was archived meanwhile: no cell, on a full Grid too", async () => {
    await inScene(LEVEL1, async (s) => {
      await s.go("soft_delete_node", "home");
      const movedAt = await sent(s, "home");
      await s.go("restore_bit", "quote");
      await s.go("archive_node", "home");
      await fill(s, s.i.home, 1);
      const before = await s.row("dishes");
      expect((await s.undo("home", movedAt)).status).toBe("applied");
      expect(await s.row("dishes")).toEqual({ ...still(before), deleted_at: null, version: up(before) });
      expect((await s.row("dishes")).archived_at).not.toBeNull();
    });
  });
});

describe("a later move holds", () => {
  it("the project sent to Trash again: applied, nothing written, its row in `changes`", async () => {
    await inScene(LEVEL1, async (s) => {
      await s.go("soft_delete_node", "home");
      await s.wait(MINUTE);
      const first = await sent(s, "home");
      await s.go("restore_bit", "quote");
      await s.go("soft_delete_node", "home");
      const before = await s.rows();
      const e = await s.undo("home", first);
      expect(e).toMatchObject({ status: "applied", result: { id: s.i.home } });
      expect(e.changes).toEqual({ nodes: { upserted: [still(before.home)], deleted: [] } });
      const after = await s.rows();
      for (const n of Object.keys(after) as (keyof typeof after)[]) expect(after[n], n).toEqual(still(before[n]));
    });
  });

  it("something inside sent again: it stays with what it holds, the rest comes back", async () => {
    await inScene(LEVEL1, async (s) => {
      await s.go("soft_delete_node", "home");
      await s.wait(MINUTE);
      const first = await sent(s, "home");
      await s.go("restore_bit", "quote");
      await s.go("soft_delete_node", "move");
      expect(written(await s.undo("home", first))).toEqual(["dishes", "home"]);
      const after = await s.rows();
      for (const n of ["move", "quote", "room", "paint"] as const) expect(after[n].deleted_at, n).not.toBeNull();
    });
  });
});

describe("all of it or nothing", () => {
  it("grid_full with the project live: an item for another Grid that has room stays too", async () => {
    await inScene(LEVEL1, async (s) => {
      await s.go("soft_delete_node", "home");
      const movedAt = await sent(s, "home");
      await s.go("restore_bit", "paint");
      await fill(s, s.i.home, 1);
      await s.owner(() => sql(s.db, "update app.nodes set mtime = 1; update app.bits set mtime = 1"));
      const before = await snapshot(s.db);
      const e = await s.undo("home", movedAt);
      expect(e).toMatchObject({ status: "rejected", rejection: { code: "grid_full" } });
      expect(await snapshot(s.db)).toEqual(before);
    });
  });
});

describe("cross-account and change set", () => {
  it("leaves another account's rows untouched and sees nothing of them", async () => {
    await withActor(authed(user), async (db, owner) => {
      const trees = await owner(async () => {
        const made = [];
        for (const u of [user, stranger]) {
          await account(db, u.id);
          const i = await grow(db, u.id, LEVEL1);
          await sql(db, "update app.bits set deleted_at = 100000 where id = any ($1)", [[i.dishes, i.quote]]);
          made.push(i);
        }
        return made;
      });
      const theirs = () => owner(async () => (await db.query("select to_jsonb(n) as r from app.nodes n where user_id = $1 union all select to_jsonb(b) from app.bits b where user_id = $1 order by 1", [stranger.id])).rows);
      const before = await theirs();
      expect(await call(db, "undo_trash_node", [trees[1].home, 100000])).toMatchObject({ status: "rejected", rejection: { code: "not_found" }, changes: {} });
      expect((await call(db, "undo_trash_node", [trees[0].home, 100000])).status).toBe("applied");
      expect(await stored(db, "bits", trees[0].quote)).toMatchObject(LIVE);
      expect(await theirs()).toEqual(before);
    });
  });

  it("before + changes equals after for a whole move, what is left of one, no-ops and rejections", async () => {
    await inScene(LEVEL1, async (s) => {
      await s.go("soft_delete_node", "home");
      const movedAt = await sent(s, "home");
      await s.go("restore_bit", "quote");
      await s.undo("home", movedAt);
      const before = await s.rows();
      const again = await s.undo("home", movedAt);
      expect(again.changes).toEqual({ nodes: { upserted: [still(before.home)], deleted: [] } });
      for (const none of [null, "-1", "-9223372036854775808"]) {
        expect(await s.undo("home", none)).toMatchObject({ status: "rejected", rejection: { code: "invalid_input" } });
      }
      await s.go("soft_delete_node", "home");
      await s.undo("home", await sent(s, "home"));
      for (const r of Object.values(await s.rows())) expect(r).toMatchObject(LIVE);
    });
  });

  it("refuses a built-in Node, whatever lies in it, and an unknown one; account_missing without an account", async () => {
    await withActor(authed(user), async (db, owner) => {
      await owner(() => account(db, user.id));
      const inbox = await owner(() => addNode(db, user.id, { systemRole: "inbox", x: 8, y: 8 }));
      await owner(() => db.query("insert into app.bits (id, user_id, title, icon, mtime, created_at, parent_id, x, y, deleted_at) values (gen_random_uuid(), $1, 's', 'Box', 1, 1, $2, 0, 0, 100000)", [user.id, inbox]));
      const before = await snapshot(db);
      expect(await call(db, "undo_trash_node", [inbox, 100000])).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
      expect(await snapshot(db)).toEqual(before);
      expect(await call(db, "undo_trash_node", [randomUUID(), 1])).toMatchObject({ rejection: { code: "not_found" } });
    });
    await withActor(authed(user), async (db) => {
      expect(await call(db, "undo_trash_node", [randomUUID(), 1])).toMatchObject({ rejection: { code: "account_missing" } });
    });
  });
});

// `home` went to Trash 35 days ago with `dishes`; `move` and `quote` are live inside where the pair needs them so.
describe("concurrency", () => {
  const applied = (e: { status: string }[]) => expect(e.map((x) => x.status)).toEqual(["applied", "applied"]);
  const both = async (label: string, other: (i: Record<string, string>) => (db: Client) => ReturnType<typeof call>, waiting: string, check: (row: (n: "home" | "dishes" | "move" | "quote") => Promise<Row>, undoFirst: boolean) => Promise<void>) => {
    for (const undoFirst of [true, false]) {
      await inWorld(`ut-${label}-${undoFirst}`, { trashed: true }, async ({ u, owner, i, row }) => {
        await owner.query("update app.nodes set deleted_at = (select deleted_at from app.nodes where id = $1) where id = $2", [i.home, i.move]);
        await owner.query("update app.bits set deleted_at = (select deleted_at from app.nodes where id = $1) where id = $2", [i.home, i.quote]);
        const undo = run("undo_trash_node", i.home, (await row("home")).deleted_at);
        applied(undoFirst ? await race(u, undo, other(i), waiting) : await race(u, other(i), undo, "undo_trash_node"));
        await check(row, undoFirst);
      });
    }
  };

  it("against the Undo of a task inside: everything is back, each row written once", async () => {
    await both("task", (i) => run("restore_bit", i.quote), "restore_bit", async (row) => {
      for (const n of ["home", "dishes", "move", "quote"] as const) expect(await row(n), n).toMatchObject({ deleted_at: null, version: 2 });
    });
  }, 60_000);

  it("against a new move of the project to Trash: the later one of the two holds", async () => {
    await both("again", (i) => run("soft_delete_node", i.home), "soft_delete_node", async (row, undoFirst) => {
      // Second, the new move finds everything back and sends it; first, it finds the project in Trash already.
      for (const n of ["home", "dishes", "move", "quote"] as const) {
        const at = (await row(n)).deleted_at;
        if (undoFirst) expect(at, n).not.toBeNull();
        else expect(at, n).toBeNull();
      }
    });
  }, 60_000);

  it("against restore_account: the later one sees the earlier one", async () => {
    for (const undoFirst of [true, false]) {
      await inWorld(`ut-account-${undoFirst}`, { trashed: true }, async ({ u, i, row }) => {
        const undo = run("undo_trash_node", i.home, (await row("home")).deleted_at);
        const [a, b] = undoFirst ? await race(u, undo, await restoreOf(u), "restore_account") : await race(u, await restoreOf(u), undo, "undo_trash_node");
        expect(a.status).toBe("applied");
        if (undoFirst) expect(b).toMatchObject({ status: "rejected", rejection: { code: "account_changed" } });
        else expect(b.status).toBe("applied");
        expect(await row("home")).toMatchObject({ deleted_at: null });
        expect(await row("dishes")).toMatchObject({ deleted_at: null });
      });
    }
  }, 60_000);

  it("against a permanent delete of the project, and against set_favorite: no deadlock", async () => {
    for (const undoFirst of [true, false]) {
      await inWorld(`ut-hard-${undoFirst}`, { trashed: true }, async ({ u, i, row }) => {
        const undo = run("undo_trash_node", i.home, (await row("home")).deleted_at);
        const [a, b] = undoFirst ? await race(u, undo, run("hard_delete_node", i.home), "hard_delete_node") : await race(u, run("hard_delete_node", i.home), undo, "undo_trash_node");
        expect(a.status).toBe("applied");
        expect(b).toMatchObject({ status: "rejected", rejection: { code: undoFirst ? "invalid_target" : "not_found" } });
        expect((await row("home")) === undefined).toBe(!undoFirst);
      });
      await inWorld(`ut-fav-${undoFirst}`, { trashed: true }, async ({ u, i, row }) => {
        const pair = [run("undo_trash_node", i.home, (await row("home")).deleted_at), run("set_favorite", i.other, 0)];
        applied(undoFirst ? await race(u, pair[0], pair[1], "set_favorite") : await race(u, pair[1], pair[0], "undo_trash_node"));
        expect(await row("home")).toMatchObject({ deleted_at: null });
      });
    }
  }, 60_000);
});
