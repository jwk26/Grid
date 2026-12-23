import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { beforeAll, describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { accountToRow, nodeToRow } from "@/lib/db/row-mapping";
import type { Node } from "@/lib/db/schema";
import { connect, becomeActor, expectDbError, insertRow, withActor } from "./helpers/db";
import { createClient } from "@supabase/supabase-js";
import { assertChangeSet } from "./helpers/change-set";
import { adminClient, createTestUser, signedInClient, type TestUser } from "./helpers/users";

// Ported from src/lib/db/system-nodes.test.ts (the answer key), plus the account row,
// concurrency (S30) and the deleted-auth-user case. From Phase 62 (Task 296) the system Nodes are
// never on a Grid: created hidden, hidden when found visible, and given no cell.

type Role = "inbox" | "archive_view";
type Envelope = {
  status: string;
  result: unknown;
  changes: { nodes?: { upserted: Array<Record<string, unknown>>; deleted: string[] } };
  rejection?: { code: string };
};

const SEEDS: Record<Role, { title: string; icon: string; color: string }> = {
  inbox: { title: "Inbox", icon: "inbox", color: "hsl(221, 83%, 53%)" },
  archive_view: { title: "Archive", icon: "layers", color: "hsl(240, 4%, 46%)" },
};

let user: TestUser;

beforeAll(async () => {
  user = await createTestUser("ea");
});

const authed = (u: TestUser = user) => ({ role: "authenticated" as const, userId: u.id });

async function ensure(db: Client, reserved?: unknown): Promise<Envelope> {
  const { rows } =
    reserved === undefined
      ? await db.query("select public.ensure_account() as e")
      : await db.query("select public.ensure_account($1::jsonb) as e", [JSON.stringify(reserved)]);
  return rows[0].e as Envelope;
}

async function addNode(db: Client, overrides: Partial<Node>, userId = user.id): Promise<string> {
  const id = overrides.id ?? randomUUID();
  await insertRow(db, "nodes", nodeToRow({ ...baseEntities.node, ...overrides, id }, userId));
  return id;
}

async function nodes(db: Client, userId = user.id) {
  const { rows } = await db.query(
    "select * from app.nodes where user_id = $1 order by y, x, id",
    [userId],
  );
  return rows;
}

async function systemNodes(db: Client, role: Role, userId = user.id) {
  const { rows } = await db.query(
    "select * from app.nodes where user_id = $1 and system_role = $2",
    [userId, role],
  );
  return rows;
}

async function fillL0(db: Client) {
  await db.query(
    `insert into app.nodes (id, user_id, title, color, icon, mtime, created_at, level, x, y)
     select gen_random_uuid(), $1, 'User ' || x || ',' || y, 'hsl(210, 80%, 55%)', 'folder', 1, 1, 0, x, y
       from generate_series(0, 17) x, generate_series(0, 8) y`,
    [user.id],
  );
}

describe("ensure_account: fresh account", () => {
  it("creates the account row, one Inbox and one Archive with the default properties", async () => {
    await withActor(authed(), async (db) => {
      const before = Date.now();
      const envelope = await ensure(db);
      expect(envelope.status).toBe("applied");
      expect(envelope.result).toBeNull();

      const all = await nodes(db);
      expect(all).toHaveLength(2);
      for (const role of ["inbox", "archive_view"] as const) {
        const [node, ...rest] = await systemNodes(db, role);
        expect(rest).toEqual([]);
        expect(node).toMatchObject({
          ...SEEDS[role],
          system_role: role,
          level: 0,
          parent_id: null,
          hidden_from_grid: true,
          x: 0,
          y: 0,
          archived_at: null,
          deleted_at: null,
          deadline: null,
          deadline_all_day: false,
          past_deadline_dismissed: false,
          version: 1,
        });
        expect(Number(node.created_at)).toBeGreaterThanOrEqual(before - 5_000);
        expect(node.mtime).toBe(node.created_at);
      }
      const account = await db.query("select * from app.accounts where user_id = $1", [user.id]);
      expect(account.rows).toHaveLength(1);
      expect(account.rows[0].seeded_at).toBeNull();
    });
  });

  it("returns the written Nodes as complete rows in changes, never accounts", async () => {
    await withActor(authed(), async (db) => {
      const envelope = await ensure(db);
      const stored = (await db.query("select to_jsonb(n.*) as r from app.nodes n")).rows.map((row) => row.r);
      const upserted = envelope.changes.nodes?.upserted ?? [];
      expect(Object.keys(envelope.changes)).toEqual(["nodes"]);
      expect(envelope.changes.nodes?.deleted).toEqual([]);
      const byId = (l: Record<string, unknown>, r: Record<string, unknown>) => String(l.id).localeCompare(String(r.id));
      expect(stored).toHaveLength(2);
      expect([...upserted].sort(byId)).toEqual([...stored].sort(byId));
    });
  });

  it("is idempotent: a second call changes nothing but last_visit_at and reports no changes", async () => {
    await withActor(authed(), async (db) => {
      await ensure(db);
      const first = await nodes(db);
      const second = await ensure(db);
      expect(second.status).toBe("applied");
      expect(second.changes).toEqual({});
      expect(await nodes(db)).toEqual(first);
    });
  });

  it("advances last_visit_at and keeps created_at", async () => {
    await withActor(authed(), async (db, owner) => {
      await owner(() =>
        db.query(
          "insert into app.accounts (user_id, created_at, last_visit_at) values ($1, 1000, 1000)",
          [user.id],
        ),
      );
      await ensure(db);
      const { rows } = await db.query("select created_at, last_visit_at from app.accounts");
      expect(Number(rows[0].created_at)).toBe(1000);
      expect(Number(rows[0].last_visit_at)).toBeGreaterThan(1_700_000_000_000);
    });
  });
});

describe("ensure_account: existing Nodes", () => {
  it("creates only the Archive when the Inbox exists, and leaves the Inbox untouched", async () => {
    await withActor(authed(), async (db, owner) => {
      await owner(() =>
        addNode(db, { title: "Custom Inbox", icon: "tray", systemRole: "inbox", hiddenFromGrid: true, x: 4, y: 1, version: 3 }),
      );
      const before = await systemNodes(db, "inbox");
      await ensure(db);
      expect(await systemNodes(db, "inbox")).toEqual(before);
      expect(await systemNodes(db, "archive_view")).toHaveLength(1);
    });
  });

  it("creates only the Inbox when the Archive exists", async () => {
    await withActor(authed(), async (db, owner) => {
      await owner(() => addNode(db, { title: "Custom Archive", icon: "archive", systemRole: "archive_view", hiddenFromGrid: true, x: 3, y: 2 }));
      const before = await systemNodes(db, "archive_view");
      await ensure(db);
      expect(await systemNodes(db, "archive_view")).toEqual(before);
      expect(await systemNodes(db, "inbox")).toHaveLength(1);
    });
  });

  it("does not disturb a user L0 Node, whichever cell it holds", async () => {
    await withActor(authed(), async (db, owner) => {
      const id = await owner(() => addNode(db, { title: "User Node", x: 0, y: 0 }));
      const before = (await db.query("select * from app.nodes where id = $1", [id])).rows;
      await ensure(db);
      expect((await db.query("select * from app.nodes where id = $1", [id])).rows).toEqual(before);
      expect((await nodes(db)).filter((n) => n.hidden_from_grid).map((n) => n.system_role).sort()).toEqual(["archive_view", "inbox"]);
    });
  });

  it("preserves custom fields and hiddenFromGrid on an existing system Node", async () => {
    await withActor(authed(), async (db, owner) => {
      await owner(() =>
        addNode(db, { title: "My Work", icon: "star", color: "hsl(0,0%,50%)", hiddenFromGrid: true, systemRole: "inbox", x: 7, y: 3 }),
      );
      await ensure(db);
      const [inbox] = await systemNodes(db, "inbox");
      expect(inbox).toMatchObject({ title: "My Work", icon: "star", color: "hsl(0,0%,50%)", hidden_from_grid: true, x: 7, y: 3, version: 1, mtime: String(baseEntities.node.mtime) });
    });
  });

  it("leaves another account's rows untouched", async () => {
    await withActor(authed(), async (db, owner) => {
      const stranger = await owner(() => createTestUser("ex-keep"));
      await owner(async () => {
        await insertRow(db, "accounts", accountToRow({ userId: stranger.id, createdAt: 1, lastVisitAt: 1, seededAt: null, deletionRequestedAt: null }));
        await addNode(db, { x: 0, y: 0 }, stranger.id);
        await addNode(db, { title: "Inbox", systemRole: "inbox", deletedAt: 5, x: 5, y: 5 }, stranger.id);
        await addNode(db, { title: "Archive", systemRole: "archive_view", x: 6, y: 5 }, stranger.id);
      });
      const strangerRows = () =>
        owner(async () => ({
          accounts: (await db.query("select * from app.accounts where user_id = $1", [stranger.id])).rows,
          nodes: await nodes(db, stranger.id),
        }));
      const before = await strangerRows();
      expect(before.nodes).toHaveLength(3);
      await ensure(db);
      expect(await strangerRows()).toEqual(before);
    });
  });

  it("ignores another account's system Nodes", async () => {
    await withActor(authed(), async (db, owner) => {
      const stranger = await owner(() => createTestUser("ex"));
      await owner(() => addNode(db, { systemRole: "inbox", hiddenFromGrid: true }, stranger.id));
      await ensure(db);
      expect(await systemNodes(db, "inbox")).toHaveLength(1);
      expect(await systemNodes(db, "archive_view")).toHaveLength(1);
    });
  });
});

describe("ensure_account: system Nodes on the Grid (Phase 62)", () => {
  // An account made before Phase 62: both cards on Home, with old modification times.
  async function cards(db: Client) {
    await insertRow(db, "accounts", accountToRow({ userId: user.id, createdAt: 1, lastVisitAt: 1, seededAt: null, deletionRequestedAt: null }));
    return {
      inbox: await addNode(db, { title: "My ideas", systemRole: "inbox", x: 0, y: 0, version: 3, mtime: 1000 }),
      archive: await addNode(db, { title: "Archive", systemRole: "archive_view", x: 1, y: 0, version: 1, mtime: 2000 }),
    };
  }

  it("hides both with version +1, keeps every other column, and returns them in changes; a second call writes nothing", async () => {
    await withActor(authed(), async (db, owner) => {
      await owner(() => cards(db));
      const before = await nodes(db);
      const envelope = await assertChangeSet(db, user.id, (c) => ensure(c) as never);
      expect(envelope.changes.nodes?.upserted).toHaveLength(2);
      const after = await nodes(db);
      expect(after).toEqual(before.map((n) => ({ ...n, hidden_from_grid: true, version: n.version + 1 })));

      const second = await ensure(db);
      expect(second.changes).toEqual({});
      expect(await nodes(db)).toEqual(after);
    });
  });

  it("hides one and leaves the other, already hidden, as it is", async () => {
    await withActor(authed(), async (db, owner) => {
      const { archive } = await owner(() => cards(db));
      await owner(() => db.query("update app.nodes set hidden_from_grid = true where id = $1", [archive]));
      const envelope = await ensure(db);
      expect(envelope.changes.nodes?.upserted.map((n) => n.system_role)).toEqual(["inbox"]);
      expect((await systemNodes(db, "archive_view"))[0]).toMatchObject({ version: 1, mtime: "2000", x: 1, y: 0 });
    });
  });

  it("frees both cells: a create into each is applied", async () => {
    await withActor(authed(), async (db, owner) => {
      await owner(() => cards(db));
      const create = async (x: number) =>
        (await db.query("select public.create_node($1::uuid, $2::jsonb) as e", [
          randomUUID(),
          JSON.stringify({ title: "Project", color: "hsl(210, 80%, 55%)", icon: "Folder", parent_id: null, x, y: 0 }),
        ])).rows[0].e as Envelope;
      await ensure(db);
      expect((await create(0)).status).toBe("applied");
      expect((await create(1)).status).toBe("applied");
      expect((await create(1)).rejection?.code).toBe("cell_taken");
    });
  });
});

describe("ensure_account: lifecycle drift", () => {
  it("returns a trashed Inbox to active in place, keeps its fields, version +1, idempotent", async () => {
    await withActor(authed(), async (db, owner) => {
      await owner(() =>
        addNode(db, { title: "My Work", icon: "star", color: "hsl(0,0%,50%)", systemRole: "inbox", deletedAt: 1_700_000_100_000, x: 0, y: 0, version: 3 }),
      );
      const envelope = await ensure(db);
      const [inbox, ...rest] = await systemNodes(db, "inbox");
      expect(rest).toEqual([]);
      expect(inbox).toMatchObject({ deleted_at: null, archived_at: null, title: "My Work", icon: "star", color: "hsl(0,0%,50%)", version: 4, x: 0, y: 0, hidden_from_grid: true });
      expect(Number(inbox.mtime)).toBeGreaterThan(1_700_000_100_000);
      expect(envelope.changes.nodes?.upserted.map((row) => row.id)).toContain(inbox.id);

      await ensure(db);
      expect((await systemNodes(db, "inbox"))[0].version).toBe(4);
    });
  });

  it("normalizes an archived Archive and leaves a clean Inbox unchanged", async () => {
    await withActor(authed(), async (db, owner) => {
      await owner(async () => {
        await addNode(db, { systemRole: "inbox", hiddenFromGrid: true, x: 1, y: 0, version: 5 });
        await addNode(db, { systemRole: "archive_view", archivedAt: 1_700_000_100_000, x: 2, y: 0, version: 7 });
      });
      const inboxBefore = await systemNodes(db, "inbox");
      await ensure(db);
      expect(await systemNodes(db, "inbox")).toEqual(inboxBefore);
      const [archive] = await systemNodes(db, "archive_view");
      expect(archive).toMatchObject({ archived_at: null, deleted_at: null, version: 8, x: 2, y: 0, hidden_from_grid: true });
      expect(Number(archive.mtime)).toBeGreaterThan(1_700_000_100_000);
    });
  });

  it("returns a trashed system Node to active and hides it in one write, whoever holds its cell", async () => {
    await withActor(authed(), async (db, owner) => {
      await owner(async () => {
        await addNode(db, { systemRole: "inbox", deletedAt: 1_700_000_100_000, x: 0, y: 0, version: 11 });
        await addNode(db, { title: "Occupant", x: 0, y: 0 });
      });
      await ensure(db);
      const [inbox] = await systemNodes(db, "inbox");
      expect(inbox).toMatchObject({ deleted_at: null, archived_at: null, hidden_from_grid: true, x: 0, y: 0, version: 12 });
    });
  });

  it.each([
    ["trashed", { deletedAt: 5 }],
    ["archived", { archivedAt: 5 }],
  ])("brings a hidden %s system Node back without moving it", async (_label, state) => {
    await withActor(authed(), async (db, owner) => {
      await owner(() => addNode(db, { systemRole: "inbox", hiddenFromGrid: true, mtime: 1000, x: 0, y: 0, ...state }));
      await owner(() => addNode(db, { x: 0, y: 0, title: "Occupant" }));
      await ensure(db);
      const [inbox] = await systemNodes(db, "inbox");
      expect(inbox).toMatchObject({ deleted_at: null, archived_at: null, hidden_from_grid: true, x: 0, y: 0, version: 2 });
      expect(Number(inbox.mtime)).toBeGreaterThan(1000);
    });
  });
});

describe("ensure_account: a full L0", () => {
  it("creates both, hidden, since they take no cell", async () => {
    await withActor(authed(), async (db, owner) => {
      await owner(() => fillL0(db));
      const envelope = await ensure(db);
      expect(envelope.status).toBe("applied");
      expect(envelope.changes.nodes?.upserted).toHaveLength(2);
      expect(await nodes(db)).toHaveLength(164);
      for (const role of ["inbox", "archive_view"] as const) {
        expect((await systemNodes(db, role))[0]).toMatchObject({ hidden_from_grid: true, x: 0, y: 0 });
      }
    });
  });

  it("returns a trashed and an archived system Node to active", async () => {
    await withActor(authed(), async (db, owner) => {
      await owner(async () => {
        await fillL0(db);
        await addNode(db, { systemRole: "inbox", deletedAt: 5, x: 0, y: 0 });
        await addNode(db, { systemRole: "archive_view", archivedAt: 5, x: 1, y: 0 });
      });
      await ensure(db);
      for (const role of ["inbox", "archive_view"] as const) {
        expect((await systemNodes(db, role))[0]).toMatchObject({ deleted_at: null, archived_at: null, hidden_from_grid: true, version: 2 });
      }
    });
  });
});

describe("ensure_account: reserved cells", () => {
  it("accepts a list, which moves no system Node", async () => {
    await withActor(authed(), async (db, owner) => {
      await owner(() => addNode(db, { systemRole: "inbox", deletedAt: 5, x: 1, y: 0 }));
      expect((await ensure(db, [{ x: 0, y: 0 }, { x: 1, y: 0 }])).status).toBe("applied");
      expect((await systemNodes(db, "inbox"))[0]).toMatchObject({ x: 1, y: 0, hidden_from_grid: true });
      expect((await systemNodes(db, "archive_view"))[0]).toMatchObject({ x: 0, y: 0, hidden_from_grid: true });
    });
  });

  const malformed: Array<[string, string]> = [
    ["null", "null"],
    ["not an array", '{"x":0,"y":0}'],
    ["seven cells", JSON.stringify(Array.from({ length: 7 }, (_, i) => ({ x: i, y: 0 })))],
    ["entry not an object", "[1]"],
    ["missing y", '[{"x":0}]'],
    ["fractional x", '[{"x":1.5,"y":0}]'],
    ["string x", '[{"x":"1","y":0}]'],
    ["x out of range", '[{"x":18,"y":0}]'],
    ["y out of range", '[{"x":0,"y":9}]'],
  ];

  it.each(malformed)("rejects a malformed list (%s) with invalid_input and writes nothing", async (_label, json) => {
    await withActor(authed(), async (db, owner) => {
      await owner(() =>
        db.query("insert into app.accounts (user_id, created_at, last_visit_at) values ($1, 1000, 1000)", [user.id]),
      );
      const { rows } = await db.query("select public.ensure_account($1::jsonb) as e", [json]);
      expect(rows[0].e).toEqual({ status: "rejected", result: null, changes: {}, rejection: { code: "invalid_input" } });
      expect(await nodes(db)).toEqual([]);
      const account = await db.query("select last_visit_at from app.accounts");
      expect(Number(account.rows[0].last_visit_at)).toBe(1000);
    });
  });

  it("rejects a SQL null argument the same way", async () => {
    await withActor(authed(), async (db) => {
      const { rows } = await db.query("select public.ensure_account(null) as e");
      expect(rows[0].e.rejection).toEqual({ code: "invalid_input" });
      expect(await nodes(db)).toEqual([]);
    });
  });
});

describe("ensure_account: callers and privileges", () => {
  it("is executable by authenticated and not by anon", async () => {
    const code = await withActor({ role: "anon" }, (db) => expectDbError(() => db.query("select public.ensure_account()")));
    expect(code).toBe("42501");
  });

  it("is executable by authenticated alone", async () => {
    const db = await connect();
    try {
      const { rows } = await db.query(
        `select has_function_privilege('anon', 'public.ensure_account(jsonb)', 'execute') as anon,
                has_function_privilege('service_role', 'public.ensure_account(jsonb)', 'execute') as service_role,
                has_function_privilege('authenticated', 'public.ensure_account(jsonb)', 'execute') as authenticated`,
      );
      expect(rows[0]).toEqual({ anon: false, service_role: false, authenticated: true });
    } finally {
      await db.end();
    }
  });

  it("returns account_missing when the caller's auth user is gone, and writes nothing", async () => {
    const gone = await createTestUser("gone");
    const db = await connect();
    try {
      await adminClient().auth.admin.deleteUser(gone.id);
      await db.query("begin");
      await becomeActor(db, authed(gone));
      const envelope = await ensure(db);
      expect(envelope).toEqual({ status: "rejected", result: null, changes: {}, rejection: { code: "account_missing" } });
      await becomeActor(db, { role: "owner" });
      for (const table of ["accounts", "nodes"]) {
        const { rows } = await db.query(`select count(*)::int as n from app.${table} where user_id = $1`, [gone.id]);
        expect(rows[0].n, table).toBe(0);
      }
    } finally {
      await db.query("rollback").catch(() => undefined);
      await db.end();
    }
  });
});

describe("ensure_account: through the API", () => {
  it("a signed-in client gets applied and only its own Inbox and Archive; a client without a session fails", async () => {
    const fresh = await createTestUser("api");
    const bystander = await createTestUser("apib");
    const client = await signedInClient(fresh);
    const { data, error } = await client.rpc("ensure_account");
    expect(error).toBeNull();
    expect(data).toMatchObject({ status: "applied", result: null });

    const db = await connect();
    try {
      const { rows } = await db.query(
        "select user_id, system_role from app.nodes where user_id in ($1, $2) order by system_role",
        [fresh.id, bystander.id],
      );
      expect(rows).toEqual([
        { user_id: fresh.id, system_role: "archive_view" },
        { user_id: fresh.id, system_role: "inbox" },
      ]);
    } finally {
      await db.end();
    }

    const anon = createClient(process.env.SUPABASE_TEST_URL!, process.env.SUPABASE_TEST_PUBLISHABLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const refused = await anon.rpc("ensure_account");
    expect(refused.data).toBeNull();
    expect(refused.error?.code).toBe("42501");
  });
});

describe("ensure_account: concurrency (S30)", () => {
  it.each([
    ["on a new account create one Inbox and one Archive", false],
    ["on an account with both cards on the Grid hide each once", true],
  ])("two calls %s", async (_label, withCards) => {
    const fresh = await createTestUser("cc");
    const first = await connect();
    const second = await connect();
    const watcher = await connect();
    try {
      if (withCards) {
        await insertRow(watcher, "accounts", accountToRow({ userId: fresh.id, createdAt: 1, lastVisitAt: 1, seededAt: null, deletionRequestedAt: null }));
        await addNode(watcher, { systemRole: "inbox", x: 0, y: 0 }, fresh.id);
        await addNode(watcher, { systemRole: "archive_view", x: 1, y: 0 }, fresh.id);
      }
      await first.query("begin");
      await becomeActor(first, authed(fresh));
      const firstEnvelope = await ensure(first);
      expect(firstEnvelope.status).toBe("applied");

      await second.query("begin");
      await becomeActor(second, authed(fresh));
      const pending = ensure(second);
      let waiting = false;
      for (let i = 0; i < 50 && !waiting; i += 1) {
        const { rows } = await watcher.query(
          "select 1 from pg_stat_activity where wait_event_type = 'Lock' and state = 'active' and query like '%ensure_account%'",
        );
        waiting = rows.length > 0;
        if (!waiting) await new Promise((resolve) => setTimeout(resolve, 100));
      }
      expect(waiting, "the second call waits for the first").toBe(true);

      await first.query("commit");
      const secondEnvelope = await pending;
      expect(secondEnvelope.status).toBe("applied");
      expect(secondEnvelope.changes).toEqual({});
      await second.query("commit");

      const { rows } = await watcher.query(
        "select system_role, hidden_from_grid, version from app.nodes where user_id = $1 order by system_role",
        [fresh.id],
      );
      const version = withCards ? 2 : 1;
      expect(rows).toEqual([
        { system_role: "archive_view", hidden_from_grid: true, version },
        { system_role: "inbox", hidden_from_grid: true, version },
      ]);
    } finally {
      await first.query("rollback").catch(() => undefined);
      await second.query("rollback").catch(() => undefined);
      await first.end();
      await second.end();
      await watcher.end();
    }
  });
});
