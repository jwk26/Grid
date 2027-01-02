// griddo board-data fixture (Task 277): the final board's Korean demo world for comparisons.
//
// The board draws the guest demo seed (supabase/migrations/20261052000000_demo_archive.sql). A fresh
// local guest gets exactly that world from the app's own `ensure_account`, ages, "n일 전", archived
// and trashed times and consumed Breakdown rows included (PLANNING_STANDARD §5.4 "Same data before
// comparing"; user, 2026-12-18, Task 277 Q1). What the board alone has is not in the seed: the
// Archive's other covers and the Trash's other rows come with a `variant` (below), the invented 아이디어
// rows not at all.
//
// The seed's times follow the moment the guest is made, so start every comparison run with a new
// guest and reuse it only within that run; a guest reused later shows D-n, urgency and neglect
// shifted from the board (user, 2026-12-18).
//
// Run only against a local dev server and local Supabase. In the Playwright MCP browser:
//   install: browser_run_code_unsafe with
//     `async (page) => page.addScriptTag({ path: "scripts/dev-fixtures/board-data.js" })`
//   seed:    browser_evaluate with `() => window.griddoBoardData.seed({ publishableKey })`
//            (PUBLISHABLE_KEY from `pnpm exec supabase status -o env`; an argument, never written in
//            this file), then reload the page so the app opens the new guest.
// The comparison tool (scripts/visual-compare/) installs and calls it the same way.
//
// `supabaseUrl` (default http://127.0.0.1:54321, the first local stack; an app-lane worktree passes
// http://127.0.0.1:54421) must be the app's NEXT_PUBLIC_SUPABASE_URL, since
// the session is stored under a key made from its host. After the reload, confirm that the app
// opened this guest: `localStorage[storageKey(supabaseUrl)]` holds `userId`, and a returned id opens.
//
// setFavorites({ ids, publishableKey }) gives that guest these Favorites, in order, by `set_favorite()`.
//
// seed({ publishableKey, variant, serviceKey }) also puts the board's covers and Trash rows into that guest
// (Task 339; `dev.seed_board_items()` in supabase/seed.sql, whose items the variants are): "rest", and "long",
// "sep-child", "parent-arch" or "days", each `rest` with its own addition. `serviceKey` is the SECRET_KEY of
// `supabase status -o env`: an argument as well, sent with that one call, never stored, returned or put into an
// error by this file. A tool that echoes the code it evaluates, as the Playwright MCP browser can, shows it all the
// same. Without a variant the key is refused. Such a guest is over its limits, so nothing can be created in it.
//   Its days are right where the seeding was in the hour after noon, the board's hour on these screens: in the
//   evening "오늘 삭제 예정" is a day off, after midnight "1 hour ago" is. `timezoneId` names that zone. The
//   comparison tool opens the guest in it; in a window driven by hand, before the reload:
//     `async (page) => { const cdp = await page.context().newCDPSession(page);
//        await cdp.send("Emulation.setTimezoneOverride", { timezoneId: "<timezoneId>" }); }`
//   It holds for that tab. The last row of Trash goes 10 hours after the seeding, by the app's own cleanup.
//
// What seed() does: signs up a new anonymous user (local captcha is off), calls `ensure_account`
// as that guest (the copy of the seed), reads `get_snapshot` to confirm the seed arrived, and
// stores the session where the app's Supabase client reads it. It never touches another user. Each call makes a new guest; local Supabase allows 30 anonymous
// sign-ups per hour per IP, so seed once per comparison run. It returns:
//   userId, counts { nodes, bits } (every row, trashed and archived included), inboxRoute,
//   seedTime (browser clock just before the sign-up; the seed's own times come from the server),
//   variant, timezoneId (both null without a variant),
//   ids: id of every active row (and the system Nodes) by title path, Nodes from Home down and a
//        Bit after its Node, joined by " › " ("사이트 개편", "사이트 개편 › 홈페이지 문구 쓰기",
//        "Inbox › 주말 여행 아이디어"),
//   inactive: the same for trashed or archived rows ("사이트 개편 › 콘텐츠 › 삭제한 소개 초안",
//        "집 구하기 › 매물 보기"),
//   ambiguous: paths that name more than one row (left out of ids and inactive).
window.griddoBoardData = (() => {
  const DEFAULT_SUPABASE_URL = "http://127.0.0.1:54321";
  const LOCAL_HOSTS = ["localhost", "127.0.0.1"];
  const MARKER_KEYS = ["griddo.session-expired", "griddo.deliberate-sign-out"];
  const SEP = " › ";
  const VARIANTS = ["rest", "long", "sep-child", "parent-arch", "days"];

  // supabase-js default: sb-<first label of the host>-auth-token.
  function storageKey(supabaseUrl) {
    return `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token`;
  }

  function assertLocal(supabaseUrl) {
    if (!LOCAL_HOSTS.includes(location.hostname)) {
      throw new Error(`Fixture runs only on a local dev server, not ${location.hostname}`);
    }
    if (!LOCAL_HOSTS.includes(new URL(supabaseUrl).hostname)) {
      throw new Error(`Fixture runs only against local Supabase, not ${new URL(supabaseUrl).hostname}`);
    }
  }

  async function post(url, headers, body) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
    });
    const text = await response.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    return { ok: response.ok, status: response.status, json, text };
  }

  // Title paths: `ids` for the active rows and the system Nodes, `inactive` for trashed or archived
  // rows (a path through a trashed or archived Node uses that Node's title as it is).
  function titlePaths(snapshot) {
    const nodes = new Map(snapshot.nodes.map((n) => [n.id, n]));
    const active = (row) => !row.deleted_at && !row.archived_at;
    const nodePath = (n) => {
      const parts = [];
      for (let at = n; at; at = at.parent_id ? nodes.get(at.parent_id) : null) parts.unshift(at.title);
      return parts.join(SEP);
    };
    const lists = { ids: new Map(), inactive: new Map() };
    const add = (row, key) => {
      const seen = active(row) ? lists.ids : lists.inactive;
      seen.set(key, seen.has(key) ? null : row.id);
    };
    for (const n of snapshot.nodes) add(n, nodePath(n));
    for (const b of snapshot.bits) {
      const parent = nodes.get(b.parent_id);
      if (parent) add(b, `${nodePath(parent)}${SEP}${b.title}`);
    }
    const ambiguous = [];
    const settle = (seen) => {
      const out = {};
      for (const [key, id] of seen) {
        if (id === null) ambiguous.push(key);
        else out[key] = id;
      }
      return out;
    };
    const ids = settle(lists.ids);
    const inactive = settle(lists.inactive);
    return { ids, inactive, ambiguous };
  }

  // A secret key in either format: the new `sb_secret_…` or a legacy JWT whose role is service_role.
  function isSecretKey(key) {
    if (typeof key !== "string") return false;
    if (key.startsWith("sb_secret_")) return true;
    const parts = key.split(".");
    if (parts.length !== 3) return false;
    try {
      const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
      return payload?.role === "service_role";
    } catch {
      return false;
    }
  }

  // The fixed-offset zone in which a moment is in the hour after noon. The signs of Etc/GMT are inverted:
  // Etc/GMT-3 is UTC+3.
  function noonZone(at) {
    const offset = 12 - new Date(at).getUTCHours();
    return offset === 0 ? "Etc/GMT" : `Etc/GMT${offset > 0 ? "-" : "+"}${Math.abs(offset)}`;
  }

  async function seed(options = {}) {
    const { supabaseUrl = DEFAULT_SUPABASE_URL, publishableKey, variant = null, serviceKey } = options;
    if (isSecretKey(publishableKey)) {
      throw new Error("publishableKey is a secret key; pass PUBLISHABLE_KEY from `supabase status -o env`");
    }
    if (variant === null ? serviceKey !== undefined : !VARIANTS.includes(variant) || !isSecretKey(serviceKey)) {
      throw new Error(`The board's items need both a variant (${VARIANTS.join(", ")}) and the local secret key as serviceKey`);
    }
    if (!publishableKey) {
      throw new Error("seed needs publishableKey from `supabase status -o env`");
    }
    assertLocal(supabaseUrl);

    const seedTime = Date.now();
    const signup = await post(`${supabaseUrl}/auth/v1/signup`, { apikey: publishableKey }, { data: {} });
    const session = signup.json;
    if (!signup.ok || !session?.access_token || session.user?.is_anonymous !== true) {
      throw new Error(`Guest sign-up did not give an anonymous user (${signup.status}): ${signup.text}`);
    }
    if (typeof session.expires_at !== "number") {
      session.expires_at = Math.floor(Date.now() / 1000) + (session.expires_in ?? 3600);
    }
    const asGuest = { apikey: publishableKey, Authorization: `Bearer ${session.access_token}` };

    const ensured = await post(`${supabaseUrl}/rest/v1/rpc/ensure_account`, asGuest, {});
    if (!ensured.ok || ensured.json?.status !== "applied") {
      throw new Error(`ensure_account was not applied (${ensured.status}): ${ensured.text}`);
    }
    if (variant !== null) {
      const asService = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Profile": "dev" };
      const body = { p_user: session.user.id, p_variant: variant };
      const put = await post(`${supabaseUrl}/rest/v1/rpc/seed_board_items`, asService, body);
      if (!put.ok) throw new Error(`dev.seed_board_items failed (${put.status}): ${put.text}`);
    }
    const read = await post(`${supabaseUrl}/rest/v1/rpc/get_snapshot`, asGuest, {});
    if (!read.ok || !Array.isArray(read.json?.nodes) || !Array.isArray(read.json?.bits)) {
      throw new Error(`get_snapshot failed (${read.status}): ${read.text}`);
    }
    const snapshot = read.json;
    if (!snapshot.nodes.some((n) => !n.system_role) || snapshot.bits.length === 0) {
      throw new Error("The demo seed did not arrive: the guest holds only its system Nodes");
    }
    const inbox = snapshot.nodes.find((n) => n.system_role === "inbox");

    localStorage.setItem(storageKey(supabaseUrl), JSON.stringify(session));
    for (const key of MARKER_KEYS) localStorage.removeItem(key);

    const { ids, inactive, ambiguous } = titlePaths(snapshot);
    return {
      supabaseUrl, // the stack it wrote into
      userId: session.user.id,
      counts: { nodes: snapshot.nodes.length, bits: snapshot.bits.length },
      inboxRoute: inbox ? `/grid/${inbox.id}` : null,
      seedTime,
      variant,
      timezoneId: variant === null ? null : noonZone(seedTime),
      ids,
      inactive,
      ambiguous,
      next: "Reload the page so the app opens the new guest, then confirm the stored user id.",
    };
  }

  /** The stored guest's Favorites become these Nodes, in this order, by the app's own write (Phase 70 Task 327). */
  async function setFavorites({ ids, publishableKey, supabaseUrl = DEFAULT_SUPABASE_URL }) {
    assertLocal(supabaseUrl);
    const session = JSON.parse(localStorage.getItem(storageKey(supabaseUrl)) ?? "null");
    if (!session?.access_token) throw new Error("setFavorites needs the seeded guest's session");
    const asGuest = { apikey: publishableKey, Authorization: `Bearer ${session.access_token}` };
    const call = async (name, body) => {
      const answer = await post(`${supabaseUrl}/rest/v1/rpc/${name}`, asGuest, body);
      if (!answer.ok) throw new Error(`${name} failed (${answer.status}): ${answer.text}`);
      return answer.json;
    };
    const { nodes } = await call("get_snapshot", {});
    for (const node of nodes) {
      if (node.favorite_order !== null) await call("set_favorite", { p_node_id: node.id, p_position: null });
    }
    for (const [place, id] of ids.entries()) {
      const { status } = await call("set_favorite", { p_node_id: id, p_position: place });
      if (status !== "applied") throw new Error(`set_favorite was not applied: ${status}`);
    }
  }

  return { VARIANTS, noonZone, storageKey, assertLocal, titlePaths, seed, setFavorites };
})();
