import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { describe, expect, it } from "vitest";
import { connect } from "./helpers/db";
import { addBit, addChunk, addNode, call, committed, openSession, stored, type Envelope } from "./helpers/lifecycle";
import { asWriter, free, restoreOf, run } from "./helpers/races";
import { beginRestore, exportOf, fingerprintOf, stageRestore } from "./helpers/restore";
import { signedInClient, type TestUser } from "./helpers/users";

// Task 331 (SCHEMA Locks, Order): the last functions that settle their locks again let the first ones go
// before they do. What a call holds is read from the helper or from a call that is refused: one that is
// applied writes the parent anyway, so its row is held whether or not it was locked first.

type Ids = Record<"a" | "b" | "c" | "d" | "t" | "s", string>;
type World = { u: TestUser; owner: Client; i: Ids };

const MOVED = "update app.bits set parent_id = $2 where id = $1";
// Held like this, a Node still lets another session move something into it (a key share).
const HOLD = "select id from app.nodes where id = $1 for no key update";
const LOCK = "select id from app.nodes where id = $1 for update";
const ascending = (count: number) => Array.from({ length: count }, () => randomUUID()).sort();
const pidOf = async (db: Client) => (await db.query("select pg_backend_pid() as pid")).rows[0].pid as number;

// The projects `a`, `b`, `c` and `d` on Home, their ids ascending unless `ids` gives them another order;
// `t` is a task of `a` and `s` its step.
async function inWorld(label: string, test: (w: World) => Promise<void>, ids = ascending(4)) {
  const { u, owner, node, bit } = await committed(label);
  try {
    const [a, b, c, d] = ids;
    for (const [n, id] of ids.entries()) await node({ id, x: n, y: 0, mtime: 1 });
    const t = await bit({ parentId: a, x: 0, y: 0, mtime: 1 });
    await test({ u, owner, i: { a, b, c, d, t, s: await addChunk(owner, u.id, { parentId: t }) } });
  } finally {
    await owner.end();
  }
}

const close = (sessions: Client[]) =>
  Promise.all(sessions.map(async (db) => {
    await db.query("rollback").catch(() => undefined);
    await db.end();
  }));

// `count` plain sessions with an open transaction each, and one that watches; closed whatever happens, the
// `callers` too, all at once, since one can wait for another.
async function withSessions(count: number, callers: Client[], test: (s: Client[], blocked: (db: Client, by?: Client) => Promise<void>) => Promise<void>) {
  const [watcher, ...sessions] = await Promise.all(Array.from({ length: count + 1 }, () => connect()));
  const blocked = async (db: Client, by?: Client) => {
    const pid = pids.get(db)!;
    for (let n = 0; n < 160; n += 1) {
      const blockers = (await watcher.query("select pg_blocking_pids($1) as by", [pid])).rows[0].by as number[];
      if (by === undefined ? blockers.length > 0 : blockers.includes(pids.get(by)!)) return;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    throw new Error("the session was never blocked");
  };
  const pids = new Map<Client, number>();
  try {
    for (const db of [...callers, ...sessions]) pids.set(db, await pidOf(db));
    for (const db of sessions) await db.query("begin");
    await test(sessions, blocked);
  } finally {
    await close([...sessions, ...callers, watcher]);
  }
}

// Ends with the value, or fails when it does not come: the other sessions stay open meanwhile.
const soon = <T>(promise: Promise<T>): Promise<T> =>
  Promise.race([promise, new Promise<T>((_, reject) => setTimeout(() => reject(new Error("still waiting")), 8000))]);
// Started now, awaited later: a rejection before that is not an unhandled one.
const start = <T>(promise: Promise<T>): Promise<T> => {
  promise.catch(() => undefined);
  return promise;
};
const code = (promise: Promise<unknown>) => promise.then(() => "no error", (e: { code?: string }) => e.code ?? String(e));

// A restore of the account to what it is now, called after `later` has changed it.
async function restoreTo(u: TestUser, later: () => Promise<void>) {
  const [id, backup] = [randomUUID(), await exportOf(u.id)];
  await later();
  await beginRestore(u.id, id);
  await stageRestore(u.id, id, backup);
  return run("restore_account", id, await fingerprintOf(u.id));
}

const gridFree = async (u: TestUser, node: string) => {
  const db = await connect();
  try {
    return (await db.query("select pg_try_advisory_xact_lock(hashtextextended('grid:' || $1 || ':' || $2, 0)) as free", [u.id, node])).rows[0].free as boolean;
  } finally {
    await db.end();
  }
};

// The two callers that lock a task's project and then the task. The promotion is one of a task in Trash,
// which is refused once its locks are settled.
const TRASHED = "update app.bits set deleted_at = 5 where id = $1";
const parentOf = async (db: Client, { u, i }: World) =>
  (await db.query("select parent_id from internal.lock_bit_and_node($1, $2)", [u.id, i.t])).rows[0].parent_id as string | null;
const lockers = [
  ["internal.lock_bit_and_node()", {
    prepare: async () => undefined,
    open: asWriter,
    call: parentOf,
    settledIn: (id: string): unknown => id,
    holdsGrid: false,
    gone: null as unknown,
  }],
  ["promote_bit_to_node()", {
    prepare: async ({ owner, i }: World) => void (await owner.query(TRASHED, [i.t])),
    open: openSession,
    call: (db: Client, { i }: World): Promise<unknown> => call(db, "promote_bit_to_node", [i.t]),
    settledIn: (id: string): unknown => expect.objectContaining({
      status: "rejected", rejection: { code: "invalid_target" }, changes: { bits: { upserted: [expect.objectContaining({ parent_id: id })], deleted: [] } },
    }),
    holdsGrid: true,
    gone: expect.objectContaining({ status: "rejected", rejection: { code: "not_found" } }) as unknown,
  }],
] as const;

describe.each(lockers)("%s", (name, f) => {
  const label = (n: string) => `ls-${n}-${name.length}`;

  it("holds the project and the task when nothing changes", async () => {
    await inWorld(label("one"), async (w) => {
      await f.prepare(w);
      const caller = await f.open(w.u);
      await withSessions(0, [caller], async () => {
        expect(await f.call(caller, w)).toEqual(f.settledIn(w.i.a));
        expect([await free(w.i.a), await free(w.i.t, "bits"), await free(w.i.b)]).toEqual([false, false, true]);
        expect(await gridFree(w.u, w.i.a)).toBe(!f.holdsGrid);
      });
    });
  }, 30_000);

  it("the task goes to another project while the call waits: that one is held, and the first one no more", async () => {
    await inWorld(label("once"), async (w) => {
      await f.prepare(w);
      const { u, i } = w;
      const caller = await f.open(u);
      await withSessions(1, [caller], async ([mover], blocked) => {
        await mover.query(HOLD, [i.a]);
        await mover.query(MOVED, [i.t, i.b]);
        const pending = start(f.call(caller, w));
        await blocked(caller, mover);
        await mover.query("commit");
        expect(await pending).toEqual(f.settledIn(i.b));
        expect([await free(i.b), await free(i.t, "bits")]).toEqual([false, false]);
        expect([await free(i.a), await gridFree(u, i.a), await gridFree(u, i.b)]).toEqual([true, true, !f.holdsGrid]);
      });
    });
  }, 30_000);

  it("the task goes on to another project three times: 40001, and nothing is written", async () => {
    // The task is live here, so a promotion that went on would write.
    await inWorld(label("three"), async (w) => {
      const { owner, i } = w;
      const caller = await f.open(w.u);
      await withSessions(3, [caller], async (gates, blocked) => {
        const stops = [i.a, i.b, i.c, i.d];
        await gates[0].query(HOLD, [stops[0]]);
        const pending = start(f.call(caller, w));
        for (const [n, gate] of gates.entries()) {
          await blocked(caller, gate);
          if (n < 2) await gates[n + 1].query(HOLD, [stops[n + 1]]);
          await gate.query(MOVED, [i.t, stops[n + 1]]);
          await gate.query("commit");
        }
        expect(await code(pending)).toBe("40001");
      });
      expect(await stored(owner, "bits", i.t)).toMatchObject({ parent_id: i.d, version: 1, mtime: 1 });
      for (const id of [i.a, i.b, i.c, i.d]) expect(await stored(owner, "nodes", id)).toMatchObject({ version: 1, mtime: 1 });
      expect((await owner.query("select 1 from app.nodes where user_id = $1", [w.u.id])).rowCount).toBe(4);
    });
  }, 30_000);

  it("restore_account() puts new rows in place of the ones it waited for: those are held", async () => {
    await inWorld(label("back"), async (w) => {
      await f.prepare(w);
      const { u, i } = w;
      const restore = await restoreOf(u);
      const [caller, first] = [await f.open(u), await openSession(u)];
      await withSessions(1, [caller, first], async ([], blocked) => {
        expect((await restore(first)).status).toBe("applied");
        const pending = start(f.call(caller, w));
        await blocked(caller);
        await first.query("commit");
        expect(await pending).toEqual(f.settledIn(i.a));
        expect([await free(i.a), await free(i.t, "bits"), await free(i.b)]).toEqual([false, false, true]);
      });
    });
  }, 30_000);

  it.each([true, false])("the task is deleted for good while the call waits (its project held as well: %s): not there", async (held) => {
    await inWorld(label(`gone-${held}`), async (w) => {
      await f.prepare(w);
      const { i } = w;
      const caller = await f.open(w.u);
      await withSessions(1, [caller], async ([other], blocked) => {
        if (held) await other.query(HOLD, [i.a]);
        await other.query("delete from app.chunks where parent_id = $1", [i.t]);
        await other.query("delete from app.bits where id = $1", [i.t]);
        const pending = start(f.call(caller, w));
        await blocked(caller, other);
        await other.query("commit");
        expect(await pending).toEqual(f.gone);
      });
    });
  }, 30_000);

  // The first try holds the old project and waits for the task; the second one waits for the new project,
  // which `holder` keeps. A session that waited for the old project must get it by then.
  it("who waits already for what the first try held gets it before the call ends", async () => {
    await inWorld(label("wait"), async (w) => {
      await f.prepare(w);
      const { u, i } = w;
      const [caller, creator] = [await f.open(u), await openSession(u)];
      await withSessions(3, [caller, creator], async ([mover, holder, third], blocked) => {
        await mover.query(MOVED, [i.t, i.b]);
        await holder.query(HOLD, [i.b]);
        const pending = start(f.call(caller, w));
        await blocked(caller, mover);
        const got = start(third.query(LOCK, [i.a]));
        await blocked(third, caller);
        await mover.query("commit");
        await blocked(caller, holder);
        expect((await soon(got)).rowCount).toBe(1);
        await third.query("commit");
        // The old Grid is open for a create too, while the call still waits.
        const made = await soon(start(run("create_bit", randomUUID(), JSON.stringify({ title: "n", icon: "Box", parent_id: i.a, x: 7, y: 7 }))(creator)));
        expect(made.status).toBe("applied");
        await holder.query("commit");
        expect(await pending).toEqual(f.settledIn(i.b));
      });
    });
  }, 30_000);
});

describe("a create in the old Grid beside a promotion", () => {
  it("waits for the Grid of the first try, and gets it when that try is given up", async () => {
    await inWorld("ls-old-grid", async (w) => {
      const { u, i } = w;
      const [caller, creator] = [await openSession(u), await openSession(u)];
      await withSessions(2, [caller, creator], async ([mover, holder], blocked) => {
        await mover.query(MOVED, [i.t, i.b]);
        await holder.query(HOLD, [i.b]);
        const pending = start(run("promote_bit_to_node", i.t)(caller));
        await blocked(caller, mover);
        const made = start(run("create_bit", randomUUID(), JSON.stringify({ title: "n", icon: "Box", parent_id: i.a, x: 7, y: 7 }))(creator));
        await blocked(creator, caller);
        await mover.query("commit");
        await blocked(caller, holder);
        expect((await soon(made)).status).toBe("applied");
        await holder.query("commit");
        expect((await pending).status).toBe("applied");
      });
    });
  }, 30_000);
});

// Built so that the order of the locks is certain: each ends in 40P01 when the first locks are kept.
describe("no deadlock", () => {
  it("a step's edit whose task went to a project with a lower id, beside a call that holds that one and wants the old one", async () => {
    const [low, high, c, d] = ascending(4);
    await inWorld("ls-dl-step", async ({ u, owner, i }) => {
      const caller = await openSession(u);
      await withSessions(2, [caller], async ([mover, third], blocked) => {
        await mover.query(MOVED, [i.t, low]);
        await third.query(HOLD, [low]);
        const pending = start(run("update_chunk", i.s, { title: "new" })(caller));
        await blocked(caller, mover);
        await mover.query("commit");
        await blocked(caller, third);
        await third.query(LOCK, [high]);
        await third.query("commit");
        expect((await pending).status).toBe("applied");
        await caller.query("commit");
      });
      expect(await stored(owner, "chunks", i.s)).toMatchObject({ title: "new" });
      expect((await stored(owner, "nodes", low)).mtime).toBe((await stored(owner, "bits", i.t)).mtime);
      expect(await stored(owner, "nodes", high)).toMatchObject({ mtime: 1 });
    }, [high, low, c, d]);
  }, 30_000);

  it("a promotion whose task went to another project, beside a create that wants the new Grid", async () => {
    await inWorld("ls-dl-grid", async ({ u, owner, i }) => {
      const [caller, creator] = [await openSession(u), await openSession(u)];
      await withSessions(2, [caller, creator], async ([mover, holder], blocked) => {
        await mover.query(MOVED, [i.t, i.b]);
        await holder.query(HOLD, [i.b]);
        const pending = start(run("promote_bit_to_node", i.t)(caller));
        await blocked(caller, mover);
        await mover.query("commit");
        await blocked(caller, holder);
        const made = start(run("create_bit", randomUUID(), JSON.stringify({ title: "n", icon: "Box", parent_id: i.b, x: 7, y: 7 }))(creator).then(async (e) => {
          await creator.query("commit");
          return e;
        }));
        await blocked(creator);
        await holder.query("commit");
        expect(await pending).toMatchObject({ status: "applied", changes: { bits: { deleted: [i.t] } } });
        await caller.query("commit");
        expect((await made).status).toBe("applied");
      });
      expect(await stored(owner, "bits", i.t)).toBeUndefined();
      const inside = await owner.query("select level, x, y from app.nodes where parent_id = $1", [i.b]);
      expect(inside.rows).toEqual([{ level: 1, x: 0, y: 0 }]);
    });
  }, 30_000);
});

// The Nodes of a move, named by letters: `m` is in `p` with `k` inside it and is to go into `g`, where a task
// has the cell 0,0; `f`, `q` and `r` are other projects on Home. `byId` gives the letters in the order of
// their ids.
type Move = { u: TestUser; owner: Client; i: Record<string, string>; to: (x: number, y?: number) => (db: Client) => Promise<Envelope> };
async function inMove(label: string, byId: string, test: (w: Move) => Promise<void>) {
  const { u, owner } = await committed(label);
  try {
    const ids = ascending(byId.length);
    const i = Object.fromEntries([...byId].map((letter, n) => [letter, ids[n]])) as Record<string, string>;
    const above: Record<string, string> = { m: "p", k: "m" };
    for (const [n, letter] of [..."pgfqrmk"].filter((l) => l in i).entries()) {
      await addNode(owner, u.id, { id: i[letter], title: letter, x: n, y: 1, mtime: 1, parentId: above[letter] ? i[above[letter]] : null, level: "mk".indexOf(letter) + 1 });
    }
    await addBit(owner, u.id, { parentId: i.g, x: 0, y: 0, mtime: 1 });
    await test({ u, owner, i, to: (x, y = 0) => run("update_node", i.m, { parent_id: i.g, x, y }) });
  } finally {
    await owner.end();
  }
}
const INTO = "update app.nodes set parent_id = $2 where id = $1";
const TAKEN = { status: "rejected", rejection: { code: "cell_taken" } };
const heldOf = async (i: Record<string, string>) => {
  let out = "";
  for (const letter of Object.keys(i).sort()) if (!(await free(i[letter]))) out += letter;
  return out;
};

describe("a move by update_node()", () => {
  it("holds the Node, what is inside it, the target with the Nodes above it, and the old project", async () => {
    await inMove("ls-mv-one", "pgfqmk", async ({ u, owner, i, to }) => {
      await owner.query("update app.nodes set parent_id = $2, level = 1 where id = $1", [i.g, i.f]);
      const caller = await openSession(u);
      await withSessions(0, [caller], async () => {
        // `k` would be on level 3.
        expect(await to(0)(caller)).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
        expect(await heldOf(i)).toBe("fgkmp");
      });
    });
  }, 30_000);

  it.each([
    ["the Node goes to another project", "pqgmk", "gkmq", TAKEN, (db: Client, i: Move["i"]) => db.query(INTO, [i.m, i.q])],
    ["another Node comes into it", "pqgmk", "gkmpq", TAKEN, (db: Client, i: Move["i"]) => db.query("update app.nodes set parent_id = $2, level = 2 where id = $1", [i.q, i.m])],
    ["the target goes into another project", "pqgmk", "gkmpq", { status: "rejected", rejection: { code: "invalid_target" } }, (db: Client, i: Move["i"]) => db.query("update app.nodes set parent_id = $2, level = 1 where id = $1", [i.g, i.q])],
  ] as const)("changed once: %s while the call waits, and it holds what it is then", async (name, byId, held, answer, change) => {
    await inMove(`ls-mv-once-${name.length}`, byId, async ({ u, i, to }) => {
      const caller = await openSession(u);
      await withSessions(1, [caller], async ([mover], blocked) => {
        await mover.query(HOLD, [i.p]);
        await change(mover, i);
        const pending = start(to(0)(caller));
        await blocked(caller, mover);
        await mover.query("commit");
        expect(await pending).toMatchObject(answer);
        expect(await heldOf(i)).toBe(held);
      });
    });
  }, 30_000);

  it("the Node goes on to another project three times: 40001, and nothing is written", async () => {
    await inMove("ls-mv-three", "pqrfgmk", async ({ u, owner, i, to }) => {
      const caller = await openSession(u);
      await withSessions(3, [caller], async (gates, blocked) => {
        const stops = [i.p, i.q, i.r, i.f];
        await gates[0].query(HOLD, [stops[0]]);
        const pending = start(to(3)(caller));
        for (const [n, gate] of gates.entries()) {
          await blocked(caller, gate);
          if (n < 2) await gates[n + 1].query(HOLD, [stops[n + 1]]);
          await gate.query(INTO, [i.m, stops[n + 1]]);
          await gate.query("commit");
        }
        expect(await code(pending)).toBe("40001");
      });
      expect(await stored(owner, "nodes", i.m)).toMatchObject({ parent_id: i.f, level: 1 });
      const { rows } = await owner.query("select version, mtime::int from app.nodes where user_id = $1", [u.id]);
      expect(rows).toEqual(Array.from({ length: 7 }, () => ({ version: 1, mtime: 1 })));
    });
  }, 30_000);

  it("restore_account() puts new rows in place of the ones it waited for: those are held", async () => {
    await inMove("ls-mv-back", "pqgmk", async ({ u, i, to }) => {
      const restore = await restoreOf(u);
      const [caller, first] = [await openSession(u), await openSession(u)];
      await withSessions(0, [caller, first], async (_, blocked) => {
        expect((await restore(first)).status).toBe("applied");
        const pending = start(to(0)(caller));
        await blocked(caller, first);
        await first.query("commit");
        expect(await pending).toMatchObject(TAKEN);
        expect(await heldOf(i)).toBe("gkmp");
      });
    });
  }, 30_000);

  // `q` has the lowest id: once the call waits for it, it must hold no other Node.
  it("the Node went to a third project meanwhile: that one is locked in its turn, touched and in the answer", async () => {
    await inMove("ls-mv-third", "qpgmk", async ({ u, owner, i, to }) => {
      const caller = await openSession(u);
      await withSessions(2, [caller], async ([mover, holder], blocked) => {
        await mover.query(INTO, [i.m, i.q]);
        await holder.query(HOLD, [i.q]);
        const pending = start(to(3)(caller));
        await blocked(caller, mover);
        await mover.query("commit");
        await blocked(caller, holder);
        expect(await heldOf(i)).toBe("q");
        await holder.query("commit");
        const e = await pending;
        expect(e.status).toBe("applied");
        expect(e.changes.nodes!.upserted.map((row) => row.id).sort()).toEqual([i.g, i.m, i.q].sort());
        await caller.query("commit");
      });
      const moved = await stored(owner, "nodes", i.m);
      expect(moved).toMatchObject({ parent_id: i.g, level: 1, x: 3, y: 0, version: 2, mtime: 1 });
      for (const letter of ["q", "g"]) expect((await stored(owner, "nodes", i[letter])).mtime, letter).not.toBe(1);
      expect(await stored(owner, "nodes", i.p)).toMatchObject({ mtime: 1 });
    });
  }, 30_000);

  it("a new cell in the same project, and the Node goes to another one meanwhile: 40001, without a wait for that one", async () => {
    await inMove("ls-mv-cell", "pqgmk", async ({ u, owner, i }) => {
      const caller = await openSession(u);
      await withSessions(2, [caller], async ([mover, holder], blocked) => {
        await mover.query(INTO, [i.m, i.q]);
        await holder.query(HOLD, [i.q]);
        const pending = start(run("update_node", i.m, { x: 9, y: 9 })(caller));
        await blocked(caller, mover);
        await mover.query("commit");
        expect(await soon(code(pending))).toBe("40001");
      });
      expect(await stored(owner, "nodes", i.m)).toMatchObject({ parent_id: i.q, version: 1 });
    });
  }, 30_000);

  it("to Home, and from Home: it holds the Node, what is inside it and the project on the other side", async () => {
    await inMove("ls-mv-home", "pgmk", async ({ u, owner, i, to }) => {
      const caller = await openSession(u);
      await withSessions(0, [caller], async () => {
        // The cell of `p` on Home.
        expect(await run("update_node", i.m, { parent_id: null, x: 0, y: 1 })(caller)).toMatchObject(TAKEN);
        expect(await heldOf(i)).toBe("kmp");
      });
      await owner.query("update app.nodes set parent_id = null, level = 0, x = 9 where id = $1", [i.m]);
      const second = await openSession(u);
      await withSessions(0, [second], async () => {
        expect(await to(0)(second)).toMatchObject(TAKEN);
        expect(await heldOf(i)).toBe("gkm");
      });
    });
  }, 30_000);

  it("restore_account() puts the Node back into another project: that one is held and touched", async () => {
    await inMove("ls-mv-file", "pqgmk", async ({ u, owner, i, to }) => {
      const restore = await restoreTo(u, async () => void (await owner.query(INTO, [i.m, i.q])));
      const [caller, first] = [await openSession(u), await openSession(u)];
      await withSessions(0, [caller, first], async (_, blocked) => {
        expect((await restore(first)).status).toBe("applied");
        const pending = start(to(3)(caller));
        await blocked(caller, first);
        await first.query("commit");
        const e = await pending;
        expect(e.changes.nodes!.upserted.map((row) => row.id).sort()).toEqual([i.g, i.m, i.p].sort());
        expect(await heldOf(i)).toBe("gkmp");
        await caller.query("commit");
      });
      expect((await stored(owner, "nodes", i.p)).mtime).not.toBe(1);
      expect(await stored(owner, "nodes", i.q)).toMatchObject({ mtime: 1 });
    });
  }, 30_000);

  // Built so that the order of the locks is certain: 40P01 when the first locks are kept.
  it("its target goes into a project with a lower id, beside a call that holds that one and wants the Node: no deadlock", async () => {
    await inMove("ls-mv-dl", "fpmg", async ({ u, owner, i, to }) => {
      const caller = await openSession(u);
      await withSessions(2, [caller], async ([mover, third], blocked) => {
        await mover.query("update app.nodes set parent_id = $2, level = 1 where id = $1", [i.g, i.f]);
        await third.query(HOLD, [i.f]);
        const pending = start(to(3)(caller));
        await blocked(caller, mover);
        const got = start(third.query(LOCK, [i.p]));
        await blocked(third, caller);
        await mover.query("commit");
        // The Node above the target is the only one it waits for now; `third` waited for `p` and has it.
        await soon(got);
        await blocked(caller, third);
        await third.query(LOCK, [i.m]);
        await third.query("commit");
        expect((await pending).status).toBe("applied");
        await caller.query("commit");
      });
      expect(await stored(owner, "nodes", i.m)).toMatchObject({ parent_id: i.g, level: 2 });
    });
  }, 30_000);
});

describe("a plain field edit by update_node()", () => {
  it("after a restore of the account it holds the restored row", async () => {
    await inMove("ls-field", "pqgmk", async ({ u, i }) => {
      const restore = await restoreOf(u);
      const [caller, first] = [await openSession(u), await openSession(u)];
      await withSessions(0, [caller, first], async (_, blocked) => {
        expect((await restore(first)).status).toBe("applied");
        // Its title as it is: nothing is written, so only the lock can hold it.
        const pending = start(run("update_node", i.m, { title: "m" })(caller));
        await blocked(caller, first);
        await first.query("commit");
        expect(await pending).toEqual({ status: "applied", result: null, changes: {} });
        expect(await heldOf(i)).toBe("m");
      });
    });
  }, 30_000);
});

type Act = readonly [name: string, act: (db: Client) => Promise<Envelope>];
const orders = <T>(all: readonly T[]): T[][] => (all.length < 2 ? [[...all]] : all.flatMap((one, n) => orders(all.filter((_, m) => m !== n)).map((rest) => [one, ...rest])));
// The first call stays open until the other two wait or have ended; each commits as soon as it has its answer.
async function allThree(u: TestUser, acts: readonly Act[]): Promise<Record<string, Envelope>> {
  const sessions = [await openSession(u), await openSession(u), await openSession(u)];
  const watcher = await connect();
  try {
    const out: Record<string, Envelope> = {};
    out[acts[0][0]] = await acts[0][1](sessions[0]);
    const rest: Promise<void>[] = [];
    for (const n of [1, 2]) {
      const pid = await pidOf(sessions[n]);
      let ended = false;
      rest.push(start(acts[n][1](sessions[n]).then(async (e) => {
        out[acts[n][0]] = e;
        await sessions[n].query("commit");
      }).finally(() => { ended = true; })));
      for (let k = 0; !ended; k += 1) {
        if ((await watcher.query("select cardinality(pg_blocking_pids($1)) as n", [pid])).rows[0].n > 0) break;
        if (k === 400) throw new Error(`${acts[n][0]} neither waited nor ended`);
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
    }
    await sessions[0].query("commit");
    await Promise.all(rest);
    return out;
  } finally {
    await close([...sessions, watcher]);
  }
}

describe("three calls that wait on each other, in every order", () => {
  it("a step's edit, a move of its task to a project with a lower id, and set_favorite", async () => {
    for (const [n, order] of orders(["edit", "move", "favorite"]).entries()) {
      const [low, high, c, d] = ascending(4);
      await inWorld(`ls-six-step-${n}`, async ({ u, owner, i }) => {
        await owner.query("update app.nodes set favorite_order = case when id = $1 then 0 else 1 end where id = any ($2)", [low, [low, high]]);
        const acts: Record<string, Act[1]> = {
          edit: run("update_chunk", i.s, { title: "new" }), move: run("update_bit", i.t, { parent_id: low }), favorite: run("set_favorite", c, 0),
        };
        const out = await allThree(u, order.map((name) => [name, acts[name]] as const));
        for (const name of order) expect(out[name].status, `${name} in ${order}`).toBe("applied");
        expect(await stored(owner, "bits", i.t)).toMatchObject({ parent_id: low });
        expect(await stored(owner, "chunks", i.s)).toMatchObject({ title: "new" });
      }, [high, low, c, d]);
    }
  }, 60_000);

  it("a move of a project, a trash of the one it goes to, and that one as a Favorite", async () => {
    for (const [n, order] of orders(["move", "trash", "favorite"]).entries()) {
      await inMove(`ls-six-move-${n}`, "gpfmk", async ({ u, owner, i, to }) => {
        await owner.query("update app.nodes set favorite_order = 0 where id = $1", [i.p]);
        const acts: Record<string, Act[1]> = { move: to(3), trash: run("soft_delete_node", i.g), favorite: run("set_favorite", i.g, 0) };
        const out = await allThree(u, order.map((name) => [name, acts[name]] as const));
        const [moved, target] = [await stored(owner, "nodes", i.m), await stored(owner, "nodes", i.g)];
        expect(out.trash.status).toBe("applied");
        expect(target).toMatchObject({ favorite_order: null });
        expect(["applied", "parent_inactive"]).toContain(out.move.rejection?.code ?? out.move.status);
        expect(["applied", "invalid_target"]).toContain(out.favorite.rejection?.code ?? out.favorite.status);
        // Moved in before the trash, it goes along; otherwise it stays where it was.
        expect(moved).toMatchObject(out.move.status === "applied" ? { parent_id: i.g, deleted_at: target.deleted_at } : { parent_id: i.p, deleted_at: null });
      });
    }
  }, 60_000);
});

describe("after a restore of the account, through the public functions", () => {
  it.each([
    ["update_chunk", (i: Ids) => [i.s, { time: 2_000_000_000_000 }], { status: "rejected", rejection: { code: "deadline_exceeds_parent" } }],
    ["hard_delete_bit", (i: Ids) => [i.t], { status: "rejected", rejection: { code: "invalid_target" } }],
  ] as const)("%s, refused: it holds the restored rows", async (fn, args, answer) => {
    await inWorld(`ls-public-${fn}`, async ({ u, owner, i }) => {
      await owner.query("update app.bits set deadline = 1000, deadline_all_day = true where id = $1", [i.t]);
      const restore = await restoreOf(u);
      const [caller, first] = [await openSession(u), await openSession(u)];
      await withSessions(0, [caller, first], async (_, blocked) => {
        expect((await restore(first)).status).toBe("applied");
        const pending = start(run(fn, ...args(i))(caller));
        await blocked(caller);
        await first.query("commit");
        expect(await pending).toMatchObject(answer);
        expect([await free(i.a), await free(i.t, "bits")]).toEqual([false, false]);
        await caller.query("commit");
      });
    });
  }, 30_000);

  it.each([
    ["update_chunk", (i: Ids) => [i.s, { description: "new" }]],
    ["soft_delete_bit", (i: Ids) => [i.t]],
  ] as const)("%s, applied: it works on the rows as the restore left them", async (fn, args) => {
    await inWorld(`ls-restored-${fn}`, async ({ u, owner, i }) => {
      // The file has the task in `a` with the names `file`; both changed after it was made.
      await owner.query("update app.bits set title = 'file' where id = $1", [i.t]);
      await owner.query("update app.chunks set title = 'file' where id = $1", [i.s]);
      const restore = await restoreTo(u, async () => {
        await owner.query("update app.bits set title = 'later', parent_id = $2 where id = $1", [i.t, i.b]);
        await owner.query("update app.chunks set title = 'later' where id = $1", [i.s]);
      });
      const [caller, first] = [await openSession(u), await openSession(u)];
      await withSessions(0, [caller, first], async (_, blocked) => {
        expect((await restore(first)).status).toBe("applied");
        const pending = start(run(fn, ...args(i))(caller));
        await blocked(caller, first);
        await first.query("commit");
        expect((await pending).status).toBe("applied");
        await caller.query("commit");
      });
      expect(await stored(owner, "bits", i.t)).toMatchObject({ title: "file", parent_id: i.a, deleted_at: fn === "update_chunk" ? null : expect.any(Number) });
      expect(await stored(owner, "chunks", i.s)).toMatchObject({ title: "file", description: fn === "update_chunk" ? "new" : expect.anything() });
      expect((await stored(owner, "nodes", i.a)).mtime).not.toBe(1);
      expect(await stored(owner, "nodes", i.b)).toMatchObject({ mtime: 1 });
    });
  }, 30_000);
});

describe("the deployed client's calls through REST", () => {
  it("promote_bit_to_node by its id alone", async () => {
    await inWorld("ls-rest", async ({ u, owner, i }) => {
      const client = await signedInClient(u);
      const { data } = await client.rpc("promote_bit_to_node", { p_id: i.t });
      expect(data).toMatchObject({ status: "applied", changes: { bits: { deleted: [i.t] }, chunks: { deleted: [i.s] } } });
      expect(await stored(owner, "bits", i.t)).toBeUndefined();
    });
  }, 30_000);

  it("update_node by its id and its changes: a move, and a cell", async () => {
    await inMove("ls-rest-move", "pgmk", async ({ u, owner, i }) => {
      const client = await signedInClient(u);
      const move = async (p_changes: Record<string, string | number>) => (await client.rpc("update_node", { p_id: i.m, p_changes })).data as unknown as Envelope;
      const e = await move({ parent_id: i.g, x: 3, y: 0 });
      expect(e.status).toBe("applied");
      expect(e.changes.nodes!.upserted.map((row) => row.id).sort()).toEqual([i.g, i.m, i.p].sort());
      expect(await move({ x: 0, y: 0 })).toMatchObject(TAKEN);
      expect(await stored(owner, "nodes", i.m)).toMatchObject({ parent_id: i.g, x: 3, y: 0, version: 2 });
    });
  }, 30_000);
});
