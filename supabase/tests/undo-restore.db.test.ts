import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { beforeAll, describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { scratchBreakdownToRow, stagedCandidateToRow } from "@/lib/db/row-mapping";
import { assertChangeSet, type Envelope as ChangeEnvelope } from "./helpers/change-set";
import { insertRow, withActor } from "./helpers/db";
import { account, addBit, addChunk, addNode, authed, call, grow, sql, stored, type Envelope, type Plan, type Row } from "./helpers/lifecycle";
import { aged, DAY, LEVEL1, LEVEL2, MINUTE, now, scene, still, undoOf, written, type RestoreValue, type Scene } from "./helpers/scene";
import { createTestUser, signedInClient, type TestUser } from "./helpers/users";

// Task 335: undo_restore(), the Undo of a restore (SCHEMA Hook 5, "The Undo of a restore"). `home` is 집안일,
// `move` is 이사 inside it, `quote` its task 이사 업체 비교, `top` is 살림 above. The states are made by the real
// functions; wait() lets time go by, and aged() keeps the value that the restore answered in step with it.

let user: TestUser;
let stranger: TestUser;

beforeAll(async () => {
  user = await createTestUser("ur");
  stranger = await createTestUser("ur-other");
});

const inScene = <const P extends Plan>(plan: P, test: (s: Scene<P>) => Promise<void>) => scene(user, plan, test);
const LIVE = { deleted_at: null, archived_at: null };
const up = (r: Row, n = 1) => Number(r.version) + n;
type Any = Pick<Scene<Plan>, "db" | "owner">;
const all = async (db: Client) =>
  (await db.query(`select to_jsonb(n) as r from app.nodes n union all select to_jsonb(b) from app.bits b
    union all select to_jsonb(s) from app.scratch_breakdowns s union all select to_jsonb(c) from app.staged_candidates c`))
    .rows.map((x) => x.r as Row).sort((a, b) => (String(a.id) < String(b.id) ? -1 : 1));
/** The account but for what an Undo does not give back. */
const same = async (db: Client) => (await all(db)).map((r) => ({ ...r, version: 0, mtime: 0, favorite_order: null }));
const waitWith = async (s: { wait: (ms: number) => Promise<void> }, value: RestoreValue, ms = MINUTE) => {
  await s.wait(ms);
  return aged(value, ms);
};
/** A restore that must have written: its value. */
const back = async <P extends Plan>(s: Scene<P>, fn: string, name: P[number][0]): Promise<RestoreValue> => {
  const e = await s.go(fn, name);
  expect(e.status, `${fn} ${name}`).toBe("applied");
  const value = undoOf(e);
  expect(value, `${fn} ${name}`).toBeDefined();
  return value!;
};
const undone = async <P extends Plan>(s: Scene<P>, value: RestoreValue): Promise<Envelope> => {
  const e = await s.undoRestore(value);
  expect(e.status, JSON.stringify(e.rejection)).toBe("applied");
  return e;
};
const taken = (s: Any, parent: string | null, level: number, x: number, y: number) =>
  s.owner(() => addNode(s.db, user.id, { title: "taken", parentId: parent, level, x, y, mtime: 1 }));
/** No item is out of sight or stuck: the shared rules of the phase. */
const sound = async (db: Client) => {
  const rows = new Map((await all(db)).filter((r) => "parent_id" in r).map((r) => [r.id, r]));
  for (const r of rows.values()) {
    const over = r.parent_id === null ? undefined : rows.get(r.parent_id);
    const alone = r.level !== undefined && r.archived_at !== null && (!over || over.archived_at === null || Math.abs(Number(over.archived_at) - Number(r.archived_at)) > 5000);
    if (over?.archived_at != null) expect(r.archived_at, `${r.title} under the archived ${over.title}`).not.toBeNull();
    if (r.deleted_at === null && over?.deleted_at != null) expect(alone, `${r.title} under the trashed ${over.title}`).toBe(true);
    if (r.level === undefined && r.archived_at !== null) expect(over?.archived_at, `${r.title} archived on its own`).not.toBeNull();
  }
};

describe("each way back: the Undo gives the account as it was", () => {
  const plan1 = [...LEVEL1, ["box", "home", "bit"]] as const satisfies Plan;
  type S1 = Scene<typeof plan1>;
  type S2 = Scene<typeof LEVEL2>;
  type Way<S, N> = [label: string, before: (s: S) => Promise<unknown>, fn: string, name: N, above?: N, aboveFn?: string];

  const check = async <P extends Plan>(s: Scene<P>, [, before, fn, name, above, aboveFn]: Way<Scene<P>, P[number][0]>) => {
    await before(s);
    await s.wait(MINUTE);
    // What later restores bring without the two.
    const later = async (what: string, item: P[number][0]) => {
      await s.db.query("savepoint later");
      const e = await s.go(what, item);
      expect(e.status, `${what} ${item}`).toBe("applied");
      const got = { written: written(e), account: await same(s.db) };
      await s.db.query("rollback to savepoint later");
      return got;
    };
    const wants = [await later(fn, name), ...(above ? [await later(aboveFn ?? fn.replace("_bit", "_node"), above)] : [])];
    const was = await same(s.db);
    const value = await back(s, fn, name);
    expect(await same(s.db)).not.toEqual(was);
    const mid = new Map((await all(s.db)).map((r) => [r.id, r]));
    const e = await undone(s, value);
    expect(await same(s.db)).toEqual(was);
    // One version for each row that the Undo wrote, none for a row that got its mtime alone.
    for (const r of await all(s.db)) {
      const m = mid.get(r.id)!;
      const wrote = JSON.stringify({ ...r, version: 0, mtime: 0 }) !== JSON.stringify({ ...m, version: 0, mtime: 0 });
      expect(Number(r.version), String(r.title)).toBe(up(m, wrote ? 1 : 0));
    }
    expect(written(e).length).toBeGreaterThan(0);
    expect([await later(fn, name), ...(above ? [await later(aboveFn ?? fn.replace("_bit", "_node"), above)] : [])]).toEqual(wants);
    // Pressed once more: nothing.
    const once = (await all(s.db)).map((r) => ({ ...r, mtime: 1 }));
    await undone(s, value);
    expect((await all(s.db)).map((r) => ({ ...r, mtime: 1 }))).toEqual(once);
    await sound(s.db);
  };

  const ways1: Way<S1, keyof S1["i"]>[] = [
    ["a project on Home, its own cell", (s) => s.go("soft_delete_node", "home"), "restore_node", "home"],
    ["a project on Home, another cell", async (s) => { await s.go("soft_delete_node", "home"); await taken(s, null, 0, 1, 1); }, "restore_node", "home"],
    ["a project inside, its own cell", (s) => s.go("soft_delete_node", "move"), "restore_node", "move"],
    ["a project inside, another cell", async (s) => { await s.go("soft_delete_node", "move"); await taken(s, s.i.home, 1, 3, 1); }, "restore_node", "move"],
    ["a task, its own cell", (s) => s.go("soft_delete_bit", "quote"), "restore_bit", "quote"],
    ["a task, another cell", async (s) => { await s.go("soft_delete_bit", "quote"); await taken(s, s.i.move, 2, 4, 1); }, "restore_bit", "quote"],
    ["a task with one project above", (s) => s.go("soft_delete_node", "move"), "restore_bit", "quote", "move"],
    ["a task with two projects above", (s) => s.go("soft_delete_node", "home"), "restore_bit", "quote", "home"],
    ["a task three deep", (s) => s.go("soft_delete_node", "home"), "restore_bit", "paint", "home"],
    ["a project with one above, what is in it by a move of its own", async (s) => {
      await s.go("soft_delete_bit", "quote"); await s.wait(DAY); await s.go("soft_delete_node", "move"); await s.wait(DAY); await s.go("soft_delete_node", "home");
    }, "restore_node", "move", "home"],
    ["a project with two above", (s) => s.go("soft_delete_node", "home"), "restore_node", "room", "home"],
    ["the projects above on other cells", async (s) => {
      await s.go("soft_delete_node", "home"); await taken(s, null, 0, 1, 1);
    }, "restore_node", "room", "home"],
    ["the projects above in other columns", async (s) => {
      await s.go("soft_delete_node", "home"); for (const y of [0, 1, 2]) await taken(s, null, 0, 1, y);
    }, "restore_node", "room", "home"],
    ["out of the Archive into its Grid", (s) => s.go("archive_node", "move"), "unarchive_node", "move"],
    ["out of the Archive to another cell", async (s) => { await s.go("archive_node", "move"); await taken(s, s.i.home, 1, 3, 1); }, "unarchive_node", "move"],
    ["out of the Archive, a project inside: the topmost comes too", (s) => s.go("archive_node", "home"), "unarchive_node", "room"],
    ["out of the Archive to Home, the one above in Trash", async (s) => {
      await s.go("archive_node", "move"); await s.wait(MINUTE); await s.go("soft_delete_node", "home");
    }, "unarchive_node", "move", "home", "restore_node"],
    ["out of the Archive to Home, the one above in the Archive", async (s) => {
      await s.go("archive_node", "move"); await s.wait(MINUTE); await s.go("archive_node", "home");
    }, "unarchive_node", "move", "home"],
    ["out of the Archive to Home, one archived on its own inside keeps its place", async (s) => {
      await s.go("archive_node", "room"); await s.wait(MINUTE); await s.go("archive_node", "move"); await s.wait(MINUTE); await s.go("archive_node", "home");
    }, "unarchive_node", "move", "home"],
    ["out of the Archive to Home, the one above deleted for good", async (s) => {
      await s.go("archive_node", "move"); await s.wait(MINUTE); await s.go("soft_delete_node", "home"); await s.go("hard_delete_node", "home");
    }, "unarchive_node", "move"],
    ["out of the Archive with something in Trash inside", async (s) => {
      await s.go("soft_delete_node", "room"); await s.wait(MINUTE); await s.go("soft_delete_bit", "quote"); await s.wait(MINUTE); await s.go("archive_node", "move"); await s.wait(MINUTE); await s.go("archive_node", "home");
    }, "unarchive_node", "move", "home"],
    ["from Trash into the Archive", async (s) => { await s.go("archive_node", "move"); await s.wait(MINUTE); await s.go("soft_delete_node", "move"); }, "restore_node", "move"],
    ["from Trash into the Archive, with one archived on its own that went to Trash with it", async (s) => {
      await s.go("archive_node", "room"); await s.wait(MINUTE); await s.go("archive_node", "move"); await s.wait(MINUTE);
      await s.go("soft_delete_node", "room"); await s.wait(1000); await s.go("soft_delete_node", "move");
    }, "restore_node", "move"],
    ["live, with one archived on its own inside that went to Trash with it", async (s) => {
      await s.go("archive_node", "move"); await s.wait(MINUTE); await s.go("soft_delete_node", "move"); await s.wait(1000); await s.go("soft_delete_node", "home");
    }, "restore_node", "home"],
    ["a task into an archived project", async (s) => { await s.go("soft_delete_bit", "quote"); await s.wait(MINUTE); await s.go("archive_node", "move"); }, "restore_bit", "quote"],
    ["a task into a project that is archived and in Trash", async (s) => { await s.go("archive_node", "move"); await s.wait(MINUTE); await s.go("soft_delete_node", "move"); }, "restore_bit", "quote", "move"],
    ["a project into an archived project", async (s) => { await s.go("soft_delete_node", "room"); await s.wait(MINUTE); await s.go("archive_node", "home"); }, "restore_node", "room"],
    // The review's first finding: the task's project is in the Archive, not in Trash, and has no entry.
    ["a task whose project was archived between the two moves, all within 5 seconds", async (s) => {
      await s.go("soft_delete_bit", "quote"); await s.wait(2000); await s.go("archive_node", "move"); await s.wait(1000); await s.go("soft_delete_node", "home");
    }, "restore_node", "home"],
    ["a project in the same place", async (s) => {
      await s.go("soft_delete_node", "room"); await s.wait(2000); await s.go("archive_node", "move"); await s.wait(1000); await s.go("soft_delete_node", "home");
    }, "restore_node", "home"],
  ];
  it.each(ways1.map((w) => [w[0], w] as const))("%s", async (_label, way) => {
    await inScene(plan1, (s) => check(s, way));
  });

  const ways2: Way<S2, keyof S2["i"]>[] = [
    ["level 2: a task with three projects above", (s) => s.go("soft_delete_node", "top"), "restore_bit", "quote", "top"],
    ["level 2: only as far up as needed", async (s) => {
      await s.go("archive_node", "move"); await s.wait(MINUTE); await s.go("soft_delete_node", "move"); await s.wait(MINUTE); await s.go("soft_delete_node", "home");
    }, "restore_bit", "quote", "home"],
    ["level 2: to Home and back under its project", async (s) => {
      await s.go("archive_node", "move"); await s.wait(MINUTE); await s.go("soft_delete_node", "top");
    }, "unarchive_node", "move", "top", "restore_node"],
    ["level 1 with what is below it: to Home and back", async (s) => {
      await s.go("archive_node", "home"); await s.wait(MINUTE); await s.go("archive_node", "top");
    }, "unarchive_node", "home", "top"],
  ];
  it.each(ways2.map((w) => [w[0], w] as const))("%s", async (_label, way) => {
    await inScene(LEVEL2, (s) => check(s, way));
  });

  it("tells how each row stood, the topmost Node named for the Archive, and has no key when nothing is written", async () => {
    await inScene(LEVEL1, async (s) => {
      await s.go("soft_delete_node", "home");
      await s.wait(MINUTE);
      const before = await s.rows();
      const was = (n: keyof typeof before) => ({ id: before[n].id, parent_id: before[n].parent_id, x: before[n].x, y: before[n].y, deleted_at: before[n].deleted_at, archived_at: before[n].archived_at });
      expect(await back(s, "restore_bit", "quote")).toEqual({ state: "trash", id: s.i.quote, nodes: [was("home"), was("move")], bits: [was("quote")] });
      for (const [fn, name] of [["restore_bit", "quote"], ["restore_node", "move"], ["unarchive_node", "home"]] as const) {
        expect((await s.go(fn, name)).result, fn).toEqual({ id: s.i[name] });
      }
      await s.go("restore_node", "room");
      await s.go("archive_node", "home");
      const value = await back(s, "unarchive_node", "room");
      expect(value).toMatchObject({ state: "archive", id: s.i.home });
      expect([...value.nodes, ...value.bits].map((e) => e.id).sort()).toEqual([s.i.home, s.i.move, s.i.room, s.i.quote, s.i.paint, s.i.dishes].sort());
      // The two that share internal.restore_tree() answer as before, and so does a refusal.
      await s.go("archive_node", "home");
      expect((await s.go("unarchive_bit", "quote")).result).toEqual({ id: s.i.quote });
      await s.go("soft_delete_node", "move");
      expect((await s.undo("move", (await s.row("move")).deleted_at)).result).toEqual({ id: s.i.move });
      await s.go("soft_delete_node", "move");
      expect((await s.go("unarchive_node", "move")).result).toBeNull();
    });
  });

  it("이사 with 2 days left in Trash has 2 days left again", async () => {
    await inScene(LEVEL1, async (s) => {
      await s.go("soft_delete_node", "move");
      await s.wait(28 * DAY);
      const { deleted_at: at } = await s.row("move");
      const e = await undone(s, await back(s, "restore_node", "move"));
      expect(await s.row("move")).toMatchObject({ deleted_at: at, archived_at: null });
      expect(written(e)).toEqual(["home", "move", "paint", "quote", "room"]);
      expect(await s.row("home")).toMatchObject({ version: 1, mtime: await now(s.db) });
    });
  });
});

describe("meanwhile, in the item", () => {
  const plan = [...LEVEL1, ["other", null], ["shelf", "other"], ["box", "home", "bit"]] as const satisfies Plan;
  type S = Scene<typeof plan>;
  const moveNode = (s: S, name: keyof S["i"], parent: string | null, x = 9, y = 7) =>
    s.db.query("select public.update_node($1, $2::jsonb) as e", [s.i[name], JSON.stringify({ parent_id: parent, x, y })]).then((r) => expect(r.rows[0].e.status, JSON.stringify(r.rows[0].e.rejection)).toBe("applied"));
  const moveBit = (s: S, name: keyof S["i"], parent: string, x = 9, y = 7) =>
    s.db.query("select public.update_bit($1, $2::jsonb) as e", [s.i[name], JSON.stringify({ parent_id: parent, x, y })]).then((r) => expect(r.rows[0].e.status, JSON.stringify(r.rows[0].e.rejection)).toBe("applied"));
  const sent = async (s: S, name: "home" | "move" = "home") => {
    await s.go("soft_delete_node", name);
    await s.wait(DAY);
    return back(s, "restore_node", name);
  };
  const shelved = async (s: S, name: "home" | "move" = "home") => {
    await s.go("archive_node", name);
    await s.wait(DAY);
    return back(s, "unarchive_node", name);
  };
  const states = [["trash", sent, "deleted_at"], ["archive", shelved, "archived_at"]] as const;

  it.each(states)("%s: something new goes along, with the time of the nearest item above", async (_l, start, column) => {
    await inScene(plan, async (s) => {
      // 방 went 2 seconds before 집안일, so the two have times of their own.
      await s.go(column === "deleted_at" ? "soft_delete_node" : "archive_node", "room");
      await s.wait(2000);
      const value = await start(s);
      const at = Object.fromEntries([...value.nodes, ...value.bits].map((e) => [e.id, e[column]]));
      const inRoom = await s.owner(() => addBit(s.db, user.id, { title: "new bit", parentId: s.i.room, x: 9, y: 5, mtime: 1 }));
      const inHome = await s.owner(() => addNode(s.db, user.id, { title: "new node", parentId: s.i.home, level: 1, x: 9, y: 5, mtime: 1 }));
      const deep = await s.owner(() => addBit(s.db, user.id, { title: "new deep", parentId: inHome, x: 9, y: 5, mtime: 1 }));
      const e = await undone(s, value);
      expect(at[s.i.room]).not.toBe(at[s.i.home]);
      expect(await stored(s.db, "bits", inRoom)).toMatchObject({ [column]: at[s.i.room], version: 2, x: 9, y: 5 });
      expect(await stored(s.db, "nodes", inHome)).toMatchObject({ [column]: at[s.i.home], version: 2 });
      expect(await stored(s.db, "bits", deep)).toMatchObject({ [column]: at[s.i.home], version: 2 });
      expect(written(e)).toEqual(["box", "dishes", "home", "move", "new bit", "new deep", "new node", "paint", "quote", "room"]);
      await sound(s.db);
    });
  });

  it.each(states)("%s: something moved in goes along, something moved out stays", async (_l, start, column) => {
    await inScene(plan, async (s) => {
      const value = await start(s);
      await moveNode(s, "shelf", s.i.move);
      await moveNode(s, "room", null);
      await moveBit(s, "quote", s.i.other);
      const before = await s.rows();
      await undone(s, value);
      const after = await s.rows();
      expect(after.shelf).toMatchObject({ [column]: after.move[column], parent_id: s.i.move, x: 9, y: 7 });
      for (const n of ["room", "paint", "quote", "other"] as const) expect(after[n], n).toEqual(still(before[n]));
      await sound(s.db);
    });
  });

  it.each(states)("%s: an entry moved inside the item keeps its new cell, one in the same Node gets the former one", async (_l, start) => {
    await inScene(plan, async (s) => {
      const first = await s.rows();
      const value = await start(s);
      await moveBit(s, "quote", s.i.home, 12, 6);
      await moveBit(s, "dishes", s.i.home, 13, 6);
      await moveNode(s, "room", s.i.home, 14, 6);
      await moveNode(s, "move", s.i.home, 15, 6);
      await undone(s, value);
      const after = await s.rows();
      expect(after.quote).toMatchObject({ parent_id: s.i.home, x: 12, y: 6 });
      expect(after.room).toMatchObject({ parent_id: s.i.home, level: 1, x: 14, y: 6 });
      for (const n of ["dishes", "move"] as const) expect(after[n]).toMatchObject({ x: first[n].x, y: first[n].y });
    });
  });

  it("trash: what was sent to Trash again keeps its new time, and so does what is in it", async () => {
    await inScene(plan, async (s) => {
      let value = await sent(s);
      await s.go("soft_delete_node", "move");
      value = await waitWith(s, value);
      const before = await s.rows();
      const e = await undone(s, value);
      expect(written(e)).toEqual(["box", "dishes", "home"]);
      const after = await s.rows();
      for (const n of ["move", "quote", "room", "paint"] as const) expect(after[n], n).toEqual(still(before[n]));
    });
  });

  // G1 of the flow review, its second scenario.
  it("archive: 집안일 restored, its task sent to Trash: the task gets an archivedAt and can be restored into 집안일", async () => {
    await inScene(plan, async (s) => {
      let value = await shelved(s);
      await s.go("soft_delete_bit", "dishes");
      await s.go("soft_delete_node", "move");
      value = await waitWith(s, value);
      const before = await s.rows();
      await undone(s, value);
      const after = await s.rows();
      for (const n of ["dishes", "move", "quote", "room", "paint"] as const) {
        expect(after[n], n).toMatchObject({ deleted_at: before[n].deleted_at, archived_at: after.home.archived_at, version: up(before[n]) });
      }
      await sound(s.db);
      expect((await s.go("restore_bit", "dishes")).status).toBe("applied");
      expect(await s.row("dishes")).toMatchObject({ deleted_at: null, archived_at: after.home.archived_at });
      expect((await s.go("restore_node", "move")).status).toBe("applied");
      await sound(s.db);
    });
  });

  // N1 of the flow review.
  it.each(states)("%s: 이사 archived meanwhile keeps its own cover, its new date and what is in it", async (_l, start) => {
    await inScene(plan, async (s) => {
      let value = await start(s);
      await s.go("archive_node", "move");
      value = await waitWith(s, value);
      const before = await s.rows();
      const e = await undone(s, value);
      expect(written(e)).toEqual(["box", "dishes", "home"]);
      const after = await s.rows();
      for (const n of ["move", "quote", "room", "paint"] as const) expect(after[n], n).toEqual(still(before[n]));
      await sound(s.db);
    });
  });

  it("trash: an entry archived before the restore, under a project archived meanwhile, stays with that one", async () => {
    await inScene(plan, async (s) => {
      await s.go("archive_node", "room");
      await s.wait(MINUTE);
      await s.go("soft_delete_node", "room");
      await s.wait(1000);
      await s.go("soft_delete_node", "home");
      await s.wait(MINUTE);
      let value = await back(s, "restore_node", "home");
      expect(value.nodes.map((e) => e.id)).toContain(s.i.room);
      value = await waitWith(s, value);
      await s.go("archive_node", "move");
      value = await waitWith(s, value);
      const before = await s.rows();
      await undone(s, value);
      const after = await s.rows();
      for (const n of ["move", "quote", "room", "paint"] as const) expect(after[n], n).toEqual(still(before[n]));
    });
  });

  it("trash: a project archived on its own before the restore, not in Trash, stays in the Archive", async () => {
    await inScene(plan, async (s) => {
      await s.go("archive_node", "room");
      await s.wait(MINUTE);
      await s.go("soft_delete_node", "home");
      await s.wait(MINUTE);
      const value = await back(s, "restore_node", "home");
      const before = await s.rows();
      await undone(s, value);
      for (const n of ["room", "paint"] as const) expect((await s.rows())[n], n).toEqual(still(before[n]));
    });
  });

  it("trash: a project in the Archive that goes back takes along what stands in it with it, by its own time", async () => {
    await inScene(plan, async (s) => {
      await s.go("archive_node", "move");
      await s.wait(MINUTE);
      await s.go("soft_delete_node", "move");
      await s.wait(1000);
      await s.go("soft_delete_node", "home");
      await s.wait(MINUTE);
      const value = await back(s, "restore_node", "home");
      const extra = await s.owner(() => addBit(s.db, user.id, { title: "extra", parentId: s.i.room, x: 9, y: 5, mtime: 1 }));
      const inner = await s.owner(() => addNode(s.db, user.id, { title: "inner", parentId: s.i.move, level: 2, x: 9, y: 6, mtime: 1 }));
      await s.owner(() => sql(s.db, "update app.bits set archived_at = (select archived_at from app.nodes where id = $2) where id = $1; update app.nodes set archived_at = (select archived_at from app.nodes where id = $2) where id = $3", [extra, s.i.room, inner]));
      await undone(s, value);
      const after = await s.rows();
      expect(after.move.deleted_at).not.toBe(after.home.deleted_at);
      expect(await stored(s.db, "bits", extra)).toMatchObject({ deleted_at: after.move.deleted_at });
      expect(await stored(s.db, "nodes", inner)).toMatchObject({ deleted_at: after.move.deleted_at });
    });
  });

  it("archive: a task that an old tab archived alone gets its project's time, one within 5 seconds keeps its own", async () => {
    await inScene(plan, async (s) => {
      let value = await shelved(s);
      await s.go("archive_bit", "dishes");
      value = await waitWith(s, value);
      const before = await s.rows();
      await undone(s, value);
      const after = await s.rows();
      expect(after.dishes).toMatchObject({ archived_at: after.home.archived_at, version: up(before.dishes) });
      await sound(s.db);
    });
    await inScene(plan, async (s) => {
      await s.go("archive_bit", "dishes");
      await s.wait(4000);
      const value = await shelved(s);
      const was = value.bits.find((b) => b.id === s.i.dishes)!.archived_at;
      expect(was).not.toBe(value.nodes.find((n) => n.id === s.i.home)!.archived_at);
      await undone(s, value);
      expect((await s.row("dishes")).archived_at).toBe(was);
    });
  });

  it("archive: a task inside a project archived meanwhile is left as it is, also one that stands there on its own", async () => {
    await inScene(plan, async (s) => {
      let value = await shelved(s);
      await s.go("archive_bit", "quote");
      value = await waitWith(s, value);
      await s.go("archive_node", "move");
      value = await waitWith(s, value);
      const before = await s.rows();
      await undone(s, value);
      expect(await s.row("quote")).toEqual(still(before.quote));
    });
  });

  // 방 only gets its level back; it was archived on its own all along, and so was its task.
  it("archive: a task archived alone in a project that only changes its level is left as it is", async () => {
    await inScene(plan, async (s) => {
      for (const [fn, n] of [["archive_bit", "paint"], ["archive_node", "room"], ["archive_node", "move"], ["archive_node", "home"]] as const) {
        await s.go(fn, n);
        await s.wait(DAY);
      }
      const was = await same(s.db);
      await undone(s, await back(s, "unarchive_node", "move"));
      expect(await same(s.db)).toEqual(was);
    });
  });

  it.each(states)("%s: something in it deleted for good, unarchived or trashed and back, is no hindrance", async (_l, start) => {
    await inScene(plan, async (s) => {
      let value = await start(s);
      await s.go("soft_delete_bit", "quote");
      await s.go("hard_delete_bit", "quote");
      await s.go("archive_node", "room");
      await s.wait(MINUTE);
      await s.go("unarchive_node", "room");
      value = aged(value, MINUTE);
      const e = await undone(s, value);
      expect(written(e)).toEqual(["box", "dishes", "home", "move", "paint", "room"]);
    });
  });

  it("the item moved: it goes back to Trash or the Archive where it is now, on its new cell", async () => {
    for (const [, start, column] of states) {
      await inScene(plan, async (s) => {
        const value = await start(s, "move");
        await moveNode(s, "move", s.i.other, 11, 5);
        const e = await undone(s, value);
        expect(await s.row("move")).toMatchObject({ parent_id: s.i.other, x: 11, y: 5, [column]: value.nodes.find((n) => n.id === s.i.move)![column] });
        expect(await s.row("other")).toMatchObject({ mtime: await now(s.db), version: 1 });
        expect(await s.row("home")).toMatchObject({ mtime: 1 });
        expect(written(e)).toEqual(["move", "other", "paint", "quote", "room"]);
      });
    }
  });

  it.each([
    ["trashed again", "restore_node", ["soft_delete_node"]], ["archived", "restore_node", ["archive_node"]], ["archived and trashed", "restore_node", ["archive_node", "soft_delete_node"]],
    ["archived again", "unarchive_node", ["archive_node"]], ["trashed", "unarchive_node", ["soft_delete_node"]],
  ] as const)("the item %s after %s: nothing is written, its row is answered", async (_l, fn, calls) => {
    await inScene(plan, async (s) => {
      let value = fn === "restore_node" ? await sent(s, "move") : await shelved(s, "move");
      for (const c of calls) {
        await s.go(c, "move");
        value = await waitWith(s, value);
      }
      const before = (await all(s.db)).map((r) => ({ ...r, mtime: 1 }));
      const e = await undone(s, value);
      expect(e.result).toEqual({ id: s.i.move });
      expect(written(e)).toEqual(["move"]);
      expect((await all(s.db)).map((r) => ({ ...r, mtime: 1 }))).toEqual(before);
    });
  });

  it("into the Archive restored and unarchived since: nothing is written", async () => {
    await inScene(plan, async (s) => {
      await s.go("archive_node", "move");
      await s.wait(MINUTE);
      await s.go("soft_delete_node", "move");
      await s.wait(MINUTE);
      const value = await back(s, "restore_node", "move");
      await s.go("unarchive_node", "move");
      expect(written(await undone(s, value))).toEqual(["move"]);
      expect(await s.row("move")).toMatchObject(LIVE);
    });
  });

  it("the item deleted for good: not_found, nothing written", async () => {
    await inScene(plan, async (s) => {
      const value = await sent(s, "move");
      await s.go("soft_delete_node", "move");
      await s.go("hard_delete_node", "move");
      const before = (await all(s.db)).map((r) => ({ ...r, mtime: 1 }));
      expect(await s.undoRestore(value)).toMatchObject({ status: "rejected", rejection: { code: "not_found" }, changes: {} });
      expect((await all(s.db)).map((r) => ({ ...r, mtime: 1 }))).toEqual(before);
    });
  });

  it("the Node that goes back leaves the Favorites, also one that stands above", async () => {
    await inScene(plan, async (s) => {
      await s.go("soft_delete_node", "home");
      await s.wait(MINUTE);
      const value = await back(s, "restore_node", "move");
      for (const n of ["room", "home", "move", "other"] as const) await s.db.query("select public.set_favorite($1, 9)", [s.i[n]]);
      await undone(s, value);
      const after = await s.rows();
      for (const n of ["room", "home", "move"] as const) expect(after[n].favorite_order, n).toBeNull();
      expect(after.other.favorite_order).not.toBeNull();
    });
    await inScene(plan, async (s) => {
      const value = await shelved(s);
      await s.db.query("select public.set_favorite($1, 0)", [s.i.room]);
      await undone(s, value);
      expect((await s.row("room")).favorite_order).toBeNull();
    });
  });

  it("a former time of more than 30 days ago is given back, and the next cleanup deletes it", async () => {
    await inScene(plan, async (s) => {
      await s.go("soft_delete_node", "move");
      await s.wait(29 * DAY);
      let value = await back(s, "restore_node", "move");
      value = await waitWith(s, value, 2 * DAY);
      await undone(s, value);
      expect((await s.row("move")).deleted_at).toBe(value.nodes[0].deleted_at);
      const e = await s.go("cleanup_expired_trash");
      expect(e.changes.nodes?.deleted.sort()).toEqual([s.i.move, s.i.room].sort());
    });
  });
});

describe("the projects above", () => {
  const plan = [...LEVEL2, ["books", "home", "bit"], ["pans", "home", "bit"], ["other", null], ["shelf", "top", "bit"]] as const satisfies Plan;
  type S = Scene<typeof plan>;
  const first = async (s: S) => {
    await s.go("soft_delete_node", "top");
    await s.wait(DAY);
  };

  it("two restores into one project: the first one undone first keeps the project, which stays, empty", async () => {
    await inScene(plan, async (s) => {
      await first(s);
      const was = await s.rows();
      const a = await back(s, "restore_bit", "books");
      const b = await back(s, "restore_bit", "pans");
      expect(b.nodes).toEqual([]);
      expect(written(await undone(s, a))).toEqual(["books", "home"]);
      expect(await s.row("home")).toMatchObject(LIVE);
      expect(written(await undone(s, b))).toEqual(["home", "pans"]);
      const after = await s.rows();
      for (const n of ["home", "top"] as const) expect(after[n]).toMatchObject(LIVE);
      for (const n of ["books", "pans"] as const) expect(after[n].deleted_at).toBe(was[n].deleted_at);
    });
  });

  it("the second one undone first: the project goes back with the first", async () => {
    await inScene(plan, async (s) => {
      await first(s);
      const was = await same(s.db);
      const a = await back(s, "restore_bit", "books");
      const b = await back(s, "restore_bit", "pans");
      await undone(s, b);
      await undone(s, a);
      expect(await same(s.db)).toEqual(was);
    });
  });

  // G1 of the flow review, its first scenario: 고정비 is `move`.
  it("고정비 archived and then trashed, b and c restored out of it, the Undo of b: 고정비 and c are in the Archive", async () => {
    const bills = [["bills", null], ["b", "bills", "bit"], ["c", "bills", "bit"]] as const satisfies Plan;
    await inScene(bills, async (s) => {
      await s.go("archive_node", "bills");
      await s.wait(DAY);
      await s.go("soft_delete_node", "bills");
      await s.wait(DAY);
      const was = await s.rows();
      const b = await back(s, "restore_bit", "b");
      const c = await back(s, "restore_bit", "c");
      expect(written(await undone(s, b))).toEqual(["b"]);
      const after = await s.rows();
      expect(after.b).toMatchObject({ deleted_at: was.b.deleted_at, archived_at: was.b.archived_at });
      for (const n of ["bills", "c"] as const) expect(after[n]).toMatchObject({ deleted_at: null, archived_at: was[n].archived_at });
      await sound(s.db);
      await undone(s, c);
      expect((await s.row("bills")).deleted_at).toBeNull();
      await sound(s.db);
    });
  });

  it.each([
    ["a new task in the lower one keeps both", "home", ["books", "home"], []],
    ["a new task in the upper one keeps that one alone", "top", ["books", "home", "top"], ["home"]],
  ] as const)("%s", async (_l, where, writes, goes) => {
    await inScene(plan, async (s) => {
      await first(s);
      const value = await back(s, "restore_bit", "books");
      await s.owner(() => addBit(s.db, user.id, { title: "new", parentId: s.i[where], x: 9, y: 5, mtime: 1 }));
      const e = await undone(s, value);
      expect(written(e)).toEqual(writes);
      const after = await s.rows();
      for (const n of ["home", "top"] as const) expect(after[n].deleted_at === null, n).toBe(!(goes as readonly string[]).includes(n));
      expect(after[goes.length > 0 ? "top" : "home"].mtime).toBe(await now(s.db));
      await sound(s.db);
    });
  });

  it("a project archived on its own inside does not keep the one above; a new project does, also an empty one", async () => {
    await inScene(plan, async (s) => {
      await s.go("archive_node", "move");
      await s.wait(MINUTE);
      await first(s);
      const value = await back(s, "restore_bit", "books");
      await undone(s, value);
      for (const n of ["home", "top"] as const) expect((await s.row(n)).deleted_at, n).not.toBeNull();
      expect((await s.row("move")).deleted_at).toBeNull();
      await sound(s.db);
    });
    await inScene(plan, async (s) => {
      await first(s);
      const value = await back(s, "restore_bit", "books");
      await s.owner(() => addNode(s.db, user.id, { title: "new", parentId: s.i.home, level: 2, x: 9, y: 5, mtime: 1 }));
      await undone(s, value);
      expect(await s.row("home")).toMatchObject(LIVE);
    });
  });

  it("the lower one archived meanwhile stays in the Archive, when the item had left it; the upper one goes back", async () => {
    await inScene(plan, async (s) => {
      await first(s);
      let value = await back(s, "restore_bit", "books");
      await s.db.query("select public.update_bit($1, $2::jsonb)", [s.i.books, JSON.stringify({ parent_id: s.i.other, x: 9, y: 7 })]);
      await s.go("archive_node", "home");
      value = await waitWith(s, value);
      const before = await s.rows();
      expect(written(await undone(s, value))).toEqual(["books", "other", "top"]);
      const after = await s.rows();
      expect(after.home).toEqual(still(before.home));
      expect(after.top.deleted_at).toBe(value.nodes.find((n) => n.id === s.i.top)!.deleted_at);
      expect(after.books).toMatchObject({ parent_id: s.i.other, x: 9, y: 7, deleted_at: value.bits[0].deleted_at });
      await sound(s.db);
    });
  });

  it("trashed again, deleted for good or moved: the first keeps its new time, the second is left out, the third goes from its new place", async () => {
    await inScene(plan, async (s) => {
      await first(s);
      let value = await back(s, "restore_bit", "books");
      await s.db.query("select public.update_bit($1, $2::jsonb)", [s.i.books, JSON.stringify({ parent_id: s.i.other, x: 9, y: 7 })]);
      await s.go("soft_delete_node", "home");
      value = await waitWith(s, value);
      const { home } = await s.rows();
      await undone(s, value);
      const after = await s.rows();
      expect(after.home).toEqual(still(home));
      expect(after.top.deleted_at).toBe(value.nodes.find((n) => n.id === s.i.top)!.deleted_at);
    });
    await inScene(plan, async (s) => {
      await first(s);
      const value = await back(s, "restore_bit", "books");
      await s.db.query("select public.update_bit($1, $2::jsonb)", [s.i.books, JSON.stringify({ parent_id: s.i.other, x: 9, y: 7 })]);
      await s.go("soft_delete_node", "home");
      await s.go("hard_delete_node", "home");
      expect(written(await undone(s, value))).toEqual(["books", "other", "top"]);
    });
    await inScene(plan, async (s) => {
      await first(s);
      const value = await back(s, "restore_bit", "books");
      await s.db.query("select public.update_node($1, $2::jsonb)", [s.i.home, JSON.stringify({ parent_id: s.i.other, x: 9, y: 7 })]);
      expect(written(await undone(s, value))).toEqual(["books", "home", "other", "top"]);
      expect(await s.row("home")).toMatchObject({ parent_id: s.i.other, x: 9, y: 7, deleted_at: value.nodes.find((n) => n.id === s.i.home)!.deleted_at });
    });
  });

  it("one that was moved into the item goes back with it", async () => {
    await inScene(plan, async (s) => {
      await s.go("soft_delete_node", "home");
      await s.wait(DAY);
      const value = await back(s, "restore_node", "move");
      await s.db.query("select public.update_node($1, $2::jsonb)", [s.i.move, JSON.stringify({ parent_id: null, x: 9, y: 7 })]);
      await s.db.query("select public.update_node($1, $2::jsonb)", [s.i.home, JSON.stringify({ parent_id: s.i.move, x: 9, y: 7 })]);
      await undone(s, value);
      const after = await s.rows();
      for (const n of ["home", "move"] as const) expect(after[n].deleted_at, n).toBe(value.nodes.find((e) => e.id === s.i[n])!.deleted_at);
      expect(after.home.version).toBe(5);
    });
  });
});

// MI-1 of Phase 72: 이사 had 2 days left, its task went to Trash between the restore and the Undo.
describe("a task sent to Trash meanwhile keeps its own 30 days", () => {
  const gone = (e: Envelope) => [...(e.changes.nodes?.deleted ?? []), ...(e.changes.bits?.deleted ?? [])].sort();
  const ids = <P extends Plan>(s: Scene<P>, ...names: P[number][0][]) => names.map((n) => s.i[n]).sort();
  const begin = async (s: Scene<typeof LEVEL1>) => {
    await s.go("soft_delete_node", "move");
    await s.wait(28 * DAY);
    const value = await back(s, "restore_node", "move");
    await s.go("soft_delete_bit", "quote");
    await undone(s, value);
    expect(Number((await s.row("quote")).deleted_at) - Number((await s.row("move")).deleted_at)).toBe(28 * DAY);
  };

  it("in the item: 이사 waits for it, what else in it has expired goes, and both go when the task has had its days", async () => {
    await inScene(LEVEL1, async (s) => {
      await begin(s);
      await s.wait(3 * DAY);
      expect(gone(await s.go("cleanup_expired_trash"))).toEqual(ids(s, "room", "paint"));
      const before = await s.rows();
      expect(before.move).toMatchObject({ parent_id: s.i.home, level: 1 });
      await s.wait(26 * DAY);
      expect(gone(await s.go("cleanup_expired_trash"))).toEqual([]);
      // Restored in that time it comes back into 이사.
      await s.db.query("savepoint kept");
      expect((await s.go("restore_bit", "quote")).status).toBe("applied");
      expect(await s.row("quote")).toMatchObject({ ...LIVE, parent_id: s.i.move });
      await s.db.query("rollback to savepoint kept");
      await s.wait(2 * DAY);
      expect(gone(await s.go("cleanup_expired_trash"))).toEqual(ids(s, "move", "quote"));
    });
  });

  it("exactly 30 days are not over yet, one millisecond more is", async () => {
    await inScene(LEVEL1, async (s) => {
      await begin(s);
      await s.wait(30 * DAY);
      expect(gone(await s.go("cleanup_expired_trash"))).toEqual(ids(s, "room", "paint"));
      await s.wait(1);
      expect(gone(await s.go("cleanup_expired_trash"))).toEqual(ids(s, "move", "quote"));
    });
  });

  it("in a project above: that one waits, and the one above it goes by its own date and lets it out", async () => {
    await inScene(LEVEL2, async (s) => {
      await s.go("soft_delete_node", "top");
      await s.wait(28 * DAY);
      const value = await back(s, "restore_bit", "quote");
      const memo = await s.owner(() => addBit(s.db, user.id, { title: "memo", parentId: s.i.home, x: 9, y: 5, mtime: 1 }));
      expect((await call(s.db, "soft_delete_bit", [memo])).status).toBe("applied");
      await undone(s, value);
      for (const n of ["top", "home", "move", "quote"] as const) expect((await s.row(n)).deleted_at, n).toBe(value.bits[0].deleted_at);
      await s.wait(3 * DAY);
      expect(gone(await s.go("cleanup_expired_trash"))).toEqual(ids(s, "top", "move", "quote", "dishes"));
      expect(await s.row("home")).toMatchObject({ parent_id: null, level: 0, x: 0, y: 0, deleted_at: value.bits[0].deleted_at! - 3 * DAY });
      await s.db.query("savepoint kept");
      expect((await call(s.db, "restore_bit", [memo])).status).toBe("applied");
      expect(await s.row("home")).toMatchObject({ ...LIVE, parent_id: null });
      await s.db.query("rollback to savepoint kept");
      await s.wait(28 * DAY);
      expect(gone(await s.go("cleanup_expired_trash"))).toEqual([s.i.home, memo].sort());
    });
  });

  it.each([["hard_delete_node", "move"], ["empty_trash", undefined]] as const)("%s waits for nothing", async (fn, name) => {
    await inScene(LEVEL1, async (s) => {
      await begin(s);
      await s.wait(3 * DAY);
      expect(gone(await s.go(fn, name))).toEqual(ids(s, "move", "quote", "room", "paint"));
    });
  });
});

describe("back under the former project", () => {
  const plan = [...LEVEL1, ["other", null], ["shelf", "other"]] as const satisfies Plan;
  type S = Scene<typeof plan>;
  const toHome = async (s: S, name: "move" | "room" = "move") => {
    await s.go("archive_node", name);
    await s.wait(MINUTE);
    await s.go("archive_node", "home");
    await s.wait(MINUTE);
    const value = await back(s, "unarchive_node", name);
    expect(await s.row(name)).toMatchObject({ ...LIVE, parent_id: null, level: 0 });
    return value;
  };
  const update = (s: S, name: keyof S["i"], parent: string | null) =>
    s.db.query("select public.update_node($1, $2::jsonb) as e", [s.i[name], JSON.stringify({ parent_id: parent, x: 9, y: 7 })]).then((r) => expect(r.rows[0].e.status).toBe("applied"));
  const onHome = { parent_id: null, level: 0, x: 0, y: 0 };

  it.each([
    ["restored", ["unarchive_node"]], ["trashed", ["soft_delete_node"]], ["restored and archived again", ["unarchive_node", "archive_node"]],
  ] as const)("집안일 %s meanwhile: 이사 is under it all the same, with its day", async (_l, calls) => {
    await inScene(plan, async (s) => {
      let value = await toHome(s);
      for (const c of calls) {
        await s.go(c, "home");
        value = await waitWith(s, value);
      }
      const e = await undone(s, value);
      const after = await s.rows();
      expect(after.move).toMatchObject({ parent_id: s.i.home, level: 1, x: 3, y: 1, deleted_at: null, archived_at: value.nodes.find((n) => n.id === s.i.move)!.archived_at });
      expect(after.room).toMatchObject({ level: 2 });
      expect(after.home.mtime).toBe(1);
      expect(written(e)).toEqual(["move", "paint", "quote", "room"]);
      await sound(s.db);
    });
  });

  it("deleted for good, or on a level that leaves no room, or inside it: no parent and the cell (0, 0)", async () => {
    await inScene(plan, async (s) => {
      const value = await toHome(s);
      await s.go("soft_delete_node", "home");
      await s.go("hard_delete_node", "home");
      await undone(s, value);
      expect(await s.row("move")).toMatchObject(onHome);
      expect(await s.row("room")).toMatchObject({ level: 1 });
    });
    await inScene(plan, async (s) => {
      const value = await toHome(s);
      await s.go("unarchive_node", "home");
      await update(s, "home", s.i.other); // level 1: 이사 with a project in it has no room below
      await undone(s, value);
      expect(await s.row("move")).toMatchObject(onHome);
      await sound(s.db);
    });
    await inScene(plan, async (s) => {
      const value = await toHome(s);
      await s.go("unarchive_node", "home");
      await update(s, "home", s.i.move);
      await undone(s, value);
      expect(await s.row("move")).toMatchObject(onHome);
      expect(await s.row("home")).toMatchObject({ parent_id: s.i.move, level: 1, archived_at: (await s.row("move")).archived_at });
      await sound(s.db);
    });
  });

  it("집안일 moved to a level that leaves room: 이사 follows it there, with the levels below it", async () => {
    await inScene(plan, async (s) => {
      const value = await toHome(s, "room");
      await s.go("unarchive_node", "home"); // 이사, archived with it, is live on level 1
      await update(s, "move", s.i.other);
      await undone(s, value);
      expect(await s.row("room")).toMatchObject({ parent_id: s.i.move, level: 2 });
    });
  });

  it("moved on from Home by hand: it stays where it is; from its own Grid to Home by hand: back under the former project", async () => {
    await inScene(plan, async (s) => {
      const value = await toHome(s);
      await update(s, "move", s.i.other);
      await undone(s, value);
      expect(await s.row("move")).toMatchObject({ parent_id: s.i.other, level: 1, x: 9, y: 7 });
      expect((await s.row("move")).archived_at).not.toBeNull();
    });
    await inScene(plan, async (s) => {
      await s.go("archive_node", "move");
      await s.wait(MINUTE);
      const value = await back(s, "unarchive_node", "move");
      await update(s, "move", null);
      await undone(s, value);
      expect(await s.row("move")).toMatchObject({ parent_id: s.i.home, level: 1, x: 3, y: 1 });
      expect(await s.row("room")).toMatchObject({ level: 2 });
    });
  });

  it("from Trash there is no way back under a former project: moved to Home by hand and 집안일 archived, it can still be restored", async () => {
    await inScene(plan, async (s) => {
      await s.go("soft_delete_node", "move");
      await s.wait(MINUTE);
      let value = await back(s, "restore_node", "move");
      await update(s, "move", null);
      await s.go("archive_node", "home");
      value = await waitWith(s, value);
      await undone(s, value);
      expect(await s.row("move")).toMatchObject({ parent_id: null, level: 0, x: 9, y: 7, archived_at: null });
      await sound(s.db);
      expect((await s.go("restore_node", "move")).status).toBe("applied");
    });
  });
});

describe("an idea", () => {
  it("goes back with its rows; a candidate staged meanwhile goes, its row gets a version", async () => {
    await withActor(authed(user), async (db, owner) => {
      const [inbox, idea, second, row, staged, cand, kept] = Array.from({ length: 7 }, () => randomUUID());
      await owner(async () => {
        await account(db, user.id);
        await addNode(db, user.id, { id: inbox, systemRole: "inbox", hiddenFromGrid: true, x: 0, y: 0, mtime: 1 });
        for (const id of [idea, second]) await addBit(db, user.id, { id, title: id === idea ? "idea" : "second", parentId: inbox, x: 0, y: 0, mtime: 1 });
        for (const [n, id] of [row, staged].entries()) {
          await insertRow(db, "scratch_breakdowns", scratchBreakdownToRow({ ...baseEntities.scratchBreakdown, id, scratchBitId: idea, order: n, version: 1, consumedAt: null }, user.id));
        }
        // The other idea has a candidate too, which nothing here touches.
        await insertRow(db, "scratch_breakdowns", scratchBreakdownToRow({ ...baseEntities.scratchBreakdown, id: kept, scratchBitId: second, order: 0, version: 1, consumedAt: null }, user.id));
        await insertRow(db, "staged_candidates", stagedCandidateToRow({ ...baseEntities.stagedCandidate, id: randomUUID(), scratchBitId: second, sourceBreakdownId: kept }, user.id));
      });
      const step = async (fn: string, args: unknown[]) => {
        await owner(() => sql(db, "update app.nodes set mtime = 1; update app.bits set mtime = 1"));
        return (await assertChangeSet(db, user.id, (c) => call(c, fn, args) as Promise<ChangeEnvelope>)) as unknown as Envelope;
      };
      await owner(() => sql(db, "update app.bits set deleted_at = $2 where id = $1", [idea, 12_345]));
      const was = await same(db);
      const value = undoOf(await step("restore_bit", [idea]))!;
      expect(value).toMatchObject({ state: "trash", id: idea, nodes: [], bits: [{ parent_id: inbox, deleted_at: 12_345 }] });
      await db.query("savepoint plain");
      await step("undo_restore", [value]);
      expect(await same(db)).toEqual(was);
      await db.query("rollback to savepoint plain");
      expect((await step("stage_candidate", [cand, idea, staged, 1, "bit"])).status).toBe("applied");
      const e = await step("undo_restore", [value]);
      expect(e.status).toBe("applied");
      expect(e.changes.staged_candidates).toEqual({ upserted: [], deleted: [cand] });
      expect(e.changes.scratch_breakdowns?.upserted).toMatchObject([{ id: staged, version: 3 }]);
      expect(e.changes.nodes?.upserted).toMatchObject([{ id: inbox, mtime: await now(db), version: 1 }]);
      expect(await same(db)).toEqual(was);
    });
  });
});

describe("the value", () => {
  const T = 1_700_000_000_000;
  const cases = (i: Record<string, string>, future: number) => {
    const node = { id: i.move, parent_id: i.home, x: 3, y: 1, deleted_at: T, archived_at: null };
    const bit = { id: i.quote, parent_id: i.move, x: 4, y: 1, deleted_at: T, archived_at: null };
    const ok = { state: "trash", id: i.move, nodes: [node], bits: [bit] };
    // JSON leaves an undefined key out.
    const noId = { ...ok, id: undefined };
    const noX = { ...node, x: undefined };
    const noParent = { ...bit, parent_id: undefined };
    return {
      ok,
      bad: {
        null: null, text: '"trash"', list: "[]", number: "1", empty: {},
        "no id": noId, "id no uuid": { ...ok, id: "x" }, "id null": { ...ok, id: null }, "id without an entry": { ...ok, id: i.home },
        "no state": { ...ok, state: undefined }, "an unknown state": { ...ok, state: "deleted" }, "a state that is no text": { ...ok, state: 1 },
        "no nodes": { ...ok, nodes: undefined }, "bits no list": { ...ok, bits: {} }, "an entry no object": { ...ok, bits: [1] }, "a null entry": { ...ok, nodes: [node, null] },
        "an entry without id": { ...ok, nodes: [node, { ...node, id: undefined }] }, "a cell missing": { ...ok, nodes: [noX] }, "a cell outside": { ...ok, nodes: [{ ...node, x: 18 }] },
        "a cell below 0": { ...ok, nodes: [{ ...node, y: -1 }] }, "a cell null": { ...ok, nodes: [{ ...node, y: null }] }, "half a cell": { ...ok, nodes: [{ ...node, y: 0.5 }] },
        "a task without parent": { ...ok, bits: [noParent] }, "a task's parent null": { ...ok, bits: [{ ...bit, parent_id: null }] }, "a parent no uuid": { ...ok, nodes: [{ ...node, parent_id: "x" }] },
        "a time below 0": { ...ok, nodes: [{ ...node, deleted_at: -1 }] }, "a time of 0": { ...ok, nodes: [{ ...node, deleted_at: 0 }] }, "half a time": { ...ok, nodes: [{ ...node, deleted_at: 1.5 }] },
        "a time in the future": { ...ok, nodes: [{ ...node, deleted_at: future }] }, "the other time in the future": { ...ok, bits: [{ ...bit, archived_at: future }] },
        "a time as text": { ...ok, nodes: [{ ...node, deleted_at: "5" }] }, "no key of the other time": { ...ok, nodes: [{ ...node, archived_at: undefined }] },
        "the named time null": { ...ok, bits: [{ ...bit, deleted_at: null }] }, "the named time null, Archive": { ...ok, state: "archive" },
        "an id twice": { ...ok, bits: [bit, bit] }, "an id twice, in capitals": { ...ok, bits: [bit, { ...bit, id: bit.id.toUpperCase() }] }, "an id in both lists": { ...ok, bits: [{ ...bit, id: i.move }] },
        "a task as the item of the Archive": { ...ok, state: "archive", id: i.quote, nodes: [{ ...node, archived_at: T }], bits: [{ ...bit, archived_at: T }] },
      } as Record<string, unknown>,
    };
  };

  it("invalid_input with nothing written, for each value that is not one", async () => {
    await inScene(LEVEL1, async (s) => {
      const { ok, bad } = cases(s.i, (await now(s.db)) + 1);
      const before = await all(s.db);
      for (const [name, value] of Object.entries(bad)) {
        expect(await call(s.db, "undo_restore", [value]), name).toEqual({ status: "rejected", result: null, changes: {}, rejection: { code: "invalid_input" } });
      }
      expect(await all(s.db)).toEqual(before);
      // The value that the others were made of is a good one.
      expect((await s.undoRestore(ok)).status).toBe("applied");
      expect(await s.row("move")).toMatchObject({ deleted_at: T });
    });
  });

  it("a time of this very moment is one", async () => {
    await inScene(LEVEL1, async (s) => {
      const { ok } = cases(s.i, 0);
      const t = await now(s.db);
      expect((await s.undoRestore({ ...ok, nodes: [{ ...ok.nodes[0], deleted_at: t }] })).status).toBe("applied");
      expect((await s.row("move")).deleted_at).toBe(t);
    });
  });

  it("the Archive with a task's time an hour from its Node's: the task gets that of its Node", async () => {
    await inScene(LEVEL1, async (s) => {
      const value = {
        state: "archive", id: s.i.move,
        nodes: [{ id: s.i.move, parent_id: s.i.home, x: 3, y: 1, deleted_at: null, archived_at: T }],
        bits: [{ id: s.i.quote, parent_id: s.i.move, x: 4, y: 1, deleted_at: null, archived_at: T - 3_600_000 }],
      };
      await undone(s, value as RestoreValue);
      for (const n of ["move", "quote", "room", "paint"] as const) expect((await s.row(n)).archived_at, n).toBe(T);
    });
  });

  it("a system Node, as the item, among the entries or as an empty one above: invalid_target with its row, nothing written", async () => {
    await inScene(LEVEL1, async (s) => {
      const inbox = await s.owner(() => addNode(s.db, user.id, { systemRole: "inbox", title: "inbox", x: 0, y: 0, mtime: 1 }));
      const idea = await s.owner(() => addBit(s.db, user.id, { parentId: inbox, title: "idea", x: 0, y: 0, mtime: 1 }));
      const { ok } = cases(s.i, 0);
      const sys = { ...ok.nodes[0], id: inbox, parent_id: null };
      const before = (await all(s.db)).map((r) => ({ ...r, mtime: 1 }));
      for (const value of [{ ...ok, id: inbox, nodes: [sys] }, { ...ok, nodes: [...ok.nodes, sys] }, { ...ok, id: idea, nodes: [sys], bits: [{ ...ok.bits[0], id: idea, parent_id: inbox }] }]) {
        const e = await s.undoRestore(value);
        expect(e).toMatchObject({ status: "rejected", result: null, rejection: { code: "invalid_target" } });
        expect(written(e)).toEqual(["inbox"]);
      }
      expect((await all(s.db)).map((r) => ({ ...r, mtime: 1 }))).toEqual(before);
    });
  });

  it("a system Node as the former parent is none", async () => {
    await inScene([["solo", null]] as const, async (s) => {
      const inbox = await s.owner(() => addNode(s.db, user.id, { systemRole: "inbox", x: 0, y: 0, mtime: 1 }));
      await undone(s, { state: "archive", id: s.i.solo, bits: [], nodes: [{ id: s.i.solo, parent_id: inbox, x: 5, y: 5, deleted_at: null, archived_at: T }] });
      expect(await s.row("solo")).toMatchObject({ parent_id: null, level: 0, x: 0, y: 0, archived_at: T });
    });
  });

  it("the id of a step, of nothing, or of a task named as a Node: not_found; entries that are not there are left out, a thousand of them too", async () => {
    await inScene(LEVEL1, async (s) => {
      const step = await s.owner(() => addChunk(s.db, user.id, { parentId: s.i.quote }));
      const { ok } = cases(s.i, 0);
      const before = (await all(s.db)).map((r) => ({ ...r, mtime: 1 }));
      for (const id of [step, randomUUID(), s.i.quote]) {
        expect(await s.undoRestore({ ...ok, id, nodes: [{ ...ok.nodes[0], id }], bits: [] })).toMatchObject({ status: "rejected", rejection: { code: "not_found" }, changes: {} });
      }
      expect((await all(s.db)).map((r) => ({ ...r, mtime: 1 }))).toEqual(before);
      const many = Array.from({ length: 1000 }, () => ({ ...ok.nodes[0], id: randomUUID(), parent_id: randomUUID() }));
      const e = await undone(s, { ...ok, nodes: [...ok.nodes, ...many], bits: ok.bits } as RestoreValue);
      expect(written(e)).toEqual(["home", "move", "paint", "quote", "room"]);
    });
  });

  it("entries that name each other as the one above end the walk", async () => {
    await inScene([["a", null], ["b", null], ["c", "a", "bit"]] as const, async (s) => {
      const entry = (id: string, parent_id: string) => ({ id, parent_id, x: 3, y: 1, deleted_at: T, archived_at: null });
      const e = await undone(s, { state: "trash", id: s.i.c, nodes: [entry(s.i.a, s.i.b), entry(s.i.b, s.i.a)], bits: [entry(s.i.c, s.i.a)] });
      expect(written(e)).toEqual(["a", "b", "c"]);
    });
  });
});

describe("another account and the deployed calls", () => {
  const T = 100_000;
  const valueOf = (i: Record<string, string>): RestoreValue => ({
    state: "trash", id: i.move,
    nodes: [{ id: i.home, parent_id: null, x: 1, y: 1, deleted_at: T, archived_at: null }, { id: i.move, parent_id: i.home, x: 3, y: 1, deleted_at: T, archived_at: null }],
    bits: [{ id: i.quote, parent_id: i.move, x: 4, y: 1, deleted_at: T, archived_at: null }],
  });

  it("leaves another account's rows untouched and sees nothing of them", async () => {
    await withActor(authed(user), async (db, owner) => {
      const [mine, theirs] = await owner(async () => {
        const made = [];
        for (const u of [user, stranger]) {
          await account(db, u.id);
          made.push(await grow(db, u.id, LEVEL1));
        }
        return made;
      });
      const rows = () => owner(async () => (await db.query("select to_jsonb(n) as r from app.nodes n where user_id = $1 union all select to_jsonb(b) from app.bits b where user_id = $1 order by 1", [stranger.id])).rows);
      const before = await rows();
      expect(await call(db, "undo_restore", [valueOf(theirs)])).toEqual({ status: "rejected", result: null, changes: {}, rejection: { code: "not_found" } });
      // One of mine with entries and a parent of theirs: those are not there.
      const mixed = { ...valueOf(mine), nodes: [...valueOf(theirs).nodes, { ...valueOf(mine).nodes[1], parent_id: theirs.home }], bits: valueOf(theirs).bits };
      const e = await call(db, "undo_restore", [mixed]);
      expect(e.status).toBe("applied");
      expect([...e.changes.nodes!.upserted, ...e.changes.bits!.upserted].every((r) => r.user_id === user.id)).toBe(true);
      const shelf = { ...valueOf(mine), state: "archive", id: mine.home, nodes: [{ ...valueOf(mine).nodes[0], parent_id: theirs.home, archived_at: T }], bits: [] };
      expect((await call(db, "undo_restore", [shelf])).status).toBe("applied");
      expect(await stored(db, "nodes", mine.home)).toMatchObject({ parent_id: null, archived_at: T });
      expect(await rows()).toEqual(before);
    });
  });

  it("before + changes equals after, and a row left out of `changes` fails it", async () => {
    await inScene(LEVEL1, async (s) => {
      await s.go("soft_delete_node", "home");
      await s.wait(MINUTE);
      const value = await back(s, "restore_bit", "quote");
      await s.owner(() => sql(s.db, "update app.nodes set mtime = 1; update app.bits set mtime = 1"));
      for (const [table, id] of [["nodes", s.i.home], ["bits", s.i.quote]] as const) {
        await s.db.query("savepoint whole");
        await expect(assertChangeSet(s.db, user.id, async (c) => {
          const e = (await call(c, "undo_restore", [value])) as unknown as ChangeEnvelope;
          const kept = e.changes[table]!.upserted.filter((r) => r.id !== id);
          return { ...e, changes: { ...e.changes, [table]: { upserted: kept, deleted: [] } } };
        })).rejects.toThrow(/change set does not match/);
        await s.db.query("rollback to savepoint whole");
      }
      expect(written(await undone(s, value))).toEqual(["home", "move", "quote"]);
    });
  });

  it("no account, and an account that is being deleted, are refused", async () => {
    await withActor(authed(user), async (db, owner) => {
      const i = { home: randomUUID(), move: randomUUID(), quote: randomUUID() };
      expect(await call(db, "undo_restore", [valueOf(i)])).toMatchObject({ rejection: { code: "account_missing" } });
      await owner(async () => { await account(db, user.id); await sql(db, "update app.accounts set deletion_requested_at = 5 where user_id = $1", [user.id]); });
      expect(await call(db, "undo_restore", [valueOf(i)])).toMatchObject({ rejection: { code: "account_deleting" } });
    });
  });

  it("answers the calls of the deployed code through REST, with their arguments, and takes its own value back", async () => {
    const u = await createTestUser("ur-rest");
    const client = await signedInClient(u);
    const rpc = async (fn: string, args: Record<string, unknown>) => {
      const { data, error } = await client.rpc(fn, args);
      expect(error, fn).toBeNull();
      return data as Envelope;
    };
    await rpc("ensure_account", {});
    const [home, task, idea] = [randomUUID(), randomUUID(), randomUUID()];
    await rpc("create_node", { p_id: home, p_values: { title: "t", color: "hsl(1, 50%, 50%)", icon: "Home", parent_id: null, x: 17, y: 8 } });
    await rpc("create_bit", { p_id: task, p_values: { title: "b", icon: "Home", parent_id: home, x: 5, y: 5 } });
    await rpc("soft_delete_node", { p_id: home });
    const at = ((await rpc("get_snapshot", {})) as unknown as { nodes: Row[] }).nodes.find((n) => n.id === home)!.deleted_at;
    const e = await rpc("restore_bit", { p_id: task });
    expect(e).toMatchObject({ status: "applied", result: { id: task }, changes: { nodes: { upserted: [{ id: home }] }, bits: { upserted: [{ id: task }] } } });
    expect(await rpc("undo_restore", { p_undo: undoOf(e) })).toMatchObject({ status: "applied", changes: { nodes: { upserted: [{ id: home, deleted_at: at }] }, bits: { upserted: [{ id: task, deleted_at: at }] } } });
    expect(await rpc("restore_node", { p_id: home })).toMatchObject({ status: "applied", result: { id: home } });
    await rpc("archive_node", { p_id: home });
    expect(await rpc("unarchive_node", { p_id: home })).toMatchObject({ status: "applied", result: { id: home } });
    // trash_scratch() has a new body: called as the Ideas page calls it.
    const inbox = ((await rpc("get_snapshot", {})) as unknown as { nodes: Row[] }).nodes.find((n) => n.system_role === "inbox")!.id;
    await rpc("create_bit", { p_id: idea, p_values: { title: "i", icon: "Home", parent_id: inbox, x: 0, y: 0 } });
    expect((await rpc("trash_scratch", { p_scratch_id: idea, p_expected_version: 1, p_candidates: [] })).status).toBe("applied");
  }, 30_000);
});
