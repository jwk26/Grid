import type { Client } from "pg";
import { beforeAll, describe, expect, it } from "vitest";
import { findCreateCell } from "@/lib/utils/create-placement";
import { withActor } from "./helpers/db";
import { account, addNode, authed, call, grow, sql, stored, type Plan, type Row } from "./helpers/lifecycle";
import { LEVEL1, LEVEL2, MINUTE, now, scene, still, written, type Scene } from "./helpers/scene";
import { createTestUser, signedInClient, type TestUser } from "./helpers/users";

// Task 320: what a restore brings back, and where it lands (SCHEMA Hooks 5 and 11, Cell picking). `home` is
// 집안일, `move` is 이사 inside it, `quote` its task 이사 업체 비교; `top` is 살림, above both. Every step goes
// through the change-set match. The made-up trees that hold the same rules are in archive-stays.db.test.ts.

let user: TestUser;
let stranger: TestUser;

beforeAll(async () => {
  user = await createTestUser("rs");
  stranger = await createTestUser("rs-other");
});

const inScene = <const P extends Plan>(plan: P, test: (s: Scene<P>) => Promise<void>) => scene(user, plan, test);
const up = (r: Row, n = 1) => Number(r.version) + n;
const LIVE = { deleted_at: null, archived_at: null };
type Cell = { x: number; y: number };
const at = (r: Row) => [r.x, r.y];

// Fills a Grid but for the free cells.
async function fill(db: Client, owner: Scene<Plan>["owner"], parent: string | null, level: number, free: Cell[] = []) {
  await owner(() => db.query(
    `insert into app.nodes (id, user_id, title, color, icon, mtime, created_at, level, x, y, parent_id)
     select gen_random_uuid(), $1, 'f', 'hsl(210, 80%, 55%)', 'folder', 1, 1, $3, g % 18, g / 18, $2 from generate_series(0, 161) g
      where g <> all ($4::int[])`,
    [user.id, parent, level, free.map((c) => c.y * 18 + c.x)],
  ));
}
const snapshot = async (db: Client) => (await db.query("select to_jsonb(n) as r from app.nodes n union all select to_jsonb(b) from app.bits b order by 1")).rows;

describe("from Trash: the item and what is above it, not the siblings", () => {
  const DEEP = [["top", null], ["shelf", "top", "bit"], ["home", "top"], ["dishes", "home", "bit"], ["shed", "top"], ["move", "home"], ["quote", "move", "bit"], ["box", "move", "bit"]] as const satisfies Plan;
  it.each([
    ["restore_node", "top", ["box", "dishes", "home", "move", "quote", "shed", "shelf", "top"]],
    ["restore_node", "home", ["box", "dishes", "home", "move", "quote", "top"]],
    ["restore_node", "move", ["box", "home", "move", "quote", "top"]],
    ["restore_bit", "shelf", ["shelf", "top"]],
    ["restore_bit", "dishes", ["dishes", "home", "top"]],
    ["restore_bit", "quote", ["home", "move", "quote", "top"]],
  ] as const)("%s of %s, everything in Trash", async (fn, name, back) => {
    await inScene(DEEP, async ({ go, wait, rows, db }) => {
      await go("soft_delete_node", "top");
      await wait(MINUTE);
      const before = await rows();
      const e = await go(fn, name);
      expect(e.status).toBe("applied");
      expect(written(e)).toEqual([...back]);
      const after = await rows();
      const t = await now(db);
      for (const [title, row] of Object.entries(after)) {
        const was = before[title as keyof typeof before];
        const mtime = row.mtime;
        if ((back as readonly string[]).includes(title)) expect(row, title).toEqual({ ...was, deleted_at: null, version: up(was), mtime });
        else expect(row, title).toEqual(still(was));
        // The parent of each one that was brought back by itself.
        const parents = { top: [], home: ["top"], move: ["home", "top"], shelf: ["top"], dishes: ["home", "top"], quote: ["move", "home", "top"] }[name] as string[];
        expect(mtime, `${title} mtime`).toBe(parents.includes(title) ? t : 1);
      }
      // What stayed can be restored by itself.
      for (const [title, row] of Object.entries(after)) {
        if (row.deleted_at === null) continue;
        expect((await go("level" in row ? "restore_node" : "restore_bit", title as keyof typeof after)).status, title).toBe("applied");
        expect(await rows().then((r) => r[title as keyof typeof r])).toMatchObject(LIVE);
      }
    });
  });

  it("one trashed earlier on its own comes back with its parent, which comes alone", async () => {
    await inScene(LEVEL1, async ({ go, wait, rows }) => {
      await go("soft_delete_node", "room");
      await wait(MINUTE);
      await go("soft_delete_node", "home");
      await wait(MINUTE);
      expect(written(await go("restore_node", "room"))).toEqual(["home", "move", "paint", "room"]);
      const after = await rows();
      for (const name of ["dishes", "quote"] as const) expect(after[name].deleted_at, name).not.toBeNull();
    });
  });

  it("a project brings what is inside it within 5 seconds, and not what lies below one that stays", async () => {
    await inScene(LEVEL1, async ({ go, wait, rows, owner, db, i }) => {
      await go("soft_delete_node", "move");
      await wait(5001);
      await go("soft_delete_node", "home");
      // By hand: a project and a task below 이사 with the time of 집안일.
      await owner(() => sql(db, "update app.nodes set deleted_at = (select deleted_at from app.nodes where id = $1) where id = $3; update app.bits set deleted_at = (select deleted_at from app.nodes where id = $1) where id = $2", [i.home, i.paint, i.room]));
      await wait(MINUTE);
      expect(written(await go("restore_node", "home"))).toEqual(["dishes", "home"]);
      const after = await rows();
      for (const n of ["room", "paint"] as const) expect(after[n].deleted_at, n).not.toBeNull();
    });
  });

  it("Undo right after a move to Trash brings everything back, with 이사 in the Archive inside", async () => {
    await inScene(LEVEL1, async ({ go, wait, rows }) => {
      await go("archive_node", "move");
      await wait(MINUTE);
      const before = await rows();
      const sent = written(await go("soft_delete_node", "home"));
      expect(written(await go("restore_node", "home"))).toEqual(sent);
      const after = await rows();
      for (const name of ["home", "dishes"] as const) expect(after[name], name).toEqual({ ...still(before[name]), version: up(before[name], 2) });
      for (const name of ["move", "quote", "room", "paint"] as const) expect(after[name], name).toEqual(still(before[name]));
    });
  });
});

describe("from Trash back to the Archive", () => {
  // What is above the archived project, from the project's own archive on.
  const above = [
    ["live", []],
    ["in Trash", ["soft_delete_node"]],
    ["in the Archive", ["archive_node"]],
    ["in both", ["archive_node", "soft_delete_node"]],
  ] as const;
  it.each(above.flatMap(([label, calls]) => [["restore_bit", "quote", label, calls], ["restore_node", "room", label, calls]] as const))(
    "%s of %s inside 이사 in the Archive, 집안일 %s: only the item, and 이사's mtime",
    async (fn, name, _label, calls) => {
      await inScene(LEVEL1, async ({ go, wait, rows, db }) => {
        await go(fn === "restore_bit" ? "soft_delete_bit" : "soft_delete_node", name);
        await wait(MINUTE);
        await go("archive_node", "move");
        for (const c of calls) {
          await wait(MINUTE);
          await go(c, "home");
        }
        await wait(MINUTE);
        const before = await rows();
        const e = await go(fn, name);
        expect(e.status).toBe("applied");
        expect(written(e)).toEqual(name === "quote" ? ["move", "quote"] : ["move", "paint", "room"]);
        const after = await rows();
        const back = name === "quote" ? ["quote"] : ["room", "paint"];
        for (const n of Object.keys(after) as (keyof typeof after)[]) {
          if (back.includes(n)) expect(after[n], n).toEqual({ ...still(before[n]), deleted_at: null, version: up(before[n]) });
          else expect(after[n], n).toEqual(n === "move" ? { ...before[n], mtime: await now(db) } : still(before[n]));
        }
        // It comes to the Grid with 이사.
        expect((await go("unarchive_node", "move")).status).toBe("applied");
        for (const n of ["move", "quote", "room", "paint"] as const) expect((await rows())[n], n).toMatchObject(LIVE);
      });
    },
  );

  it("이사 and 집안일 both in Trash: 이사 goes back to the Archive with what it holds, 집안일 stays in Trash", async () => {
    await inScene(LEVEL1, async ({ go, wait, rows, db }) => {
      await go("archive_node", "move");
      await wait(MINUTE);
      await go("soft_delete_node", "home");
      await wait(MINUTE);
      await go("soft_delete_node", "move");
      await wait(MINUTE);
      const before = await rows();
      expect(written(await go("restore_node", "move"))).toEqual(["home", "move", "paint", "quote", "room"]);
      const after = await rows();
      for (const n of ["move", "quote", "room", "paint"] as const) expect(after[n], n).toEqual({ ...still(before[n]), deleted_at: null, version: up(before[n]) });
      expect(after.home).toEqual({ ...before.home, mtime: await now(db) });
      expect(after.dishes).toEqual(still(before.dishes));
    });
  });

  it("a project archived together with the outer one, both in Trash: the outer one comes back to the Archive with it, alone", async () => {
    await inScene(LEVEL1, async ({ go, wait, rows }) => {
      await go("archive_node", "home");
      await wait(MINUTE);
      await go("soft_delete_node", "home");
      await wait(MINUTE);
      const before = await rows();
      expect(written(await go("restore_node", "move"))).toEqual(["home", "move", "paint", "quote", "room"]);
      const after = await rows();
      expect(after.home).toMatchObject({ deleted_at: null, archived_at: before.home.archived_at, x: before.home.x });
      expect(after.move).toMatchObject({ deleted_at: null, archived_at: before.move.archived_at });
      expect(after.dishes.deleted_at).not.toBeNull();
    });
  });

  it("a task archived on its own, its project in Trash too: the project comes back live, the task to the Archive", async () => {
    await inScene(LEVEL1, async ({ go, wait, rows }) => {
      await go("archive_bit", "dishes");
      await wait(MINUTE);
      await go("soft_delete_node", "home");
      await wait(MINUTE);
      expect(written(await go("restore_bit", "dishes"))).toEqual(["dishes", "home"]);
      const after = await rows();
      expect(after.home).toMatchObject(LIVE);
      expect(after.dishes.deleted_at).toBeNull();
      expect(after.dishes.archived_at).not.toBeNull();
      expect(after.move.deleted_at).not.toBeNull();
    });
  });

  it("no cell for what goes to the Archive: applied on a full Grid; what comes back live is refused, nothing written", async () => {
    await inScene([...LEVEL1, ["alone", "home", "bit"]], async ({ go, wait, row, db, owner, i }) => {
      await go("archive_node", "move");
      await go("archive_bit", "alone");
      await wait(MINUTE);
      await go("soft_delete_node", "move");
      await go("soft_delete_bit", "alone");
      await go("soft_delete_bit", "dishes");
      await fill(db, owner, i.home, 1);
      for (const [fn, name] of [["restore_node", "move"], ["restore_bit", "alone"]] as const) {
        const cell = at(await row(name));
        expect((await go(fn, name)).status, name).toBe("applied");
        expect(await row(name), name).toMatchObject({ deleted_at: null });
        expect(at(await row(name)), name).toEqual(cell);
      }
      expect(await go("restore_bit", "dishes")).toMatchObject({ status: "rejected", rejection: { code: "grid_full" } });
      expect((await row("dishes")).deleted_at).not.toBeNull();
    });
    // A Node above has no room: nothing at all is written.
    await inScene(LEVEL2, async ({ go, wait, db, owner, i }) => {
      await go("soft_delete_node", "home");
      await wait(MINUTE);
      await fill(db, owner, i.top, 1);
      await owner(() => sql(db, "update app.nodes set mtime = 1; update app.bits set mtime = 1"));
      const before = await snapshot(db);
      expect(await go("restore_bit", "quote")).toMatchObject({ status: "rejected", rejection: { code: "grid_full" } });
      expect(await snapshot(db)).toEqual(before);
    });
  });

  // By hand: no function leaves an item without archived_at under a project in the Archive.
  it("never comes back live inside the Archive: the item is refused, one inside it stays in Trash", async () => {
    await inScene(LEVEL1, async ({ go, wait, rows, db, owner, i }) => {
      await go("archive_node", "home");
      await wait(MINUTE);
      await go("soft_delete_node", "home");
      await owner(() => sql(db, "update app.nodes set archived_at = null where id = $1; update app.bits set archived_at = null where id = $2", [i.room, i.dishes]));
      for (const [fn, name] of [["restore_node", "room"], ["restore_bit", "dishes"]] as const) {
        expect(await go(fn, name)).toMatchObject({ status: "rejected", rejection: { code: "parent_inactive" } });
      }
      expect(written(await go("restore_node", "home"))).toEqual(["home", "move", "quote"]);
      const after = await rows();
      for (const n of ["room", "paint", "dishes"] as const) expect(after[n].deleted_at, n).not.toBeNull();
    });
  });
});

describe("from the Archive: the cell of a project", () => {
  // `one` on Home, archived from its cell; the cells of Home are then set as each case needs.
  const ONE = [["one", null], ["task", "one", "bit"]] as const satisfies Plan;
  it.each([
    ["its own when free, a nearer one to the start free too", { x: 12, y: 5 }, undefined, { x: 12, y: 5 }],
    ["taken, the left half free: its first free cell, not the nearest", { x: 12, y: 5 }, [{ x: 3, y: 2 }, { x: 0, y: 4 }, { x: 13, y: 5 }, { x: 10, y: 0 }], { x: 3, y: 2 }],
    ["taken, the left half full: the first of the right half", { x: 3, y: 5 }, [{ x: 16, y: 1 }, { x: 11, y: 2 }], { x: 16, y: 1 }],
    ["taken, only the last cell free", { x: 3, y: 5 }, [{ x: 17, y: 8 }], { x: 17, y: 8 }],
  ] as const)("%s", async (_label, own, free, expected) => {
    await inScene(ONE, async ({ go, wait, row, db, owner, i }) => {
      await owner(() => sql(db, "update app.nodes set x = $2, y = $3 where id = $1", [i.one, own.x, own.y]));
      await go("archive_node", "one");
      await wait(MINUTE);
      if (free) await fill(db, owner, null, 0, [...free]);
      expect((await go("unarchive_node", "one")).status).toBe("applied");
      expect(await row("one")).toMatchObject({ ...LIVE, ...expected });
    });
  });

  it("no free cell: grid_full, nothing written", async () => {
    await inScene(ONE, async ({ go, wait, db, owner }) => {
      await go("archive_node", "one");
      await wait(MINUTE);
      await fill(db, owner, null, 0);
      await owner(() => sql(db, "update app.nodes set mtime = 1"));
      const before = await snapshot(db);
      expect(await go("unarchive_node", "one")).toMatchObject({ status: "rejected", rejection: { code: "grid_full" } });
      expect(await snapshot(db)).toEqual(before);
    });
  });

  it("a reserved cell counts as taken, its own and the first of the left half", async () => {
    await inScene(ONE, async ({ go, wait, row, db, owner, i }) => {
      await owner(() => sql(db, "update app.nodes set x = 12, y = 5 where id = $1", [i.one]));
      await go("archive_node", "one");
      await wait(MINUTE);
      expect((await go("unarchive_node", "one", [{ x: 12, y: 5 }, { x: 0, y: 0 }])).status).toBe("applied");
      expect(at(await row("one"))).toEqual([1, 0]);
    });
  });

  it("the projects inside, each in its own Grid; a task takes the nearest free cell as before", async () => {
    const plan = [["home", null], ["a", "home"], ["b", "home"], ["task", "home", "bit"], ["deep", "a"]] as const satisfies Plan;
    await inScene(plan, async ({ go, wait, rows, db, owner, i }) => {
      await owner(() => sql(db, "update app.nodes set x = 12, y = 5 where id = $1; update app.nodes set x = 14, y = 7 where id = $2; update app.bits set x = 14, y = 5 where id = $3", [i.a, i.deep, i.task]));
      await go("archive_node", "home");
      await wait(MINUTE);
      // Two of the three cells are reserved; `b` keeps its own.
      expect((await go("unarchive_node", "home", [{ x: 12, y: 5 }, { x: 14, y: 5 }])).status).toBe("applied");
      const after = await rows();
      expect(at(after.a)).toEqual([0, 0]);
      expect(at(after.deep)).toEqual([14, 7]);
      expect(at(after.b)).toEqual([3, 1]);
      expect(at(after.task)).toEqual([14, 4]);
    });
  });

  it("two archived items with one cell: projects before tasks, by row then column", async () => {
    const plan = [["home", null], ["second", "home"], ["first", "home"], ["task", "home", "bit"]] as const satisfies Plan;
    await inScene(plan, async ({ go, wait, rows, db, owner, i }) => {
      await go("archive_node", "home");
      await wait(MINUTE);
      // By hand: `task` on the cell that `second` falls back to, `second` on the cell of `first`.
      await owner(() => sql(db, "update app.nodes set x = 11, y = 3 where id = any ($1); update app.bits set x = 0, y = 0 where id = $2", [[i.first, i.second], i.task]));
      await go("unarchive_node", "home");
      const after = await rows();
      expect([at(after.first), at(after.second)]).toContainEqual([11, 3]);
      expect([at(after.first), at(after.second)]).toContainEqual([0, 0]);
      expect(at(after.task)).toEqual([1, 0]);
    });
  });

  // Archived at 0, 4 and 8 seconds: `room` is outside the 5 seconds of 집안일 and comes out by its own time,
  // while `late`, a task on the same cell, is within them. The project is placed first all the same.
  it("projects before tasks also when the project comes back by a time of its own", async () => {
    await inScene([...LEVEL1, ["late", "move", "bit"]], async ({ go, wait, rows, db, owner, i }) => {
      await owner(() => sql(db, "update app.nodes set x = 12, y = 5 where id = $1; update app.bits set x = 12, y = 5 where id = $2", [i.room, i.late]));
      await go("archive_node", "room");
      await wait(4000);
      await go("archive_node", "move");
      await wait(4000);
      await go("archive_node", "home");
      await wait(MINUTE);
      await go("unarchive_node", "room");
      const after = await rows();
      for (const n of ["room", "late", "move", "home"] as const) expect(after[n], n).toMatchObject(LIVE);
      expect(at(after.room)).toEqual([12, 5]);
      expect(at(after.late)).toEqual([12, 4]);
    });
  });

  it("tasks by row then column: the upper one keeps its own cell, which the lower one would have taken", async () => {
    const plan = [["home", null], ["one", "home", "bit"], ["two", "home", "bit"]] as const satisfies Plan;
    await inScene(plan, async ({ go, wait, rows, db, owner, i }) => {
      // The lower task has the lower id, so that an order by id shows.
      const [lower, upper] = i.one < i.two ? (["one", "two"] as const) : (["two", "one"] as const);
      await owner(() => sql(db, "update app.bits set x = 10, y = 3 where id = $1; update app.bits set x = 10, y = 2 where id = $2", [i[lower], i[upper]]));
      await go("archive_node", "home");
      await wait(MINUTE);
      await go("unarchive_node", "home", [{ x: 10, y: 3 }]);
      const after = await rows();
      expect(at(after[upper])).toEqual([10, 2]);
      expect(at(after[lower])).toEqual([11, 3]);
    });
  });

  it("agrees with create-placement.ts on 120 made-up Grids", async () => {
    let state = 320;
    const random = () => ((state = (state * 1_103_515_245 + 12_345) % 2_147_483_648) / 2_147_483_648);
    await withActor(authed(user), async (db, owner) => {
      const parent = await owner(async () => {
        await account(db, user.id);
        return addNode(db, user.id, { x: 0, y: 0 });
      });
      const seen = { own: 0, left: 0, right: 0, none: 0 };
      await owner(async () => {
        for (let grid = 0; grid < 120; grid += 1) {
          await db.query("delete from app.bits where parent_id = $1", [parent]);
          // Dense enough that the left half is often full.
          const left = [0.5, 0.97, 1, 1][grid % 4];
          const right = [0.5, 0.5, 0.95, 1][grid % 4];
          const taken = Array.from({ length: 162 }, (_, c) => c).filter((c) => random() < (c % 18 < 9 ? left : right));
          await db.query(
            `insert into app.bits (id, user_id, title, icon, mtime, created_at, parent_id, x, y)
             select gen_random_uuid(), $1, 'f', 'Box', 1, 1, $2, c % 18, c / 18 from unnest($3::int[]) c`, [user.id, parent, taken]);
          const reserved = Array.from({ length: Math.floor(random() * 4) }, () => ({ x: Math.floor(random() * 18), y: Math.floor(random() * 9) }));
          const own = random() < 0.7 ? { x: Math.floor(random() * 18), y: Math.floor(random() * 9) } : null;
          const occupied = new Set([...taken.map((c) => `${c % 18},${Math.floor(c / 18)}`), ...reserved.map((c) => `${c.x},${c.y}`)]);
          const want = own && !occupied.has(`${own.x},${own.y}`) ? own : findCreateCell(occupied, "node");
          const { rows } = await db.query("select x, y from internal.pick_node_cell($1, $2, $3::jsonb, $4, $5)", [user.id, parent, JSON.stringify(reserved), own?.x ?? null, own?.y ?? null]);
          expect(rows, `grid ${grid}`).toEqual(want ? [want] : []);
          if (!want) seen.none += 1;
          else if (want === own) seen.own += 1;
          else if (want.x < 9) seen.left += 1;
          else seen.right += 1;
        }
      });
      for (const [what, n] of Object.entries(seen)) expect(n, `${what} (${JSON.stringify(seen)})`).toBeGreaterThan(4);
    });
  });
});

describe("to Home, alone", () => {
  const states = [
    ["in Trash", ["soft_delete_node"]],
    ["in the Archive", ["archive_node"]],
    ["in both", ["archive_node", "soft_delete_node"]],
  ] as const;

  it.each(states)("이사 on level 1, 집안일 %s: the first cell of the left half, the levels below right, 집안일 untouched and restored later without it", async (_label, calls) => {
    await inScene(LEVEL1, async ({ go, wait, rows, db, owner, i }) => {
      await owner(() => sql(db, "update app.nodes set deadline = 99, deadline_all_day = true, x = 12, y = 6 where id = $1", [i.move]));
      await go("archive_node", "move");
      for (const c of calls) {
        await wait(MINUTE);
        await go(c, "home");
      }
      await wait(MINUTE);
      const before = await rows();
      const e = await go("unarchive_node", "move");
      expect(e.status).toBe("applied");
      expect(written(e)).toEqual(["move", "paint", "quote", "room"]);
      const after = await rows();
      // Its own cell (12, 6) is free on Home too, and still not taken.
      expect(after.move).toEqual({ ...still(before.move), ...LIVE, parent_id: null, level: 0, x: 0, y: 0, version: up(before.move) });
      expect(after.move.deadline).toBe(99);
      expect(after.room).toEqual({ ...still(before.room), archived_at: null, level: 1, version: up(before.room) });
      for (const n of ["quote", "paint"] as const) expect(after[n], n).toEqual({ ...still(before[n]), archived_at: null, version: up(before[n]) });
      for (const n of ["home", "dishes"] as const) expect(after[n], n).toEqual(still(before[n]));
      // 집안일 comes back later, without 이사.
      if (before.home.deleted_at !== null) await go("restore_node", "home");
      if (before.home.archived_at !== null) await go("unarchive_node", "home");
      const later = await rows();
      expect(later.home).toMatchObject(LIVE);
      expect(later.dishes).toMatchObject(LIVE);
      expect(later.move).toEqual(still(after.move));
    });
  });

  it("집안일 deleted for good: 이사 is on Home's level already and takes the first free cell", async () => {
    await inScene(LEVEL1, async ({ go, wait, rows, db, owner }) => {
      await go("archive_node", "move");
      await wait(MINUTE);
      await go("soft_delete_node", "home");
      await go("hard_delete_node", "home");
      await fill(db, owner, null, 0, [{ x: 5, y: 1 }, { x: 10, y: 0 }]);
      expect((await go("unarchive_node", "move")).status).toBe("applied");
      const after = await rows();
      expect(after.move).toMatchObject({ ...LIVE, parent_id: null, level: 0, x: 5, y: 1 });
      expect(after.room).toMatchObject({ ...LIVE, level: 1 });
    });
  });

  it.each([...states, ["deleted for good", ["soft_delete_node", "hard_delete_node"]]] as const)("from level 2, 집안일 %s", async (_label, calls) => {
    await inScene(LEVEL2, async ({ go, wait, rows }) => {
      await go("archive_node", "move");
      for (const c of calls) {
        await wait(MINUTE);
        await go(c, "home");
      }
      await wait(MINUTE);
      const before = await rows();
      expect(written(await go("unarchive_node", "move"))).toEqual(["move", "quote"]);
      const after = await rows();
      expect(after.move).toMatchObject({ ...LIVE, parent_id: null, level: 0, x: 0, y: 0, version: up(before.move) });
      for (const n of ["top", "home", "dishes"] as const) expect(after[n], n).toEqual(before[n] && still(before[n]));
    });
  });

  it("one archived on its own below it stays in the Archive on its new level", async () => {
    await inScene(LEVEL1, async ({ go, wait, rows }) => {
      await go("archive_node", "room");
      await wait(MINUTE);
      await go("archive_node", "move");
      await wait(MINUTE);
      await go("soft_delete_node", "home");
      const before = await rows();
      expect(written(await go("unarchive_node", "move"))).toEqual(["move", "quote", "room"]);
      const after = await rows();
      expect(after.room).toEqual({ ...still(before.room), level: 1, version: up(before.room) });
      expect(after.paint).toEqual(still(before.paint));
    });
  });

  it("what is in Trash inside 이사 loses its archived_at, gets its level and stays in Trash, its cell kept", async () => {
    await inScene(LEVEL1, async ({ go, wait, rows }) => {
      await go("soft_delete_node", "room");
      await go("soft_delete_bit", "quote");
      await wait(MINUTE);
      await go("archive_node", "move");
      await wait(MINUTE);
      await go("archive_node", "home");
      const before = await rows();
      await go("unarchive_node", "move");
      const after = await rows();
      expect(after.room).toEqual({ ...still(before.room), archived_at: null, level: 1, version: up(before.room) });
      for (const n of ["quote", "paint"] as const) expect(after[n], n).toEqual({ ...still(before[n]), archived_at: null, version: up(before[n]) });
    });
  });

  it("a full Home: grid_full, nothing written", async () => {
    await inScene(LEVEL1, async ({ go, wait, db, owner }) => {
      await go("archive_node", "move");
      await wait(MINUTE);
      await go("soft_delete_node", "home");
      await fill(db, owner, null, 0);
      await owner(() => sql(db, "update app.nodes set mtime = 1; update app.bits set mtime = 1"));
      const before = await snapshot(db);
      expect(await go("unarchive_node", "move")).toMatchObject({ status: "rejected", rejection: { code: "grid_full" } });
      expect(await snapshot(db)).toEqual(before);
    });
  });

  it.each([["with it", false], ["on its own", true]])("a task inside 이사, archived %s, brings 이사 to Home and not 집안일", async (_label, own) => {
    await inScene(LEVEL1, async ({ go, wait, rows, db }) => {
      if (own) {
        await go("archive_bit", "quote");
        await wait(MINUTE);
      }
      await go("archive_node", "move");
      await wait(MINUTE);
      await go("archive_node", "home");
      await wait(MINUTE);
      const before = await rows();
      expect(written(await go("unarchive_bit", "quote"))).toEqual(["move", "paint", "quote", "room"]);
      const after = await rows();
      expect(after.move).toMatchObject({ ...LIVE, parent_id: null, level: 0, mtime: own ? await now(db) : 1 });
      expect(after.quote).toEqual({ ...still(before.quote), archived_at: null, version: up(before.quote) });
      for (const n of ["home", "dishes"] as const) expect(after[n], n).toEqual(still(before[n]));
    });
  });
});

describe("from the Archive: what still comes out together", () => {
  it.each([["unarchive_node", "move"], ["unarchive_bit", "quote"], ["unarchive_node", "room"]] as const)(
    "%s of %s, archived together with 집안일, brings 집안일 and everything out",
    async (fn, name) => {
      await inScene(LEVEL1, async ({ go, wait, rows, i }) => {
        await go("archive_node", "home");
        await wait(MINUTE);
        const before = await rows();
        expect(written(await go(fn, name))).toEqual(["dishes", "home", "move", "paint", "quote", "room"]);
        const after = await rows();
        for (const n of Object.keys(after) as (keyof typeof after)[]) expect(after[n], n).toEqual({ ...still(before[n]), archived_at: null, version: up(before[n]) });
        expect(after.move.parent_id).toBe(i.home);
      });
    },
  );

  it("a task archived on its own directly in 집안일 brings 집안일 out, and 이사 stays in the Archive", async () => {
    await inScene(LEVEL1, async ({ go, wait, rows }) => {
      await go("archive_bit", "dishes");
      await go("archive_node", "move");
      await wait(MINUTE);
      await go("archive_node", "home");
      await wait(MINUTE);
      expect(written(await go("unarchive_bit", "dishes"))).toEqual(["dishes", "home"]);
      expect((await rows()).move.archived_at).not.toBeNull();
    });
  });

  // 0, 4 and 8 seconds: the inner project is not on its own, so the outer one comes too; its window does not
  // reach the task, but the inner project's does.
  it("each project brings the members of its own window, also when it came back with the one above it", async () => {
    await inScene(LEVEL1, async ({ go, wait, rows }) => {
      await go("archive_bit", "quote");
      await wait(4000);
      await go("archive_node", "move");
      await wait(4000);
      await go("archive_node", "home");
      await wait(MINUTE);
      expect(written(await go("unarchive_node", "move"))).toEqual(["dishes", "home", "move", "paint", "quote", "room"]);
      for (const r of Object.values(await rows())) expect(r).toMatchObject(LIVE);
    });
  });
});

describe("refusals", () => {
  it.each([true, false])("unarchive of an item in Trash is invalid_target with its row, nothing written (archived before: %s)", async (archived) => {
    await inScene(LEVEL1, async ({ go, wait, rows, i }) => {
      if (archived) {
        await go("archive_node", "home");
        await wait(MINUTE);
      }
      await go("soft_delete_node", "home");
      const before = await rows();
      for (const [fn, name, table] of [["unarchive_node", "move", "nodes"], ["unarchive_bit", "quote", "bits"], ["unarchive_node", "home", "nodes"]] as const) {
        const e = await go(fn, name);
        expect(e).toMatchObject({ status: "rejected", result: null, rejection: { code: "invalid_target" } });
        expect(e.changes).toEqual({ [table]: { upserted: [still(before[name])], deleted: [] } });
        expect(e.changes[table]?.upserted[0].id).toBe(i[name]);
      }
      const after = await rows();
      for (const n of Object.keys(after) as (keyof typeof after)[]) expect(after[n], n).toEqual(still(before[n]));
    });
  });

  it.each([true, false])("a task archived on its own under a project in Trash is parent_inactive (by hand; the project archived: %s)", async (archived) => {
    await inScene(LEVEL1, async ({ go, wait, rows, db, owner, i }) => {
      if (archived) await go("archive_node", "home");
      else await go("archive_bit", "dishes");
      await wait(MINUTE);
      await go("soft_delete_node", "home");
      await owner(() => sql(db, "update app.bits set deleted_at = null where id = $1", [i.dishes]));
      const before = await rows();
      const e = await go("unarchive_bit", "dishes");
      expect(e).toMatchObject({ status: "rejected", rejection: { code: "parent_inactive" } });
      expect(e.changes).toEqual({ bits: { upserted: [before.dishes], deleted: [] } });
      expect((await rows()).dishes).toEqual(before.dishes);
    });
  });
});

describe("three steps within 5 seconds, in 살림", () => {
  const plan = [...LEVEL2, ["box", "move", "bit"], ["shelf", "top", "bit"]] as const satisfies Plan;
  const three = async ({ go, wait }: Scene<typeof plan>) => {
    await go("soft_delete_bit", "quote");
    await wait(MINUTE);
    await go("archive_node", "move");
    await wait(1000);
    await go("soft_delete_node", "home");
    await wait(1000);
    await go("archive_node", "top");
    await wait(MINUTE);
  };

  it("an unarchive of 살림 leaves 이사 in the Archive and 집안일 in Trash; a task of 이사 trashed before is restored into it", async () => {
    await inScene(plan, async (s) => {
      await three(s);
      const before = await s.rows();
      expect(written(await s.go("unarchive_node", "top"))).toEqual(["dishes", "home", "shelf", "top"]);
      const after = await s.rows();
      expect(after.home).toEqual({ ...still(before.home), archived_at: null, version: up(before.home) });
      for (const n of ["move", "quote", "box"] as const) expect(after[n], n).toEqual(still(before[n]));
      expect(written(await s.go("restore_bit", "quote"))).toEqual(["move", "quote"]);
      expect(await s.row("quote")).toMatchObject({ deleted_at: null, archived_at: before.quote.archived_at });
      expect((await s.row("home")).deleted_at).not.toBeNull();
    });
  });

  // Here 이사 counts as archived together with 집안일: the walk must stop at it all the same, since it is not
  // in Trash.
  it("a task of 이사 restored before 살림 is: 이사 stays in the Archive, 집안일 in Trash", async () => {
    await inScene(plan, async (s) => {
      await three(s);
      const before = await s.rows();
      expect(written(await s.go("restore_bit", "quote"))).toEqual(["move", "quote"]);
      expect(await s.row("home")).toEqual(still(before.home));
      expect(await s.row("top")).toEqual(still(before.top));
    });
  });

  it("이사 restored from the Archive while 살림 is there: to Home, alone", async () => {
    await inScene(plan, async (s) => {
      await three(s);
      const before = await s.rows();
      expect(written(await s.go("unarchive_node", "move"))).toEqual(["box", "move", "quote"]);
      expect(await s.row("move")).toMatchObject({ ...LIVE, parent_id: null, level: 0 });
      for (const n of ["home", "top", "shelf"] as const) expect(await s.row(n), n).toEqual(still(before[n]));
    });
  });
});

it("trashed, then the project above archived and restored: a restore brings the task back live inside it", async () => {
  await inScene(LEVEL2, async ({ go, wait, rows }) => {
    await go("soft_delete_node", "home");
    await wait(MINUTE);
    await go("archive_node", "top");
    await wait(MINUTE);
    await go("unarchive_node", "top");
    await wait(MINUTE);
    expect(written(await go("restore_node", "home"))).toEqual(["dishes", "home", "move", "quote", "top"]);
    for (const r of Object.values(await rows())) expect(r).toMatchObject(LIVE);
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
          await sql(db, "update app.nodes set archived_at = 1000 where id = any ($1); update app.bits set archived_at = 1000 where parent_id = any ($1); update app.nodes set deleted_at = 100000 where id = $2; update app.bits set deleted_at = 100000 where parent_id = $2", [[i.move, i.room], i.home]);
          made.push(i);
        }
        return made;
      });
      const theirs = () => owner(async () => (await db.query("select to_jsonb(n) as r from app.nodes n where user_id = $1 union all select to_jsonb(b) from app.bits b where user_id = $1 order by 1", [stranger.id])).rows);
      const before = await theirs();
      for (const [fn, name] of [["restore_node", "home"], ["restore_bit", "dishes"], ["unarchive_node", "move"], ["unarchive_bit", "quote"]] as const) {
        expect(await call(db, fn, [trees[1][name]]), fn).toMatchObject({ status: "rejected", rejection: { code: "not_found" }, changes: {} });
      }
      for (const [fn, name] of [["unarchive_bit", "quote"], ["restore_bit", "dishes"]] as const) {
        expect((await call(db, fn, [trees[0][name]])).status, fn).toBe("applied");
      }
      expect(await stored(db, "nodes", trees[0].move)).toMatchObject({ ...LIVE, level: 0 });
      expect(await theirs()).toEqual(before);
    });
  });

  it("answers the calls of the deployed code through REST, with their arguments", async () => {
    const u = await createTestUser("rs-rest");
    const client = await signedInClient(u);
    const rpc = async (fn: string, args: Record<string, unknown>) => {
      const { data, error } = await client.rpc(fn, args);
      expect(error, fn).toBeNull();
      return data as { status: string; changes: { nodes?: { upserted: Row[] } }; rejection?: { code: string } };
    };
    await rpc("ensure_account", {});
    const [home, move, task] = [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()];
    const node = { title: "t", color: "hsl(1, 50%, 50%)", icon: "Home" };
    await rpc("create_node", { p_id: home, p_values: { ...node, parent_id: null, x: 17, y: 8 } });
    await rpc("create_node", { p_id: move, p_values: { ...node, parent_id: home, x: 3, y: 8 } });
    await rpc("create_bit", { p_id: task, p_values: { title: "b", icon: "Home", parent_id: move, x: 5, y: 5 } });
    await rpc("archive_node", { p_id: move });
    await rpc("soft_delete_node", { p_id: home });
    expect(await rpc("unarchive_node", { p_id: home })).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
    const back = await rpc("unarchive_bit", { p_id: task });
    expect(back.changes.nodes?.upserted).toMatchObject([{ id: move, parent_id: null, level: 0, archived_at: null }]);
    expect((await rpc("restore_node", { p_id: home })).status).toBe("applied");
    expect((await rpc("soft_delete_bit", { p_id: task })).status).toBe("applied");
    expect((await rpc("restore_bit", { p_id: task })).status).toBe("applied");
    expect((await rpc("archive_node", { p_id: move })).status).toBe("applied");
    expect((await rpc("unarchive_node", { p_id: move })).status).toBe("applied");
  }, 30_000);
});
