import type { Client } from "pg";
import { expect } from "vitest";
import { assertChangeSet, type Envelope as ChangeEnvelope } from "./change-set";
import { withActor } from "./db";
import { account, authed, call, grow, pass, sql, stored, type Envelope, type Owner, type Plan, type Row } from "./lifecycle";
import type { TestUser } from "./users";

// A scene (Phase 69): a tree by names in one rolled-back transaction, whose steps are the real functions.

export const DAY = 86_400_000;
export const MINUTE = 60_000;
export const rowOf = async (db: Client, id: string) => (await stored(db, "nodes", id)) ?? (await stored(db, "bits", id));
export const now = async (db: Client) =>
  Number((await db.query("select (extract(epoch from transaction_timestamp()) * 1000)::bigint as n")).rows[0].n);
/** The titles of the rows in `changes`. */
export const written = (e: Envelope) =>
  [...(e.changes.nodes?.upserted ?? []), ...(e.changes.bits?.upserted ?? [])].map((r) => r.title).sort();
/** What a restore answered beside the id: how each row that came back stood before (Phase 72). */
export type RestoreValue = { state: "trash" | "archive"; id: string; nodes: Entry[]; bits: Entry[] };
export type Entry = { id: string; parent_id: string | null; x: number; y: number; deleted_at: number | null; archived_at: number | null };
export const undoOf = (e: Envelope) => (e.result as { undo?: RestoreValue } | null)?.undo;
/** The value after wait(ms): the stored times move back, so its own do too. */
export const aged = (value: RestoreValue, ms: number): RestoreValue => {
  const old = (e: Entry) => ({ ...e, deleted_at: e.deleted_at === null ? null : e.deleted_at - ms, archived_at: e.archived_at === null ? null : e.archived_at - ms });
  return { ...value, nodes: value.nodes.map(old), bits: value.bits.map(old) };
};
/** A row as it was before a step: go() resets every mtime. */
export const still = (a: Row) => ({ ...a, mtime: 1 });

/** Every item and idea row that the caller sees. */
export const all = async (db: Client) =>
  (await db.query(`select to_jsonb(n) as r from app.nodes n union all select to_jsonb(b) from app.bits b
    union all select to_jsonb(s) from app.scratch_breakdowns s union all select to_jsonb(c) from app.staged_candidates c`))
    .rows.map((x) => x.r as Row).sort((a, b) => (String(a.id) < String(b.id) ? -1 : 1));
/** No item is out of sight or stuck: the shared rules of the phase. */
export const sound = async (db: Client) => {
  const rows = new Map((await all(db)).filter((r) => "parent_id" in r).map((r) => [r.id, r]));
  for (const r of rows.values()) {
    const over = r.parent_id === null ? undefined : rows.get(r.parent_id);
    const alone = r.level !== undefined && r.archived_at !== null && (!over || over.archived_at === null || Math.abs(Number(over.archived_at) - Number(r.archived_at)) > 5000);
    if (over?.archived_at != null) expect(r.archived_at, `${r.title} under the archived ${over.title}`).not.toBeNull();
    if (r.deleted_at === null && over?.deleted_at != null) expect(alone, `${r.title} under the trashed ${over.title}`).toBe(true);
    if (r.level === undefined && r.archived_at !== null) expect(over?.archived_at, `${r.title} archived on its own`).not.toBeNull();
  }
};
// Fills a Grid but for the free cells.
export async function fill(db: Client, owner: Owner, userId: string, parent: string | null, level: number, free: { x: number; y: number }[] = []) {
  await owner(() => db.query(
    `insert into app.nodes (id, user_id, title, color, icon, mtime, created_at, level, x, y, parent_id)
     select gen_random_uuid(), $1, 'f', 'hsl(210, 80%, 55%)', 'folder', 1, 1, $3, g % 18, g / 18, $2 from generate_series(0, 161) g
      where g <> all ($4::int[])`,
    [userId, parent, level, free.map((c) => c.y * 18 + c.x)],
  ));
}

export type Scene<P extends Plan> = {
  db: Client;
  owner: Owner;
  i: Record<P[number][0], string>;
  /** Runs a function on a named item through the change-set match (S31), mtime reset before it so that a
   * row left out of `changes` shows. */
  go: (fn: string, name?: P[number][0], reserved?: { x: number; y: number }[]) => Promise<Envelope>;
  /** The Undo of the move that gave the project this `deleted_at`, the same way. */
  undo: (name: P[number][0], movedAt: unknown) => Promise<Envelope>;
  /** The Undo of a restore, with the value that the restore answered (Phase 72), the same way. */
  undoRestore: (value: unknown) => Promise<Envelope>;
  /** The Undo of the archive that gave the project this `archived_at` (Phase 72), the same way. */
  undoArchive: (name: P[number][0], archivedAt: unknown) => Promise<Envelope>;
  wait: (ms: number) => Promise<void>;
  row: (name: P[number][0]) => Promise<Row>;
  rows: () => Promise<Record<P[number][0], Row>>;
};
export async function scene<const P extends Plan>(user: TestUser, plan: P, test: (s: Scene<P>) => Promise<void>) {
  await withActor(authed(user), async (db, owner) => {
    const i = await owner(async () => {
      await account(db, user.id);
      return grow(db, user.id, plan);
    });
    const row = (name: P[number][0]) => rowOf(db, i[name]);
    const step = async (fn: string, args: unknown[]) => {
      await owner(() => sql(db, "update app.nodes set mtime = 1 where user_id = $1; update app.bits set mtime = 1 where user_id = $1", [user.id]));
      return (await assertChangeSet(db, user.id, (c) => call(c, fn, args) as Promise<ChangeEnvelope>)) as unknown as Envelope;
    };
    await test({
      db, owner, i, row,
      go: (fn, name, reserved) => step(fn, [...(name === undefined ? [] : [i[name]]), ...(reserved ? [JSON.stringify(reserved)] : [])]),
      undo: (name, movedAt) => step("undo_trash_node", [i[name], movedAt]),
      undoRestore: (value) => step("undo_restore", [value]),
      undoArchive: (name, archivedAt) => step("undo_archive_node", [i[name], archivedAt]),
      wait: (ms) => owner(() => pass(db, user.id, ms)),
      rows: async () => Object.fromEntries(await Promise.all(plan.map(async ([name]) => [name, await row(name)]))) as Record<P[number][0], Row>,
    });
  });
}

// `home` is 집안일, `move` is 이사 inside it, `quote` its task 이사 업체 비교. The same on level 1 and on level 2;
// the second has nothing below `move` but its task.
export const LEVEL1 = [["home", null], ["dishes", "home", "bit"], ["move", "home"], ["quote", "move", "bit"], ["room", "move"], ["paint", "room", "bit"]] as const satisfies Plan;
export const LEVEL2 = [["top", null], ["home", "top"], ["dishes", "home", "bit"], ["move", "home"], ["quote", "move", "bit"]] as const satisfies Plan;
