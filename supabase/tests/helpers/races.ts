import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { expect } from "vitest";
import { connect } from "./db";
import { call, committed, grow, openSession, race, sql, type Envelope, type Row } from "./lifecycle";
import { beginRestore, exportOf, fingerprintOf, stageRestore } from "./restore";
import type { TestUser } from "./users";

// Two calls on one committed tree (Phase 69). `home` is 집안일 and `move` is 이사 inside it; `top` is the Node
// above, a Favorite.

export const PLAN = [["top", null], ["home", "top"], ["dishes", "home", "bit"], ["move", "home"], ["quote", "move", "bit"], ["other", null]] as const;
export type Names = (typeof PLAN)[number][0];
export type World = { u: TestUser; owner: Client; i: Record<Names, string>; row: (name: Names) => Promise<Row> };

export const DAY = 86_400_000;
const ARCHIVED = "update app.nodes set archived_at = $4::bigint where id = $1; update app.bits set archived_at = $4::bigint where parent_id = $1;";
const TRASHED = "update app.nodes set deleted_at = $5::bigint where id = $2; update app.bits set deleted_at = $5::bigint where parent_id = $2;";

// `move`: archived 40 days ago; `home`: in Trash for 35 days.
export async function inWorld(label: string, states: { archived?: boolean; trashed?: boolean }, test: (w: World) => Promise<void>) {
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

export const run = (fn: string, ...args: unknown[]) => (db: Client): Promise<Envelope> => call(db, fn, args);
// A restore of the account to what it is now, staged and ready to be called.
export async function restoreOf(u: TestUser) {
  const id = randomUUID();
  const backup = await exportOf(u.id);
  await beginRestore(u.id, id);
  await stageRestore(u.id, id, backup);
  return run("restore_account", id, await fingerprintOf(u.id));
}

type Call = (db: Client) => Promise<Envelope>;
export type Side<V> = { undoFirst: boolean; w: World; value: V };
/** An Undo (Phase 72) and another call in both orders, each on a tree of its own. `fn` and `waiting` name the two. */
export async function bothOrders<V>(
  label: string, start: (w: World) => Promise<V>, [fn, undo]: [fn: string, undo: (value: V, w: World) => Call], other: (w: World) => Call | Promise<Call>,
  waiting: string, check: (side: Side<V>, e: { undo: Envelope; other: Envelope }) => Promise<void>,
) {
  for (const undoFirst of [true, false]) {
    await inWorld(`${label}-${undoFirst ? 1 : 2}`, {}, async (w) => {
      const value = await start(w);
      const [mine, call] = [undo(value, w), await other(w)];
      const [a, b] = undoFirst ? await race(w.u, mine, call, waiting) : await race(w.u, call, mine, fn);
      await check({ undoFirst, w, value }, undoFirst ? { undo: a, other: b } : { undo: b, other: a });
      // Nothing live under one in Trash or in the Archive, no task in the Archive under a live one; the suites on one
      // connection and the made-up trees have all the rules.
      const { rows } = await w.owner.query(
        `with item as (select id, title, parent_id, deleted_at, archived_at, false as task from app.nodes where user_id = $1
                       union all select id, title, parent_id, deleted_at, archived_at, true from app.bits where user_id = $1)
         select i.title from item i join app.nodes o on o.id = i.parent_id
          where ((o.deleted_at is not null or o.archived_at is not null) and i.deleted_at is null and i.archived_at is null)
             or (i.task and i.archived_at is not null and o.archived_at is null)`, [w.u.id]);
      expect(rows).toEqual([]);
    });
  }
}

export const asWriter = async (u: TestUser) => {
  const db = await openSession(u);
  // The claims stay; only the role changes to the one that runs the helpers.
  await db.query("reset role");
  await db.query("set local role griddo_writer");
  return db;
};
/** True when no other session holds the row. */
export const free = async (id: string, table: "nodes" | "bits" | "chunks" = "nodes") => {
  const db = await connect();
  try {
    await db.query(`select 1 from app.${table} where id = $1 for update nowait`, [id]);
    return true;
  } catch (error) {
    expect((error as { code?: string }).code).toBe("55P03");
    return false;
  } finally {
    await db.end();
  }
};
export const end = async (...sessions: Client[]) => {
  for (const s of sessions) {
    await s.query("rollback").catch(() => undefined);
    await s.end();
  }
};

/** A call that is on the server before the next one begins. */
export const settled = async (u: TestUser, call: (db: Client) => Promise<Envelope>): Promise<Envelope> => {
  const db = await openSession(u);
  try {
    const e = await call(db);
    expect(e.status, JSON.stringify(e.rejection)).toBe("applied");
    await db.query("commit");
    return e;
  } finally {
    await end(db);
  }
};
