import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { beforeAll, describe, expect, it } from "vitest";
import { assertChangeSet, type Envelope as ChangeEnvelope } from "./helpers/change-set";
import { connect, expectDbError, withActor } from "./helpers/db";
import {
  account, addBit, addChunk, addNode, authed, call, committed, openSession, race, sql, stored, type Envelope, type Owner, type Row,
} from "./helpers/lifecycle";
import { beginRestore, exportOf, stageRestore } from "./helpers/restore";
import { adminClient, createTestUser, signedInClient, type TestUser } from "./helpers/users";

// Task 307: `p_pull` of update_node() and update_bit() (SCHEMA Hook 2, scenario 2, "One write").
// The scene is the plan's: a project due on the 27th holds a task due on the 22nd at 15:00 with a
// step on the 20th, and a sub-project due on the 23rd with a task on the 21st.

const HOUR = 3_600_000;
const day = (n: number) => 1_800_057_600_000 + n * 24 * HOUR;
const at15 = (n: number) => day(n) + 15 * HOUR;
const LATE = 24 * HOUR - 1;
const dayOf = (value: unknown) => Math.floor(((value as number) - day(0)) / (24 * HOUR));

type Entry = Record<string, unknown>;
type Pull = { nodes?: Entry[]; bits?: Entry[]; chunks?: Entry[] };
const due = (id: string, deadline: unknown, deadline_all_day: unknown = true): Entry => ({ id, deadline, deadline_all_day });
const step = (id: string, time: unknown, time_all_day: unknown = true): Entry => ({ id, time, time_all_day });

const updateNode = async (db: Client, id: string, changes: Row, pull?: unknown, extend: boolean | null = null): Promise<Envelope> =>
  (await db.query("select public.update_node($1, $2::jsonb, '[]'::jsonb, $3, $4::jsonb) as e", [
    id, JSON.stringify(changes), extend, pull === undefined ? null : JSON.stringify(pull),
  ])).rows[0].e;
const updateBit = async (db: Client, id: string, changes: Row, pull?: unknown, extend = false): Promise<Envelope> =>
  (await db.query("select public.update_bit($1, $2::jsonb, $3, $4::jsonb) as e", [
    id, JSON.stringify(changes), extend, pull === undefined ? null : JSON.stringify(pull),
  ])).rows[0].e;

type Ids = Record<"top" | "r" | "t" | "s" | "p" | "u" | "g" | "v" | "w", string>;
const NODES = ["top", "r", "p", "g"] as const;
const BITS = ["t", "u", "v"] as const;
const CHUNKS = ["s", "w"] as const;
type Key = keyof Ids;
const tableOf = (key: Key) =>
  (NODES as readonly string[]).includes(key) ? "nodes" as const : (BITS as readonly string[]).includes(key) ? "bits" as const : "chunks" as const;

// top (Home, no date) > r (27th) > { t (22nd 15:00) > s (20th), p (23rd) > { u (21st), g (23rd) > v (22nd) > w (20th) } }.
// `lifted` puts r on Home itself, so that g fits under p.
async function seed(db: Client, userId: string, given: Partial<Ids> = {}): Promise<Ids> {
  const ids = Object.fromEntries([...NODES, ...BITS, ...CHUNKS].map((key) => [key, given[key as Key] ?? randomUUID()])) as Ids;
  await addNode(db, userId, { id: ids.top, x: 9, y: 5, level: 0, title: "Top" });
  await addNode(db, userId, { id: ids.r, x: 3, y: 3, level: 0, title: "R", deadline: day(27), deadlineAllDay: true });
  await addNode(db, userId, { id: ids.p, parentId: ids.r, level: 1, x: 1, y: 0, title: "P", deadline: day(23), deadlineAllDay: true });
  await addNode(db, userId, { id: ids.g, parentId: ids.p, level: 2, x: 1, y: 0, title: "G", deadline: day(23), deadlineAllDay: true });
  await addBit(db, userId, { id: ids.t, parentId: ids.r, x: 0, y: 0, title: "T", deadline: at15(22), deadlineAllDay: false, status: "active" });
  await addBit(db, userId, { id: ids.u, parentId: ids.p, x: 0, y: 0, title: "U", deadline: day(21), deadlineAllDay: true, status: "active" });
  await addBit(db, userId, { id: ids.v, parentId: ids.g, x: 0, y: 0, title: "V", deadline: day(22), deadlineAllDay: true, status: "active" });
  await addChunk(db, userId, { id: ids.s, parentId: ids.t, title: "S", time: day(20), timeAllDay: true, status: "incomplete", order: 0 });
  await addChunk(db, userId, { id: ids.w, parentId: ids.v, title: "W", time: day(20), timeAllDay: true, status: "incomplete", order: 0 });
  return ids;
}

const TO16 = { deadline: day(16), deadline_all_day: true };
const all = (i: Ids): Pull => ({
  nodes: [due(i.g, day(16)), due(i.p, day(16))],
  bits: [due(i.t, at15(16), false), due(i.u, day(16)), due(i.v, day(16))],
  // An all-day step would be later than its task at 15:00, so it takes the task's own time.
  chunks: [step(i.s, at15(16), false), step(i.w, day(16))],
});

let user: TestUser;
let stranger: TestUser;
beforeAll(async () => {
  user = await createTestUser("pull");
  stranger = await createTestUser("pull-other");
});

async function inScene(run: (s: { db: Client; owner: Owner; i: Ids; read: (key: Key) => Promise<Row> }) => Promise<void>): Promise<void> {
  await withActor(authed(user), async (db, owner) => {
    const i = await owner(async () => {
      await account(db, user.id);
      return seed(db, user.id);
    });
    await run({ db, owner, i, read: (key) => stored(db, tableOf(key), i[key]) });
  });
}
// Every row of the account, to show that nothing was written.
const everything = async (db: Client) => (await db.query("select public.get_snapshot() as s")).rows[0].s as Record<string, Row[]>;
const idsOf = (e: Envelope, table: "nodes" | "bits" | "chunks") => (e.changes[table]?.upserted ?? []).map((row) => row.id as string);
const refused = { status: "rejected", rejection: { code: "invalid_input" } };

describe("update_node: p_pull", () => {
  it("moves the project and everything named in one call, each with its own time, and returns every changed row once", async () => {
    await inScene(async ({ db, i, read }) => {
      const e = await updateNode(db, i.r, TO16, all(i));
      expect(e.status).toBe("applied");
      for (const key of ["r", "p", "g", "u", "v"] as const) expect(await read(key)).toMatchObject({ ...TO16, version: 2 });
      expect(await read("t")).toMatchObject({ deadline: at15(16), deadline_all_day: false, version: 2, status: "active" });
      expect(await read("s")).toMatchObject({ time: at15(16), time_all_day: false, status: "incomplete" });
      expect(await read("w")).toMatchObject({ time: day(16), time_all_day: true, status: "incomplete" });
      expect(idsOf(e, "nodes").sort()).toEqual([i.r, i.p, i.g].sort());
      expect(idsOf(e, "bits").sort()).toEqual([i.t, i.u, i.v].sort());
      expect(idsOf(e, "chunks").sort()).toEqual([i.s, i.w].sort());
      const now = (await read("r")).mtime;
      for (const key of ["p", "g", "t", "u", "v"] as const) expect((await read(key)).mtime).toBe(now);
      expect(await read("top")).toMatchObject({ version: 1, mtime: 1 });
    });
  });

  it.each([["left out", undefined], ["JSON null", null], ["an empty object", {}], ["empty lists", { nodes: [], bits: [], chunks: [] }]])(
    "%s: the project moves alone, and a call that changes nothing writes nothing",
    async (_name, pull) => {
      await inScene(async ({ db, i, read }) => {
        const e = await updateNode(db, i.r, TO16, pull);
        expect(e).toMatchObject({ status: "applied" });
        expect(Object.keys(e.changes)).toEqual(["nodes"]);
        expect(idsOf(e, "nodes")).toEqual([i.r]);
        expect(await read("t")).toMatchObject({ deadline: at15(22), version: 1 });
        expect(await updateNode(db, i.r, TO16, pull)).toEqual({ status: "applied", result: null, changes: {} });
      });
    },
  );

  it.each([
    ["p", { nodes: ["p"] }, ["r"]], ["g", { nodes: ["g"] }, ["r", "p"]],
    ["t", { bits: ["t"] }, ["r"]], ["u", { bits: ["u"] }, ["r", "p"]], ["v", { bits: ["v"] }, ["r", "g"]],
    ["s", { chunks: ["s"] }, ["r", "t"]], ["w", { chunks: ["w"] }, ["r", "v", "g"]],
  ] as const)("one entry alone (%s): it is written, what is above it is only touched", async (key, named, touched) => {
    await inScene(async ({ db, i, read }) => {
      const pull = Object.fromEntries(Object.entries(named).map(([kind, keys]) =>
        [kind, (keys as readonly string[]).map((k) => (kind === "chunks" ? step(i[k as Key], day(16)) : due(i[k as Key], day(16))))]));
      const e = await updateNode(db, i.r, TO16, pull);
      const written = [...idsOf(e, "nodes"), ...idsOf(e, "bits"), ...idsOf(e, "chunks")];
      expect(written.sort()).toEqual([key, ...touched].map((k) => i[k]).sort());
      expect(await read(key)).toMatchObject(tableOf(key) === "chunks" ? { time: day(16) } : { deadline: day(16), version: 2 });
      const now = (await read("r")).mtime;
      for (const above of touched) expect(await read(above)).toMatchObject({ mtime: now, version: above === "r" ? 2 : 1 });
    });
  });

  // Each case changes the scene as another tab did; the named entries are left, the rest is written.
  const FINISHED = "update app.bits set status = 'complete' where id = $1";
  const cases: [string, (i: Ids) => [string, unknown[]], Key[]][] = [
    ["a finished task", (i) => [FINISHED, [i.t]], ["t"]],
    ["a finished step", (i) => ["update app.chunks set status = 'complete' where id = $1", [i.s]], ["s"]],
    ["a trashed task, with its step", (i) => ["update app.bits set deleted_at = 5 where id = $1", [i.t]], ["t", "s"]],
    ["an archived task, with its step", (i) => ["update app.bits set archived_at = 5 where id = $1", [i.t]], ["t", "s"]],
    ["a trashed sub-project alone, with what is below it", (i) => ["update app.nodes set deleted_at = 5 where id = $1", [i.p]], ["p", "g", "u", "v", "w"]],
    ["an archived sub-project alone, with what is below it", (i) => ["update app.nodes set archived_at = 5 where id = $1", [i.g]], ["g", "v", "w"]],
    ["a task moved out", (i) => ["update app.bits set parent_id = $2 where id = $1", [i.t, i.top]], ["t", "s"]],
    ["a sub-project moved out", (i) => ["update app.nodes set parent_id = $2 where id = $1", [i.p, i.top]], ["p", "g", "u", "v", "w"]],
    ["a task without a date now", (i) => ["update app.bits set deadline = null where id = $1", [i.u]], ["u"]],
    ["a step without a date now", (i) => ["update app.chunks set time = null where id = $1", [i.s]], ["s"]],
    ["an early enough task", (i) => ["update app.bits set deadline = $2 where id = $1", [i.u, day(16)]], ["u"]],
    ["an early enough step", (i) => ["update app.chunks set time = $2 where id = $1", [i.s, day(10)]], ["s"]],
    ["a sub-project another tab set earlier than the values below it", (i) => ["update app.nodes set deadline = $2 where id = $1", [i.p, day(12)]], ["p", "g", "u"]],
    ["a task another tab set earlier than its step's value", (i) => ["update app.bits set deadline = $2 where id = $1", [i.t, day(12)]], ["t", "s"]],
    ["a deleted step", (i) => ["delete from app.chunks where id = $1", [i.s]], ["s"]],
  ];
  it.each(cases)("%s is left as it is, the rest is written", async (_name, change, left) => {
    await inScene(async ({ db, owner, i, read }) => {
      await owner(() => db.query(...change(i)));
      const before = Object.fromEntries(await Promise.all(left.map(async (key) => [key, await read(key)] as const)));
      const e = await updateNode(db, i.r, TO16, all(i));
      expect(e.status).toBe("applied");
      for (const key of ["p", "g", "t", "u", "v", "s", "w"] as const) {
        const row = await read(key);
        if (left.includes(key)) {
          // Only a Bit or Node with something pulled inside it may be touched.
          const { mtime: _a, ...now } = row ?? {};
          const { mtime: _b, ...then } = before[key] ?? {};
          void [_a, _b];
          expect(now, key).toEqual(then);
          // Its present row comes back, so that no old value stays on screen.
          expect(idsOf(e, tableOf(key)).includes(i[key]), key).toBe(row !== undefined);
        } else {
          expect(dayOf(tableOf(key) === "chunks" ? row.time : row.deadline), key).toBe(16);
        }
      }
    });
  });

  it("an unfinished step of a finished task counts by its own status", async () => {
    await inScene(async ({ db, owner, i, read }) => {
      await owner(() => db.query(FINISHED, [i.t]));
      await updateNode(db, i.r, TO16, { chunks: [step(i.s, day(16))] });
      expect(await read("s")).toMatchObject({ time: day(16) });
      expect(await read("t")).toMatchObject({ status: "complete", version: 1, deadline: at15(22) });
    });
  });

  it("what is inside another project, another account's, unknown or the item itself is left", async () => {
    await inScene(async ({ db, owner, i, read }) => {
      const [other, theirs] = await owner(async () => {
        await account(db, stranger.id);
        const theirNode = await addNode(db, stranger.id, { deadline: day(27) });
        return [
          await addBit(db, user.id, { parentId: i.top, x: 5, y: 5, deadline: day(22), status: "active" }),
          await addBit(db, stranger.id, { parentId: theirNode, deadline: day(22), status: "active" }),
        ];
      });
      const readAsOwner = (id: string) => owner(() => stored(db, "bits", id));
      const before = [await readAsOwner(other), await readAsOwner(theirs)];
      const e = await updateNode(db, i.r, TO16, {
        nodes: [due(i.r, day(10)), due(i.top, day(10))], bits: [due(other, day(16)), due(theirs, day(16)), due(randomUUID(), day(16))],
      });
      expect(e.status).toBe("applied");
      expect([await readAsOwner(other), await readAsOwner(theirs)]).toEqual(before);
      expect(await read("r")).toMatchObject({ ...TO16, version: 2 });
      expect(await read("top")).toMatchObject({ deadline: null, version: 1 });
      expect(idsOf(e, "bits")).toEqual([other]);
    });
  });

  it("a task moved out to the project's own parent, which the call locks, is outside", async () => {
    await inScene(async ({ db, owner, i, read }) => {
      await owner(() => sql(db, "update app.bits set parent_id = $1, x = 7 where id = $2", [i.r, i.u]));
      const e = await updateNode(db, i.p, TO16, { bits: [due(i.u, day(16))], nodes: [due(i.g, day(16))] }, false);
      expect(e.status).toBe("applied");
      expect(await read("u")).toMatchObject({ deadline: day(21), version: 1 });
      expect(await read("g")).toMatchObject({ deadline: day(16), version: 2 });
    });
  });

  // A Node without a date sets no limit for what is inside it, and the windows leave all of that out.
  it.each([false, true])("inside a sub-project without a date (named: %s): what is not named stays, the rest is written", async (named) => {
    await inScene(async ({ db, owner, i, read }) => {
      await owner(() => sql(db, "update app.nodes set deadline = null, deadline_all_day = false where id = $1", [i.p]));
      const before = [await read("u"), await read("g"), await read("p")];
      const e = await updateNode(db, i.r, TO16, {
        bits: [due(i.t, day(16)), ...(named ? [due(i.u, day(16))] : [])], nodes: named ? [due(i.g, day(16))] : [],
      });
      expect(e.status).toBe("applied");
      expect(await read("t")).toMatchObject({ ...TO16, version: 2 });
      if (named) {
        for (const key of ["u", "g"] as const) expect(await read(key)).toMatchObject({ ...TO16, version: 2 });
        expect(await read("p")).toMatchObject({ deadline: null, version: 1 });
      } else expect([await read("u"), await read("g"), await read("p")]).toEqual(before);
    });
  });

  // Trees made by chance, each compared with the rule written once more in plain code: what counts,
  // the dates, the versions and the touched rows. The seed is fixed, so a failure comes back.
  it("agrees with the rule, written apart from the SQL, on 150 made-up trees", async () => {
    let state = 307;
    const random = () => ((state = (state * 1_103_515_245 + 12_345) % 2_147_483_648) / 2_147_483_648);
    const one = <T,>(...of: T[]): T => of[Math.floor(random() * of.length)];
    const date = () => one(null, 12, 14, 15, 16, 17, 20, 24);
    const moment = (): [number | null, boolean] => {
      const [d, allDay] = [date(), random() < 0.5];
      return d === null ? [null, false] : [allDay ? day(d) : day(d) + one(9, 15) * HOUR, allDay];
    };
    const end = (at: number, allDay: unknown) => at + (allDay ? LATE : 0);
    type Item = { table: "nodes" | "bits" | "chunks"; id: string; above: Item | null; at: number | null; allDay: boolean; live: boolean; done: boolean; taken?: boolean; entry?: [number, boolean] };
    await withActor(authed(user), async (db, owner) => {
      await owner(() => account(db, user.id));
      for (let tree = 0; tree < 150; tree += 1) {
        const limit: [number, boolean] = one<[number, boolean]>([day(16), true], [at15(16), false]);
        const root: Item = { table: "nodes", id: randomUUID(), above: null, at: day(27), allDay: true, live: true, done: false };
        const items: Item[] = [];
        const add = (table: Item["table"], above: Item): Item => {
          const [at, allDay] = moment();
          const item: Item = { table, id: randomUUID(), above, at, allDay, live: table === "chunks" || random() > 0.12, done: table !== "nodes" && random() < 0.15 };
          const [d, whole] = [one(12, 14, 15, 16), random() < 0.5];
          const value: [number, boolean] = whole ? [day(d), true] : [day(d) + one(9, 15) * HOUR, false];
          if (random() < 0.6 && end(...value) <= end(...limit)) item.entry = value;
          items.push(item);
          return item;
        };
        const fill = (above: Item) => {
          for (let n = Math.floor(random() * 3); n > 0; n -= 1) {
            const bit = add("bits", above);
            for (let c = Math.floor(random() * 3); c > 0; c -= 1) add("chunks", bit);
          }
        };
        fill(root);
        for (let n = 1 + Math.floor(random() * 2); n > 0; n -= 1) {
          const sub = add("nodes", root);
          fill(sub);
          if (random() < 0.6) fill(add("nodes", sub));
        }
        await owner(async () => {
          await addNode(db, user.id, { id: root.id, deadline: root.at, deadlineAllDay: true, level: 0, x: 1, y: 1 });
          for (const [n, item] of items.entries()) {
            const place = { id: item.id, parentId: item.above!.id, x: n % 18, y: Math.floor(n / 18) };
            const dates = { deadline: item.at, deadlineAllDay: item.allDay, deletedAt: item.live ? null : 5 };
            if (item.table === "nodes") await addNode(db, user.id, { ...place, ...dates, level: item.above === root ? 1 : 2 });
            else if (item.table === "bits") await addBit(db, user.id, { ...place, ...dates, status: item.done ? "complete" : "active" });
            else await addChunk(db, user.id, { id: item.id, parentId: place.parentId, order: n, time: item.at, timeAllDay: item.allDay, status: item.done ? "complete" : "incomplete" });
          }
        });
        // Parents come before what is inside them, so one pass from the top is enough.
        const after = new Map<Item, [number | null, boolean]>([[root, limit]]);
        const reachable = (item: Item | null): boolean => item === null || (item.live && reachable(item.above));
        const touched = new Set<Item>();
        for (const item of items) {
          const roof = after.get(item.above!)!;
          item.taken = Boolean(item.entry) && reachable(item) && !item.done && item.at !== null && end(item.at, item.allDay) > end(...limit)
            && (roof[0] === null || end(...item.entry!) <= end(roof[0], roof[1]));
          after.set(item, item.taken ? item.entry! : [item.at, item.allDay]);
          if (!item.taken) continue;
          touched.add(item.above!);
          if (item.table === "chunks") touched.add(item.above!.above!);
        }
        const list = (table: Item["table"]) => items.filter((item) => item.table === table && item.entry)
          .map((item) => (table === "chunks" ? step : due)(item.id, ...item.entry!));
        const pull = { nodes: list("nodes"), bits: list("bits"), chunks: list("chunks") };
        if (pull.nodes.length + pull.bits.length + pull.chunks.length === 0) continue;
        const e = await updateNode(db, root.id, { deadline: limit[0], deadline_all_day: limit[1] }, pull);
        expect(e.status, `tree ${tree}`).toBe("applied");
        for (const item of items) {
          const row = await stored(db, item.table, item.id);
          const [at, allDay] = after.get(item)!;
          expect([row[item.table === "chunks" ? "time" : "deadline"], row[item.table === "chunks" ? "time_all_day" : "deadline_all_day"]], `tree ${tree}`).toEqual([at, allDay]);
          if (item.table !== "chunks") {
            expect([row.version, row.mtime !== 1], `tree ${tree}`).toEqual([item.taken ? 2 : 1, Boolean(item.taken) || touched.has(item)]);
          }
        }
      }
    });
  }, 60_000);

  it("a deadline that is already there: the entries are written all the same, and the project's version is raised", async () => {
    await inScene(async ({ db, owner, i, read }) => {
      await owner(() => db.query("update app.nodes set deadline = $2 where id = $1", [i.r, day(16)]));
      await updateNode(db, i.r, TO16, all(i));
      expect(await read("r")).toMatchObject({ ...TO16, version: 2 });
      expect(await read("t")).toMatchObject({ deadline: at15(16), version: 2 });
      // Everything fits now: every entry is left, the project's own row still says that the call was written.
      await updateNode(db, i.r, TO16, all(i));
      expect(await read("r")).toMatchObject({ version: 3 });
      expect(await read("t")).toMatchObject({ version: 2 });
    });
  });

  it.each([
    ["an all-day value on the day of a timed deadline is later", { deadline: day(16) + 12 * HOUR, deadline_all_day: false }, [day(16), true], false],
    ["a timed value within an all-day deadline fits", TO16, [day(16) + LATE, false], true],
    ["the same time fits", { deadline: at15(16), deadline_all_day: false }, [at15(16), false], true],
    ["one millisecond later does not", { deadline: at15(16), deadline_all_day: false }, [at15(16) + 1, false], false],
  ] as const)("%s", async (_name, changes, [value, allDay], fits) => {
    await inScene(async ({ db, i, read }) => {
      const e = await updateNode(db, i.r, changes, { bits: [due(i.t, value, allDay)] });
      expect(e).toMatchObject(fits ? { status: "applied" } : refused);
      expect((await read("t")).deadline).toBe(fits ? value : at15(22));
    });
  });

  it.each([[day(22), true, true], [day(22) + 16 * HOUR, false, false], [day(22) + 14 * HOUR, false, true]])(
    "on the same day a timed task is judged by its time (deadline %i, all day %s)",
    async (deadline, allDay, inTime) => {
      await inScene(async ({ db, i, read }) => {
        // t is due on the 22nd at 15:00: later than 14:00, early enough for 16:00 and for all day.
        await updateNode(db, i.r, { deadline, deadline_all_day: allDay }, { bits: [due(i.t, day(1), true)] });
        expect((await read("t")).version).toBe(!allDay && inTime ? 2 : 1);
      });
    },
  );

  it("together with a longer parent, a new title and a move to another level: one version for each row", async () => {
    await inScene(async ({ db, owner, i, read }) => {
      await owner(() => sql(db, "update app.nodes set deadline = $1, deadline_all_day = true where id = $2", [day(10), i.top]));
      // p, one level under r, goes to Home's top: the levels inside stay; then to Home: they change.
      const under = await updateNode(db, i.p, { ...TO16, title: "New", parent_id: i.top, x: 4, y: 4 }, { nodes: [due(i.g, day(16))], bits: [due(i.u, day(16))] }, true);
      expect(under.status).toBe("applied");
      expect(await read("p")).toMatchObject({ ...TO16, title: "New", parent_id: i.top, level: 1, version: 2 });
      expect(await read("top")).toMatchObject({ ...TO16, version: 2 });
      expect(await read("r")).toMatchObject({ deadline: day(27), version: 1 });
      expect(await read("g")).toMatchObject({ deadline: day(16), level: 2, version: 2 });
      const home = await updateNode(db, i.p, { deadline: day(14), deadline_all_day: true, parent_id: null, x: 12, y: 7 }, { nodes: [due(i.g, day(14))], bits: [due(i.v, day(14))] });
      expect(home.status).toBe("applied");
      expect(await read("g")).toMatchObject({ deadline: day(14), level: 1, version: 3 });
      expect(await read("v")).toMatchObject({ deadline: day(14), version: 2 });
      expect(idsOf(home, "nodes").sort()).toEqual([i.p, i.top, i.g].sort());
      // Not pulled, only moved along: its level and one version.
      await updateNode(db, i.p, { parent_id: i.top, x: 4, y: 4 }, { bits: [due(i.v, day(14))] });
      expect(await read("g")).toMatchObject({ level: 2, version: 4, deadline: day(14) });
    });
  });

  it("a refusal for another reason writes nothing inside", async () => {
    await inScene(async ({ db, owner, i }) => {
      await owner(() => sql(db, "update app.nodes set deadline = $1 where id = $2", [day(10), i.r]));
      const before = await everything(db);
      expect(await updateNode(db, i.p, TO16, { bits: [due(i.u, day(16))] }, false)).toMatchObject({ rejection: { code: "deadline_exceeds_parent" } });
      expect(await updateNode(db, i.p, { ...TO16, x: 0, y: 0 }, { bits: [due(i.u, day(16))] })).toMatchObject({ rejection: { code: "cell_taken" } });
      expect(await updateNode(db, randomUUID(), TO16, { bits: [due(i.u, day(16))] })).toMatchObject({ rejection: { code: "not_found" } });
      expect(await everything(db)).toEqual(before);
    });
  });

  it("pulls a real account's full size in one call", async () => {
    await inScene(async ({ db, owner, i }) => {
      await owner(async () => {
        await sql(db, `
          insert into app.nodes (id, user_id, title, color, icon, mtime, created_at, level, x, y, parent_id, deadline)
            select gen_random_uuid(), $1, 'L1', 'hsl(1, 50%, 50%)', 'Folder', 1, 1, 1, n % 18, 1 + n / 18, $2, $3 from generate_series(0, 21) n;
          insert into app.nodes (id, user_id, title, color, icon, mtime, created_at, level, x, y, parent_id, deadline)
            select gen_random_uuid(), $1, 'L2', 'hsl(1, 50%, 50%)', 'Folder', 1, 1, 2, n % 18, 1 + n / 18, p.id, $3
              from app.nodes p cross join generate_series(0, 20) n where p.parent_id = $2 and p.title = 'L1';
          insert into app.bits (id, user_id, title, icon, mtime, created_at, x, y, parent_id, deadline)
            select gen_random_uuid(), $1, 'B', 'Folder', 1, 1, n, 0, p.id, $3
              from app.nodes p cross join generate_series(0, 4) n where p.user_id = $1 and p.title = 'L2';
          insert into app.chunks (id, user_id, title, "order", parent_id, time)
            select gen_random_uuid(), $1, 'C', n, b.id, $3 from app.bits b cross join generate_series(0, 1) n where b.user_id = $1 and b.title = 'B'
        `, [user.id, i.r, day(22)]);
      });
      const snapshot = await everything(db);
      const pick = (table: string, title: string[]) => snapshot[table].filter((row) => title.includes(row.title as string));
      const pull = {
        nodes: pick("nodes", ["L1", "L2"]).map((row) => due(row.id as string, day(16))),
        bits: pick("bits", ["B"]).map((row) => due(row.id as string, day(16))),
        chunks: pick("chunks", ["C"]).map((row) => step(row.id as string, day(16))),
      };
      expect([pull.nodes.length, pull.bits.length, pull.chunks.length]).toEqual([484, 2310, 4620]);
      // The yardstick: a plain write of the same rows, so that a busy machine slows both.
      const plain = await owner(async () => {
        await db.query("savepoint plain");
        const begin = performance.now();
        await sql(db, `update app.nodes set mtime = 2 where user_id = $1; update app.bits set mtime = 2 where user_id = $1;
                       update app.chunks set time = 2 where user_id = $1`, [user.id]);
        const spent = performance.now() - begin;
        await db.query("rollback to savepoint plain");
        return spent;
      });
      const start = performance.now();
      const e = await updateNode(db, i.r, TO16, pull);
      const took = performance.now() - start;
      console.info(`a pull of 7,414 records took ${Math.round(took)} ms, a plain write of them ${Math.round(plain)} ms`);
      expect(e.status).toBe("applied");
      expect(idsOf(e, "chunks")).toHaveLength(4620);
      expect((e.changes.bits?.upserted ?? []).filter((row) => row.deadline === day(16) && row.version === 2)).toHaveLength(2310);
      // 9 to 14 times as long, on a quiet and on a busy machine; joined row by row it was about 60.
      expect(took / plain).toBeLessThan(40);
    });
  }, 60_000);
});

describe("update_bit: p_pull", () => {
  it("moves the task and its steps, raises the task's version once and touches its project once", async () => {
    await inScene(async ({ db, owner, i, read }) => {
      const s2 = await owner(() => addChunk(db, user.id, { parentId: i.t, time: day(21), timeAllDay: true, status: "incomplete", order: 1 }));
      const e = await updateBit(db, i.t, TO16, { chunks: [step(i.s, day(16)), step(s2, day(15))] });
      expect(e.status).toBe("applied");
      expect(await read("t")).toMatchObject({ ...TO16, version: 2, status: "active" });
      expect(await read("s")).toMatchObject({ time: day(16) });
      expect(await stored(db, "chunks", s2)).toMatchObject({ time: day(15) });
      expect(await read("r")).toMatchObject({ version: 1, mtime: (await read("t")).mtime });
      expect([idsOf(e, "nodes"), idsOf(e, "bits"), idsOf(e, "chunks").sort()]).toEqual([[i.r], [i.t], [i.s, s2].sort()]);
    });
  });

  it.each([["left out", undefined], ["JSON null", null], ["an empty object", {}], ["an empty list", { chunks: [] }]])(
    "%s: the task moves alone, and a call that changes nothing writes nothing",
    async (_name, pull) => {
      await inScene(async ({ db, i, read }) => {
        const e = await updateBit(db, i.t, TO16, pull);
        expect(Object.keys(e.changes).sort()).toEqual(["bits", "nodes"]);
        expect(await read("s")).toMatchObject({ time: day(20) });
        expect(await updateBit(db, i.t, TO16, pull)).toEqual({ status: "applied", result: null, changes: {} });
      });
    },
  );

  it.each([
    ["finished", "update app.chunks set status = 'complete' where id = $1"],
    ["early enough", `update app.chunks set time = ${day(16)} where id = $1`],
    ["without a date", "update app.chunks set time = null where id = $1"],
    ["deleted", "delete from app.chunks where id = $1"],
  ])("a step that is %s now is left, a step of another task too; the task is written", async (_name, text) => {
    await inScene(async ({ db, owner, i, read }) => {
      await owner(() => db.query(text, [i.s]));
      const before = [await read("s"), await read("w")];
      const e = await updateBit(db, i.t, TO16, { chunks: [step(i.s, day(16)), step(i.w, day(16)), step(randomUUID(), day(16))] });
      expect(e.status).toBe("applied");
      expect([await read("s"), await read("w")]).toEqual(before);
      expect(await read("t")).toMatchObject({ ...TO16, version: 2 });
      expect(await read("v")).toMatchObject({ version: 1, mtime: 1 });
    });
  });

  it("a deadline that is already there: the step is written and the task's version is raised", async () => {
    await inScene(async ({ db, i, read }) => {
      await updateBit(db, i.t, TO16);
      await updateBit(db, i.t, TO16, { chunks: [step(i.s, day(16))] });
      expect(await read("t")).toMatchObject({ ...TO16, version: 3 });
      expect(await read("s")).toMatchObject({ time: day(16) });
    });
  });

  it("together with a longer parent, a new title and a move", async () => {
    await inScene(async ({ db, owner, i, read }) => {
      await owner(() => sql(db, "update app.nodes set deadline = $1, deadline_all_day = true where id = $2", [day(10), i.top]));
      const e = await updateBit(db, i.t, { ...TO16, title: "New", parent_id: i.top, x: 6, y: 6 }, { chunks: [step(i.s, day(16))] }, true);
      expect(e.status).toBe("applied");
      expect(await read("t")).toMatchObject({ ...TO16, title: "New", parent_id: i.top, version: 2 });
      expect(await read("top")).toMatchObject({ ...TO16, version: 2 });
      expect(await read("s")).toMatchObject({ time: day(16) });
      expect(idsOf(e, "nodes").sort()).toEqual([i.top, i.r].sort());
    });
  });

  it.each(["nodes", "bits"])("refuses the key %s, an empty list too, and writes nothing", async (key) => {
    await inScene(async ({ db, i }) => {
      const before = await everything(db);
      for (const list of [[], [due(i.u, day(16))]]) {
        expect(await updateBit(db, i.t, TO16, { [key]: list, chunks: [step(i.s, day(16))] })).toMatchObject(refused);
      }
      expect(await everything(db)).toEqual(before);
    });
  });
});

describe("p_pull: what is refused", () => {
  const id = randomUUID();
  const malformed: [string, unknown][] = [
    ["a list", []], ["a string", "x"], ["a number", 1], ["an unknown kind", { steps: [] }], ["a kind that is no list", { chunks: {} }],
    ["a kind that is null", { chunks: null }], ["an entry that is null", { chunks: [null] }], ["an entry that is a text", { chunks: [id] }],
    ["no id", { chunks: [{ time: day(16), time_all_day: true }] }], ["an id that is no uuid", { chunks: [step("x", day(16))] }],
    ["an id that is null", { chunks: [{ ...step(id, day(16)), id: null }] }],
    ["no time", { chunks: [{ id, time_all_day: true }] }], ["a null time", { chunks: [step(id, null)] }], ["a time as text", { chunks: [step(id, "5")] }],
    ["a time of 0", { chunks: [step(id, 0)] }], ["a broken time", { chunks: [step(id, 1.5)] }], ["a time out of range", { chunks: [step(id, 9007199254740992)] }],
    ["no all-day flag", { chunks: [{ id, time: day(16) }] }], ["a null all-day flag", { chunks: [step(id, day(16), null)] }],
    ["another key", { chunks: [{ ...step(id, day(16)), title: "x" }] }], ["the other kind's keys", { chunks: [due(id, day(16))] }],
    ["the same id twice", { chunks: [step(id, day(16)), step(id, day(15))] }],
    ["the same id twice, in two cases", { chunks: [step(id, day(16)), step(id.toUpperCase(), day(16))] }],
  ];
  it.each(malformed)("%s", async (_name, pull) => {
    await inScene(async ({ db, i }) => {
      const before = await everything(db);
      expect(await updateNode(db, i.r, TO16, pull)).toMatchObject(refused);
      expect(await updateBit(db, i.t, TO16, pull)).toMatchObject(refused);
      expect(await everything(db)).toEqual(before);
    });
  });

  it("an entry later than the new deadline, or a call that leaves no deadline: the item's present row comes back", async () => {
    await inScene(async ({ db, owner, i, read }) => {
      const before = await everything(db);
      for (const changes of [TO16, { deadline: null, deadline_all_day: false }]) {
        const value = changes === TO16 ? day(17) : day(16);
        const node = await updateNode(db, i.r, changes, { bits: [due(i.u, day(16)), due(i.t, value)] });
        expect(node).toMatchObject({ ...refused, changes: { nodes: { upserted: [await read("r")], deleted: [] } } });
        const bit = await updateBit(db, i.t, changes, { chunks: [step(i.s, value)] });
        expect(bit).toMatchObject({ ...refused, changes: { bits: { upserted: [await read("t")], deleted: [] } } });
      }
      expect(await everything(db)).toEqual(before);
      // Another tab cleared the date, and this call does not name one.
      await owner(() => sql(db, "update app.nodes set deadline = null where id = $1; update app.bits set deadline = null where id = $2", [i.r, i.t]));
      expect(await updateNode(db, i.r, { title: "x" }, { bits: [due(i.u, day(16))] })).toMatchObject(refused);
      expect(await updateBit(db, i.t, { title: "x" }, { chunks: [step(i.s, day(16))] })).toMatchObject(refused);
    });
  });
});

describe("p_pull: change set, accounts, privileges, REST", () => {
  it("before + changes equals after for both functions, with entries written, touched and left", async () => {
    await inScene(async ({ db, owner, i }) => {
      const old = () => owner(() => sql(db, "update app.nodes set mtime = 1 where user_id = $1; update app.bits set mtime = 1 where user_id = $1", [user.id]));
      const check = async (run: (db: Client) => Promise<Envelope>) => {
        await old();
        expect((await assertChangeSet(db, user.id, async (c) => (await run(c)) as unknown as ChangeEnvelope)).status).toMatch(/applied|rejected/);
      };
      await check((c) => updateNode(c, i.r, TO16, { chunks: [step(i.w, day(16))], nodes: [due(i.g, day(16))], bits: [due(i.t, at15(16), false), due(randomUUID(), day(16))] }));
      await check((c) => updateNode(c, i.p, { ...TO16, parent_id: null, x: 13, y: 7 }, { bits: [due(i.u, day(16)), due(i.t, day(16))] }, true));
      await check((c) => updateNode(c, i.p, { deadline: day(12), parent_id: i.top, x: 1, y: 1 }, { nodes: [due(i.g, day(12))] }, true));
      await check((c) => updateNode(c, i.r, TO16, { bits: [due(i.t, day(17))] }));
      await check((c) => updateBit(c, i.t, { deadline: day(12), deadline_all_day: true }, { chunks: [step(i.s, day(12)), step(i.w, day(12))] }));
      await check((c) => updateBit(c, i.t, { deadline: day(11), parent_id: i.top, x: 2, y: 2 }, { chunks: [step(i.s, day(11))] }, true));
    });
  });

  it("anon and service_role cannot execute them with the argument", async () => {
    for (const role of ["anon", "service_role"] as const) {
      for (const run of [updateNode, updateBit]) {
        await withActor({ role }, async (db) => {
          expect(await expectDbError(() => run(db, randomUUID(), TO16, { chunks: [] }))).toBe("42501");
        });
      }
    }
  });

  it("update_bit answers the deployed client's calls through REST, by their old arguments, as before; with a list it pulls", async () => {
    const c = await committed("pull-rest");
    try {
      const i = await seed(c.owner, c.u.id);
      const client = await signedInClient(c.u);
      const old = { p_id: i.t, p_changes: TO16 };
      expect((await client.rpc("update_bit", { ...old, p_extend_parent: false })).data).toMatchObject({ status: "applied" });
      expect(await stored(c.owner, "chunks", i.s)).toMatchObject({ time: day(20) });
      expect((await client.rpc("update_bit", { ...old, p_changes: { title: "x" } })).data).toMatchObject({ status: "applied" });
      const late = { p_id: i.t, p_changes: { deadline: day(28) } };
      expect((await client.rpc("update_bit", late)).data).toMatchObject({ rejection: { code: "deadline_exceeds_parent" } });
      expect((await client.rpc("update_bit", { ...late, p_extend_parent: true })).data).toMatchObject({ status: "applied" });
      expect((await client.rpc("update_bit", { ...old, p_extend_parent: false, p_pull: { chunks: [step(i.s, day(16))] } })).data).toMatchObject({ status: "applied" });
      expect(await stored(c.owner, "chunks", i.s)).toMatchObject({ time: day(16) });
      const node = await client.rpc("update_node", { p_id: i.r, p_changes: TO16, p_pull: { nodes: [due(i.p, day(16))] } });
      expect(node.data).toMatchObject({ status: "applied" });
      expect(await stored(c.owner, "nodes", i.p)).toMatchObject({ deadline: day(16), version: 2 });
      expect((await adminClient().rpc("update_bit", old)).error?.code).toBe("42501");
    } finally {
      await c.owner.end();
    }
  });
});

describe("p_pull: concurrency (S30)", () => {
  async function scene(label: string, given: Partial<Ids> = {}) {
    const c = await committed(label);
    try {
      const i = await seed(c.owner, c.u.id, given);
      return { ...c, i, read: (key: Key) => stored(c.owner, tableOf(key), i[key]) };
    } catch (error) {
      await c.owner.end();
      throw error;
    }
  }
  type Scene = Awaited<ReturnType<typeof scene>>;
  const PULLS = {
    update_node: (s: Scene) => (db: Client) => updateNode(db, s.i.r, TO16, all(s.i)),
    update_bit: (s: Scene) => (db: Client) => updateBit(db, s.i.t, TO16, { chunks: [step(s.i.s, day(16))] }),
  };
  type Fn = keyof typeof PULLS;

  // [name, function that waits, the other call, what the step s and the task t hold when the other
  // call came first]. When the pull came first, both hold the pulled dates.
  const others: [string, string, (s: Scene) => (db: Client) => Promise<Envelope>, { s: number; t: Record<Fn, number> }][] = [
    ["a move of the task out", "update_bit", (s) => (db) => updateBit(db, s.i.t, { parent_id: s.i.top, x: 0, y: 0 }), { s: 20, t: { update_node: 22, update_bit: 16 } }],
    ["a finished task", "update_bit", (s) => (db) => updateBit(db, s.i.t, { status: "complete" }), { s: 16, t: { update_node: 22, update_bit: 16 } }],
    ["the task's trash", "soft_delete_bit", (s) => (db) => call(db, "soft_delete_bit", [s.i.t]), { s: 20, t: { update_node: 22, update_bit: 16 } }],
    ["the task's archive", "archive_bit", (s) => (db) => call(db, "archive_bit", [s.i.t]), { s: 20, t: { update_node: 22, update_bit: 16 } }],
    ["the project's trash", "soft_delete_node", (s) => (db) => call(db, "soft_delete_node", [s.i.r]), { s: 20, t: { update_node: 22, update_bit: 16 } }],
    ["the project's archive", "archive_node", (s) => (db) => call(db, "archive_node", [s.i.r]), { s: 20, t: { update_node: 22, update_bit: 16 } }],
    // The last step finishes its task too (Hook 3).
    ["a step finished", "update_chunk", (s) => (db) => call(db, "update_chunk", [s.i.s, { status: "complete" }]), { s: 20, t: { update_node: 22, update_bit: 16 } }],
    ["a step's new date", "update_chunk", (s) => (db) => call(db, "update_chunk", [s.i.s, { time: day(12) }]), { s: 12, t: { update_node: 16, update_bit: 16 } }],
  ];
  describe.each(Object.keys(PULLS) as Fn[])("%s", (fn) => {
    it.each(others.flatMap(([name, waits, other, after]) => [[name, true, waits, other, after], [name, false, waits, other, after]] as const))(
      "%s (the pull first: %s): both are applied, and the pull judges the rows as the other left them",
      async (name, first, waits, other, after) => {
        const s = await scene("pull-race");
        try {
          const pull = PULLS[fn](s);
          const both = first ? await race(s.u, pull, other(s), waits) : await race(s.u, other(s), pull, fn);
          expect(both.map((e) => e.status)).toEqual(["applied", "applied"]);
          // A Bit's steps are inside it wherever the Bit is: only its own trash or place never hides them.
          const step20 = fn === "update_bit" && after.s === 20 && !name.startsWith("a step") ? 16 : after.s;
          const lastDate = name === "a step's new date" ? 12 : 16;
          expect(dayOf((await s.read("s")).time)).toBe(first ? lastDate : step20);
          expect(dayOf((await s.read("t")).deadline)).toBe(first ? 16 : after.t[fn]);
        } finally {
          await s.owner.end();
        }
      },
      30_000,
    );

    it("two pulls at once: the second finds everything early enough, and only the item is written again", async () => {
      const s = await scene("pull-two");
      try {
        const both = await race(s.u, PULLS[fn](s), PULLS[fn](s), fn);
        expect(both.map((e) => e.status)).toEqual(["applied", "applied"]);
        expect((await s.read(fn === "update_node" ? "r" : "t")).version).toBe(3);
        if (fn === "update_node") expect((await s.read("t")).version).toBe(2);
      } finally {
        await s.owner.end();
      }
    }, 30_000);

    it.each([true, false])("a restore of the account (the pull first: %s)", async (first) => {
      const s = await scene("pull-restore");
      const [a, b, watcher] = [await openSession(s.u), await openSession(s.u), await connect()];
      try {
        const id = randomUUID();
        const backup = await exportOf(s.u.id);
        await beginRestore(s.u.id, id);
        await stageRestore(s.u.id, id, backup);
        const restore = (db: Client) => call(db, "restore_account", [id, backup.fingerprint]);
        const [one, two] = first ? [PULLS[fn](s), restore] : [restore, PULLS[fn](s)];
        const firstAnswer = await one(a);
        const pid = (await b.query("select pg_backend_pid() as pid")).rows[0].pid as number;
        const pending = two(b);
        await blocked(watcher, pid);
        await a.query("commit");
        const secondAnswer = await pending;
        expect(firstAnswer.status).toBe("applied");
        if (first) expect(secondAnswer).toMatchObject({ rejection: { code: "account_changed" } });
        else expect(secondAnswer.status).toBe("applied");
        await b.query("commit");
        expect(dayOf((await s.read("s")).time)).toBe(16);
      } finally {
        for (const db of [a, b]) {
          await db.query("rollback").catch(() => undefined);
          await db.end();
        }
        await watcher.end();
        await s.owner.end();
      }
    }, 30_000);
  });

  // The wait does not lock rows that a restore put back with the same ids, so each call has to try
  // again. Seen on a Node that the call locks and does not write.
  it.each([
    ["update_node", "p", (s: Scene) => (db: Client) => updateNode(db, s.i.r, TO16, { bits: [due(s.i.t, day(16))] })],
    ["update_bit", "r", (s: Scene) => (db: Client) => updateBit(db, s.i.t, { x: 8, y: 8 })],
  ] as const)("%s holds the Nodes that a restore put back while it waited", async (_name, held, run) => {
    const s = await scene("pull-again");
    try {
      const id = randomUUID();
      const backup = await exportOf(s.u.id);
      await beginRestore(s.u.id, id);
      await stageRestore(s.u.id, id, backup);
      const restorer = await openSession(s.u);
      try {
        await withSessions(s, async (caller, [watcher]) => {
          const callerPid = await pidOf(caller);
          expect((await call(restorer, "restore_account", [id, backup.fingerprint])).status).toBe("applied");
          const pending = run(s)(caller);
          await blocked(watcher, callerPid);
          await restorer.query("commit");
          expect((await pending).status).toBe("applied");
          expect(await expectDbError(() => watcher.query(`${lock("nodes")} nowait`, [s.i[held]]))).toBe("55P03");
        });
      } finally {
        await restorer.query("rollback").catch(() => undefined);
        await restorer.end();
      }
    } finally {
      await s.owner.end();
    }
  }, 30_000);

  it.each([true, false])("set_favorite on a Node inside (the pull first: %s): no deadlock, both applied (Phase 56 mi-1)", async (first) => {
    const s = await scene("pull-fav");
    try {
      const favorite = (db: Client) => call(db, "set_favorite", [s.i.p, 0]);
      const both = first
        ? await race(s.u, PULLS.update_node(s), favorite, "set_favorite")
        : await race(s.u, favorite, PULLS.update_node(s), "update_node");
      expect(both.map((e) => e.status)).toEqual(["applied", "applied"]);
      expect(await s.read("p")).toMatchObject({ deadline: day(16), favorite_order: 0 });
    } finally {
      await s.owner.end();
    }
  }, 30_000);

  const ascending = (count: number) => Array.from({ length: count }, () => randomUUID()).sort();
  async function blocked(watcher: Client, pid: number, by?: number): Promise<void> {
    for (let n = 0; n < 160; n += 1) {
      const blockers = (await watcher.query("select pg_blocking_pids($1) as by", [pid])).rows[0].by as number[];
      if (by === undefined ? blockers.length > 0 : blockers.includes(by)) return;
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    throw new Error(`session ${pid} was never blocked`);
  }
  const pidOf = async (db: Client) => (await db.query("select pg_backend_pid() as pid")).rows[0].pid as number;
  async function withSessions(s: Scene, run: (caller: Client, plain: Client[]) => Promise<void>): Promise<void> {
    const caller = await openSession(s.u);
    const plain = await Promise.all([connect(), connect(), connect()]);
    try {
      await run(caller, plain);
    } finally {
      for (const db of [caller, ...plain]) {
        await db.query("rollback").catch(() => undefined);
        await db.end();
      }
    }
  }
  const lock = (table: string) => `select id from app.${table} where id = $1 for update`;

  it.each([["r", "p", "g"], ["g", "p", "r"], ["p", "r", "g"]] as const)("locks its Nodes by id (%s, %s, %s), then the Bits by id, then the Chunks by id", async (...order) => {
    const nodeIds = ascending(3);
    const [t, v] = ascending(2);
    const [chunkLow, chunkHigh] = ascending(2);
    const s = await scene("pull-order", { ...Object.fromEntries(order.map((key, n) => [key, nodeIds[n]])), t, v, w: chunkLow, s: chunkHigh });
    try {
      // Every row in lock order: while one is held, the caller has all before it and none after it.
      const rows = [...nodeIds.map((id) => ["nodes", id]), ["bits", t], ["bits", v], ["chunks", chunkLow], ["chunks", chunkHigh]] as const;
      const pull = { nodes: all(s.i).nodes, bits: [due(v, day(16)), due(t, at15(16), false)], chunks: all(s.i).chunks };
      for (let held = 0; held < rows.length; held += 1) {
        await withSessions(s, async (caller, [holder, probe]) => {
          await holder.query("begin");
          await holder.query(lock(rows[held][0]), [rows[held][1]]);
          const callerPid = await pidOf(caller);
          const pending = updateNode(caller, s.i.r, TO16, pull);
          await blocked(probe, callerPid);
          for (let n = 0; n < rows.length; n += 1) {
            if (n === held) continue;
            await probe.query("begin");
            const code = await probe.query(`${lock(rows[n][0])} nowait`, [rows[n][1]]).then(() => "free", (error: { code: string }) => error.code);
            await probe.query("rollback");
            expect(code, `row ${n} while ${held} is held`).toBe(n < held ? "55P03" : "free");
          }
          await holder.query("rollback");
          expect((await pending).status).toBe("applied");
        });
      }
    } finally {
      await s.owner.end();
    }
  }, 60_000);

  it.each([
    ["update_node", "the project above", (s: Scene) => s.i.r, (s: Scene) => (db: Client) =>
      updateNode(db, s.i.p, TO16, { nodes: [due(s.i.g, day(16))], bits: [due(s.i.u, day(16)), due(s.i.v, day(16))], chunks: [step(s.i.w, day(16))] })],
    ["update_bit", "the project above its own", (s: Scene) => s.i.r, (s: Scene) => (db: Client) => updateBit(db, s.i.u, TO16, { chunks: [step(s.i.s, day(16))] })],
  ] as const)("%s writes no row twice, so %s can be held by another call", async (fn, _name, held, pull) => {
    const s = await scene("pull-once");
    try {
      if (fn === "update_bit") await s.owner.query("update app.chunks set parent_id = $1 where id = $2", [s.i.u, s.i.s]);
      await withSessions(s, async (caller, [holder]) => {
        await holder.query("begin");
        await holder.query(lock("nodes"), [held(s)]);
        await caller.query("set local lock_timeout = '1s'");
        expect((await pull(s)(caller)).status).toBe("applied");
        await caller.query("commit");
      });
      expect(await s.read("s")).toMatchObject({ time: fn === "update_bit" ? day(16) : day(20) });
    } finally {
      await s.owner.end();
    }
  }, 30_000);

  // The item moved while the call waited for it: the call lets its first locks go, so a third call
  // that has the new parent and then wants the item cannot deadlock with it.
  it.each([
    ["update_node", "nodes", "p", (s: Scene) => (db: Client) => updateNode(db, s.i.p, TO16, { bits: [due(s.i.u, day(16))] }, true)],
    ["update_bit", "bits", "t", (s: Scene) => (db: Client) => updateBit(db, s.i.t, TO16, { chunks: [step(s.i.s, day(16))] })],
    ["update_bit without a list", "bits", "t", (s: Scene) => (db: Client) => updateBit(db, s.i.t, TO16)],
  ] as const)("%s lets its first locks go when the item moved", async (_name, table, key, run) => {
    // The new parent has the lowest id, so the second try waits for it before it takes anything else.
    const [top, r, p, t] = ascending(4);
    const s = await scene("pull-three", { top, r, p, t });
    try {
      await withSessions(s, async (caller, [mover, third, watcher]) => {
        const [callerPid, moverPid, thirdPid] = [await pidOf(caller), await pidOf(mover), await pidOf(third)];
        await mover.query("begin");
        await mover.query(`update app.${table} set parent_id = $2 where id = $1`, [s.i[key], s.i.top]);
        await third.query("begin");
        await third.query("select id from app.nodes where id = $1 for no key update", [s.i.top]);
        const pending = run(s)(caller);
        pending.catch(() => undefined);
        await blocked(watcher, callerPid, moverPid);
        await mover.query("commit");
        await blocked(watcher, callerPid, thirdPid);
        // Both the item and its old parent are free again.
        await third.query(`${lock(table)} nowait`, [s.i[key]]);
        await third.query(`${lock("nodes")} nowait`, [s.i.r]);
        await third.query("commit");
        expect((await pending).status).toBe("applied");
        await caller.query("commit");
      });
      expect(await s.read(key)).toMatchObject({ ...TO16, parent_id: s.i.top });
    } finally {
      await s.owner.end();
    }
  }, 30_000);
});
