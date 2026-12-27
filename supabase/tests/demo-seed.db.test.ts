import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { beforeAll, describe, expect, it } from "vitest";
import { PROJECT_COLORS } from "@/lib/constants/color-palette";
import { NODE_ICON_NAMES, PROJECT_ICON_NAMES } from "@/lib/constants/node-icons";
import {
  bitFromRow,
  chunkFromRow,
  nodeFromRow,
  scratchBreakdownFromRow,
  stagedCandidateFromRow,
  type BitRow,
  type ChunkRow,
  type NodeRow,
  type ScratchBreakdownRow,
  type StagedCandidateRow,
} from "@/lib/db/row-mapping";
import { assertChangeSet, type Envelope } from "./helpers/change-set";
import { becomeActor, connect, expectDbError, withActor } from "./helpers/db";
import { call } from "./helpers/lifecycle";
import { createTestUser, type TestUser } from "./helpers/users";

// The demo seed (DP-SAAS-02, Task 237): ensure_account() step 3 copies it into a new guest. The
// copy writes rows without the write functions' checks, so the first group validates the
// copied rows against the data rules directly (SCHEMA Hooks 1, 2, 3, 8, 12, 13, account limits).

const DAY = 86_400_000;
const BLOCK = [
  { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 },
  { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 },
];
const COUNTS = { nodes: 92, bits: 278, chunks: 95, rows: 21, candidates: 3 };
// What the archived project 집 구하기 takes of them (Task 308).
const HUNT_COUNTS = { nodes: 5, bits: 13, chunks: 10 };
const unarchived = <T extends { archived_at: number | null }>(rows: T[]): T[] => rows.filter((r) => r.archived_at === null);

let guest: TestUser;
beforeAll(async () => {
  guest = await createTestUser("ds");
});

const asGuest = (db: Client, u: TestUser) =>
  db.query("select set_config('request.jwt.claims', $1, true)", [
    JSON.stringify({ role: "authenticated", sub: u.id, is_anonymous: true }),
  ]);
const asAccount = (db: Client, u: TestUser) =>
  db.query("select set_config('request.jwt.claims', $1, true)", [
    JSON.stringify({ role: "authenticated", sub: u.id }),
  ]);

async function ensure(db: Client, reserved: unknown = BLOCK): Promise<Envelope> {
  const { rows } = await db.query("select public.ensure_account($1::jsonb) as e", [JSON.stringify(reserved)]);
  return rows[0].e as Envelope;
}

async function inGuest<T>(
  u: TestUser,
  fn: (db: Client, owner: <R>(run: () => Promise<R>) => Promise<R>) => Promise<T>,
): Promise<T> {
  return withActor({ role: "authenticated", userId: u.id }, async (db, owner) => {
    await asGuest(db, u);
    return fn(db, owner);
  });
}

type Snapshot = {
  nodes: NodeRow[];
  bits: BitRow[];
  chunks: ChunkRow[];
  scratch_breakdowns: ScratchBreakdownRow[];
  staged_candidates: StagedCandidateRow[];
};
async function snapshot(db: Client): Promise<Snapshot> {
  return (await db.query("select public.get_snapshot() as s")).rows[0].s as Snapshot;
}

async function seededAt(db: Client, u: TestUser): Promise<number | null> {
  const { rows } = await db.query("select seeded_at from app.accounts where user_id = $1", [u.id]);
  return rows[0].seeded_at === null ? null : Number(rows[0].seeded_at);
}

describe("demo seed: the copied rows", () => {
  it("copies the approved seed into a new guest and sets seeded_at", async () => {
    await inGuest(guest, async (db) => {
      const before = Date.now();
      const envelope = await ensure(db);
      expect(envelope.status).toBe("applied");
      const s = await snapshot(db);
      expect(s.nodes).toHaveLength(COUNTS.nodes);
      expect(s.bits).toHaveLength(COUNTS.bits);
      expect(s.chunks).toHaveLength(COUNTS.chunks);
      expect(s.scratch_breakdowns).toHaveLength(COUNTS.rows);
      expect(s.staged_candidates).toHaveLength(COUNTS.candidates);
      expect(s.nodes.filter((n) => n.archived_at !== null)).toHaveLength(HUNT_COUNTS.nodes);
      expect(s.bits.filter((b) => b.archived_at !== null)).toHaveLength(HUNT_COUNTS.bits);
      expect(s.bits.filter((b) => b.deleted_at !== null)).toHaveLength(1);
      const at = await seededAt(db, guest);
      expect(at).not.toBeNull();
      expect(at!).toBeGreaterThanOrEqual(before - 5_000);
    });
  });

  it("matches for the first call of a guest, across all five tables", async () => {
    const fresh = await createTestUser("dscs");
    await inGuest(fresh, async (db) => {
      const first = await assertChangeSet(db, fresh.id, (c) => ensure(c));
      expect(first.changes.nodes?.upserted).toHaveLength(COUNTS.nodes);
      expect(first.changes.bits?.upserted).toHaveLength(COUNTS.bits);
      expect(first.changes.chunks?.upserted).toHaveLength(COUNTS.chunks);
      expect(first.changes.scratch_breakdowns?.upserted).toHaveLength(COUNTS.rows);
      expect(first.changes.staged_candidates?.upserted).toHaveLength(COUNTS.candidates);
      const rerun = await assertChangeSet(db, fresh.id, (c) => ensure(c));
      expect(rerun.changes).toEqual({});
    });
  });

  it.each([
    ["with the reserved block", BLOCK],
    ["with the default []", []],
  ])("puts every Home seed Node in its own cell and leaves the reserved block free, with the system Nodes hidden %s", async (_label, reserved) => {
    const u = await createTestUser("dsrb");
    await inGuest(u, async (db, owner) => {
      await ensure(db, reserved);
      const s = await snapshot(db);
      const system = s.nodes.filter((n) => n.system_role !== null);
      const seedNodes = s.nodes.filter((n) => n.system_role === null);
      const inReserved = (r: { x: number; y: number }) => r.x < 3 && r.y < 2;
      expect(seedNodes.filter(inReserved)).toEqual([]);
      expect(s.bits.filter(inReserved)).toEqual([]);
      expect(system.map((n) => [n.hidden_from_grid, n.x, n.y])).toEqual([[true, 0, 0], [true, 0, 0]]);
      // Every Home seed Node stands at the cell the seed names, so none was moved for another.
      const seed = (await owner(() => db.query("select internal.demo_seed() as s"))).rows[0].s as {
        nodes: Array<{ title: string; parent: string | null; x: number; y: number }>;
      };
      const wanted = seed.nodes.filter((n) => n.parent === null).map((n) => `${n.title} ${n.x},${n.y}`).sort();
      const l0 = seedNodes.filter((n) => n.parent_id === null).map((n) => `${n.title} ${n.x},${n.y}`).sort();
      expect(l0).toEqual(wanted);
      expect(new Set(seedNodes.filter((n) => n.parent_id === null).map((n) => `${n.x},${n.y}`)).size).toBe(l0.length);
    });
  });

  it("keeps a free original cell and moves a seed row off a hand-made reserved cell", async () => {
    const u = await createTestUser("dsrc");
    await inGuest(u, async (db) => {
      await ensure(db, [...BLOCK.slice(0, 5), { x: 5, y: 2 }]);
      const s = await snapshot(db);
      const web = s.nodes.find((n) => n.title === "사이트 개편")!;
      expect(`${web.x},${web.y}`).not.toBe("5,2");
      const l0 = s.nodes.filter((n) => n.parent_id === null && !n.hidden_from_grid).map((n) => `${n.x},${n.y}`);
      expect(new Set(l0).size).toBe(l0.length);
      const other = s.nodes.find((n) => n.title === "팀 워크숍")!;
      expect(`${other.x},${other.y}`).toBe("6,2");
    });
  });

  it("holds the data rules: cells, levels, versions, hooks, limits, retention", async () => {
    const u = await createTestUser("dsrules");
    await inGuest(u, async (db) => {
      await ensure(db);
      const s = await snapshot(db);
      const at = (await seededAt(db, u))!;
      const nodeById = new Map(s.nodes.map((n) => [n.id, n]));
      const bitById = new Map(s.bits.map((b) => [b.id, b]));
      const inbox = s.nodes.find((n) => n.system_role === "inbox")!;

      // Cell uniqueness across Nodes and Bits per Grid (no constraint holds it).
      const active = [
        ...s.nodes.filter((n) => n.deleted_at === null && n.archived_at === null && !n.hidden_from_grid).map((n) => ({ p: n.parent_id, x: n.x, y: n.y })),
        ...s.bits.filter((b) => b.deleted_at === null && b.archived_at === null).map((b) => ({ p: b.parent_id, x: b.x, y: b.y })),
      ].map((c) => `${c.p}:${c.x},${c.y}`);
      expect(new Set(active).size).toBe(active.length);

      // Hook 8 levels, Hook 12 versions, guest limits.
      for (const n of s.nodes) {
        const parent = n.parent_id ? nodeById.get(n.parent_id)! : null;
        expect(n.level).toBe(parent ? parent.level + 1 : 0);
        expect(n.level).toBeLessThanOrEqual(2);
        expect(n.version).toBe(1);
      }
      for (const row of [...s.bits, ...s.scratch_breakdowns, ...s.staged_candidates]) expect(row.version).toBe(1);
      expect(s.nodes.length).toBeLessThanOrEqual(110);
      expect(s.bits.length).toBeLessThanOrEqual(320);
      expect(s.chunks.length).toBeLessThanOrEqual(1000);
      expect(s.scratch_breakdowns.length).toBeLessThanOrEqual(300);

      // Hook 1: a parent's mtime is never older than a child's mtime, archived_at or deleted_at. An
      // archived_at that a child shares with its parent does not count: archive_node() writes it on
      // the whole tree and leaves the mtime inside as it is.
      for (const n of s.nodes) {
        if (!n.parent_id) continue;
        expect(nodeById.get(n.parent_id)!.mtime).toBeGreaterThanOrEqual(n.mtime);
      }
      for (const b of s.bits) {
        const parent = nodeById.get(b.parent_id)!;
        const archivedAlone = b.archived_at === parent.archived_at ? null : b.archived_at;
        for (const t of [b.mtime, archivedAlone, b.deleted_at]) {
          if (t !== null) expect(parent.mtime).toBeGreaterThanOrEqual(t);
        }
      }

      // Hook 2: deadlines and Chunk times stay inside their parents.
      for (const n of s.nodes) {
        const parent = n.parent_id ? nodeById.get(n.parent_id)! : null;
        if (parent?.deadline != null && n.deadline != null) expect(n.deadline).toBeLessThanOrEqual(parent.deadline);
      }
      for (const b of s.bits) {
        const parent = nodeById.get(b.parent_id)!;
        if (parent.deadline != null && b.deadline != null) expect(b.deadline).toBeLessThanOrEqual(parent.deadline);
        expect(b.deadline_all_day).toBe(false);
      }
      for (const c of s.chunks) {
        const bit = bitById.get(c.parent_id)!;
        if (bit.deadline != null && c.time != null) expect(c.time).toBeLessThanOrEqual(bit.deadline);
        expect(c.time_all_day).toBe(false);
      }

      // Hook 3: a Bit with Chunks is complete exactly when every Chunk is.
      for (const b of s.bits) {
        const own = s.chunks.filter((c) => c.parent_id === b.id);
        if (own.length === 0) continue;
        expect(b.status === "complete").toBe(own.every((c) => c.status === "complete"));
      }

      // Hook 13: every candidate sits on an unconsumed row of an active Inbox Scratch.
      for (const k of s.staged_candidates) {
        const row = s.scratch_breakdowns.find((r) => r.id === k.source_breakdown_id)!;
        const scratch = bitById.get(k.scratch_bit_id)!;
        expect(row.scratch_bit_id).toBe(scratch.id);
        expect(row.consumed_at).toBeNull();
        expect(scratch.parent_id).toBe(inbox.id);
        expect(scratch.deleted_at).toBeNull();
        expect(scratch.archived_at).toBeNull();
      }

      // Trash stays inside the 30-day retention; archived and trashed rows keep original parents.
      for (const b of s.bits.filter((x) => x.deleted_at !== null)) {
        expect(b.deleted_at!).toBeGreaterThan(at - 30 * DAY);
        expect(b.parent_id).not.toBe(inbox.id);
      }

      // Icons: every Bit icon is a known one; Scratches use sparkles. Every project's icon has a drawing
      // of its own, so none shows as Folder (Task 308).
      const drawn = PROJECT_ICON_NAMES.filter((name) => name !== "Cells" && name !== "Folder");
      for (const n of s.nodes.filter((x) => x.system_role === null)) expect(drawn, n.title).toContain(n.icon);
      for (const b of s.bits) {
        if (b.parent_id === inbox.id) expect(b.icon).toBe("sparkles");
        else expect(NODE_ICON_NAMES).toContain(b.icon);
      }
    });
  });

  it("draws a project as the board does where the board draws it and its old icon had no drawing (Task 308)", async () => {
    // grid-final-board@d32fc5f: src/screens/screen-data.ts (HOME_NODES, CLIENT_NODES with src/ko/ko-names.ts),
    // src/calendar-pool/Cal52.tsx (SITE_IN52, CROWD52), src/inbox/v2/data.ts, src/cmdk/Cmdk52.tsx ("typing").
    const board: Record<string, string> = {
      "사이트 개편 › 콘텐츠": "Lightbulb", "사이트 개편 › 마케팅": "Wallet",
      "사이트 개편 › 운영": "Sprout", "사이트 개편 › 법무": "Briefcase", "사이트 개편 › 분석": "PenLine",
      "팀 워크숍 › 장소": "Globe", "캠핑 › 장소": "Globe", "집안일 › 이사": "Home", "집안일 › 이사 › 짐 싸기": "Briefcase",
      "스페인어": "Languages", "스페인어 › 문법": "Languages", "스페인어 › 문법 › 동사 변화": "Languages",
      "습관 앱 › 기획": "PenLine", "재테크 › 연금": "Wallet", "가계부": "Wallet", "건강검진 › 치과 › 치료 기록": "Heart",
      "캠핑": "Sprout", "캠핑 › 장비": "ShoppingCart", "캠핑 › 장비 › 쿨러": "Coffee",
    };
    // Two that the user chose otherwise: the board's is the one of the project beside it, or a filler's.
    const chosen = { "사이트 개편 › 디자인": "PenTool", "집안일 › 행정": "PenLine" };
    const wanted: Record<string, string> = { ...board, ...chosen };
    const u = await createTestUser("dsicon");
    await inGuest(u, async (db) => {
      await ensure(db);
      const { nodes } = await snapshot(db);
      const byId = new Map(nodes.map((n) => [n.id, n]));
      const path = (n: NodeRow): string => (n.parent_id ? `${path(byId.get(n.parent_id)!)} › ${n.title}` : n.title);
      const icons = Object.fromEntries(nodes.map((n) => [path(n), n.icon]));
      expect(Object.fromEntries(Object.keys(wanted).map((key) => [key, icons[key]]))).toEqual(wanted);
    });
  });

  it("puts sub-Nodes in the left zone and Bits in the right zone, with no two Bits overlapping", async () => {
    const u = await createTestUser("dszone");
    await inGuest(u, async (db) => {
      await ensure(db);
      const s = await snapshot(db);
      const inbox = s.nodes.find((n) => n.system_role === "inbox")!;
      const subNodes = s.nodes.filter((n) => n.system_role === null && n.parent_id !== null);
      expect(subNodes.length).toBeGreaterThan(0);
      for (const n of subNodes) {
        expect(n.x).toBeLessThanOrEqual(7);
        expect(n.level).toBeLessThanOrEqual(2);
      }
      const seedBits = s.bits.filter((b) => b.parent_id !== inbox.id);
      for (const b of seedBits) expect([9, 13]).toContain(b.x);
      // A Bit card spans two cells: no two Bits of a Grid are within one column of each other.
      for (const b of seedBits) {
        for (const c of seedBits) {
          if (b.id !== c.id && b.parent_id === c.parent_id && b.y === c.y) expect(Math.abs(b.x - c.x)).toBeGreaterThanOrEqual(2);
        }
      }
      // A level-2 Node holds Bits only.
      const level2Ids = new Set(s.nodes.filter((n) => n.level === 2).map((n) => n.id));
      expect(s.nodes.filter((n) => n.parent_id !== null && level2Ids.has(n.parent_id))).toEqual([]);
      // The shape of the seed, as properties: no fixed count repeats across Grids. The numbers are the
      // demo's Grids' own, so they leave the archived project out; every other rule here holds it too.
      const untrashedBits = seedBits.filter((b) => b.deleted_at === null);
      const bitsOf = (id: string) => seedBits.filter((b) => b.parent_id === id).length;
      const subsOf = (id: string) => subNodes.filter((n) => n.parent_id === id);
      const l0 = unarchived(s.nodes).filter((n) => n.parent_id === null && n.system_role === null);
      expect(l0).toHaveLength(15);
      const trees = ["사이트 개편", "팀 워크숍", "집안일", "Reading list"].map((t) => l0.find((n) => n.title === t)!);
      const treeIds = new Set(trees.map((t) => t.id));
      // Level-1 branches that reach level 2.
      const branches = (n: (typeof s.nodes)[number]) => subsOf(n.id).filter((c) => subsOf(c.id).length > 0).length;
      for (const n of l0) {
        expect(subsOf(n.id).length).toBeGreaterThanOrEqual(2);
        expect(branches(n)).toBeGreaterThanOrEqual(1);
      }
      for (const t of trees) {
        expect(subsOf(t.id)).toHaveLength(7);
        expect(branches(t)).toBeGreaterThanOrEqual(2);
        expect(branches(t)).toBeLessThanOrEqual(3);
        expect(bitsOf(t.id)).toBeGreaterThanOrEqual(8);
        expect(bitsOf(t.id)).toBeLessThanOrEqual(14);
      }
      for (const n of l0.filter((x) => !treeIds.has(x.id))) {
        expect(bitsOf(n.id)).toBeGreaterThanOrEqual(2);
        expect(bitsOf(n.id)).toBeLessThanOrEqual(6);
      }
      const level1 = unarchived(s.nodes).filter((n) => n.level === 1);
      const level2 = unarchived(s.nodes).filter((n) => n.level === 2);
      expect(level1.filter((n) => subsOf(n.id).length > 0).length / level1.length).toBeGreaterThanOrEqual(0.4);
      expect(level2.length).toBeGreaterThanOrEqual(18);
      expect(level2.length).toBeLessThanOrEqual(23);
      const spread = (nodes: typeof s.nodes, lo: number, hi: number, share: number) => {
        const counts = nodes.map((n) => bitsOf(n.id));
        for (const c of counts) {
          expect(c).toBeGreaterThanOrEqual(lo);
          expect(c).toBeLessThanOrEqual(hi);
        }
        const freq = new Map<number, number>();
        for (const c of counts) freq.set(c, (freq.get(c) ?? 0) + 1);
        expect(Math.max(...freq.values()) / counts.length).toBeLessThanOrEqual(share);
        expect(freq.size).toBeGreaterThanOrEqual(5);
      };
      spread(level1, 1, 8, 0.3);
      spread(level2, 1, 5, 0.3);
      const perParent = new Map<string, number>();
      for (const b of seedBits) perParent.set(b.parent_id, (perParent.get(b.parent_id) ?? 0) + 1);
      expect(Math.max(...perParent.values())).toBeLessThanOrEqual(16);
      // Room left under the guest limits to create: 18 Nodes and 42 Bits.
      expect(s.nodes.length).toBeLessThanOrEqual(92);
      expect(s.bits.length).toBeLessThanOrEqual(278);

      // No gaps: sub-Nodes fill the left zone row by row from (2,2); each Bit column runs from
      // y 1 without a gap; the first half of a Grid's Bits sit in the x 9 column.
      const grids = new Set([...subNodes.map((n) => n.parent_id!), ...untrashedBits.map((b) => b.parent_id)]);
      for (const g of grids) {
        const cells = subsOf(g).map((n) => [n.y, n.x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        const wanted = cells.map((_, i) => [2 + Math.floor(i / 6), 2 + (i % 6)]);
        expect(cells).toEqual(wanted);
        for (const col of [9, 13]) {
          const ys = untrashedBits.filter((b) => b.parent_id === g && b.x === col).map((b) => b.y).sort((a, b) => a - b);
          expect(ys).toEqual(ys.map((_, i) => 1 + i));
        }
        const left = untrashedBits.filter((b) => b.parent_id === g && b.x === 9).length;
        const right = untrashedBits.filter((b) => b.parent_id === g && b.x === 13).length;
        expect(left - right).toBeGreaterThanOrEqual(0);
        expect(left - right).toBeLessThanOrEqual(1);
      }

      // L0: the Nodes stand in four blocks of neighbours, each Node next to another one of its block,
      // clear of the reserved block and of the two cells the built-in cards held until Phase 62.
      const cells = new Set(l0.map((n) => `${n.x},${n.y}`));
      for (const n of l0) {
        expect(n.x < 3 && n.y < 2).toBe(false);
        expect(n.y === 0 && (n.x === 3 || n.x === 4)).toBe(false);
        const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => cells.has(`${n.x + dx},${n.y + dy}`));
        expect(near.length).toBeGreaterThan(0);
      }
      const seen = new Set<string>();
      let blocks = 0;
      for (const n of l0) {
        const key = `${n.x},${n.y}`;
        if (seen.has(key)) continue;
        blocks += 1;
        const stack = [key];
        while (stack.length > 0) {
          const k = stack.pop()!;
          if (seen.has(k) || !cells.has(k)) continue;
          seen.add(k);
          const [x, y] = k.split(",").map(Number);
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) stack.push(`${x + dx},${y + dy}`);
        }
      }
      expect(blocks).toBe(4);
    });
  });

  it("shows signs of use: completed Bits, deadlines, Chunks, descriptions, idle branches, consumed rows", async () => {
    const u = await createTestUser("dsuse");
    await inGuest(u, async (db) => {
      await ensure(db);
      const s = await snapshot(db);
      const at = (await seededAt(db, u))!;
      const inbox = s.nodes.find((n) => n.system_role === "inbox")!;
      // The archived project is left out: it is finished, and none of it is on a Grid.
      const seedBits = unarchived(s.bits).filter((b) => b.parent_id !== inbox.id);
      const open = seedBits.filter((b) => b.deleted_at === null);
      const seedBitIds = new Set(seedBits.map((b) => b.id));
      const seedChunks = s.chunks.filter((c) => seedBitIds.has(c.parent_id));
      const near = (n: number, lo: number, hi: number) => {
        expect(n).toBeGreaterThanOrEqual(lo);
        expect(n).toBeLessThanOrEqual(hi);
      };
      near(seedBits.filter((b) => b.status === "complete").length, 45, 58);
      const withDeadline = open.filter((b) => b.deadline !== null);
      near(withDeadline.length, 60, 75);
      const overdue = withDeadline.filter((b) => b.status !== "complete" && b.deadline! < at);
      near(overdue.length, 3, 5);
      const imminent = withDeadline.filter((b) => b.status !== "complete" && b.deadline! >= at && b.deadline! <= at + 3 * DAY);
      expect(imminent.length).toBeGreaterThanOrEqual(5);
      const chunked = new Set(seedChunks.map((c) => c.parent_id));
      near(chunked.size, 22, 28);
      near(seedChunks.length, 75, 90);
      const inProgress = [...chunked].filter((id) => {
        const own = s.chunks.filter((c) => c.parent_id === id);
        return own.some((c) => c.status === "complete") && own.some((c) => c.status !== "complete");
      });
      expect(inProgress.length).toBeGreaterThanOrEqual(5);
      near(seedBits.filter((b) => b.description !== "").length, 13, 17);
      for (const b of seedBits) expect(b.description.length).toBeLessThanOrEqual(1000);
      const below = unarchived(s.nodes).filter((n) => n.system_role === null && n.parent_id !== null);
      expect(below.filter((n) => n.mtime < at - 14 * DAY).length).toBeGreaterThanOrEqual(8);
      expect(below.filter((n) => n.mtime >= at - 5 * DAY).length).toBeGreaterThanOrEqual(20);
      const scratches = s.bits.filter((b) => b.parent_id === inbox.id);
      near(scratches.length, 6, 8);
      const consumed = s.scratch_breakdowns.filter((r) => r.consumed_at !== null);
      expect(consumed.length).toBeGreaterThanOrEqual(3);
      for (const r of consumed) expect(r.consumed_at!).toBeGreaterThanOrEqual(r.created_at);
      const sources = new Set(s.staged_candidates.map((k) => k.source_breakdown_id));
      for (const r of consumed) expect(sources.has(r.id)).toBe(false);
      expect(s.scratch_breakdowns.filter((r) => r.consumed_at === null).length).toBeGreaterThan(consumed.length);
    });
  });

  it("passes the Zod schemas of every table", async () => {
    const u = await createTestUser("dszod");
    await inGuest(u, async (db) => {
      await ensure(db);
      const s = await snapshot(db);
      expect(() => s.nodes.forEach(nodeFromRow)).not.toThrow();
      expect(() => s.bits.forEach(bitFromRow)).not.toThrow();
      expect(() => s.chunks.forEach(chunkFromRow)).not.toThrow();
      expect(() => s.scratch_breakdowns.forEach(scratchBreakdownFromRow)).not.toThrow();
      expect(() => s.staged_candidates.forEach(stagedCandidateFromRow)).not.toThrow();
    });
  });

  it("stores deadlines and modification times relative to the copy time", async () => {
    const u = await createTestUser("dsrel");
    await inGuest(u, async (db) => {
      await ensure(db);
      const s = await snapshot(db);
      const at = (await seededAt(db, u))!;
      const offsite = s.nodes.find((n) => n.title === "팀 워크숍")!;
      expect(offsite.deadline).toBe(at + 3 * DAY);
      expect(offsite.deadline).toBe(Math.max(...s.bits.filter((b) => b.parent_id !== null).filter((b) => [offsite.id, ...s.nodes.filter((n) => n.parent_id === offsite.id).map((n) => n.id)].includes(b.parent_id)).map((b) => b.deadline ?? 0)));
      expect(offsite.mtime).toBe(at - 4 * DAY);
      const spanish = s.nodes.find((n) => n.title === "스페인어")!;
      expect(spanish.mtime).toBe(at - 14 * DAY);
      const overdue = s.bits.find((b) => b.title === "Redirect the old URLs")!;
      expect(overdue.deadline).toBe(at - DAY);
      const copy = s.bits.find((b) => b.title === "홈페이지 문구 쓰기")!;
      expect(copy.deadline! - at).toBeGreaterThan(0);
      expect(copy.deadline! - at).toBeLessThan(DAY);
      const aging = ["Finish Clean Code", "Read the RLS docs",
        "Skim React 19 notes", "Reread DDIA chapter 3"];
      expect(aging.map((t) => (at - s.bits.find((b) => b.title === t)!.mtime) / DAY)).toEqual([5, 6, 11, 12]);
    });
  });
});

// The archived project 집 구하기, as the board draws it (grid-final-board@d32fc5f, src/archive/Archive52.tsx,
// HUNT): titles, order, steps, priorities and days. The board's today is Nov 26, so a day is written
// as days ago. Icons and cells: Nodes [x, y] from (2,2), Bits in the columns 9 and 13 from row 1.
type HuntBit = { t: string; ago: number; icon: string; at: [number, number]; high?: true; steps?: string[] };
type HuntNode = { t: string; ago: number; icon: string; color: number; level: number; at: [number, number]; nodes: HuntNode[]; bits: HuntBit[] };
const ARCHIVED_AGO = 6;
const HUNT: HuntNode = {
  t: "집 구하기", ago: 11, icon: "Home", color: 4, level: 0, at: [10, 3],
  nodes: [
    {
      t: "동네 알아보기", ago: 18, icon: "Sprout", color: 1, level: 1, at: [2, 2], nodes: [],
      bits: [
        { t: "출퇴근 길 걸어 보기", ago: 20, icon: "Car", at: [9, 1], steps: ["아침 8시에 한 번", "퇴근길에 한 번"] },
        { t: "근처 마트 · 병원 확인", ago: 18, icon: "ShoppingCart", at: [13, 1] },
      ],
    },
    {
      t: "매물 보기", ago: 17, icon: "Home", color: 3, level: 1, at: [3, 2],
      nodes: [
        {
          t: "현장 둘러보기", ago: 17, icon: "Home", color: 2, level: 2, at: [2, 2], nodes: [],
          bits: [
            { t: "망원동 투룸 보기", ago: 19, icon: "Home", at: [9, 1], steps: ["수압 확인하기", "햇빛 드는 시간 보기", "곰팡이 살피기"] },
            { t: "합정동 오피스텔 보기", ago: 18, icon: "Home", at: [13, 1] },
            { t: "성산동 빌라 보기", ago: 17, icon: "Home", at: [9, 2] },
          ],
        },
      ],
      bits: [
        { t: "부동산 세 곳 연락하기", ago: 23, icon: "Users", at: [9, 1] },
        { t: "예산 안 매물 추리기", ago: 22, icon: "Target", at: [13, 1] },
      ],
    },
    {
      t: "계약하기", ago: 12, icon: "PenLine", color: 0, level: 1, at: [4, 2], nodes: [],
      bits: [
        { t: "등기부등본 확인하기", ago: 16, icon: "Folder", at: [9, 1] },
        { t: "계약서 쓰기", ago: 15, icon: "Key", at: [13, 1], high: true, steps: ["특약 확인하기", "잔금 날짜 정하기", "확정일자 받기"] },
        { t: "잔금 치르기", ago: 12, icon: "Wallet", at: [9, 2] },
      ],
    },
  ],
  bits: [
    { t: "예산 정하기", ago: 25, icon: "Wallet", at: [9, 1] },
    { t: "대출 상담 받기", ago: 21, icon: "Briefcase", at: [13, 1], steps: ["은행 두 곳 비교하기", "서류 챙기기"] },
    { t: "이사 날짜 정하기", ago: 11, icon: "Star", at: [9, 2] },
  ],
};
const byCell = <T extends { x: number; y: number }>(rows: T[]): T[] => [...rows].sort((a, b) => a.y - b.y || a.x - b.x);
const huntOf = (s: Snapshot) => s.nodes.find((n) => n.title === "집 구하기" && n.parent_id === null)!;
function treeOf(s: Snapshot) {
  const hunt = huntOf(s);
  const ids = new Set([hunt.id]);
  // Three levels: two rounds reach the deepest.
  for (let i = 0; i < 2; i += 1) for (const n of s.nodes) if (n.parent_id && ids.has(n.parent_id)) ids.add(n.id);
  const nodes = s.nodes.filter((n) => ids.has(n.id));
  const bits = s.bits.filter((b) => ids.has(b.parent_id));
  const bitIds = new Set(bits.map((b) => b.id));
  return { hunt, nodes, bits, chunks: s.chunks.filter((c) => bitIds.has(c.parent_id)) };
}
// Every live row's cell on its Grid, so that a doubled one shows.
const liveCells = (s: Snapshot) => [
  ...s.nodes.filter((n) => n.deleted_at === null && n.archived_at === null && !n.hidden_from_grid),
  ...s.bits.filter((b) => b.deleted_at === null && b.archived_at === null),
].map((r) => `${r.parent_id}:${r.x},${r.y}`);

describe("demo seed: the archived project (Task 308)", () => {
  const hunted = async (label: string, fn: (db: Client, owner: <R>(run: () => Promise<R>) => Promise<R>, u: TestUser) => Promise<void>) => {
    const u = await createTestUser(label);
    await inGuest(u, async (db, owner) => {
      await ensure(db);
      await fn(db, owner, u);
    });
  };
  const put = (db: Client, u: TestUser, cells: Array<[number, number]>) =>
    db.query(
      `insert into app.nodes (id, user_id, title, color, icon, mtime, created_at, level, x, y)
       select gen_random_uuid(), $1, 'Mine', 'hsl(210, 80%, 55%)', 'Folder', 1, 1, 0, (c ->> 0)::int, (c ->> 1)::int
         from jsonb_array_elements($2::jsonb) c`,
      [u.id, JSON.stringify(cells)],
    );
  const emptyHome = async (db: Client, u: TestUser) =>
    db.query("update app.nodes set deleted_at = 1 where user_id = $1 and parent_id is null and system_role is null and archived_at is null", [u.id]);
  const HOME_CELLS = Array.from({ length: 162 }, (_, i): [number, number] => [i % 18, Math.floor(i / 18)]);

  it("is the board's tree: levels, order, steps, priorities, days, icons and colours, all finished", async () => {
    await hunted("dhtree", async (db, _owner, u) => {
      const s = await snapshot(db);
      const at = (await seededAt(db, u))!;
      const ago = (ms: number | null) => (at - ms!) / DAY;
      const read = (n: NodeRow): HuntNode => ({
        t: n.title, ago: ago(n.deadline), icon: n.icon, color: PROJECT_COLORS.indexOf(n.color), level: n.level, at: [n.x, n.y],
        nodes: byCell(s.nodes.filter((c) => c.parent_id === n.id)).map(read),
        bits: byCell(s.bits.filter((b) => b.parent_id === n.id)).map((b) => {
          const steps = s.chunks.filter((c) => c.parent_id === b.id).sort((x, y) => x.order - y.order);
          expect(steps.map((c) => c.order)).toEqual(steps.map((_, i) => i));
          expect([null, "high"]).toContain(b.priority);
          return {
            t: b.title, ago: ago(b.deadline), icon: b.icon, at: [b.x, b.y] as [number, number],
            ...(b.priority === "high" ? { high: true as const } : {}),
            ...(steps.length > 0 ? { steps: steps.map((c) => c.title) } : {}),
          };
        }),
      });
      expect(read(huntOf(s))).toEqual(HUNT);
      const { nodes, bits, chunks } = treeOf(s);
      expect({ nodes: nodes.length, bits: bits.length, chunks: chunks.length }).toEqual(HUNT_COUNTS);
      expect(bits.map((b) => b.status)).toEqual(bits.map(() => "complete"));
      expect(chunks.map((c) => [c.status, c.time])).toEqual(chunks.map(() => ["complete", null]));
      for (const r of [...nodes, ...bits]) expect(PROJECT_ICON_NAMES.slice(1)).toContain(r.icon);
      // A Bit was last touched on its day, a Node when the last thing in it was.
      for (const b of bits) expect(b.mtime).toBe(b.deadline);
      for (const n of nodes) expect(n.mtime).toBe(n.deadline);
      for (const r of [...nodes, ...bits]) expect(ago(r.created_at)).toBe(32);
    });
  });

  it("carries one archived_at, six days old, and nothing else is archived", async () => {
    await hunted("dhone", async (db, _owner, u) => {
      const s = await snapshot(db);
      const at = (await seededAt(db, u))!;
      const { nodes, bits } = treeOf(s);
      expect(new Set([...nodes, ...bits].map((r) => r.archived_at))).toEqual(new Set([at - ARCHIVED_AGO * DAY]));
      expect([...nodes, ...bits].every((r) => r.deleted_at === null)).toBe(true);
      const ids = new Set([...nodes, ...bits].map((r) => r.id));
      expect([...s.nodes, ...s.bits].filter((r) => r.archived_at !== null && !ids.has(r.id))).toEqual([]);
      const nodeById = new Map(s.nodes.map((n) => [n.id, n]));
      for (const b of s.bits.filter((x) => x.archived_at !== null)) expect(nodeById.get(b.parent_id)!.archived_at).toBe(b.archived_at);
      const system = s.nodes.filter((n) => n.system_role !== null);
      expect(system.every((n) => n.archived_at === null)).toBe(true);
    });
  });

  it("keeps its cell when that is reserved, and takes none: with no free cell anywhere it is all that is copied", async () => {
    const u = await createTestUser("dhcell");
    await inGuest(u, async (db) => {
      await ensure(db, [{ x: HUNT.at[0], y: HUNT.at[1] }]);
      const s = await snapshot(db);
      expect(s.nodes).toHaveLength(COUNTS.nodes);
      expect([huntOf(s).x, huntOf(s).y]).toEqual(HUNT.at);
    });
    // The entry call takes six reserved cells at most, so the copy itself is called with all of them.
    const real = await createTestUser("dhnone");
    await withActor({ role: "authenticated", userId: real.id }, async (db, owner) => {
      await asAccount(db, real);
      await ensure(db);
      const inbox = (await snapshot(db)).nodes.find((n) => n.system_role === "inbox")!;
      await owner(() =>
        db.query("select internal.copy_demo_seed($1, $2, $3, $4::jsonb)", [
          real.id, Date.now(), inbox.id, JSON.stringify(HOME_CELLS.map(([x, y]) => ({ x, y }))),
        ]),
      );
      const s = await snapshot(db);
      const { nodes, bits, chunks, hunt } = treeOf(s);
      expect({ nodes: nodes.length, bits: bits.length, chunks: chunks.length }).toEqual(HUNT_COUNTS);
      expect([hunt.x, hunt.y]).toEqual(HUNT.at);
      expect({ nodes: s.nodes.length - 2, bits: s.bits.length, chunks: s.chunks.length }).toEqual(HUNT_COUNTS);
    });
  });

  it("comes back whole to its own cell on the demo's Home, finished as it was", async () => {
    await hunted("dhback", async (db, _owner, u) => {
      const before = await snapshot(db);
      const was = treeOf(before);
      const envelope = await assertChangeSet(db, u.id, async (c) => (await call(c, "unarchive_node", [was.hunt.id])) as Envelope);
      expect(envelope.status).toBe("applied");
      const after = await snapshot(db);
      const now = treeOf(after);
      const cells = (t: ReturnType<typeof treeOf>) => [...t.nodes, ...t.bits].map((r) => `${r.id} ${r.x},${r.y}`).sort();
      expect(cells(now)).toEqual(cells(was));
      expect([...now.nodes, ...now.bits].every((r) => r.archived_at === null && r.version === 2)).toBe(true);
      expect(now.bits.every((b) => b.status === "complete")).toBe(true);
      expect(now.chunks).toEqual(was.chunks);
      expect(new Set(liveCells(after)).size).toBe(liveCells(after).length);
      // Nothing outside it changed.
      const inside = new Set([...was.nodes, ...was.bits].map((r) => r.id));
      const others = (s: Snapshot) => [...s.nodes, ...s.bits].filter((r) => !inside.has(r.id));
      expect(others(after)).toEqual(others(before));
    });
  });

  it.each([
    ["with its own cell taken", "taken"],
    ["on an emptied Home", "empty"],
    ["with one free cell left", "one"],
  ] as const)("comes back to a free cell %s, doubling none", async (_label, home) => {
    await hunted(`dh${home}`, async (db, owner, u) => {
      const { hunt } = treeOf(await snapshot(db));
      await owner(async () => {
        if (home === "taken") await put(db, u, [HUNT.at]);
        if (home !== "taken") await emptyHome(db, u);
        if (home === "one") await put(db, u, HOME_CELLS.filter(([x, y]) => !(x === 17 && y === 8)));
      });
      expect((await call(db, "unarchive_node", [hunt.id])).status).toBe("applied");
      const s = await snapshot(db);
      const back = huntOf(s);
      expect(back.archived_at).toBeNull();
      if (home === "empty") expect([back.x, back.y]).toEqual(HUNT.at);
      // Its own cell is (10, 3): the first free cell of the left half, not the nearest one.
      if (home === "taken") {
        const others = new Set(liveCells(s).filter((c) => c.startsWith("null:")).map((c) => c.slice(5)));
        others.delete(`${back.x},${back.y}`);
        const first = HOME_CELLS.find(([x, y]) => x < 9 && !others.has(`${x},${y}`));
        expect(first).toBeDefined();
        expect([back.x, back.y]).toEqual(first);
      }
      if (home === "one") expect([back.x, back.y]).toEqual([17, 8]);
      expect(new Set(liveCells(s)).size).toBe(liveCells(s).length);
    });
  });

  it("is refused on a full Home, and stays archived as it was", async () => {
    await hunted("dhgridfull", async (db, owner, u) => {
      const { hunt } = treeOf(await snapshot(db));
      await owner(async () => {
        await emptyHome(db, u);
        await put(db, u, HOME_CELLS);
      });
      const before = await snapshot(db);
      expect(await call(db, "unarchive_node", [hunt.id])).toMatchObject({ status: "rejected", rejection: { code: "grid_full" } });
      expect(await snapshot(db)).toEqual(before);
    });
  });

  it("goes to the Trash whole, comes back from it to the Archive, and is deleted for good whole", async () => {
    await hunted("dhtrash", async (db) => {
      const was = treeOf(await snapshot(db));
      expect((await call(db, "soft_delete_node", [was.hunt.id])).status).toBe("applied");
      const trashed = treeOf(await snapshot(db));
      expect([...trashed.nodes, ...trashed.bits].every((r) => r.deleted_at !== null)).toBe(true);
      expect((await call(db, "restore_node", [was.hunt.id])).status).toBe("applied");
      const back = treeOf(await snapshot(db));
      expect([...back.nodes, ...back.bits].every((r) => r.deleted_at === null && r.archived_at === was.hunt.archived_at)).toBe(true);
      expect((await call(db, "soft_delete_node", [was.hunt.id])).status).toBe("applied");
      expect((await call(db, "hard_delete_node", [was.hunt.id])).status).toBe("applied");
      const s = await snapshot(db);
      expect(s.nodes).toHaveLength(COUNTS.nodes - HUNT_COUNTS.nodes);
      expect(s.bits).toHaveLength(COUNTS.bits - HUNT_COUNTS.bits);
      expect(s.chunks).toHaveLength(COUNTS.chunks - HUNT_COUNTS.chunks);
    });
  });

  it("leaves a new guest room for 18 Nodes and 42 Bits, and refuses the next of each", async () => {
    await hunted("dhroom", async (db) => {
      const parent = randomUUID();
      const node = (x: number, y: number, id: string = randomUUID()) =>
        call(db, "create_node", [id, { title: "n", color: PROJECT_COLORS[0], icon: "Cells", parent_id: null, x, y }]);
      const bit = (i: number) =>
        call(db, "create_bit", [randomUUID(), { title: "b", icon: "ListTodo", parent_id: parent, x: i % 18, y: Math.floor(i / 18) }]);
      for (let x = 0; x < 18; x += 1) expect((await node(x, 8, x === 0 ? parent : undefined)).status).toBe("applied");
      expect(await node(0, 7)).toMatchObject({ status: "rejected", rejection: { code: "account_limit", table: "nodes", limit: 110 } });
      for (let i = 0; i < 42; i += 1) expect((await bit(i)).status).toBe("applied");
      expect(await bit(42)).toMatchObject({ status: "rejected", rejection: { code: "account_limit", table: "bits", limit: 320 } });
    });
  });

  it("adds nothing at the next entry of a guest seeded before, with its two tasks archived on their own", async () => {
    const u = await createTestUser("dhbefore");
    await inGuest(u, async (db, owner) => {
      await ensure(db);
      const s = await snapshot(db);
      const { hunt, nodes, bits } = treeOf(s);
      await owner(async () => {
        await db.query("delete from app.chunks where parent_id = any ($1::uuid[])", [bits.map((b) => b.id)]);
        await db.query("delete from app.bits where parent_id = any ($1::uuid[])", [nodes.map((n) => n.id)]);
        await db.query("update app.nodes set parent_id = null where id = any ($1::uuid[])", [nodes.map((n) => n.id)]);
        await db.query("delete from app.nodes where id = any ($1::uuid[])", [nodes.map((n) => n.id)]);
        for (const [title, parent] of [["예전 로고 시안", "디자인"], ["지난 분기 회고 노트", "장소"]]) {
          await db.query(
            `insert into app.bits (id, user_id, title, icon, mtime, created_at, parent_id, x, y, archived_at)
             values (gen_random_uuid(), $1, $2, 'Star', 1, 1, $3, 13, 2, 2)`,
            [u.id, title, s.nodes.find((n) => n.title === parent)!.id],
          );
        }
      });
      const before = await snapshot(db);
      expect(before.nodes.some((n) => n.id === hunt.id)).toBe(false);
      expect((await ensure(db)).changes).toEqual({});
      expect(await snapshot(db)).toEqual(before);
    });
  });
});

describe("demo seed: who gets it, and once", () => {
  it("gives a real account no seed", async () => {
    const real = await createTestUser("dsreal");
    await withActor({ role: "authenticated", userId: real.id }, async (db) => {
      await asAccount(db, real);
      const envelope = await ensure(db);
      expect(Object.keys(envelope.changes)).toEqual(["nodes"]);
      const s = await snapshot(db);
      expect(s.nodes).toHaveLength(2);
      expect(s.bits).toHaveLength(0);
      expect(await seededAt(db, real)).toBeNull();
    });
  });

  it("does not seed a guest that already holds rows, and keeps seeded_at null", async () => {
    const u = await createTestUser("dshold");
    await inGuest(u, async (db, owner) => {
      await owner(() =>
        db.query(
          `insert into app.nodes (id, user_id, title, color, icon, mtime, created_at, level, x, y)
           values (gen_random_uuid(), $1, 'Mine', 'hsl(210, 80%, 55%)', 'Folder', 1, 1, 0, 9, 8)`,
          [u.id],
        ),
      );
      const envelope = await ensure(db);
      expect(envelope.status).toBe("applied");
      const s = await snapshot(db);
      expect(s.bits).toHaveLength(0);
      expect(s.nodes).toHaveLength(3);
      expect(await seededAt(db, u)).toBeNull();
    });
  });

  it("does not copy again after the guest emptied its seed", async () => {
    const u = await createTestUser("dsempty");
    await inGuest(u, async (db, owner) => {
      await ensure(db);
      const at = await seededAt(db, u);
      await owner(async () => {
        await db.query("delete from app.staged_candidates where user_id = $1", [u.id]);
        await db.query("delete from app.scratch_breakdowns where user_id = $1", [u.id]);
        await db.query("delete from app.chunks where user_id = $1", [u.id]);
        await db.query("delete from app.bits where user_id = $1", [u.id]);
        await db.query("update app.nodes set parent_id = null where user_id = $1", [u.id]);
        await db.query("delete from app.nodes where user_id = $1 and system_role is null", [u.id]);
      });
      const again = await ensure(db);
      expect(again.changes).toEqual({});
      const s = await snapshot(db);
      expect(s.nodes).toHaveLength(2);
      expect(s.bits).toHaveLength(0);
      expect(await seededAt(db, u)).toBe(at);
    });
  });

  it("leaves one copy after a retry that follows a committed first call", async () => {
    const u = await createTestUser("dsretry");
    const first = await connect();
    const second = await connect();
    try {
      for (const db of [first, second]) {
        await db.query("begin");
        await becomeActor(db, { role: "authenticated", userId: u.id });
        await asGuest(db, u);
      }
      expect((await ensure(first)).status).toBe("applied");
      await first.query("commit");
      const retry = await ensure(second);
      expect(retry.status).toBe("applied");
      expect(retry.changes).toEqual({});
      await second.query("commit");
      const { rows } = await first.query(
        "select (select count(*) from app.nodes where user_id = $1)::int as n, (select count(*) from app.bits where user_id = $1)::int as b",
        [u.id],
      );
      expect(rows[0]).toEqual({ n: COUNTS.nodes, b: COUNTS.bits });
    } finally {
      await first.query("rollback").catch(() => undefined);
      await second.query("rollback").catch(() => undefined);
      await first.end();
      await second.end();
    }
  });

  it("copies the seed once when two first calls of an anonymous user run together", async () => {
    const u = await createTestUser("dscc");
    const first = await connect();
    const second = await connect();
    const watcher = await connect();
    try {
      for (const db of [first, second]) {
        await db.query("begin");
        await becomeActor(db, { role: "authenticated", userId: u.id });
        await asGuest(db, u);
      }
      expect((await ensure(first)).status).toBe("applied");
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
        `select (select count(*) from app.nodes where user_id = $1 and system_role is null)::int as nodes,
                (select count(*) from app.bits where user_id = $1)::int as bits,
                (select count(*) from app.chunks where user_id = $1)::int as chunks,
                (select count(*) from app.nodes where user_id = $1 and system_role = 'inbox')::int as inbox`,
        [u.id],
      );
      expect(rows[0]).toEqual({ nodes: COUNTS.nodes - 2, bits: COUNTS.bits, chunks: COUNTS.chunks, inbox: 1 });
    } finally {
      await first.query("rollback").catch(() => undefined);
      await second.query("rollback").catch(() => undefined);
      await first.end();
      await second.end();
      await watcher.end();
    }
  });

  it("leaves another account's rows untouched and writes only the caller's rows", async () => {
    const other = await createTestUser("dsother");
    const mine = await createTestUser("dsmine");
    const committed = await connect();
    try {
      await committed.query("begin");
      await becomeActor(committed, { role: "authenticated", userId: other.id });
      await asGuest(committed, other);
      await ensure(committed);
      await committed.query("commit");
    } finally {
      await committed.end();
    }
    const watcher = await connect();
    try {
      const count = async () =>
        (await watcher.query(
          `select (select count(*) from app.nodes where user_id = $1)::int as n,
                  (select count(*) from app.bits where user_id = $1)::int as b`,
          [other.id],
        )).rows[0];
      const before = await count();
      expect(before).toEqual({ n: COUNTS.nodes, b: COUNTS.bits });
      await inGuest(mine, async (db) => {
        const envelope = await ensure(db);
        for (const table of ["nodes", "bits", "chunks", "scratch_breakdowns", "staged_candidates"] as const) {
          for (const row of envelope.changes[table]?.upserted ?? []) expect(row.user_id).toBe(mine.id);
        }
      });
      expect(await count()).toEqual(before);
    } finally {
      await watcher.end();
    }
  });
});

describe("demo seed: a guest whose Inbox already exists", () => {
  it("touches the Inbox so it is not older than the seed Scratches, and returns it in changes", async () => {
    const u = await createTestUser("dsinbox");
    await withActor({ role: "authenticated", userId: u.id }, async (db, owner) => {
      await asAccount(db, u);
      await ensure(db);
      // As an account from before Phase 62 had them: on the Grid.
      await owner(() => db.query("update app.nodes set mtime = 1000, created_at = 1000, hidden_from_grid = false where user_id = $1", [u.id]));
      await asGuest(db, u);
      const envelope = await assertChangeSet(db, u.id, (c) => ensure(c));
      const inbox = (await snapshot(db)).nodes.find((n) => n.system_role === "inbox")!;
      const newest = Math.max(...(await snapshot(db)).bits.filter((b) => b.parent_id === inbox.id).map((b) => b.mtime));
      expect(inbox.mtime).toBeGreaterThanOrEqual(newest);
      expect(inbox).toMatchObject({ version: 2, hidden_from_grid: true });
      // Hiding and the seed step may each return it; the client keeps the last row.
      const returned = envelope.changes.nodes?.upserted.filter((n) => n.id === inbox.id) ?? [];
      expect(returned.at(-1)).toMatchObject({ version: 2, hidden_from_grid: true, mtime: inbox.mtime });
    });
  });

  it("makes a capture into the Inbox wait for the seed copy, then refuse the taken cell", async () => {
    const u = await createTestUser("dslock");
    const setup = await connect();
    try {
      await setup.query("begin");
      await becomeActor(setup, { role: "authenticated", userId: u.id });
      await asAccount(setup, u);
      await ensure(setup);
      await setup.query("commit");
    } finally {
      await setup.end();
    }
    const first = await connect();
    const second = await connect();
    const watcher = await connect();
    try {
      for (const db of [first, second]) {
        await db.query("begin");
        await becomeActor(db, { role: "authenticated", userId: u.id });
        await asGuest(db, u);
      }
      const inboxId = (await watcher.query("select id from app.nodes where user_id = $1 and system_role = 'inbox'", [u.id])).rows[0].id;
      expect((await ensure(first)).status).toBe("applied");
      const pending = second.query(
        "select public.create_bit($1::uuid, $2::jsonb) as e",
        [randomUUID(), JSON.stringify({ title: "Captured", icon: "sparkles", parent_id: inboxId, x: 3, y: 0 })],
      );
      let waiting = false;
      for (let i = 0; i < 50 && !waiting; i += 1) {
        const { rows } = await watcher.query(
          "select 1 from pg_stat_activity where wait_event_type = 'Lock' and state = 'active' and query like '%create_bit%'",
        );
        waiting = rows.length > 0;
        if (!waiting) await new Promise((resolve) => setTimeout(resolve, 100));
      }
      expect(waiting, "the capture waits for the seed copy").toBe(true);
      await first.query("commit");
      const result = (await pending).rows[0].e as Envelope;
      expect(result.status).toBe("rejected");
      expect(result.rejection?.code).toBe("cell_taken");
      await second.query("commit");
    } finally {
      await first.query("rollback").catch(() => undefined);
      await second.query("rollback").catch(() => undefined);
      await first.end();
      await second.end();
      await watcher.end();
    }
  });
});

describe("demo seed: the functions", () => {
  it("no seed function references the dev schema", async () => {
    const db = await connect();
    try {
      const { rows } = await db.query(
        `select p.proname, p.prosrc from pg_proc p
          where p.pronamespace = 'internal'::regnamespace and p.proname in ('demo_seed', 'copy_demo_seed')`,
      );
      expect(rows.map((r) => r.proname).sort()).toEqual(["copy_demo_seed", "demo_seed"]);
      for (const r of rows) expect(r.prosrc).not.toMatch(/\bdev\./i);
      const { rows: ensureRows } = await db.query(
        "select prosrc from pg_proc where pronamespace = 'public'::regnamespace and proname = 'ensure_account'",
      );
      expect(ensureRows[0].prosrc).not.toMatch(/\bdev\./i);
    } finally {
      await db.end();
    }
  });

  it.each(["anon", "authenticated", "service_role"] as const)("%s can execute neither seed function", async (role) => {
    const db = await connect();
    try {
      const { rows } = await db.query(
        `select p.proname, has_function_privilege($1, p.oid, 'execute') as may
           from pg_proc p where p.pronamespace = 'internal'::regnamespace and p.proname in ('demo_seed', 'copy_demo_seed') order by 1`,
        [role],
      );
      expect(rows).toEqual([{ proname: "copy_demo_seed", may: false }, { proname: "demo_seed", may: false }]);
      await db.query("begin");
      await db.query(`set local role ${role}`);
      expect(await expectDbError(() => db.query("select internal.demo_seed()"))).toBe("42501");
    } finally {
      await db.query("rollback").catch(() => undefined);
      await db.end();
    }
  });

  it("demo_seed is a function returning jsonb, owned by the write role", async () => {
    const db = await connect();
    try {
      const { rows } = await db.query(
        `select pg_get_function_result(p.oid) as result, pg_get_userbyid(p.proowner) as owner,
                p.prosecdef as definer
           from pg_proc p where p.pronamespace = 'internal'::regnamespace and p.proname = 'demo_seed'`,
      );
      expect(rows).toEqual([{ result: "jsonb", owner: "griddo_writer", definer: false }]);
    } finally {
      await db.end();
    }
  });
});
