import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { beforeAll, describe, expect, it } from "vitest";
import { assertChangeSet, type Envelope as ChangeEnvelope } from "./helpers/change-set";
import { expectDbError, withActor } from "./helpers/db";
import { account, addNode, authed, call, committed, grow, pass, race, sql, stored, type Envelope } from "./helpers/lifecycle";
import { createTestUser, type TestUser } from "./helpers/users";

// set_favorite() and the nodes.favorite_order column (Task 274; SCHEMA Favorites, §Constraints,
// §Locks): dense numbering, the refusals, the CHECKs and the deferrable unique constraint,
// cross-account, concurrency, the change set, and that only favorite_order and version change.

let user: TestUser;
let stranger: TestUser;

beforeAll(async () => {
  user = await createTestUser("fav");
  stranger = await createTestUser("fav-other");
});

const A = () => authed(user);
const fav = (db: Client, id: string, position: number | null) => call(db, "set_favorite", [id, position]);
const node = (db: Client, o: Parameters<typeof addNode>[2] = {}, u = user) => addNode(db, u.id, o);
// The account's Favorites as ids in their stored order, and the stored places.
const places = async (db: Client, userId = user.id) =>
  (await db.query("select id, favorite_order as fo from app.nodes where user_id = $1 and favorite_order is not null order by favorite_order", [userId]))
    .rows.map((r) => [r.id as string, r.fo as number] as const);
const order = async (db: Client, userId = user.id) => (await places(db, userId)).map(([id]) => id);
const dense = async (db: Client, userId = user.id) => (await places(db, userId)).map(([, fo]) => fo);
const upsertedIds = (e: Envelope) => (e.changes.nodes?.upserted ?? []).map((r) => r.id as string).sort();

// Four ordinary Nodes at (0..3, 0), none a Favorite.
async function four(db: Client, owner: <R>(run: () => Promise<R>) => Promise<R>) {
  return owner(async () => {
    await account(db, user.id);
    const ids: string[] = [];
    for (let x = 0; x < 4; x += 1) ids.push(await node(db, { x, y: 0 }));
    return ids as [string, string, string, string];
  });
}

describe("set_favorite", () => {
  it("adds, moves and removes with dense numbering and capped positions", async () => {
    await withActor(A(), async (db, owner) => {
      const [a, b, c, d] = await four(db, owner);
      expect((await fav(db, a, 0)).status).toBe("applied");
      expect(await order(db)).toEqual([a]);
      await fav(db, b, 0); // before a
      await fav(db, c, 99); // capped at the end
      expect(await order(db)).toEqual([b, a, c]);
      expect(await dense(db)).toEqual([0, 1, 2]);
      await fav(db, d, 1);
      expect(await order(db)).toEqual([b, d, a, c]);
      await fav(db, b, 3); // move the first to the end
      expect(await order(db)).toEqual([d, a, c, b]);
      await fav(db, c, 0); // move up
      expect(await order(db)).toEqual([c, d, a, b]);
      await fav(db, d, null); // remove from the middle
      expect(await order(db)).toEqual([c, a, b]);
      expect(await dense(db)).toEqual([0, 1, 2]);
      expect((await stored(db, "nodes", d)).favorite_order).toBeNull();
    });
  });

  it("closes a gap left by a permanent delete on the next call that writes", async () => {
    await withActor(A(), async (db, owner) => {
      const [a, b, c, d] = await four(db, owner);
      await owner(() => sql(db, "update app.nodes set favorite_order = 0 where id = $1; update app.nodes set favorite_order = 2 where id = $2; update app.nodes set favorite_order = 3 where id = $3", [a, b, c]));
      const e = await fav(db, d, 99);
      expect(e.status).toBe("applied");
      expect(await order(db)).toEqual([a, b, c, d]);
      expect(await dense(db)).toEqual([0, 1, 2, 3]);
      // The gap closed moved b, c and d by version; a stayed at 0.
      expect(upsertedIds(e)).toEqual([b, c, d].sort());
    });
  });

  it("puts a Favorite at its own place as applied with no write, the gap included", async () => {
    await withActor(A(), async (db, owner) => {
      const [a, b, c] = await four(db, owner);
      // Stored places 0, 2, 3: b is second in the dense order, so position 1 is its own place.
      await owner(() => sql(db, "update app.nodes set favorite_order = 0 where id = $1; update app.nodes set favorite_order = 2 where id = $2; update app.nodes set favorite_order = 3 where id = $3", [a, b, c]));
      expect(await fav(db, b, 1)).toEqual({ status: "applied", result: null, changes: {} });
      expect(await fav(db, b, 50)).toMatchObject({ status: "applied" }); // capped to 2: moves to the end
      expect(await order(db)).toEqual([a, c, b]);
      expect(await fav(db, b, 2)).toEqual({ status: "applied", result: null, changes: {} });
      expect(await dense(db)).toEqual([0, 1, 2]);
      await owner(() => sql(db, "update app.nodes set favorite_order = 5 where id = $1", [b]));
      // Still no write: b is the last of three whatever its stored place.
      expect(await fav(db, b, 2)).toEqual({ status: "applied", result: null, changes: {} });
      expect((await stored(db, "nodes", b)).favorite_order).toBe(5);
    });
  });

  it("removing a Node that is not a Favorite is applied with no write", async () => {
    await withActor(A(), async (db, owner) => {
      const [a] = await four(db, owner);
      expect(await fav(db, a, null)).toEqual({ status: "applied", result: null, changes: {} });
      expect(await stored(db, "nodes", a)).toMatchObject({ favorite_order: null, version: 1 });
    });
  });

  it("writes only favorite_order and version + 1 once on each Node whose place changed", async () => {
    await withActor(A(), async (db, owner) => {
      const [a, b, c, d] = await four(db, owner);
      await owner(() => sql(db, "update app.nodes set mtime = 77, version = 5 where user_id = $1", [user.id]));
      await fav(db, a, 0);
      await fav(db, b, 1);
      await fav(db, c, 2);
      const before = Object.fromEntries(await Promise.all([a, b, c, d].map(async (id) => [id, await stored(db, "nodes", id)] as const)));
      const e = await fav(db, c, 0); // c to the front: a and b shift, d untouched
      expect(upsertedIds(e)).toEqual([a, b, c].sort());
      for (const id of [a, b, c]) {
        const now = await stored(db, "nodes", id);
        expect(now.version).toBe((before[id].version as number) + 1);
        expect({ ...now, favorite_order: null, version: 0 }).toEqual({ ...before[id], favorite_order: null, version: 0 });
      }
      expect(await stored(db, "nodes", d)).toEqual(before[d]);
      expect((await stored(db, "nodes", a)).mtime).toBe(77);
      // Removing the last one changes only that one.
      const e2 = await fav(db, b, null);
      expect(upsertedIds(e2)).toEqual([b]);
      expect(e2.changes.nodes?.upserted[0]).toMatchObject({ favorite_order: null });
    });
  });

  it("does not touch Bits, Chunks or the parent Node", async () => {
    await withActor(A(), async (db, owner) => {
      const [a] = await four(db, owner);
      const e = await fav(db, a, 0);
      expect(e.changes.bits).toBeUndefined();
      expect(e.changes.chunks).toBeUndefined();
      expect(Object.keys(e.changes)).toEqual(["nodes"]);
    });
  });

  it("refuses a missing or another account's Node with not_found", async () => {
    await withActor(A(), async (db, owner) => {
      await four(db, owner);
      const theirs = await owner(async () => {
        await account(db, stranger.id);
        return node(db, { x: 9, y: 8 }, stranger);
      });
      expect(await fav(db, randomUUID(), 0)).toMatchObject({ status: "rejected", rejection: { code: "not_found" } });
      expect(await fav(db, theirs, 0)).toMatchObject({ status: "rejected", rejection: { code: "not_found" } });
      expect(await fav(db, theirs, null)).toMatchObject({ status: "rejected", rejection: { code: "not_found" } });
      expect(await fav(db, null as unknown as string, 0)).toMatchObject({ rejection: { code: "not_found" } });
    });
  });

  it("refuses a system Node with invalid_target, to add or to remove", async () => {
    await withActor(A(), async (db, owner) => {
      await four(db, owner);
      const inbox = await owner(() => node(db, { x: 8, y: 8, systemRole: "inbox", hiddenFromGrid: true }));
      for (const p of [0, null]) {
        expect(await fav(db, inbox, p)).toMatchObject({ status: "rejected", rejection: { code: "invalid_target" } });
      }
      expect(await places(db)).toEqual([]);
    });
  });

  it("refuses to add or move a trashed or archived Node, and lets it be removed", async () => {
    await withActor(A(), async (db, owner) => {
      const [a, b, c] = await four(db, owner);
      await fav(db, a, 0);
      await fav(db, b, 1);
      await owner(() => sql(db, "update app.nodes set deleted_at = 5 where id = $1; update app.nodes set archived_at = 5 where id = $2", [a, c]));
      // A trashed Favorite cannot move, a trashed or archived Node cannot be added.
      expect(await fav(db, a, 1)).toMatchObject({ rejection: { code: "invalid_target" } });
      expect(await fav(db, c, 0)).toMatchObject({ rejection: { code: "invalid_target" } });
      expect(await order(db)).toEqual([a, b]);
      // Its own place is no move.
      expect((await fav(db, a, 0)).changes).toEqual({});
      // Removing it is allowed, and the rest closes up.
      expect((await fav(db, a, null)).status).toBe("applied");
      expect(await order(db)).toEqual([b]);
      expect(await dense(db)).toEqual([0]);
    });
  });

  it("refuses a negative position with invalid_input and changes nothing", async () => {
    await withActor(A(), async (db, owner) => {
      const [a] = await four(db, owner);
      expect(await fav(db, a, -1)).toMatchObject({ status: "rejected", rejection: { code: "invalid_input" } });
      expect(await places(db)).toEqual([]);
    });
  });

  it("refuses without an account and during deletion", async () => {
    await withActor(A(), async (db, owner) => {
      expect(await fav(db, randomUUID(), 0)).toMatchObject({ rejection: { code: "account_missing" } });
      const [a] = await four(db, owner);
      await owner(() => sql(db, "update app.accounts set deletion_requested_at = 1 where user_id = $1", [user.id]));
      expect(await fav(db, a, 0)).toMatchObject({ rejection: { code: "account_deleting" } });
      expect(await places(db)).toEqual([]);
    });
  });

  it("is refused for anon and to the callers it is not granted to", async () => {
    await withActor({ role: "anon" }, async (db) => {
      await expectDbError(() => fav(db, randomUUID(), 0));
    });
    await withActor({ role: "service_role" }, async (db) => {
      await expectDbError(() => fav(db, randomUUID(), 0));
    });
  });
});

describe("the favorite_order constraints", () => {
  it("rejects a negative place and a system Node with a place (CHECK)", async () => {
    await withActor({ role: "owner" }, async (db) => {
      await account(db, user.id);
      const a = await node(db, { x: 0, y: 0 });
      await db.query("savepoint s1");
      expect(await expectDbError(() => sql(db, "update app.nodes set favorite_order = -1 where id = $1", [a]))).toBe("23514");
      await db.query("rollback to savepoint s1");
      const inbox = await node(db, { x: 5, y: 5, systemRole: "inbox", hiddenFromGrid: true });
      await db.query("savepoint s2");
      expect(await expectDbError(() => sql(db, "update app.nodes set favorite_order = 0 where id = $1", [inbox]))).toBe("23514");
      await db.query("rollback to savepoint s2");
    });
  });

  it("lets only one Node of an account hold a place, and any number hold none or the same place in another account", async () => {
    await withActor({ role: "owner" }, async (db) => {
      await account(db, user.id);
      await account(db, stranger.id);
      const [a, b, c, d] = [await node(db, { x: 0, y: 0 }), await node(db, { x: 1, y: 0 }), await node(db, { x: 2, y: 0 }), await node(db, { x: 0, y: 0 }, stranger)];
      await sql(db, "update app.nodes set favorite_order = 0 where id = $1", [a]);
      await sql(db, "update app.nodes set favorite_order = 0 where id = $1", [d]); // another account: fine
      await db.query("savepoint s1");
      expect(await expectDbError(() => sql(db, "update app.nodes set favorite_order = 0 where id = $1", [b]))).toBe("23505");
      await db.query("rollback to savepoint s1");
      // Nulls are distinct: b and c both have none.
      expect((await db.query("select count(*)::int as n from app.nodes where user_id = $1 and favorite_order is null", [user.id])).rows[0].n).toBe(2);
      void c;
    });
  });

  it("the unique constraint is deferrable: a swap inside one deferred transaction commits", async () => {
    await withActor({ role: "owner" }, async (db) => {
      await account(db, user.id);
      const a = await node(db, { x: 0, y: 0 });
      const b = await node(db, { x: 1, y: 0 });
      await sql(db, "update app.nodes set favorite_order = 0 where id = $1; update app.nodes set favorite_order = 1 where id = $2", [a, b]);
      await db.query("set constraints app.nodes_user_favorite_order_key deferred");
      await sql(db, "update app.nodes set favorite_order = 1 where id = $1; update app.nodes set favorite_order = 0 where id = $2", [a, b]);
      await db.query("set constraints app.nodes_user_favorite_order_key immediate");
      expect(await order(db)).toEqual([b, a]);
    });
  });
});

describe("what leaves favorite_order alone", () => {
  it("update_node and the restores keep a Node's place, and update_node does not accept the key", async () => {
    await withActor(A(), async (db, owner) => {
      const [a, b] = await four(db, owner);
      await fav(db, a, 0);
      await fav(db, b, 1);
      expect((await call(db, "update_node", [a, { title: "Renamed" }])).status).toBe("applied");
      expect((await call(db, "restore_node", [a])).status).toBe("applied");
      expect((await call(db, "unarchive_node", [b])).status).toBe("applied");
      expect(await order(db)).toEqual([a, b]);
      await expectDbError(() => call(db, "update_node", [a, { favorite_order: 5 }]));
    });
  });

  it("ensure_account creates no Favorites", async () => {
    await withActor(A(), async (db, owner) => {
      await owner(() => account(db, user.id));
      expect((await call(db, "ensure_account", [])).status).toBe("applied");
      expect(await places(db)).toEqual([]);
    });
  });
});

// From Phase 69 (SCHEMA Favorites, "Trash and Archive").
describe("Trash and Archive take a Node out of the Favorites", () => {
  it.each([["soft_delete_node", "restore_node"], ["archive_node", "unarchive_node"]])(
    "%s clears the place of the Node and of the ones inside, in the same write, and %s does not bring it back",
    async (send, back) => {
      await withActor(A(), async (db, owner) => {
        const t = await owner(async () => {
          await account(db, user.id);
          return grow(db, user.id, [["top", null], ["home", "top"], ["room", "home"], ["other", null]]);
        });
        for (const id of [t.other, t.room, t.home, t.top]) await fav(db, id, 0);
        const before = Object.fromEntries(await Promise.all([t.home, t.room, t.top, t.other].map(async (id) => [id, await stored(db, "nodes", id)])));
        const sent = await assertChangeSet(db, user.id, (c) => call(c, send, [t.home]) as Promise<ChangeEnvelope>);
        expect(sent.status).toBe("applied");
        for (const id of [t.home, t.room]) {
          expect(await stored(db, "nodes", id)).toMatchObject({ favorite_order: null, version: Number(before[id].version) + 1 });
        }
        // The ones that are not sent keep their place, and the gap stays.
        expect(await places(db)).toEqual([[t.top, 0], [t.other, 3]]);
        expect((await stored(db, "nodes", t.top)).version).toBe(before[t.top].version);
        expect((await call(db, back, [t.home])).status).toBe("applied");
        expect((await stored(db, "nodes", t.home)).favorite_order).toBeNull();
        expect((await stored(db, "nodes", t.room)).favorite_order).toBeNull();
        // The next set_favorite() closes the gap.
        await fav(db, t.home, 99);
        expect(await places(db)).toEqual([[t.top, 0], [t.other, 1], [t.home, 2]]);
      });
    },
  );

  it("a project that stays in the Archive is not written, so a place that it still holds from before stays", async () => {
    await withActor(A(), async (db, owner) => {
      const t = await owner(async () => {
        await account(db, user.id);
        return grow(db, user.id, [["home", null], ["move", "home"]]);
      });
      await call(db, "archive_node", [t.move]);
      await owner(async () => {
        await pass(db, user.id, 60_000);
        await sql(db, "update app.nodes set favorite_order = 0 where id = $1", [t.move]);
      });
      await call(db, "soft_delete_node", [t.home]);
      expect((await stored(db, "nodes", t.move)).favorite_order).toBe(0);
    });
  });
});

describe("cross-account", () => {
  it("leaves another account's Favorites untouched and sees nothing of them", async () => {
    await withActor(A(), async (db, owner) => {
      const [a, b] = await four(db, owner);
      const theirs = await owner(async () => {
        await account(db, stranger.id);
        const x = await node(db, { x: 0, y: 0 }, stranger);
        const y = await node(db, { x: 1, y: 0 }, stranger);
        await sql(db, "update app.nodes set favorite_order = 0 where id = $1; update app.nodes set favorite_order = 1 where id = $2", [x, y]);
        return [x, y];
      });
      await fav(db, a, 0);
      await fav(db, b, 0);
      await fav(db, a, null);
      expect(await order(db)).toEqual([b]);
      const stored2 = await owner(async () => places(db, stranger.id));
      expect(stored2).toEqual([[theirs[0], 0], [theirs[1], 1]]);
      // Their rows keep their version and an a-sided call never lists them.
      expect((await owner(() => stored(db, "nodes", theirs[0]))).version).toBe(1);
    });
  });
});

describe("change set (S31)", () => {
  it("before + changes equals after for add, move, remove, gap closing, no-ops and rejections", async () => {
    await withActor(A(), async (db, owner) => {
      const [a, b, c, d] = await four(db, owner);
      const inbox = await owner(() => node(db, { x: 8, y: 8, systemRole: "inbox", hiddenFromGrid: true }));
      const run = (fn: () => Promise<Envelope>) => assertChangeSet(db, user.id, fn as unknown as () => Promise<ChangeEnvelope>);
      await run(() => fav(db, a, 0));
      await run(() => fav(db, b, 0));
      await run(() => fav(db, c, 7));
      await run(() => fav(db, c, 0));
      await run(() => fav(db, c, 0)); // own place
      await run(() => fav(db, d, null)); // not a Favorite
      await owner(() => sql(db, "update app.nodes set favorite_order = 9 where id = $1", [a])); // a gap
      await run(() => fav(db, d, 1));
      await run(() => fav(db, b, null));
      await run(() => fav(db, inbox, 0)); // invalid_target
      await run(() => fav(db, randomUUID(), 0)); // not_found
      await run(() => fav(db, a, -4)); // invalid_input
      await owner(() => sql(db, "update app.nodes set archived_at = 5 where id = $1", [a]));
      await run(() => fav(db, a, 0)); // invalid_target for an archived Favorite
      await run(() => fav(db, a, null));
    });
  });
});

describe("concurrency (S30)", () => {
  it("two set_favorite calls on one account leave dense, unique places", async () => {
    for (const second of [0, 1, 3]) {
      const { u, owner, node: n } = await committed(`fav-race-${second}`);
      try {
        const ids = [await n({ x: 0, y: 0 }), await n({ x: 1, y: 0 }), await n({ x: 2, y: 0 }), await n({ x: 3, y: 0 })];
        await sql(owner, "update app.nodes set favorite_order = 0 where id = $1; update app.nodes set favorite_order = 1 where id = $2", [ids[0], ids[1]]);
        const [first, next] = await race(u, (db) => fav(db, ids[2], 0), (db) => fav(db, ids[3], second), "set_favorite");
        expect(first.status).toBe("applied");
        expect(next.status).toBe("applied");
        const rows = await places(owner, u.id);
        expect(rows.map(([, fo]) => fo)).toEqual([0, 1, 2, 3]);
        expect(new Set(rows.map(([id]) => id)).size).toBe(4);
      } finally {
        await owner.end();
      }
    }
  }, 60_000);

  // Since Phase 69 no function leaves a Favorite in Trash; the place is written by hand here. The race
  // with a real trash and a real archive is in archive-stays-races.db.test.ts.
  it("a call while another permanently deletes a Favorite it renumbers (state by hand): no deadlock error, dense places", async () => {
    for (const deleteFirst of [true, false]) {
      const { u, owner, node: n } = await committed(`fav-del-${deleteFirst}`);
      try {
        const [a, b, c] = [await n({ x: 0, y: 0 }), await n({ x: 1, y: 0, deletedAt: 5 }), await n({ x: 2, y: 0 })];
        await sql(owner, "update app.nodes set favorite_order = 0 where id = $1; update app.nodes set favorite_order = 1 where id = $2", [a, b]);
        const del = (db: Client) => call(db, "hard_delete_node", [b]);
        const move = (db: Client) => fav(db, c, 0);
        const [first, second] = deleteFirst ? await race(u, del, move, "set_favorite") : await race(u, move, del, "hard_delete_node");
        expect(first.status).toBe("applied");
        expect(second.status).toBe("applied");
        expect((await owner.query("select 1 from app.nodes where id = $1", [b])).rowCount).toBe(0);
        expect(await dense(owner, u.id)).toEqual([0, 1]);
        expect(await order(owner, u.id)).toEqual([c, a]);
      } finally {
        await owner.end();
      }
    }
  }, 60_000);

  it("a call on a Favorite while it is being permanently deleted (state by hand) is not_found", async () => {
    const { u, owner, node: n } = await committed("fav-gone");
    try {
      const [a, b] = [await n({ x: 0, y: 0, deletedAt: 5 }), await n({ x: 1, y: 0 })];
      await sql(owner, "update app.nodes set favorite_order = 0 where id = $1; update app.nodes set favorite_order = 1 where id = $2", [a, b]);
      const [first, second] = await race(u, (db) => call(db, "hard_delete_node", [a]), (db) => fav(db, a, 1), "set_favorite");
      expect(first.status).toBe("applied");
      expect(second).toMatchObject({ status: "rejected", rejection: { code: "not_found" } });
      expect(await dense(owner, u.id)).toEqual([1]);
    } finally {
      await owner.end();
    }
  }, 60_000);
});
