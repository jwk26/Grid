import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { beforeAll, describe, expect, it } from "vitest";
import { assertChangeSet, type Envelope as ChangeEnvelope } from "./helpers/change-set";
import { withActor } from "./helpers/db";
import { account, addNode, authed, call, grow, sql, type Envelope, type Plan, type Row } from "./helpers/lifecycle";
import { aged, all, DAY, fill, LEVEL1, LEVEL2, MINUTE, now, scene, sound, still, undoOf, written, type Scene } from "./helpers/scene";
import { createTestUser, signedInClient, type TestUser } from "./helpers/users";

// Task 336: undo_archive_node(), the Undo of an archive (SCHEMA Hook 11, "The Undo of an archive"). `top` is 살림,
// `home` is 집안일 inside it, `move` is 이사, `quote` its task 이사 업체 비교, `shed` a project beside 이사. The states
// are made by the real functions, and every Undo goes through the change-set match.

let user: TestUser;
let stranger: TestUser;

beforeAll(async () => {
  user = await createTestUser("ua");
  stranger = await createTestUser("ua-other");
});

const DEEP = [["top", null], ["shelf", "top", "bit"], ["home", "top"], ["dishes", "home", "bit"], ["move", "home"], ["quote", "move", "bit"], ["shed", "home"], ["tool", "shed", "bit"]] as const satisfies Plan;
const inScene = <const P extends Plan>(plan: P, test: (s: Scene<P>) => Promise<void>) => scene(user, plan, test);
const LIVE = { deleted_at: null, archived_at: null };
const up = (r: Row, n = 1) => Number(r.version) + n;
const cell = (r: Row) => [r.x, r.y];

/** The account but for the count of writes and the Favorites; of a time only that there is one, since time goes by. */
const shape = async (db: Client) => (await all(db)).map((r) => ({ ...r, version: 0, mtime: 0, favorite_order: null, deleted_at: r.deleted_at !== null, archived_at: r.archived_at !== null }));
/** The steps one after the other, a minute apart or as given. */
const steps = async <P extends Plan>(s: Scene<P>, ...list: readonly (readonly [fn: string, name: P[number][0], after?: number])[]) => {
  for (const [fn, name, after] of list) {
    expect((await s.go(fn, name)).status, `${fn} ${name}`).toBe("applied");
    await s.wait(after ?? MINUTE);
  }
};
/** The Undo of the last archive of a project, by the time that it gave; wait() moves that time with the rest. */
const undo = async <P extends Plan>(s: Scene<P>, name: P[number][0]) => s.undoArchive(name, (await s.row(name)).archived_at ?? (await now(s.db)));
const undone = async <P extends Plan>(s: Scene<P>, name: P[number][0]): Promise<Envelope> => {
  const e = await undo(s, name);
  expect(e.status, JSON.stringify(e.rejection)).toBe("applied");
  await sound(s.db);
  return e;
};
/** Refused or without effect: no row differs. */
const nothing = async <P extends Plan>(s: Scene<P>, call: () => Promise<Envelope>): Promise<Envelope> => {
  const before = (await all(s.db)).map((r) => ({ ...r, mtime: 1 }));
  const e = await call();
  expect((await all(s.db)).map((r) => ({ ...r, mtime: 1 }))).toEqual(before);
  return e;
};

describe("the Undo gives the account as it was", () => {
  type Step = readonly [fn: string, name: (typeof DEEP)[number][0], after?: number];
  const ways: [label: string, before: Step[], archives: Step[], undo: (typeof DEEP)[number][0], rows: string[]][] = [
    ["a project on Home, with everything in it", [], [["archive_node", "top"]], "top", ["dishes", "home", "move", "quote", "shed", "shelf", "tool", "top"]],
    ["on level 1", [], [["archive_node", "home"]], "home", ["dishes", "home", "move", "quote", "shed", "tool", "top"]],
    ["on level 2", [], [["archive_node", "move"]], "move", ["home", "move", "quote"]],
    ["with a task and a project in Trash inside", [["soft_delete_bit", "quote"], ["soft_delete_node", "shed"]], [["archive_node", "home"]], "home", ["dishes", "home", "move", "quote", "shed", "tool", "top"]],
    ["with a project archived long before inside, which stays", [["archive_node", "shed"]], [["archive_node", "home"]], "home", ["dishes", "home", "move", "quote", "top"]],
    ["with such a project in Trash too", [["archive_node", "shed"], ["soft_delete_node", "shed"]], [["archive_node", "home"]], "home", ["dishes", "home", "move", "quote", "top"]],
    ["집안일 archived after 이사", [], [["archive_node", "move"], ["archive_node", "home"]], "move", ["dishes", "home", "move", "quote", "shed", "tool", "top"]],
    ["집안일 archived 5 seconds after 이사", [], [["archive_node", "move", 5000], ["archive_node", "home"]], "move", ["dishes", "home", "move", "quote", "shed", "tool", "top"]],
    ["집안일 and 살림 archived after 이사", [], [["archive_node", "move"], ["archive_node", "home"], ["archive_node", "top"]], "move", ["dishes", "home", "move", "quote", "shed", "shelf", "tool", "top"]],
    ["집안일 and 살림 after it, all within 5 seconds", [], [["archive_node", "move", 2000], ["archive_node", "home", 2000], ["archive_node", "top"]], "move", ["dishes", "home", "move", "quote", "shed", "shelf", "tool", "top"]],
    ["살림 archived after 이사, 집안일 along with it", [], [["archive_node", "move"], ["archive_node", "top"]], "move", ["dishes", "home", "move", "quote", "shed", "shelf", "tool", "top"]],
    ["살림 archived after 집안일, 이사 along with that", [], [["archive_node", "home"], ["archive_node", "top"]], "home", ["dishes", "home", "move", "quote", "shed", "shelf", "tool", "top"]],
    ["집안일 after 이사, with a project archived long before beside it, which stays", [["archive_node", "shed"]], [["archive_node", "move"], ["archive_node", "home"]], "move", ["dishes", "home", "move", "quote", "top"]],
  ];
  it.each(ways.map((w) => [w[0], w] as const))("%s", async (_label, [, before, archives, name, rows]) => {
    await inScene(DEEP, async (s) => {
      await steps(s, ...before);
      const was = await shape(s.db);
      const plain = await s.rows();
      await steps(s, ...archives);
      const sent = await s.rows();
      const e = await undone(s, name);
      expect(e.result).toEqual({ id: s.i[name], went_home: null });
      expect(written(e)).toEqual(rows);
      expect(await shape(s.db)).toEqual(was);
      // Each row that came back was written once; the live one above only got its mtime.
      const after = await s.rows();
      for (const [n, row] of Object.entries(after) as [keyof typeof after, Row][]) {
        expect(row.version, n).toBe(sent[n].archived_at !== null && plain[n].archived_at === null ? up(sent[n]) : sent[n].version);
      }
      // A second call finds it live.
      expect(written(await nothing(s, () => s.undoArchive(name, sent[name].archived_at)))).toEqual([name]);
    });
  });

  it("each project that came back by itself gives the one above its mtime; the Favorites do not come back", async () => {
    await inScene(DEEP, async (s) => {
      await s.owner(() => sql(s.db, "update app.nodes set favorite_order = 0 where id = $1; update app.nodes set favorite_order = 1 where id = $2", [s.i.home, s.i.move]));
      await steps(s, ["archive_node", "move"], ["archive_node", "home"]);
      await undone(s, "move");
      const [after, t] = [await s.rows(), await now(s.db)];
      for (const n of ["top", "home"] as const) expect(after[n].mtime, n).toBe(t);
      for (const n of ["move", "shed"] as const) expect(after[n].mtime, n).toBe(1);
      for (const n of ["home", "move"] as const) expect(after[n].favorite_order, n).toBeNull();
    });
  });
});

describe("two Undos", () => {
  it.each([[3000, true], [5000, true], [5001, false], [MINUTE, false]])("집안일 archived %i ms after 이사, its Undo first: 이사 is back with it: %s", async (ms, along) => {
    await inScene(LEVEL1, async (s) => {
      const was = await shape(s.db);
      await steps(s, ["archive_node", "move", ms], ["archive_node", "home"]);
      await undone(s, "home");
      expect(await s.row("home")).toMatchObject(LIVE);
      expect((await s.row("move")).archived_at === null).toBe(along);
      const e = along ? await nothing(s, () => undo(s, "move")) : await undone(s, "move");
      expect(written(e)).toEqual(along ? ["move"] : ["home", "move", "paint", "quote", "room"]);
      expect(await shape(s.db)).toEqual(was);
    });
  });

  it("the Undo of 이사 first: that of 집안일 writes nothing", async () => {
    await inScene(LEVEL1, async (s) => {
      await steps(s, ["archive_node", "move"], ["archive_node", "home"]);
      const at = (await s.row("home")).archived_at;
      await undone(s, "move");
      expect(await nothing(s, () => s.undoArchive("home", at))).toMatchObject({ status: "applied", result: { id: s.i.home, went_home: null } });
    });
  });

  // By the letter: 방 went 4 seconds before 이사 and 이사 4 seconds before 집안일, so 방 is in the time of 이사 alone.
  it("three archives 4 seconds apart: the order of the Undos decides whether the innermost stays", async () => {
    for (const first of ["move", "home"] as const) {
      await inScene(LEVEL1, async (s) => {
        await steps(s, ["archive_node", "room", 4000], ["archive_node", "move", 4000], ["archive_node", "home"]);
        const at = { move: (await s.row("move")).archived_at, home: (await s.row("home")).archived_at };
        await undone(s, first);
        expect((await s.undoArchive(first === "move" ? "home" : "move", at[first === "move" ? "home" : "move"])).status).toBe("applied");
        for (const n of ["home", "dishes", "move", "quote"] as const) expect(await s.row(n), n).toMatchObject(LIVE);
        for (const n of ["room", "paint"] as const) expect((await s.row(n)).archived_at === null, n).toBe(first === "move");
      });
    }
  });
});

describe("what was archived with it, by its time", () => {
  it.each([[5000, true], [5001, false]])("방, archived %i ms before 이사, comes back: %s", async (ms, back) => {
    await inScene(LEVEL1, async (s) => {
      await steps(s, ["archive_node", "room", ms], ["archive_node", "move"]);
      await undone(s, "move");
      expect((await s.row("quote")).archived_at).toBeNull();
      for (const n of ["room", "paint"] as const) expect((await s.row(n)).archived_at === null, n).toBe(back);
    });
  });

  it("방, archived again since 이사 came back once, keeps its own cover", async () => {
    await inScene(LEVEL1, async (s) => {
      await s.go("archive_node", "move");
      await s.wait(1000);
      const value = undoOf(await s.go("unarchive_node", "move"))!;
      await s.wait(1000);
      await s.go("archive_node", "room");
      await s.wait(1000);
      // The Undo of that restore puts 이사 back where it was, with a time 2 seconds before that of 방.
      expect((await s.undoRestore(aged(value, 2000))).status).toBe("applied");
      await undone(s, "move");
      expect(await s.row("quote")).toMatchObject(LIVE);
      expect((await s.row("room")).archived_at).not.toBeNull();
    });
  });

  // An old tab can still archive a task by itself (until the contract of archive_bit()).
  it("a task that was archived alone long before comes back too, and one in Trash loses its archivedAt", async () => {
    await inScene(DEEP, async (s) => {
      await steps(s, ["archive_bit", "dishes", DAY], ["archive_bit", "quote"], ["soft_delete_bit", "quote", DAY], ["archive_node", "move"], ["archive_node", "home"]);
      await undone(s, "move");
      expect(await s.row("dishes")).toMatchObject(LIVE);
      expect(await s.row("quote")).toMatchObject({ archived_at: null, version: 4 });
      expect((await s.row("quote")).deleted_at).not.toBeNull();
      expect((await s.go("restore_bit", "quote")).status).toBe("applied");
      expect(await s.row("quote")).toMatchObject(LIVE);
    });
  });

  it("such a task can be the reason for a full Grid", async () => {
    await inScene(LEVEL1, async (s) => {
      await steps(s, ["archive_bit", "quote", DAY]);
      await fill(s.db, s.owner, user.id, s.i.move, 2, [{ x: (await s.row("room")).x as number, y: (await s.row("room")).y as number }]);
      await steps(s, ["archive_node", "move"]);
      expect((await nothing(s, () => undo(s, "move"))).rejection).toEqual({ code: "grid_full" });
    });
  });
});

describe("to Home", () => {
  it("집안일 is in Trash: 이사 goes to the first free cell of Home, with its levels, and says so", async () => {
    for (const archived of [false, true]) {
      await inScene(LEVEL1, async (s) => {
        // Archived after it as well, and then in Trash: Trash decides.
        await steps(s, ["archive_node", "move"], ...(archived ? [["archive_node", "home"]] as const : []), ["soft_delete_node", "home"]);
        const before = await s.rows();
        const e = await undone(s, "move");
        expect(e.result).toEqual({ id: s.i.move, went_home: s.i.move });
        expect(written(e)).toEqual(["move", "paint", "quote", "room"]);
        const after = await s.rows();
        expect(after.move).toEqual({ ...still(before.move), ...LIVE, parent_id: null, level: 0, x: 0, y: 0, version: up(before.move) });
        expect(after.room).toEqual({ ...still(before.room), ...LIVE, level: 1, version: up(before.room) });
        for (const n of ["home", "dishes"] as const) expect(after[n], n).toEqual(still(before[n]));
      });
    }
  });

  it("집안일 alone goes there, out of 살림 in Trash, with 이사 inside it; a project archived long before stays archived in it", async () => {
    await inScene(DEEP, async (s) => {
      await steps(s, ["archive_node", "shed"], ["archive_node", "move"], ["archive_node", "home"], ["soft_delete_node", "top"]);
      const before = await s.rows();
      const e = await undone(s, "move");
      expect(e.result).toEqual({ id: s.i.move, went_home: s.i.home });
      expect(written(e)).toEqual(["dishes", "home", "move", "quote", "shed"]);
      const after = await s.rows();
      const t = await now(s.db);
      expect(after.home).toEqual({ ...before.home, ...LIVE, parent_id: null, level: 0, x: 0, y: 0, version: up(before.home), mtime: t });
      expect(after.move).toEqual({ ...still(before.move), ...LIVE, level: 1, version: up(before.move) });
      expect(after.shed).toEqual({ ...still(before.shed), level: 1, version: up(before.shed) });
      expect(after.tool).toEqual(still(before.tool));
      for (const n of ["top", "shelf"] as const) expect(after[n], n).toEqual(still(before[n]));
    });
  });

  it("집안일 deleted for good: 이사 is on Home already, so it did not go there", async () => {
    await inScene(LEVEL1, async (s) => {
      await steps(s, ["archive_node", "move"], ["soft_delete_node", "home"], ["hard_delete_node", "home"]);
      const e = await undone(s, "move");
      expect(e.result).toEqual({ id: s.i.move, went_home: null });
      expect(await s.row("move")).toMatchObject({ ...LIVE, parent_id: null, level: 0, x: 0, y: 0 });
      expect(await s.row("room")).toMatchObject({ ...LIVE, level: 1 });
    });
  });

  it("집안일 moved meanwhile, or restored from Trash: 이사 is in its own cell there", async () => {
    await inScene([...LEVEL1, ["yard", null]] as const satisfies Plan, async (s) => {
      const own = cell(await s.row("move"));
      await steps(s, ["archive_node", "room"], ["soft_delete_node", "room"], ["hard_delete_node", "room"], ["archive_node", "move"]);
      expect((await call(s.db, "update_node", [s.i.home, { parent_id: s.i.yard, x: 4, y: 4 }])).status).toBe("applied");
      await steps(s, ["soft_delete_node", "home"], ["restore_node", "home"]);
      expect((await undone(s, "move")).result).toMatchObject({ went_home: null });
      const r = await s.row("move");
      expect(r).toMatchObject({ ...LIVE, parent_id: s.i.home, level: 2 });
      expect(cell(r)).toEqual(own);
    });
  });
});

describe("the cell", () => {
  const taken = (s: Pick<Scene<Plan>, "db" | "owner">, parent: string | null, level: number, r: Row) =>
    s.owner(() => addNode(s.db, user.id, { title: "taken", parentId: parent, level, x: r.x as number, y: r.y as number, mtime: 1 }));

  it("its own taken: the first free one of the left half, then of the right half", async () => {
    for (const [free, to] of [[undefined, [0, 0]], [[{ x: 13, y: 1 }, { x: 10, y: 3 }], [13, 1]]] as const) {
      await inScene(LEVEL2, async (s) => {
        await steps(s, ["archive_node", "move"]);
        if (free) await fill(s.db, s.owner, user.id, s.i.home, 2, [...free]);
        else await taken(s, s.i.home, 2, await s.row("move"));
        await undone(s, "move");
        expect(cell(await s.row("move"))).toEqual(to);
      });
    }
  });

  it("taken before 집안일 was archived too: a project keeps it, a task gives way to 이사", async () => {
    await inScene([...LEVEL1, ["later", "home"], ["note", "home", "bit"]] as const satisfies Plan, async (s) => {
      const own = await s.row("move");
      for (const n of ["later", "note"] as const) {
        await s.db.query("savepoint whole");
        await steps(s, ["archive_node", "move"]);
        await s.owner(() => sql(s.db, `update app.${n === "later" ? "nodes" : "bits"} set x = $2, y = $3 where id = $1`, [s.i[n], own.x, own.y]));
        await steps(s, ["archive_node", "home"]);
        await undone(s, "move");
        const keeps = n === "later";
        expect(cell(await s.row(n)).join() === cell(own).join(), n).toBe(keeps);
        expect(cell(await s.row("move")).join() === cell(own).join(), n).toBe(!keeps);
        await s.db.query("rollback to savepoint whole");
      }
    });
  });

  it.each([
    ["the Grid of 이사", ["archive_node", "move"], "home", undefined],
    ["the Grid one level up, 집안일 archived after it", ["archive_node", "home"], "top", undefined],
    ["Home, 집안일 in Trash", ["soft_delete_node", "home"], null, true],
    ["Home, 살림 archived after it", ["archive_node", "top"], null, true],
  ] as const)("a full Grid: %s: grid_full, nothing written", async (_label, [fn, name], parent, home) => {
    await inScene(DEEP, async (s) => {
      await steps(s, ["archive_node", "move"], ...(name === "move" ? [] : [[fn, name]] as const));
      await fill(s.db, s.owner, user.id, parent && s.i[parent], parent === null ? 0 : parent === "top" ? 1 : 2);
      const e = await nothing(s, () => undo(s, "move"));
      expect(e).toMatchObject({ status: "rejected", result: null });
      expect(e.rejection).toEqual({ code: "grid_full", ...(home ? { home } : {}) });
      expect(written(e)).toEqual(["move"]);
    });
  });
});

describe("meanwhile", () => {
  it("live, or archived again later: applied, nothing written", async () => {
    await inScene(LEVEL1, async (s) => {
      await s.go("archive_node", "move");
      for (const [ms, again] of [[1000, 1000], [MINUTE, MINUTE]]) {
        await s.wait(ms);
        const at = Number((await s.row("move")).archived_at);
        await s.go("unarchive_node", "move");
        expect(await nothing(s, () => s.undoArchive("move", at))).toMatchObject({ status: "applied", result: { id: s.i.move, went_home: null } });
        await s.wait(again);
        await s.go("archive_node", "move");
        const e = await nothing(s, () => s.undoArchive("move", at - again));
        expect(e).toMatchObject({ status: "applied", result: { id: s.i.move, went_home: null } });
        expect(written(e)).toEqual(["move"]);
      }
    });
  });

  it.each([[0, true], [5000, true], [5001, false], [-1, false]])("a time %i ms after that of the project brings it back: %s", async (ms, back) => {
    await inScene(LEVEL2, async (s) => {
      await steps(s, ["archive_node", "move"]);
      const at = Number((await s.row("move")).archived_at);
      expect((await s.undoArchive("move", at + ms)).status).toBe("applied");
      expect((await s.row("move")).archived_at === null).toBe(back);
    });
  });

  it("in Trash by then, by itself or with 집안일: invalid_target with its row", async () => {
    for (const sent of [["move"], ["home", "move"]] as const) {
      await inScene(LEVEL1, async (s) => {
        await steps(s, ["archive_node", "move"], ...sent.map((n) => ["soft_delete_node", n] as const));
        const e = await nothing(s, () => undo(s, "move"));
        expect(e).toMatchObject({ status: "rejected", result: null, rejection: { code: "invalid_target" } });
        expect(written(e)).toEqual(["move"]);
      });
    }
  });

  // By the letter: every archived project above comes back, also one that has been in the Archive for long.
  it("집안일, put back into the Archive by the Undo of its restore, comes out with the 이사 that was archived in between", async () => {
    await inScene(LEVEL1, async (s) => {
      await steps(s, ["archive_node", "home", 300 * DAY]);
      const value = undoOf(await s.go("unarchive_node", "home"))!;
      await steps(s, ["archive_node", "move"]);
      expect((await s.undoRestore(value)).status).toBe("applied");
      expect(Number((await s.row("move")).archived_at) - Number((await s.row("home")).archived_at)).toBeGreaterThan(200 * DAY);
      await undone(s, "move");
      for (const [n, row] of Object.entries(await s.rows())) expect(row, n).toMatchObject(LIVE);
    });
  });
});

describe("what is sent", () => {
  it("no time or one below 0: invalid_input; no Node of the account: not_found; a system Node is live", async () => {
    await inScene(LEVEL1, async (s) => {
      const inbox = await s.owner(() => addNode(s.db, user.id, { systemRole: "inbox", title: "inbox", x: 0, y: 0, mtime: 1 }));
      await steps(s, ["archive_node", "move"]);
      for (const at of [null, -1]) {
        expect(await nothing(s, () => s.undoArchive("move", at))).toEqual({ status: "rejected", result: null, changes: {}, rejection: { code: "invalid_input" } });
      }
      expect((await nothing(s, () => s.undoArchive("move", 0))).status).toBe("applied");
      for (const id of [randomUUID(), s.i.quote]) {
        expect(await call(s.db, "undo_archive_node", [id, 5])).toEqual({ status: "rejected", result: null, changes: {}, rejection: { code: "not_found" } });
      }
      const e = await nothing(s, () => call(s.db, "undo_archive_node", [inbox, 5]));
      expect(e.status).toBe("applied");
      expect(written(e)).toEqual(["inbox"]);
    });
  });

  it("no account, and an account that is being deleted, are refused", async () => {
    await withActor(authed(user), async (db, owner) => {
      expect(await call(db, "undo_archive_node", [randomUUID(), 5])).toMatchObject({ rejection: { code: "account_missing" } });
      await owner(async () => { await account(db, user.id); await sql(db, "update app.accounts set deletion_requested_at = 5 where user_id = $1", [user.id]); });
      expect(await call(db, "undo_archive_node", [randomUUID(), 5])).toMatchObject({ rejection: { code: "account_deleting" } });
    });
  });
});

describe("another account and the deployed calls", () => {
  it("leaves another account's rows untouched and sees nothing of them", async () => {
    await withActor(authed(user), async (db, owner) => {
      const [mine, theirs] = await owner(async () => {
        const made = [];
        for (const u of [user, stranger]) {
          await account(db, u.id);
          const i = await grow(db, u.id, LEVEL1);
          await sql(db, "update app.nodes set archived_at = 100000 where user_id = $1; update app.bits set archived_at = 100000 where user_id = $1", [u.id]);
          made.push(i);
        }
        return made;
      });
      const rows = () => owner(async () => (await db.query("select to_jsonb(n) as r from app.nodes n where user_id = $1 union all select to_jsonb(b) from app.bits b where user_id = $1 order by 1", [stranger.id])).rows);
      const before = await rows();
      expect(await call(db, "undo_archive_node", [theirs.move, 100_000])).toEqual({ status: "rejected", result: null, changes: {}, rejection: { code: "not_found" } });
      const e = await call(db, "undo_archive_node", [mine.move, 100_000]);
      expect(written(e)).toEqual(["dishes", "home", "move", "paint", "quote", "room"]);
      expect([...e.changes.nodes!.upserted, ...e.changes.bits!.upserted].every((r) => r.user_id === user.id)).toBe(true);
      expect(await rows()).toEqual(before);
    });
  });

  it("before + changes equals after, and a row left out of `changes` fails it", async () => {
    await inScene(DEEP, async (s) => {
      await steps(s, ["archive_node", "shed"], ["archive_node", "move"], ["archive_node", "home"], ["soft_delete_node", "top"]);
      const at = (await s.row("move")).archived_at;
      await s.owner(() => sql(s.db, "update app.nodes set mtime = 1; update app.bits set mtime = 1"));
      // `shed` only changes its level.
      for (const [table, id] of [["nodes", s.i.home], ["nodes", s.i.shed], ["bits", s.i.quote]] as const) {
        await s.db.query("savepoint whole");
        await expect(assertChangeSet(s.db, user.id, async (c) => {
          const e = (await call(c, "undo_archive_node", [s.i.move, at])) as unknown as ChangeEnvelope;
          const kept = e.changes[table]!.upserted.filter((r) => r.id !== id);
          return { ...e, changes: { ...e.changes, [table]: { upserted: kept, deleted: [] } } };
        })).rejects.toThrow(/change set does not match/);
        await s.db.query("rollback to savepoint whole");
      }
      expect(written(await undone(s, "move"))).toEqual(["dishes", "home", "move", "quote", "shed"]);
    });
  });

  it("answers the calls of the deployed code through REST, with their arguments, and the new one", async () => {
    const u = await createTestUser("ua-rest");
    const client = await signedInClient(u);
    const rpc = async (fn: string, args: Record<string, unknown>) => {
      const { data, error } = await client.rpc(fn, args);
      expect(error, fn).toBeNull();
      return data as Envelope;
    };
    await rpc("ensure_account", {});
    const [home, move, task] = [randomUUID(), randomUUID(), randomUUID()];
    await rpc("create_node", { p_id: home, p_values: { title: "h", color: "hsl(1, 50%, 50%)", icon: "Home", parent_id: null, x: 17, y: 8 } });
    await rpc("create_node", { p_id: move, p_values: { title: "m", color: "hsl(1, 50%, 50%)", icon: "Home", parent_id: home, x: 5, y: 5 } });
    await rpc("create_bit", { p_id: task, p_values: { title: "b", icon: "Home", parent_id: move, x: 5, y: 5 } });
    const row = (e: Envelope, id: string) => e.changes.nodes!.upserted.find((r) => r.id === id)!;
    const at = row(await rpc("archive_node", { p_id: move }), move).archived_at;
    await rpc("archive_node", { p_id: home });
    expect(await rpc("undo_archive_node", { p_id: move, p_archived_at: at })).toMatchObject({ status: "applied", result: { id: move, went_home: null } });
    // The calls whose bodies or helpers are new, as the code on `main` sends them.
    await rpc("archive_node", { p_id: move });
    expect(await rpc("unarchive_node", { p_id: move })).toMatchObject({ status: "applied", result: { id: move, undo: { id: move, state: "archive" } } });
    await rpc("soft_delete_node", { p_id: home });
    expect(await rpc("restore_bit", { p_id: task })).toMatchObject({ status: "applied", result: { id: task } });
    const sent = row(await rpc("soft_delete_node", { p_id: home }), home).deleted_at;
    expect(await rpc("undo_trash_node", { p_id: home, p_deleted_at: sent })).toMatchObject({ status: "applied", result: { id: home } });
    await rpc("soft_delete_node", { p_id: home });
    expect(await rpc("restore_node", { p_id: home })).toMatchObject({ status: "applied", result: { id: home } });
    await rpc("archive_bit", { p_id: task });
    expect(await rpc("unarchive_bit", { p_id: task })).toMatchObject({ status: "applied", result: { id: task } });
  }, 30_000);
});
