import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VARIANTS as TOOL_VARIANTS } from "../visual-compare/plan.ts";

// The board-data fixture (Task 277) gives the browser a fresh local guest: an anonymous sign-up,
// then the app's own `ensure_account`, which copies the guest demo seed for a guest
// (PLANNING_STANDARD §5.4 "Same data before comparing"). It must refuse non-local targets, use only
// the publishable key, stop when the seed did not arrive, leave the session where the app's client
// reads it, and name the seeded rows by their title path.

type SeedResult = {
  userId: string;
  counts: Record<string, number>;
  ids: Record<string, string>;
  inactive: Record<string, string>;
  ambiguous: string[];
  inboxRoute: string;
  seedTime: number;
  variant: string | null;
  timezoneId: string | null;
};

type FixtureApi = {
  VARIANTS: string[];
  noonZone: (at: number) => string;
  storageKey: (supabaseUrl: string) => string;
  assertLocal: (supabaseUrl: string) => void;
  titlePaths: (snapshot: Snapshot) => {
    ids: Record<string, string>;
    inactive: Record<string, string>;
    ambiguous: string[];
  };
  seed: (options?: Record<string, unknown>) => Promise<SeedResult>;
};

type Row = Record<string, unknown>;
type Snapshot = { nodes: Row[]; bits: Row[] };

function loadFixture(): FixtureApi {
  const source = readFileSync(path.resolve(process.cwd(), "scripts/dev-fixtures/board-data.js"), "utf8");
  const sandbox: { griddoBoardData?: FixtureApi } = {};
  new Function("window", source)(sandbox);
  if (!sandbox.griddoBoardData) throw new Error("fixture did not install");
  return sandbox.griddoBoardData;
}

const URL_LOCAL = "http://127.0.0.1:54321";
const KEY = "sb_publishable_test";
const SECRET = "sb_secret_test";
const USER = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

const node = (id: string, title: string, parentId: string | null, extra: Row = {}): Row => ({
  id,
  title,
  parent_id: parentId,
  system_role: null,
  deleted_at: null,
  archived_at: null,
  ...extra,
});
const bit = (id: string, title: string, parentId: string, extra: Row = {}): Row => ({
  id,
  title,
  parent_id: parentId,
  deleted_at: null,
  archived_at: null,
  ...extra,
});

const SNAPSHOT: Snapshot = {
  nodes: [
    node("inbox", "Inbox", null, { system_role: "inbox" }),
    node("archive", "Archive", null, { system_role: "archive_view" }),
    node("n1", "사이트 개편", null),
    node("n2", "디자인", "n1"),
    node("n3", "개발", "n1"),
    node("n4", "Frontend", "n3"),
    node("h1", "집 구하기", null, { archived_at: 1 }),
    node("h2", "매물 보기", "h1", { archived_at: 1 }),
  ],
  bits: [
    bit("b1", "로고 최종본 고르기", "n2"),
    bit("b31", "홈페이지 문구 쓰기", "n1"),
    bit("s2", "주말 여행 아이디어", "inbox"),
    bit("d1", "같은 이름", "n4"),
    bit("d2", "같은 이름", "n4"),
    bit("t1", "삭제한 소개 초안", "n2", { deleted_at: 1 }),
    bit("a1", "부동산 세 곳 연락하기", "h2", { archived_at: 1 }),
  ],
};

type Call = { url: string; init: RequestInit };

function respond(json: unknown, status = 200) {
  return Promise.resolve({ ok: status < 300, status, text: () => Promise.resolve(JSON.stringify(json)) });
}

function installFetch(overrides: Partial<Record<"signup" | "ensure" | "snapshot" | "items", () => unknown>> = {}) {
  const calls: Call[] = [];
  const fetchMock = vi.fn((url: string, init: RequestInit) => {
    calls.push({ url, init });
    if (url.endsWith("/auth/v1/signup")) {
      return overrides.signup
        ? (overrides.signup() as ReturnType<typeof respond>)
        : respond({
            access_token: "guest-token",
            refresh_token: "r",
            token_type: "bearer",
            expires_in: 3600,
            expires_at: 2_000_000_000,
            user: { id: USER, is_anonymous: true },
          });
    }
    if (url.endsWith("/rest/v1/rpc/ensure_account")) {
      return overrides.ensure
        ? (overrides.ensure() as ReturnType<typeof respond>)
        : respond({ status: "applied", result: null, changes: { nodes: { upserted: [{}, {}] } } });
    }
    if (url.endsWith("/rest/v1/rpc/get_snapshot")) {
      return overrides.snapshot ? (overrides.snapshot() as ReturnType<typeof respond>) : respond(SNAPSHOT);
    }
    if (url.endsWith("/rest/v1/rpc/seed_board_items")) {
      return overrides.items ? (overrides.items() as ReturnType<typeof respond>) : respond(null, 204);
    }
    return respond({ message: "unexpected" }, 404);
  });
  vi.stubGlobal("fetch", fetchMock);
  return calls;
}

// Node's own `localStorage` shadows jsdom's here, so each test gets a Map-backed one.
function memoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, String(value)),
    removeItem: (key: string) => void map.delete(key),
    clear: () => map.clear(),
    get length() {
      return map.size;
    },
  };
}

describe("board-data dev fixture", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", memoryStorage());
    vi.stubGlobal("location", { hostname: "localhost" });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("refuses a page that is not on a local dev server", async () => {
    vi.stubGlobal("location", { hostname: "grid.example.com" });
    const calls = installFetch();
    await expect(loadFixture().seed({ publishableKey: KEY })).rejects.toThrow(/local dev server/);
    expect(calls).toHaveLength(0);
  });

  it("refuses a Supabase URL that is not local", async () => {
    const calls = installFetch();
    await expect(
      loadFixture().seed({ publishableKey: KEY, supabaseUrl: "https://abc.supabase.co" }),
    ).rejects.toThrow(/local Supabase/);
    expect(calls).toHaveLength(0);
  });

  it("needs the publishable key, and never a secret key in its place", async () => {
    const calls = installFetch();
    await expect(loadFixture().seed({})).rejects.toThrow(/publishableKey/);
    await expect(loadFixture().seed({ publishableKey: "sb_secret_x" })).rejects.toThrow(/secret key/);
    const jwt = (role: string) => `h.${btoa(JSON.stringify({ role })).replace(/=+$/, "")}.s`;
    await expect(loadFixture().seed({ publishableKey: jwt("service_role") })).rejects.toThrow(/secret key/);
    expect(calls).toHaveLength(0);
  });

  it("signs up a new guest, runs ensure_account as that guest, then reads the snapshot", async () => {
    const calls = installFetch();
    await loadFixture().seed({ publishableKey: KEY });
    expect(calls.map((c) => c.url)).toEqual([
      `${URL_LOCAL}/auth/v1/signup`,
      `${URL_LOCAL}/rest/v1/rpc/ensure_account`,
      `${URL_LOCAL}/rest/v1/rpc/get_snapshot`,
    ]);
    const signupHeaders = calls[0].init.headers as Record<string, string>;
    expect(signupHeaders.apikey).toBe(KEY);
    expect(signupHeaders.Authorization).toBeUndefined();
    for (const call of calls.slice(1)) {
      const headers = call.init.headers as Record<string, string>;
      expect(headers.apikey).toBe(KEY);
      expect(headers.Authorization).toBe("Bearer guest-token");
    }
  });

  it("stores the guest session where the app reads it and clears the session markers", async () => {
    installFetch();
    localStorage.setItem("griddo.session-expired", "1");
    localStorage.setItem("griddo.deliberate-sign-out", "1");
    const fixture = loadFixture();
    await fixture.seed({ publishableKey: KEY });
    const stored = JSON.parse(localStorage.getItem(fixture.storageKey(URL_LOCAL)) ?? "null");
    expect(stored.access_token).toBe("guest-token");
    expect(stored.user.id).toBe(USER);
    expect(localStorage.getItem("griddo.session-expired")).toBeNull();
    expect(localStorage.getItem("griddo.deliberate-sign-out")).toBeNull();
    expect(fixture.storageKey(URL_LOCAL)).toBe("sb-127-auth-token");
  });

  it("stops when the sign-up does not give an anonymous user", async () => {
    installFetch({ signup: () => respond({ access_token: "t", user: { id: USER, is_anonymous: false } }) });
    await expect(loadFixture().seed({ publishableKey: KEY })).rejects.toThrow(/anonymous/);
    expect(localStorage.length).toBe(0);
  });

  it("stops when ensure_account is not applied", async () => {
    installFetch({ ensure: () => respond({ status: "rejected", rejection: { code: "account_missing" } }) });
    await expect(loadFixture().seed({ publishableKey: KEY })).rejects.toThrow(/ensure_account/);
    expect(localStorage.length).toBe(0);
  });

  it("accepts the legacy anon JWT as the publishable key", async () => {
    installFetch();
    const anon = `h.${btoa(JSON.stringify({ role: "anon" })).replace(/=+$/, "")}.s`;
    await expect(loadFixture().seed({ publishableKey: anon })).resolves.toMatchObject({ userId: USER });
  });

  it("stops when get_snapshot fails", async () => {
    installFetch({ snapshot: () => respond({ message: "boom" }, 500) });
    await expect(loadFixture().seed({ publishableKey: KEY })).rejects.toThrow(/get_snapshot failed/);
    expect(localStorage.length).toBe(0);
  });

  it("stops when the seed did not arrive (only system Nodes in the account)", async () => {
    installFetch({
      snapshot: () => respond({ nodes: SNAPSHOT.nodes.filter((n) => n.system_role), bits: [] }),
    });
    await expect(loadFixture().seed({ publishableKey: KEY })).rejects.toThrow(/seed/);
    expect(localStorage.length).toBe(0);
  });

  it("returns ids by title path, counts, the Inbox route and the seed time", async () => {
    installFetch();
    const before = Date.now();
    const result = await loadFixture().seed({ publishableKey: KEY });
    expect(result.userId).toBe(USER);
    expect(result.ids["사이트 개편"]).toBe("n1");
    expect(result.ids["사이트 개편 › 개발 › Frontend"]).toBe("n4");
    expect(result.ids["사이트 개편 › 홈페이지 문구 쓰기"]).toBe("b31");
    expect(result.ids["Inbox › 주말 여행 아이디어"]).toBe("s2");
    expect(result.inboxRoute).toBe("/grid/inbox");
    expect(result.counts).toEqual({ nodes: 8, bits: 7 });
    expect(result.ids["사이트 개편 › 디자인 › 삭제한 소개 초안"]).toBeUndefined();
    expect(result.inactive["사이트 개편 › 디자인 › 삭제한 소개 초안"]).toBe("t1");
    expect(result.ids["집 구하기"]).toBeUndefined();
    expect(result.inactive["집 구하기"]).toBe("h1");
    expect(result.inactive["집 구하기 › 매물 보기"]).toBe("h2");
    expect(result.inactive["집 구하기 › 매물 보기 › 부동산 세 곳 연락하기"]).toBe("a1");
    expect(result.ids.Inbox).toBe("inbox");
    expect(result.seedTime).toBeGreaterThanOrEqual(before);
  });

  it("without a variant the board's items are not asked for, and the guest has no zone of its own", async () => {
    const calls = installFetch();
    expect(await loadFixture().seed({ publishableKey: KEY })).toMatchObject({ variant: null, timezoneId: null });
    expect(calls.some((c) => c.url.includes("seed_board_items"))).toBe(false);
  });

  it("with a variant it puts the board's items into the new guest before it reads the snapshot; the secret key goes with that call alone", async () => {
    const calls = installFetch();
    vi.spyOn(Date, "now").mockReturnValue(Date.parse("2027-01-01T14:56:00Z"));
    const result = await loadFixture().seed({ publishableKey: KEY, variant: "sep-child", serviceKey: SECRET });
    expect(calls.map((c) => c.url.replace(URL_LOCAL, ""))).toEqual([
      "/auth/v1/signup", "/rest/v1/rpc/ensure_account", "/rest/v1/rpc/seed_board_items", "/rest/v1/rpc/get_snapshot",
    ]);
    const { headers, body } = calls[2].init;
    expect(headers).toMatchObject({ apikey: SECRET, Authorization: `Bearer ${SECRET}`, "Content-Profile": "dev" });
    expect(JSON.parse(body as string)).toEqual({ p_user: USER, p_variant: "sep-child" });
    for (const at of [0, 1, 3]) expect(JSON.stringify(calls[at].init)).not.toContain(SECRET);
    expect(JSON.stringify([result, localStorage.getItem("sb-127-auth-token")])).not.toContain(SECRET);
    // 14:56 UTC is 12:56 two hours further west; the signs of Etc/GMT are the other way round.
    expect(result).toMatchObject({ variant: "sep-child", timezoneId: "Etc/GMT+2" });
  });

  it("takes a variant and the secret key only together, and only a variant that the seed has, before it signs anyone up", async () => {
    const calls = installFetch();
    for (const options of [{ variant: "rest" }, { serviceKey: SECRET }, { variant: "rest", serviceKey: KEY }, { variant: "", serviceKey: SECRET }, { variant: "nope", serviceKey: SECRET }]) {
      const error = await loadFixture().seed({ publishableKey: KEY, ...options }).catch((e: Error) => e);
      expect((error as Error).message, JSON.stringify(options)).toMatch(/variant/);
      expect((error as Error).message).not.toContain(SECRET);
    }
    expect(calls).toHaveLength(0);
    const sql = readFileSync(path.resolve(process.cwd(), "supabase/seed.sql"), "utf8");
    const items = sql.slice(sql.indexOf("create function dev.board_items()"));
    expect([...items.slice(0, items.indexOf("$$;")).matchAll(/^ {2}"([a-z-]+)": \[$/gm)].map((m) => m[1])).toEqual(loadFixture().VARIANTS);
    expect(loadFixture().VARIANTS).toEqual(TOOL_VARIANTS);
  });

  it("stops when the board's items are refused, and keeps no session", async () => {
    installFetch({ items: () => respond({ message: "the guest has no demo seed" }, 400) });
    await expect(loadFixture().seed({ publishableKey: KEY, variant: "rest", serviceKey: SECRET })).rejects.toThrow(/seed_board_items failed \(400\)/);
    expect(localStorage.length).toBe(0);
  });

  it("names the zone in which a moment is in the hour after noon, at every hour", () => {
    const { noonZone } = loadFixture();
    for (let hour = 0; hour < 24; hour += 1) {
      const at = Date.UTC(2027, 0, 1, hour, 59);
      const clock = new Intl.DateTimeFormat("en-GB", { timeZone: noonZone(at), hour: "2-digit", minute: "2-digit" }).format(at);
      expect(clock, `${hour}`).toBe("12:59");
    }
  });

  it("leaves a path that names two rows out of the ids and lists it as ambiguous", () => {
    const { ids, ambiguous } = loadFixture().titlePaths(SNAPSHOT);
    expect(ids["사이트 개편 › 개발 › Frontend › 같은 이름"]).toBeUndefined();
    expect(ambiguous).toEqual(["사이트 개편 › 개발 › Frontend › 같은 이름"]);
  });
});
