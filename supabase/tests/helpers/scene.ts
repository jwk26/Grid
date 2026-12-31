import type { Client } from "pg";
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
      wait: (ms) => owner(() => pass(db, user.id, ms)),
      rows: async () => Object.fromEntries(await Promise.all(plan.map(async ([name]) => [name, await row(name)]))) as Record<P[number][0], Row>,
    });
  });
}

// `home` is 집안일, `move` is 이사 inside it, `quote` its task 이사 업체 비교. The same on level 1 and on level 2;
// the second has nothing below `move` but its task.
export const LEVEL1 = [["home", null], ["dishes", "home", "bit"], ["move", "home"], ["quote", "move", "bit"], ["room", "move"], ["paint", "room", "bit"]] as const satisfies Plan;
export const LEVEL2 = [["top", null], ["home", "top"], ["dishes", "home", "bit"], ["move", "home"], ["quote", "move", "bit"]] as const satisfies Plan;
