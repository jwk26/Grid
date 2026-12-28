import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { beforeAll, describe, expect, it } from "vitest";
import { orderAfter } from "@/lib/utils/step-place";
import { expectDbError, withActor } from "./helpers/db";
import {
  account, addBit, addChunk, addNode, authed, call, committed, openSession, race, sql, stored,
  type Envelope, type Owner, type Row,
} from "./helpers/lifecycle";
import { DAY, end, free, restoreOf } from "./helpers/races";
import { adminClient, createTestUser, signedInClient, type TestUser } from "./helpers/users";

// update_chunk() with p_place (Task 330; SCHEMA Hook 3, "A step's place with its date"): a step's date and its place in
// one call or neither. The change set and the other account's step are in chunk-writes.db.test.ts too.

const day = (n: number) => 1_800_000_000_000 + n * DAY;
type Key = "a" | "b" | "c";
type Ids = Record<"p" | "t" | Key, string>;

const place = (db: Client, id: string, changes: unknown, p_place?: unknown, extend = false): Promise<Envelope> =>
  p_place === undefined ? call(db, "update_chunk", [id, changes, extend]) : call(db, "update_chunk", [id, changes, extend, p_place]);
/** A JSON `null`, which `call()` would send as SQL null; and any other value that is no object. */
const placeRaw = async (db: Client, id: string, changes: unknown, json: string): Promise<Envelope> =>
  (await db.query("select public.update_chunk($1, $2::jsonb, false, $3::jsonb) as e", [id, JSON.stringify(changes), json])).rows[0].e;

// The task 이사짐 (t) in a project (p), with steps on the 25th, 27th and 31st.
async function seed(db: Client, userId: string): Promise<Ids> {
  const p = await addNode(db, userId, { x: 3, y: 3, mtime: 1 });
  const t = await addBit(db, userId, { parentId: p, x: 0, y: 0, mtime: 1 });
  const step = (order: number, time: number) => addChunk(db, userId, { parentId: t, order, time, timeAllDay: true });
  return { p, t, a: await step(0, day(25)), b: await step(1, day(27)), c: await step(2, day(31)) };
}
/** The steps as the app reads them: by order, equal ones by id. */
const listed = async (db: Client, task: string) =>
  (await db.query(`select id, "order" as o, ctid::text as at from app.chunks where parent_id = $1 order by "order", id`, [task])).rows as { id: string; o: number; at: string }[];
const chunkIds = (e: Envelope) => (e.changes.chunks?.upserted ?? []).map((row) => row.id as string).sort();

let user: TestUser;
let stranger: TestUser;
beforeAll(async () => {
  user = await createTestUser("place");
  stranger = await createTestUser("place-other");
});

type Scene = { db: Client; owner: Owner; i: Ids; names: () => Promise<string>; places: () => Promise<number[]> };
async function inScene(run: (s: Scene) => Promise<void>): Promise<void> {
  await withActor(authed(user), async (db, owner) => {
    const i = await owner(async () => {
      await account(db, user.id);
      return seed(db, user.id);
    });
    const nameOf = (id: string) => (["a", "b", "c"] as const).find((key) => i[key] === id) ?? "?";
    await run({
      db, owner, i,
      names: async () => (await listed(db, i.t)).map(({ id }) => nameOf(id)).join(""),
      places: async () => (await listed(db, i.t)).map(({ o }) => o),
    });
  });
}
const TO26 = { time: day(26), time_all_day: true };
const UNTOUCHED = { version: 1, mtime: 1 };

describe("update_chunk: p_place", () => {
  it("25, 27, 31: the last one gets the 26th and stands after the first, in one call", async () => {
    await inScene(async ({ db, i, names, places }) => {
      const e = await place(db, i.c, TO26, { after: i.a });
      expect(e.status).toBe("applied");
      expect(await names()).toBe("acb");
      expect(await places()).toEqual([0, 1, 2]);
      expect(await stored(db, "chunks", i.c)).toMatchObject({ ...TO26, order: 1, status: "incomplete" });
      // The first keeps its place and is not written.
      expect(chunkIds(e)).toEqual([i.b, i.c].sort());
      for (const key of ["b", "c"] as const) expect(e.changes.chunks!.upserted).toContainEqual(await stored(db, "chunks", i[key]));
      const task = await stored(db, "bits", i.t);
      expect(task).toMatchObject({ version: 1, status: "active" });
      expect(Number(task.mtime)).toBeGreaterThan(1);
      expect(await stored(db, "nodes", i.p)).toMatchObject({ version: 1, mtime: task.mtime });
      expect(e.changes.bits?.upserted).toEqual([task]);
      expect(e.changes.nodes?.upserted).toEqual([await stored(db, "nodes", i.p)]);
    });
  });

  it.each([
    ["a", null, "abc"], ["a", "b", "bac"], ["a", "c", "bca"],
    ["b", null, "bac"], ["b", "a", "abc"], ["b", "c", "acb"],
    ["c", null, "cab"], ["c", "a", "acb"], ["c", "b", "abc"],
  ] as const)("%s after %s: %s, with the date; without a new date the order alone", async (key, after, wanted) => {
    for (const isDated of [true, false]) {
      await inScene(async ({ db, i, names, places }) => {
        const before = await listed(db, i.t);
        const e = await place(db, i[key], isDated ? { time: day(20) + 5, time_all_day: false } : {}, { after: after && i[after] });
        expect(e.status).toBe("applied");
        expect(await names()).toBe(wanted);
        expect(await places()).toEqual([0, 1, 2]);
        // What the call wrote, by the rows' own places in the table, is what it returns.
        const written = (await listed(db, i.t)).filter((row) => before.find(({ id }) => id === row.id)!.at !== row.at).map(({ id }) => id);
        expect(chunkIds(e)).toEqual(written.sort());
        if (isDated) {
          expect(await stored(db, "chunks", i[key])).toMatchObject({ time: day(20) + 5, time_all_day: false });
          expect(written).toContain(i[key]);
        } else {
          expect(Object.keys(e.changes)).toEqual(wanted === "abc" ? [] : ["chunks"]);
          expect(await stored(db, "bits", i.t)).toMatchObject(UNTOUCHED);
          expect(await stored(db, "nodes", i.p)).toMatchObject(UNTOUCHED);
        }
      });
    }
  });

  it("left out, SQL null and a JSON null: the date alone, and a call that changes nothing writes nothing, gaps or not", async () => {
    for (const send of [
      (db: Client, id: string) => place(db, id, TO26),
      (db: Client, id: string) => place(db, id, TO26, null),
      (db: Client, id: string) => placeRaw(db, id, TO26, "null"),
    ]) {
      await inScene(async ({ db, owner, i, names, places }) => {
        await owner(() => sql(db, `update app.chunks set "order" = 7 where id = $1`, [i.c]));
        const e = await send(db, i.c);
        expect(e.status).toBe("applied");
        expect(chunkIds(e)).toEqual([i.c]);
        expect(await names()).toBe("abc");
        expect(await places()).toEqual([0, 1, 7]);
        expect(await send(db, i.c)).toEqual({ status: "applied", result: null, changes: {} });
      });
    }
  });

  it("in its place already: nothing in a list without gaps, and gaps or equal orders are closed by order alone", async () => {
    await inScene(async ({ db, owner, i, names, places }) => {
      expect(await place(db, i.b, { time: day(27), time_all_day: true }, { after: i.a })).toEqual({ status: "applied", result: null, changes: {} });
      await owner(() => sql(db, `update app.chunks set "order" = 4 where id = $1; update app.chunks set "order" = 9 where id = $2`, [i.b, i.c]));
      const e = await place(db, i.b, {}, { after: i.a });
      expect(Object.keys(e.changes)).toEqual(["chunks"]);
      expect(chunkIds(e)).toEqual([i.b, i.c].sort());
      expect(await names()).toBe("abc");
      expect(await places()).toEqual([0, 1, 2]);
      await owner(() => sql(db, `update app.chunks set "order" = 3`));
      const [first, second, third] = (await listed(db, i.t)).map(({ id }) => id);
      expect((await place(db, third, {}, { after: first })).status).toBe("applied");
      expect((await listed(db, i.t)).map(({ id }) => id)).toEqual([first, third, second]);
      expect(await places()).toEqual([0, 1, 2]);
      expect(await stored(db, "bits", i.t)).toMatchObject(UNTOUCHED);
    });
  });

  it("a named step that is deleted, in another task or another account's: the date is saved, the order stays, gaps too", async () => {
    await inScene(async ({ db, owner, i, places }) => {
      const elsewhere = await owner(async () => {
        await sql(db, `update app.chunks set "order" = 5 where id = $1`, [i.c]);
        const other = await addBit(db, user.id, { parentId: i.p, x: 1, y: 0 });
        await account(db, stranger.id);
        const theirs = await seed(db, stranger.id);
        return [randomUUID(), await addChunk(db, user.id, { parentId: other, order: 0 }), theirs.a];
      });
      for (const [n, after] of elsewhere.entries()) {
        const e = await place(db, i.c, { time: day(10 + n) }, { after });
        expect(e.status).toBe("applied");
        expect(chunkIds(e)).toEqual([i.c]);
        expect(await stored(db, "chunks", i.c)).toMatchObject({ time: day(10 + n), order: 5 });
        expect(await places()).toEqual([0, 1, 5]);
        expect(await place(db, i.c, {}, { after })).toEqual({ status: "applied", result: null, changes: {} });
      }
    });
  });

  it("another account's step cannot be placed", async () => {
    await inScene(async ({ db, owner, i }) => {
      const theirs = await owner(async () => {
        await account(db, stranger.id);
        return seed(db, stranger.id);
      });
      for (const after of [null, theirs.a, i.a]) {
        expect(await place(db, theirs.c, TO26, { after })).toMatchObject({ rejection: { code: "not_found" }, changes: {} });
      }
      await owner(async () => {
        expect(await stored(db, "chunks", theirs.c)).toMatchObject({ time: day(31), order: 2 });
        expect(await stored(db, "bits", theirs.t)).toMatchObject(UNTOUCHED);
      });
    });
  });

  it("a malformed place and the step's own id are refused, and nothing is written", async () => {
    await inScene(async ({ db, i, names }) => {
      const values = [
        "{}", "[]", "0", '"x"', "true", `"${i.a}"`, `["${i.a}"]`, `{"before":"${i.a}"}`, `{"after":"${i.a}","before":null}`,
        '{"after":""}', '{"after":"x"}', '{"after":3}', '{"after":false}', `{"after":["${i.a}"]}`, '{"after":{}}', `{"after":"{${i.a}}"}`,
        `{"after":" ${i.a}"}`, `{"after":"${i.a}\\n"}`, `{"after":"${i.c}"}`, `{"after":"${i.c.toUpperCase()}"}`,
      ];
      for (const value of values) {
        expect(await placeRaw(db, i.c, TO26, value), value).toEqual({ status: "rejected", result: null, changes: {}, rejection: { code: "invalid_input" } });
      }
      expect(await names()).toBe("abc");
      expect(await stored(db, "chunks", i.c)).toMatchObject({ time: day(31), order: 2 });
      expect(await stored(db, "bits", i.t)).toMatchObject(UNTOUCHED);
      // An id in capitals is an id.
      expect(await placeRaw(db, i.c, TO26, `{"after":"${i.a.toUpperCase()}"}`)).toMatchObject({ status: "applied" });
      expect(await names()).toBe("acb");
      expect((await call(db, "update_chunk", [null, TO26, false, { after: i.a }])).rejection?.code).toBe("not_found");
    });
  });

  it("past the task's deadline: refused with neither written, applied with the extension, refused by the project's", async () => {
    await inScene(async ({ db, owner, i, names }) => {
      await owner(() => sql(db, "update app.bits set deadline = $2, deadline_all_day = true where id = $1; update app.nodes set deadline = $4, deadline_all_day = true where id = $3", [i.t, day(31), i.p, day(35)]));
      const late = (n: number, extend: boolean) => place(db, i.a, { time: day(n), time_all_day: true }, { after: i.c }, extend);
      for (const [n, extend, table] of [[33, false, "bits"], [36, true, "nodes"]] as const) {
        expect(await late(n, extend)).toMatchObject({ status: "rejected", rejection: { code: "deadline_exceeds_parent", table } });
        expect(await names()).toBe("abc");
        expect(await stored(db, "chunks", i.a)).toMatchObject({ time: day(25), order: 0 });
        expect(await stored(db, "bits", i.t)).toMatchObject({ ...UNTOUCHED, deadline: day(31) });
      }
      const e = await late(33, true);
      expect(e.status).toBe("applied");
      expect(await names()).toBe("bca");
      expect(await stored(db, "bits", i.t)).toMatchObject({ deadline: day(33), deadline_all_day: true, version: 2 });
      expect(await stored(db, "nodes", i.p)).toMatchObject({ deadline: day(35), version: 1 });
      expect(chunkIds(e)).toEqual([i.a, i.b, i.c].sort());
    });
  });

  it("a status in the same call completes the task by all its steps, with one version", async () => {
    await inScene(async ({ db, owner, i, names }) => {
      await owner(() => sql(db, "update app.chunks set status = 'complete' where id = $1; update app.chunks set status = 'complete' where id = $2", [i.a, i.b]));
      expect((await place(db, i.c, { ...TO26, status: "complete" }, { after: i.a })).status).toBe("applied");
      expect(await names()).toBe("acb");
      expect(await stored(db, "bits", i.t)).toMatchObject({ status: "complete", version: 2 });
    });
  });

  it("writes the order that the store shows, on made-up lists", async () => {
    const met = { gaps: 0, equal: 0, first: 0, missing: 0, inPlace: 0, moved: 0 };
    let seedNow = 330;
    const upTo = (n: number) => {
      seedNow = (seedNow * 1_103_515_245 + 12_345) % 2_147_483_648;
      return Math.floor((seedNow / 2_147_483_648) * n);
    };
    await inScene(async ({ db, owner, i }) => {
      for (let round = 0; round < 250; round += 1) {
        const before = await owner(async () => {
          await sql(db, "delete from app.chunks where parent_id = $1", [i.t]);
          const [length, spread] = [1 + upTo(6), [1, 4, 12][upTo(3)]];
          for (let n = 0; n < length; n += 1) await addChunk(db, user.id, { parentId: i.t, order: upTo(spread) });
          return listed(db, i.t);
        });
        const own = before[upTo(before.length)];
        const others = before.filter(({ id }) => id !== own.id);
        const after = [null, randomUUID(), ...others.map(({ id }) => id)][upTo(others.length + 2)];
        const wanted = orderAfter(before, own.id, after);
        expect((await place(db, own.id, { time: day(round) }, { after })).status).toBe("applied");
        const now = await listed(db, i.t);
        if (wanted === null) {
          met.missing += 1;
          expect(now.map(({ id, o }) => [id, o])).toEqual(before.map(({ id, o }) => [id, o]));
          continue;
        }
        expect(now.map(({ id }) => id)).toEqual(wanted);
        expect(now.map(({ o }) => o)).toEqual(wanted.map((_, n) => n));
        const orders = before.map(({ o }) => o);
        if (new Set(orders).size < orders.length) met.equal += 1;
        else if (orders.some((o, n) => o !== n)) met.gaps += 1;
        if (after === null) met.first += 1;
        met[wanted.every((id, n) => id === before[n].id) ? "inPlace" : "moved"] += 1;
      }
    });
    for (const [what, times] of Object.entries(met)) expect(times, what).toBeGreaterThan(15);
  }, 60_000);

  it("anon and service_role cannot execute it with the argument", async () => {
    for (const role of ["anon", "service_role"] as const) {
      await withActor({ role }, async (db) => {
        expect(await expectDbError(() => place(db, randomUUID(), TO26, { after: null }))).toBe("42501");
      });
    }
  });

  it("answers the deployed client's calls through REST, by their old arguments, as before; with a place it moves", async () => {
    const c = await committed("place-rest");
    try {
      const i = await seed(c.owner, c.u.id);
      await sql(c.owner, "update app.bits set deadline = $2, deadline_all_day = true where id = $1", [i.t, day(31)]);
      const client = await signedInClient(c.u);
      const old = { p_id: i.c, p_changes: TO26, p_extend_parent: false };
      const { data } = await client.rpc("update_chunk", old);
      expect(data).toMatchObject({ status: "applied", changes: { chunks: { upserted: [{ id: i.c, order: 2, ...TO26 }] } } });
      expect((await client.rpc("update_chunk", { p_id: i.c, p_changes: TO26 })).data).toEqual({ status: "applied", result: null, changes: {} });
      const late = { ...old, p_changes: { time: day(33) } };
      expect((await client.rpc("update_chunk", late)).data).toMatchObject({ rejection: { code: "deadline_exceeds_parent" } });
      expect((await client.rpc("update_chunk", { ...late, p_extend_parent: true })).data).toMatchObject({ status: "applied" });
      const placed = { ...old, p_place: { after: i.a } } as typeof old;
      expect((await client.rpc("update_chunk", placed)).data).toMatchObject({ status: "applied" });
      expect((await listed(c.owner, i.t)).map(({ id }) => id)).toEqual([i.a, i.c, i.b]);
      expect((await adminClient().rpc("update_chunk", placed)).error?.code).toBe("42501");
    } finally {
      await c.owner.end();
    }
  });
});

describe("p_place: concurrency (S30)", () => {
  async function inWorld(label: string, test: (w: { u: TestUser; owner: Client; i: Ids; names: () => Promise<string>; task: () => Promise<Row> }) => Promise<void>) {
    const { u, owner, row } = await committed(label);
    try {
      const i = await seed(owner, u.id);
      const nameOf = (id: string) => (["a", "b", "c"] as const).find((key) => i[key] === id) ?? "+";
      const names = async () => {
        const rows = await listed(owner, i.t);
        expect(new Set(rows.map(({ o }) => o)).size, "no two steps on one place").toBe(rows.length);
        return rows.map(({ id }) => nameOf(id)).join("");
      };
      await test({ u, owner, i, names, task: () => row("bits", i.t) });
    } finally {
      await owner.end();
    }
  }
  const placing = (i: Ids) => (db: Client) => place(db, i.c, TO26, { after: i.a });

  it("holds every step of the task, one whose place stays too; without the argument its own alone", async () => {
    await inWorld("place-locks", async ({ u, i }) => {
      const s = await openSession(u);
      try {
        await place(s, i.c, TO26);
        expect([await free(i.a, "chunks"), await free(i.b, "chunks"), await free(i.c, "chunks")]).toEqual([true, true, false]);
      } finally {
        await end(s);
      }
      const t = await openSession(u);
      try {
        await placing(i)(t);
        expect([await free(i.a, "chunks"), await free(i.b, "chunks"), await free(i.c, "chunks")]).toEqual([false, false, false]);
      } finally {
        await end(t);
      }
    });
  }, 30_000);

  const NEW = randomUUID();
  type Other = { fn: string; args: (i: Ids) => unknown[]; placeFirst: string; otherFirst: string; refused?: string };
  const others: [string, Other][] = [
    ["another place", { fn: "update_chunk", args: (i) => [i.a, { time: day(28) }, false, { after: i.b }], placeFirst: "cba", otherFirst: "bac" }],
    ["reorder_chunks()", { fn: "reorder_chunks", args: (i) => [i.t, [i.c, i.b, i.a]], placeFirst: "cba", otherFirst: "bac" }],
    ["create_chunk()", { fn: "create_chunk", args: (i) => [NEW, { title: "new", parent_id: i.t, order: 3 }], placeFirst: "acb+", otherFirst: "acb+" }],
    ["delete_chunk() of the named step", { fn: "delete_chunk", args: (i) => [i.a], placeFirst: "cb", otherFirst: "bc" }],
    ["delete_chunk() of another", { fn: "delete_chunk", args: (i) => [i.b], placeFirst: "ac", otherFirst: "ac" }],
    ["delete_chunk() of the step itself", { fn: "delete_chunk", args: (i) => [i.c], placeFirst: "ab", otherFirst: "ab", refused: "not_found" }],
  ];
  describe.each(others)("beside %s", (_name, other) => {
    it.each(["placeFirst", "otherFirst"] as const)("%s: the second waits, and the order is the one of both in turn", async (order) => {
      await inWorld("place-race", async ({ u, owner, i, names }) => {
        const beside = (db: Client) => call(db, other.fn, other.args(i));
        const isFirst = order === "placeFirst";
        const [first, second] = isFirst
          ? await race(u, placing(i), beside, other.fn)
          : await race(u, beside, placing(i), "update_chunk");
        expect(first.status).toBe("applied");
        if (!isFirst && other.refused) expect(second).toMatchObject({ status: "rejected", rejection: { code: other.refused } });
        else expect(second.status).toBe("applied");
        expect(await names()).toBe(other[order]);
        if (!other.refused) expect(await stored(owner, "chunks", i.c)).toMatchObject(TO26);
        // The second answer's rows are the ones that are stored.
        for (const row of second.changes.chunks?.upserted ?? []) expect(row).toEqual(await stored(owner, "chunks", row.id as string));
        await sql(owner, "delete from app.chunks where id = $1", [NEW]);
      });
    }, 30_000);
  });

  it.each(["placeFirst", "otherFirst"] as const)("beside a trash of the task, %s: it is in Trash with the new order", async (order) => {
    await inWorld("place-trash", async ({ u, owner, i, names, task }) => {
      const trash = (db: Client) => call(db, "soft_delete_bit", [i.t]);
      const envelopes = order === "placeFirst" ? await race(u, placing(i), trash, "soft_delete_bit") : await race(u, trash, placing(i), "update_chunk");
      expect(envelopes.map((e) => e.status)).toEqual(["applied", "applied"]);
      expect(await names()).toBe("acb");
      expect(await stored(owner, "chunks", i.c)).toMatchObject(TO26);
      expect(await task()).toMatchObject({ deleted_at: expect.anything(), version: 2 });
    });
  }, 30_000);

  it("beside a restore of the account: after it the call places on the restored rows, before it the restore is refused", async () => {
    await inWorld("place-restore", async ({ u, owner, i, names }) => {
      const [restored, placed] = await race(u, await restoreOf(u), placing(i), "update_chunk");
      expect(restored.status).toBe("applied");
      expect(placed.status).toBe("applied");
      expect(await names()).toBe("acb");
      expect(await stored(owner, "chunks", i.c)).toMatchObject(TO26);
    });
    await inWorld("place-restore-2", async ({ u, i, names }) => {
      const [placed, restored] = await race(u, placing(i), await restoreOf(u), "restore_account");
      expect(placed.status).toBe("applied");
      expect(restored).toMatchObject({ status: "rejected", rejection: { code: "account_changed" } });
      expect(await names()).toBe("acb");
    });
  }, 40_000);

  it("two places sent at once, many times: no deadlock, and the places are 0, 1, 2", async () => {
    await inWorld("place-many", async ({ u, owner, i }) => {
      for (let round = 0; round < 15; round += 1) {
        await Promise.all(([[i.c, i.a], [i.a, i.b]] as const).map(async ([own, after]) => {
          const s = await openSession(u);
          try {
            expect((await place(s, own, { time: day(round) }, { after: round % 2 ? after : null })).status).toBe("applied");
            await s.query("commit");
          } finally {
            await end(s);
          }
        }));
        expect((await listed(owner, i.t)).map(({ o }) => o)).toEqual([0, 1, 2]);
      }
    });
  }, 40_000);
});
