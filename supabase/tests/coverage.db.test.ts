import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { findMissingCases, hasDisabledBlocks, hasLiveCase, type CatalogFunction } from "./helpers/coverage";
import { connect } from "./helpers/db";
import { BACKUP_FUNCTIONS } from "./helpers/backup";
import { FUNCTION_CASES } from "./helpers/function-cases";

// Function coverage (SCHEMA §Database tests): every exposed function has its registered
// cross-account case and, when it writes, its change-set case; no client role reaches an
// internal function or a function it should not call. Functions that belong to an extension
// are not ours and are left out.

const EXTENSION_FREE = `not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')`;

async function publicFunctions(): Promise<CatalogFunction[]> {
  const db = await connect();
  try {
    const { rows } = await db.query(
      `select p.proname as name, bool_or(p.prosecdef) as "securityDefiner"
         from pg_proc p
        where p.pronamespace = 'public'::regnamespace and p.prokind in ('f', 'p') and ${EXTENSION_FREE}
        group by p.proname
        order by 1`,
    );
    return rows as CatalogFunction[];
  } finally {
    await db.end();
  }
}

const readTestFile = (file: string) => {
  const full = path.resolve(__dirname, file);
  return existsSync(full) ? readFileSync(full, "utf8") : undefined;
};

describe("registered function cases", () => {
  it("every function in public has its registered cases", async () => {
    const functions = await publicFunctions();
    expect(functions.length).toBeGreaterThan(0);
    expect(findMissingCases(functions, FUNCTION_CASES, readTestFile)).toEqual([]);
  });

  // An argument added to a function drops the old signature in the same migration: with two, a
  // call by the old arguments could match both (Phase 63).
  it("every name in public has one signature", async () => {
    const db = await connect();
    try {
      const { rows } = await db.query(
        `select p.proname as name, count(*)::int as n from pg_proc p
          where p.pronamespace = 'public'::regnamespace and ${EXTENSION_FREE}
          group by p.proname having count(*) > 1`,
      );
      expect(rows).toEqual([]);
    } finally {
      await db.end();
    }
  });

  // A helper whose arguments change is dropped in its old form, so that no caller goes on by the old rule
  // (Phase 69). limit_reached is two on purpose: one row more, or a number of rows.
  it("every name in internal has one signature, but for limit_reached", async () => {
    const db = await connect();
    try {
      const { rows } = await db.query(
        `select p.proname as name, count(*)::int as n from pg_proc p
          where p.pronamespace = 'internal'::regnamespace and ${EXTENSION_FREE}
          group by p.proname having count(*) > 1`,
      );
      expect(rows).toEqual([{ name: "limit_reached", n: 2 }]);
    } finally {
      await db.end();
    }
  });

  it("the functions of Trash, Archive and a done idea keep their class, owner, search_path and grants (Phases 69, 72 and 77)", async () => {
    const db = await connect();
    const client = ["archive_bit(uuid)", "archive_node(uuid)", "cleanup_expired_trash()", "empty_trash()", "hard_delete_bit(uuid)", "hard_delete_node(uuid)", "soft_delete_node(uuid)",
      "restore_bit(uuid,jsonb)", "restore_node(uuid,jsonb)", "unarchive_bit(uuid,jsonb)", "unarchive_node(uuid,jsonb)", "undo_trash_node(uuid,bigint)",
      "undo_restore(jsonb)", "undo_archive_node(uuid,bigint)", "trash_scratch(uuid,integer,jsonb)",
      "keep_scratch_done(uuid,integer)", "reopen_scratch(uuid,integer)", "unstage_candidate(uuid,integer,uuid,integer)", "archive_scratch(uuid,integer)"];
    const helpers = [
      "archived_on_its_own(bigint,bigint)", "lock_purge(uuid,bigint)", "lock_tree(uuid,uuid,boolean)",
      "purge(uuid,uuid[],uuid[],bigint,bigint)", "purge_closure(uuid,uuid[],bigint)", "trash_ids(uuid,uuid)",
      "lock_restore(uuid,uuid,boolean,uuid,boolean)", "restore_rejection(jsonb)", "pick_node_cell(uuid,uuid,jsonb,integer,integer)", "restore_one_bit(uuid,uuid,boolean,jsonb)",
      "restore_tree(uuid,uuid,boolean,jsonb,bigint,uuid,bigint)", "top_in_state(uuid,uuid,boolean,boolean)",
      "drop_candidates(uuid,uuid)", "lock_undo(uuid,uuid[],uuid,uuid)", "undo_entries(jsonb)", "undo_nodes(uuid,uuid[],uuid[])", "valid_undo(jsonb,bigint)",
      "purge_nodes(uuid,uuid[],uuid[])", "trash_node_roots(uuid,bigint)", "waits_for_task(uuid,uuid,bigint)", "settle_lone_archives(uuid)",
      "inbox_scratch(uuid,app.bits)", "active_inbox_scratch(uuid,app.bits)", "finished_scratches(uuid,uuid)", "settle_scratch(uuid,integer,boolean)",
      "settle_bit(uuid,app.bits,bigint,text,boolean,bigint,boolean)",
    ];
    try {
      const { rows } = await db.query(
        `select p.oid::regprocedure::text as fn, p.prosecdef as definer, pg_get_userbyid(p.proowner) as owner,
                p.proconfig as config, p.proacl::text[] as acl
           from pg_proc p where p.oid = any ($1::regprocedure[]) order by 1`,
        [[...client.map((f) => `public.${f}`), ...helpers.map((f) => `internal.${f}`)]],
      );
      const of = (fn: string, definer: boolean) => ({
        fn, definer, owner: "griddo_writer", config: ['search_path=""'],
        acl: definer ? ["griddo_writer=X/griddo_writer", "authenticated=X/griddo_writer"] : ["griddo_writer=X/griddo_writer"],
      });
      const byName = (a: { fn: string }, b: { fn: string }) => (a.fn < b.fn ? -1 : 1);
      expect(rows.sort(byName)).toEqual([...client.map((f) => of(f, true)), ...helpers.map((f) => of(`internal.${f}`, false))].sort(byName));
    } finally {
      await db.end();
    }
  });

  it("reports a function that has no registered cases", () => {
    const functions: CatalogFunction[] = [
      { name: "ensure_account", securityDefiner: true },
      { name: "fake_write", securityDefiner: true },
      { name: "read_things", securityDefiner: false },
    ];
    // Only ensure_account is registered here, so a later task's entry never changes this list.
    const registry = { ensure_account: FUNCTION_CASES.ensure_account, gone_function: FUNCTION_CASES.get_snapshot };
    expect(findMissingCases(functions, registry, readTestFile)).toEqual([
      "fake_write: no registered cross-account case",
      "fake_write: no registered change-set case",
      "read_things: no registered cross-account case",
      "gone_function: registered but no such function in public",
    ]);
  });

  it("requires a change-set case for a write function only", () => {
    const registry = { f: { crossAccount: FUNCTION_CASES.get_snapshot.crossAccount } };
    expect(findMissingCases([{ name: "f", securityDefiner: false }], registry, readTestFile)).toEqual([]);
    expect(findMissingCases([{ name: "f", securityDefiner: true }], registry, readTestFile)).toEqual([
      "f: no registered change-set case",
    ]);
  });

  it("reports a missing file and a title that is not a live test", () => {
    const registry = {
      f: {
        crossAccount: { file: "nope.db.test.ts", title: "x" },
        changeSet: { file: "snapshot.db.test.ts", title: "no such title" },
      },
    };
    expect(findMissingCases([{ name: "f", securityDefiner: true }], registry, readTestFile)).toEqual([
      "f: cross-account case file nope.db.test.ts does not exist",
      'f: change-set case "no such title" is not a live test in snapshot.db.test.ts',
    ]);
  });

  it("counts only an exact, live it() or test()", () => {
    const source = [
      'it("live one", () => {});',
      '  test("live two", async () => {});',
      'it.skip("skipped", () => {});',
      'it.todo("todo");',
      'it.only("only", () => {});',
      'it("live one and more", () => {});',
      '// it("commented out", () => {});',
      '/* test("block commented", () => {}); */',
    ].join("\n");
    expect(hasLiveCase(source, "live one")).toBe(true);
    expect(hasLiveCase(source, "live two")).toBe(true);
    expect(hasLiveCase(source, "skipped")).toBe(false);
    expect(hasLiveCase(source, "todo")).toBe(false);
    expect(hasLiveCase(source, "only")).toBe(false);
    expect(hasLiveCase(source, "live")).toBe(false);
    expect(hasLiveCase(source, "commented out")).toBe(false);
    expect(hasLiveCase(source, "block commented")).toBe(false);
  });

  it("flags a file with a disabled describe, it or test block, and ignores comments", () => {
    expect(hasDisabledBlocks('describe.skip("x", () => {});')).toBe(true);
    expect(hasDisabledBlocks('it.only("x", () => {});')).toBe(true);
    expect(hasDisabledBlocks('test.todo("x");')).toBe(true);
    expect(hasDisabledBlocks('// describe.skip("x")\nit("y", () => {});')).toBe(false);
  });

  it("accepts only supabase/tests/*.db.test.ts files, and counts an overload that writes", () => {
    const outside = { f: { crossAccount: { file: "../../src/lib/db/x.test.ts", title: "x" } } };
    expect(findMissingCases([{ name: "f", securityDefiner: false }], outside, readTestFile)).toEqual([
      "f: cross-account case file ../../src/lib/db/x.test.ts is not a supabase/tests/*.db.test.ts file",
    ]);
    const registry = { get_snapshot: { crossAccount: FUNCTION_CASES.get_snapshot.crossAccount } };
    const overloads: CatalogFunction[] = [
      { name: "get_snapshot", securityDefiner: false },
      { name: "get_snapshot", securityDefiner: true },
    ];
    expect(findMissingCases(overloads, registry, readTestFile)).toEqual([
      "get_snapshot: no registered change-set case",
    ]);
  });
});

describe("function privileges by role", () => {
  it("no client role can execute an internal function", async () => {
    const db = await connect();
    try {
      const { rows } = await db.query(
        `select p.oid::regprocedure::text as fn,
                has_function_privilege('anon', p.oid, 'execute') as anon,
                has_function_privilege('authenticated', p.oid, 'execute') as authenticated,
                has_function_privilege('service_role', p.oid, 'execute') as service_role
           from pg_proc p
          where p.pronamespace = 'internal'::regnamespace and ${EXTENSION_FREE}`,
      );
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows) {
        expect(row.anon, `${row.fn} for anon`).toBe(false);
        expect(row.authenticated, `${row.fn} for authenticated`).toBe(false);
        // service_role holds EXECUTE on internal.account_fingerprint alone (SCHEMA §RLS and grants).
        expect(row.service_role, `${row.fn} for service_role`).toBe(row.fn === "internal.account_fingerprint(uuid)");
      }
    } finally {
      await db.end();
    }
  });

  it("anon cannot execute any function in public, and service_role only the backup functions", async () => {
    const db = await connect();
    try {
      const { rows } = await db.query(
        `select p.oid::regprocedure::text as fn,
                has_function_privilege('anon', p.oid, 'execute') as anon,
                has_function_privilege('service_role', p.oid, 'execute') as service_role,
                p.proname as name
           from pg_proc p
          where p.pronamespace = 'public'::regnamespace and ${EXTENSION_FREE}`,
      );
      expect(rows.length).toBeGreaterThan(0);
      const backup = new Set<string>(BACKUP_FUNCTIONS);
      for (const row of rows) {
        expect(row.anon, `${row.fn} for anon`).toBe(false);
        expect(row.service_role, `${row.fn} for service_role`).toBe(backup.has(row.name));
      }
    } finally {
      await db.end();
    }
  });
});
