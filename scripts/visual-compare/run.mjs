// Task 277: the board comparison tool (PLANNING_STANDARD §5.4 "Comparison tool and task size").
// Development only, never in the app bundle. It renders a final-board scene and the same `main`
// screen 1:1 at one viewport, pairs their elements (fixed `data-*` slots, else a per-surface map in
// maps/), and lists computed-style differences by category with side-by-side crops.
//
// Needs:
//   Node 22.18 or later (it runs the .ts modules directly) and Playwright's Chromium
//                    (`pnpm exec playwright install chromium` once, if it is missing);
//   GRID_BOARD_DIR   a local checkout of jwk26/grid-final-board at d32fc5f, clean, with node_modules
//                    (the tool starts its Vite server itself and stops it at the end);
//   main's dev server on a local URL (--main, default http://localhost:3000) and local Supabase.
// The keys come from `supabase status -o env` and are never printed. Each run seeds its guests first, through
// scripts/dev-fixtures/board-data.js, and reuses them only within that run (the seed's times follow the moment a
// guest is made; user, 2026-12-18): one, and one more for each `variant` and each `ownGuest` scene of the map
// (Task 339). Local Supabase allows 30 new guests an hour.
//
// Usage (from the repository root):
//   GRID_BOARD_DIR=<dir> node scripts/visual-compare/run.mjs screen --map grid [--scene home[,project]] [--width 1920x960] [--main <url>] [--out <name>]
//   GRID_BOARD_DIR=<dir> node scripts/visual-compare/run.mjs part --map grid --part create-title-field [...]
//   GRID_BOARD_DIR=<dir> node scripts/visual-compare/run.mjs outline --map grid --scene home --side board|main [--width ...] [--root <selector>]
//   node scripts/visual-compare/run.mjs previews [--main <url>]   the theme window's pictures, into public/theme-previews/
//                    (Task 329; no board). Again after a change of the rail, of Home's cards or of the visible themes.
//   node scripts/visual-compare/run.mjs serve [--out <name>] [--port 8278]
// Without --scene every scene of the map runs; without --width every width the scene lists.
// Output: scripts/visual-compare/out/<name>/ (git-ignored; default name "latest"): report.html,
// summary.json, and per scene and width report.json, board.png, main.png and crops/.
//
// Map files (maps/<surface>.json): see maps/README.md.
import { execFileSync, spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { captureInPage, SLOT_VALUES } from "./capture.mjs";
import { compareScene, formatCounts, STYLE_PROPERTIES } from "./compare.ts";
import { createHash } from "node:crypto";
import { buildBoardUrl, expandMainPath, fillSnapshot, foldChildren, isLocalUrl, isoDayAt, monthsBetween, parseArgs, planGuests, parseWidth, sceneWidths, stepAction, timezoneForMidnight } from "./plan.ts";
import { renderReport } from "./report.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const BOARD_COMMIT = "d32fc5f";
const BOARD_SETTLE_MS = 2400; // urgent cards blink for about 1.8 s after load (§5.4)
const MAIN_SETTLE_MS = 2400;
const MAX_CROPS = 300; // per side; a cut is said in the report

const args = parseArgs(process.argv.slice(2));
const command = args._[0];

function fail(message) {
  console.error(`visual-compare: ${message}`);
  process.exit(1);
}

function assertLocalUrl(url, what) {
  if (!isLocalUrl(url)) fail(`${what} must be local (localhost or 127.0.0.1), not ${url}`);
}

function loadMap(name) {
  const file = path.join(HERE, "maps", `${name}.json`);
  if (!existsSync(file)) fail(`no map ${file}`);
  return JSON.parse(readFileSync(file, "utf8"));
}

function checkBoardCheckout(dir) {
  if (!dir) fail("set GRID_BOARD_DIR to a local checkout of jwk26/grid-final-board");
  const git = (...a) => execFileSync("git", ["-C", dir, ...a], { encoding: "utf8" }).trim();
  const head = git("rev-parse", "HEAD");
  if (!head.startsWith(BOARD_COMMIT)) fail(`the board checkout is at ${head.slice(0, 7)}, not ${BOARD_COMMIT}`);
  if (git("status", "--porcelain", "--untracked-files=no")) fail("the board checkout has local changes");
}

async function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
    server.on("error", reject);
  });
}

async function waitForHttp(url, timeoutMs) {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`${url} did not answer within ${timeoutMs} ms`);
}

async function startBoard(dir) {
  const port = await freePort();
  const child = spawn("pnpm", ["exec", "vite", "--port", String(port), "--strictPort", "--host", "127.0.0.1"], {
    cwd: dir,
    detached: true,
    stdio: "ignore",
  });
  const stop = () => {
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {
      // already gone
    }
  };
  process.on("exit", stop);
  // Ctrl-C or a kill skips "exit" by default; stop the detached Vite server and leave.
  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => {
      stop();
      process.exit(130);
    });
  }
  const url = `http://127.0.0.1:${port}`;
  await waitForHttp(`${url}/`, 30_000);
  return { url, stop };
}

function supabaseEnv() {
  let text;
  try {
    text = execFileSync("pnpm", ["exec", "supabase", "status", "-o", "env"], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    fail("`supabase status` failed: is local Supabase running?"); // its error holds the output, keys included
  }
  const env = {};
  for (const line of text.split("\n")) {
    const i = line.indexOf("=");
    if (i > 0) env[line.slice(0, i)] = line.slice(i + 1).replace(/^"|"$/g, "");
  }
  if (!env.API_URL || !env.PUBLISHABLE_KEY) fail("local Supabase is not running (`supabase status` gave no keys)");
  assertLocalUrl(env.API_URL, "Supabase");
  return env;
}

function localSupabase() {
  const env = supabaseEnv();
  return { supabaseUrl: env.API_URL, publishableKey: env.PUBLISHABLE_KEY };
}

// Read only for a guest with the board's items and given to that one call, so that no other page gets it.
function boardItems(variant) {
  return variant === null ? {} : { variant, serviceKey: supabaseEnv().SECRET_KEY ?? fail("`supabase status` gave no secret key") };
}

// One new guest (board-data.js), from a same-origin page the app does not run on, so the app makes no guest
// of its own.
async function seedGuest(context, mainUrl, supabase, variant = null) {
  const page = await context.newPage();
  await page.goto(`${mainUrl}/privacy.html`);
  await page.evaluate(() => localStorage.clear());
  await page.addScriptTag({ path: path.join(ROOT, "scripts/dev-fixtures/board-data.js") });
  const seeded = await page.evaluate((options) => window.griddoBoardData.seed(options), { ...supabase, ...boardItems(variant) });
  await page.close();
  return seeded;
}

/** Gives the guest a scene's Favorites, by title path; a scene that names none has none (Phase 70 Task 327). */
function favoritesSetter(context, mainUrl, supabase, ids) {
  let now = "[]";
  return async (titles = []) => {
    const wanted = titles.map((title) => ids[title] ?? fail(`no project "${title}" to make a Favorite`));
    if (JSON.stringify(wanted) === now) return;
    const page = await context.newPage();
    await page.goto(`${mainUrl}/privacy.html`);
    await page.addScriptTag({ path: path.join(ROOT, "scripts/dev-fixtures/board-data.js") });
    await page.evaluate((options) => window.griddoBoardData.setFavorites(options), { ...supabase, ids: wanted });
    await page.close();
    now = JSON.stringify(wanted);
  };
}

async function confirmGuest(page, supabase, userId) {
  const stored = await page.evaluate((key) => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? "null")?.user?.id ?? null;
    } catch {
      return null;
    }
  }, `sb-${new URL(supabase.supabaseUrl).hostname.split(".")[0]}-auth-token`);
  if (stored !== userId) fail("the app did not open the seeded guest (its stored user id differs)");
}

async function settle(page, side, map, viewport, settleMs, keepPointer = false) {
  const hide = map[side]?.hide ?? [];
  if (hide.length) await page.addStyleTag({ content: `${hide.join(", ")} { display: none !important; }` });
  // Park the pointer off the Grid, or an empty cell shows its `+` (§5.4) — unless a `hover` step
  // put it where the scene needs it (a tooltip shown on hover; Task 281).
  if (!keepPointer) {
    await page.mouse.move(viewport.width - 1, viewport.height - 1);
    await page.mouse.move(-10, -10);
  }
  await page.waitForTimeout(settleMs);
  const env = await page.evaluate(async () => {
    await document.fonts.ready;
    const loaded = [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/["']/g, ""));
    const failed = [...document.fonts].filter((f) => f.status === "error").map((f) => f.family.replace(/["']/g, ""));
    return {
      fontsStatus: document.fonts.status,
      fonts: [...new Set(loaded)].sort(),
      fontsFailed: [...new Set(failed)].sort(),
      theme: document.documentElement.getAttribute("data-color-theme"),
    };
  });
  if (env.fontsStatus !== "loaded" || env.fontsFailed.length) {
    console.warn(`warning: ${side} fonts ${env.fontsStatus}; failed: ${env.fontsFailed.join(", ") || "none"}`);
  }
  return env;
}

const DAY = "[data-slot=calendar-day]";

/** A day of main's open picker, `days` from today: turns to its month, where the day is not dimmed. */
async function pickDay(page, days) {
  if (!Number.isInteger(days)) throw new Error("a day is a whole number of days from today");
  const target = isoDayAt(Date.now(), await page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone), days);
  const picker = page.locator("[data-slot=popover-content]");
  const shown = await picker.locator(`${DAY}:not([data-dim])`).first().getAttribute("data-iso", { timeout: 10_000 });
  const turns = monthsBetween(shown, target);
  for (let i = 0; i < Math.abs(turns); i++) {
    await picker.locator("[data-slot=calendar-nav]").nth(turns < 0 ? 0 : 1).click({ timeout: 10_000 });
  }
  await picker.locator(`${DAY}[data-iso="${target}"]:not([data-dim])`).click({ timeout: 10_000 });
}

/** Lifts an element and holds it, moved by so many pixels, for the capture: the page closes with the button down. */
async function holdDrag(page, selector, by) {
  if (!Array.isArray(by) || by.length !== 2 || !by.every(Number.isFinite)) throw new Error("a drag goes by [x, y] pixels");
  const box = await page.locator(selector).first().boundingBox({ timeout: 10_000 });
  if (!box) throw new Error("nothing to drag");
  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  // Past the 8px that make a drag of a press, then there in steps: the targets are read between frames.
  await page.mouse.move(from.x + 12, from.y, { steps: 4 });
  await page.waitForTimeout(150);
  await page.mouse.move(from.x + by[0], from.y + by[1], { steps: 12 });
  await page.waitForTimeout(150);
}

async function runSteps(page, steps = [], where = "") {
  for (const step of steps) {
    try {
      const action = stepAction(step);
      if (action === "click") await page.locator(step.click).first().click({ timeout: 10_000 });
      else if (action === "hover") await page.locator(step.hover).first().hover({ timeout: 10_000 });
      else if (action === "rightClick") await page.locator(step.rightClick).first().click({ button: "right", timeout: 10_000 });
      else if (action === "focus") await page.locator(step.focus).first().focus({ timeout: 10_000 });
      else if (action === "fill") await page.locator(step.fill).first().fill(step.value, { timeout: 10_000 });
      else if (action === "press") await page.keyboard.press(step.press);
      else if (action === "waitFor") await page.locator(step.waitFor).first().waitFor({ timeout: 10_000 });
      else if (action === "wait") await page.waitForTimeout(step.wait);
      else if (action === "day") await pickDay(page, step.day);
      else if (action === "drag") await holdDrag(page, step.drag, step.by);
    } catch (error) {
      // A label a step clicks may have moved into the Korean resources (maps/README.md).
      fail(`${where}: step ${JSON.stringify(step)} failed (${error.message.split("\n")[0]}); the map's steps may need an update`);
    }
  }
}

function sideSpec(map, side, entries, withSlots, scene) {
  return {
    stage: map[side]?.stage ?? null,
    scope: map[side]?.scope ?? null,
    origin: scene.origin?.[side] ?? null,
    entries: entries
      .filter((e) => e[side])
      .map((e) => ({ name: e.name, kind: e.kind, parent: e.parent, compareText: e.compareText, text: e.text, ...e[side] })),
    slots: withSlots ? SLOT_VALUES : null,
    properties: STYLE_PROPERTIES,
  };
}

async function crop(page, clip, viewport, file) {
  const pad = 6;
  const x = Math.max(0, clip.x - pad);
  const y = Math.max(0, clip.y - pad);
  const width = Math.min(viewport.width - x, clip.width + pad * 2);
  const height = Math.min(viewport.height - y, clip.height + pad * 2);
  if (width < 2 || height < 2) return null;
  await page.screenshot({ path: file, clip: { x, y, width, height } });
  return path.basename(file);
}

// A readable start plus a short hash, so two long names never share a file.
const slug = (s) =>
  `${
    s
      .normalize("NFC")
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 32) || "x"
  }-${createHash("sha1").update(s).digest("hex").slice(0, 6)}`;

/**
 * Shows a Grid with a task in every empty cell, in this page alone: added to the answer of `get_snapshot`, written nowhere,
 * since a guest's limit leaves too few tasks to fill one (Phase 70 Task 326).
 */
async function fillGrid(page, title, ids) {
  const gridId = title === "home" ? null : ids[title];
  if (gridId === undefined) fail(`no Grid "${title}" to fill`);
  await page.route("**/rest/v1/rpc/get_snapshot*", async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, json: fillSnapshot(await response.json(), gridId) });
  });
}

async function compareOne({ browser, mainContext, boardUrl, mainUrl, map, scene, width, ids, outDir, label, isPart, timezone }) {
  const env = { timezone };
  const viewport = parseWidth(width);
  const board = buildBoardUrl(boardUrl, scene.board, width, scene.boardWidths);
  const mainPath = expandMainPath(scene.main, ids);
  const entries = scene.entries.map((name) => {
    const entry = map.entries.find((e) => e.name === name);
    if (!entry) fail(`scene ${label} names an unknown entry ${name}`);
    return entry;
  });
  const dir = path.join(outDir, label);
  mkdirSync(path.join(dir, "crops"), { recursive: true });

  const boardContext = await browser.newContext({ viewport: board.viewport, colorScheme: "light", deviceScaleFactor: 1 });
  const boardPage = await boardContext.newPage();
  await boardPage.goto("about:blank"); // a hash change does not reload the board (§5.4)
  await boardPage.goto(board.url);
  await runSteps(boardPage, scene.boardSteps, `${label} board`);
  const hovers = (steps) => (steps ?? []).some((step) => step.hover || step.drag);
  const boardEnv = await settle(boardPage, "board", map, board.viewport, BOARD_SETTLE_MS, hovers(scene.boardSteps));

  const mainPage = await mainContext.newPage();
  await mainPage.setViewportSize(viewport);
  // Scenes share the guest and its storage; each one of the deepest level meets the notice for the first time.
  await mainPage.addInitScript(() => {
    try {
      localStorage.removeItem("griddo-deepest-notice-seen");
    } catch {
      // about:blank has no storage.
    }
  });
  if (scene.full) await fillGrid(mainPage, scene.full, ids);
  await mainPage.goto("about:blank");
  await mainPage.goto(`${mainUrl}${mainPath}`);
  const ready = scene.ready ?? map.main?.ready;
  if (ready) await mainPage.locator(ready).first().waitFor({ timeout: 20_000 });
  // The shell appears before the account's rows; a scene names what proves its data is drawn.
  if (scene.mainReady) await mainPage.locator(scene.mainReady).first().waitFor({ timeout: 20_000 });
  if (scene.mainSteps?.length) await mainPage.waitForTimeout(MAIN_SETTLE_MS);
  await runSteps(mainPage, scene.mainSteps, `${label} main`);
  const mainEnv = await settle(mainPage, "main", map, viewport, MAIN_SETTLE_MS, hovers(scene.mainSteps));

  // A part compares its one element: no page-wide slot search (stage B review 6).
  const withSlots = !isPart && map.slots !== false;
  const boardCap = await boardPage.evaluate(captureInPage, sideSpec(map, "board", entries, withSlots, scene));
  const mainCap = await mainPage.evaluate(captureInPage, sideSpec(map, "main", entries, withSlots, scene));
  const empty = { board: boardCap.empty, main: mainCap.empty };
  for (const side of ["board", "main"]) {
    if (empty[side].length) console.warn(`warning: ${label} ${side}: no element for ${empty[side].join(", ")}`);
  }

  const slotNames = new Set(
    [...boardCap.elements, ...mainCap.elements].filter((e) => e.name.startsWith("slot ")).map((e) => e.name),
  );
  const compareEntries = [
    ...entries.map((e) => ({ name: e.name, kind: e.kind, text: e.text })),
    ...[...slotNames].map((name) => ({ name, kind: "chrome" })),
  ];
  const raw = compareScene(compareEntries, boardCap.elements, mainCap.elements);
  const report = foldChildren(raw, entries);

  await boardPage.screenshot({ path: path.join(dir, "board.png") });
  await mainPage.screenshot({ path: path.join(dir, "main.png") });

  // Crops: every element with an appearance difference, and every element found on one side only.
  const wanted = new Set([
    ...report.appearance.map((d) => `${d.name}\u0000${d.key}`),
    ...report.unpaired.map((d) => `${d.name}\u0000${d.key}`),
    ...report.data.filter((d) => d.reason.startsWith("only-")).map((d) => `${d.name}\u0000${d.key}`),
  ]);
  const crops = {};
  const cropsCut = { board: 0, main: 0 };
  for (const [side, page, cap, vp] of [
    ["board", boardPage, boardCap, board.viewport],
    ["main", mainPage, mainCap, viewport],
  ]) {
    const seen = new Set();
    let made = 0; // per side, so a busy board leaves main its crops too
    for (const el of cap.elements) {
      const id = `${el.name}\u0000${el.key}`;
      if (!wanted.has(id) || seen.has(id)) continue;
      if (made >= MAX_CROPS) {
        cropsCut[side]++;
        continue;
      }
      seen.add(id);
      const file = await crop(page, el.clip, vp, path.join(dir, "crops", `${slug(el.name)}--${slug(el.key)}--${side}.png`));
      if (file) {
        crops[id] = { ...crops[id], [side]: `crops/${file}` };
        made++;
      }
    }
  }

  await boardContext.close();
  await mainPage.close();

  const result = {
    label,
    scene: { board: scene.board, main: scene.main },
    width,
    boardViewport: `${board.viewport.width}x${board.viewport.height}`,
    boardAt1920: board.at1920,
    boardScale: Math.round(boardCap.scale * 1000) / 1000,
    fonts: { board: boardEnv, main: mainEnv },
    empty,
    cropsCut,
    timezone: env.timezone,
    report,
  };
  writeFileSync(path.join(dir, "report.json"), `${JSON.stringify(result, null, 2)}\n`);
  return { ...result, crops };
}

// A guest and the context that opens main as it. The seeding has its own context; main opens in the zone where the
// seed moment is local midnight, as the board draws the demo (finish review 1), or for the Archive's and the
// Trash's items at noon; the guest's session moves over in the storage state.
async function openGuest({ browser, mainUrl, supabase }, { variant }) {
  const seedContext = await browser.newContext({ colorScheme: "light", deviceScaleFactor: 1 });
  const seeded = await seedGuest(seedContext, mainUrl, supabase, variant);
  const storageState = await seedContext.storageState();
  await seedContext.close();
  const timezone = seeded.timezoneId ?? timezoneForMidnight(seeded.seedTime).timezoneId;
  const mainContext = await browser.newContext({ colorScheme: "light", deviceScaleFactor: 1, timezoneId: timezone, storageState });
  const check = await mainContext.newPage();
  await check.goto(`${mainUrl}/`);
  await check.waitForTimeout(1500);
  await confirmGuest(check, supabase, seeded.userId);
  await check.close();
  return { mainContext, ids: seeded.ids, timezone, setFavorites: favoritesSetter(mainContext, mainUrl, supabase, seeded.ids) };
}

// Without `guests` no main is opened (each guest spends the local hourly limit).
async function withBrowsers(fn, { guests = null } = {}) {
  const seed = guests !== null;
  checkBoardCheckout(process.env.GRID_BOARD_DIR);
  const mainUrl = (args.main ?? "http://localhost:3000").replace(/\/$/, "");
  assertLocalUrl(mainUrl, "main");
  if (seed) await waitForHttp(`${mainUrl}/privacy.html`, 10_000).catch(() => fail(`main does not answer at ${mainUrl}`));
  const supabase = seed ? localSupabase() : null;
  const boardServer = await startBoard(process.env.GRID_BOARD_DIR);
  const browser = await chromium.launch();
  try {
    const opened = [];
    for (const guest of guests ?? []) opened.push(await openGuest({ browser, mainUrl, supabase }, guest));
    return await fn({ browser, boardUrl: boardServer.url, mainUrl, opened });
  } finally {
    await browser.close();
    boardServer.stop();
  }
}

async function screenOrPart() {
  const mapName = args.map ?? fail("--map is required");
  const map = loadMap(mapName);
  let jobs;
  if (command === "part") {
    const part = map.parts?.[args.part] ?? fail(`map ${mapName} has no part ${args.part}`);
    jobs = sceneWidths(part, args.width).map((width) => ({ scene: part, width, label: `part-${args.part}@${width}` }));
  } else {
    const names = args.scene ? args.scene.split(",") : Object.keys(map.scenes);
    jobs = names.flatMap((name) => {
      const scene = map.scenes[name] ?? fail(`map ${mapName} has no scene ${name}`);
      return sceneWidths(scene, args.width).map((width) => ({ scene, width, label: `${name}@${width}` }));
    });
  }
  const { guests, guestOf } = planGuests(jobs); // before the last report goes: it refuses a faulty map
  const outDir = path.join(HERE, "out", args.out ?? "latest");
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  const results = await withBrowsers(async ({ opened, ...env }) => {
    const done = [];
    for (const [at, job] of jobs.entries()) {
      const { setFavorites, ...guest } = opened[guestOf[at]];
      await setFavorites(job.scene.favorites);
      const result = await compareOne({ ...env, ...guest, map, scene: job.scene, width: job.width, outDir, label: job.label, isPart: command === "part" });
      console.log(`${job.label}${result.boardAt1920 ? " (board at 1920)" : ""}: ${formatCounts(result.report.counts)} · pairs ${result.report.pairs}`);
      done.push(result);
    }
    return done;
  }, { guests });
  const summary = results.map((r) => ({
    label: r.label,
    boardAt1920: r.boardAt1920,
    counts: r.report.counts,
    pairs: r.report.pairs,
    empty: r.empty,
    cropsCut: r.cropsCut,
    theme: r.fonts.main.theme,
    timezone: r.timezone,
  }));
  writeFileSync(path.join(outDir, "summary.json"), `${JSON.stringify(summary, null, 2)}\n`);
  writeFileSync(path.join(outDir, "report.html"), renderReport({ map: mapName, results }));
  console.log(`report: ${path.relative(ROOT, path.join(outDir, "report.html"))} (serve with: node scripts/visual-compare/run.mjs serve)`);
}

async function outline() {
  const map = loadMap(args.map ?? fail("--map is required"));
  const scene = map.scenes[args.scene] ?? map.parts?.[args.scene] ?? fail(`no scene ${args.scene}`);
  const side = args.side === "main" ? "main" : "board";
  const width = args.width ?? sceneWidths(scene)[0];
  await withBrowsers(async ({ browser, boardUrl, mainUrl, opened: [guest] }) => {
    let page;
    let viewport = parseWidth(width);
    if (side === "board") {
      const board = buildBoardUrl(boardUrl, scene.board, width, scene.boardWidths);
      viewport = board.viewport;
      const context = await browser.newContext({ viewport, colorScheme: "light" });
      page = await context.newPage();
      await page.goto(board.url);
      await runSteps(page, scene.boardSteps, "outline board");
    } else {
      page = await guest.mainContext.newPage();
      await page.setViewportSize(viewport);
      await page.goto(`${mainUrl}${expandMainPath(scene.main, guest.ids)}`);
      const ready = scene.ready ?? map.main?.ready;
      if (ready) await page.locator(ready).first().waitFor({ timeout: 20_000 });
      await page.waitForTimeout(MAIN_SETTLE_MS);
      await runSteps(page, scene.mainSteps, "outline main");
    }
    await settle(page, side, map, viewport, side === "board" ? BOARD_SETTLE_MS : MAIN_SETTLE_MS);
    const text = await page.evaluate((rootSel) => {
      const lines = [];
      const skip = new Set(["path", "circle", "line", "polyline", "rect", "ellipse", "polygon"]);
      const walk = (n, d) => {
        if (lines.length > 600) return;
        const r = n.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) return;
        const cls = typeof n.className === "string" ? n.className.trim().split(/\s+/).filter((c) => c.length < 28).slice(0, 3).join(".") : "";
        const attrs = [...n.attributes]
          .filter((a) => a.name.startsWith("data-") || ["role", "aria-label", "placeholder"].includes(a.name))
          .map((a) => `[${a.name}${a.value ? `=${a.value.slice(0, 28)}` : ""}]`)
          .join("");
        const own = [...n.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent.trim()).join(" ").slice(0, 30);
        if (!skip.has(n.tagName.toLowerCase())) {
          lines.push(`${"  ".repeat(Math.min(d, 14))}${n.tagName.toLowerCase()}${cls ? `.${cls}` : ""}${attrs}${own ? ` "${own}"` : ""} ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}`);
        }
        for (const c of n.children) walk(c, d + 1);
      };
      walk(rootSel ? document.querySelector(rootSel) : document.body, 0);
      return lines.join("\n");
    }, args.root ?? null);
    console.log(text);
  }, { guests: side === "main" ? planGuests([{ label: args.scene, scene }]).guests : null });
}

// What a preview shows: 356x250 of the window at 80 % of the app's size, in a file of twice that.
const PREVIEW = { width: 356, height: 250, scale: 0.8 };
const PREVIEW_CELLS = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];
// The demo's projects stand further right than a preview reaches, and it has some with a Korean and some with an English title.
const PREVIEW_PROJECTS = {
  ko: ["사이트 개편", "집안일", "운동", "캠핑", "팀 워크숍"],
  en: ["Reading list", "Travel", "Open source", "Cooking", "Photography"],
};

/** Moves these projects of the run's guest to the first cells of Home, out of the way of none. */
async function arrangePreview(page, supabase, ids, titles) {
  await page.evaluate(async ({ supabaseUrl, publishableKey, moves }) => {
    const key = `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token`;
    const { access_token: token } = JSON.parse(localStorage.getItem(key));
    for (const { id, x, y } of moves) {
      const response = await fetch(`${supabaseUrl}/rest/v1/rpc/update_node`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: publishableKey, Authorization: `Bearer ${token}` },
        body: JSON.stringify({ p_id: id, p_changes: { x, y } }),
      });
      const answer = await response.json().catch(() => null);
      if (!response.ok || answer?.outcome === "refused") throw new Error(`update_node: ${response.status} ${JSON.stringify(answer)}`);
    }
  }, { ...supabase, moves: titles.map((title, i) => ({ id: ids[title] ?? fail(`no project "${title}"`), x: PREVIEW_CELLS[i][0], y: PREVIEW_CELLS[i][1] })) });
}

async function previews() {
  const { VISIBLE_COLOR_THEMES, COLOR_THEME_PERSISTENCE_KEY } = await import("../../src/lib/color-themes.ts");
  const mainUrl = (args.main ?? "http://localhost:3000").replace(/\/$/, "");
  assertLocalUrl(mainUrl, "main");
  await waitForHttp(`${mainUrl}/privacy.html`, 10_000).catch(() => fail(`main does not answer at ${mainUrl}`));
  const supabase = localSupabase();
  const map = loadMap("grid");
  const outDir = path.join(ROOT, "public/theme-previews");
  mkdirSync(outDir, { recursive: true });
  const viewport = { width: 1920, height: 960 };
  const browser = await chromium.launch();
  try {
    for (const language of Object.keys(PREVIEW_PROJECTS)) {
      // A guest for each language: its projects take the same cells.
      const seedContext = await browser.newContext({ colorScheme: "light" });
      const seeded = await seedGuest(seedContext, mainUrl, supabase);
      const mover = await seedContext.newPage();
      await mover.goto(`${mainUrl}/privacy.html`);
      await arrangePreview(mover, supabase, seeded.ids, PREVIEW_PROJECTS[language]);
      const storageState = await seedContext.storageState();
      await seedContext.close();
      const { timezoneId } = timezoneForMidnight(seeded.seedTime);
      const context = await browser.newContext({ colorScheme: "light", deviceScaleFactor: 1, reducedMotion: "reduce", viewport, timezoneId, storageState });
      for (const theme of VISIBLE_COLOR_THEMES) {
        const page = await context.newPage();
        await page.addInitScript((values) => values.forEach(([key, value]) => localStorage.setItem(key, value)), [[COLOR_THEME_PERSISTENCE_KEY, theme], ["griddo-language", language]]);
        await page.goto(`${mainUrl}/`);
        await page.getByText(PREVIEW_PROJECTS[language][0], { exact: true }).first().waitFor({ timeout: 20_000 });
        await confirmGuest(page, supabase, seeded.userId);
        const env = await settle(page, "main", map, viewport, MAIN_SETTLE_MS);
        if (env.theme !== theme) fail(`the app shows ${env.theme}, not ${theme}`);
        const cdp = await context.newCDPSession(page);
        const { data } = await cdp.send("Page.captureScreenshot", {
          format: "png",
          clip: { x: 0, y: 0, width: PREVIEW.width / PREVIEW.scale, height: Math.ceil(PREVIEW.height / PREVIEW.scale), scale: PREVIEW.scale * 2 },
        });
        // Cut to the exact size: the browser rounds a clip by itself.
        const webp = await page.evaluate(async ({ png, width, height }) => {
          const picture = new Image();
          picture.src = `data:image/png;base64,${png}`;
          await picture.decode();
          const canvas = Object.assign(document.createElement("canvas"), { width, height });
          canvas.getContext("2d").drawImage(picture, 0, 0);
          return canvas.toDataURL("image/webp", 0.9).split(",")[1];
        }, { png: data, width: PREVIEW.width * 2, height: PREVIEW.height * 2 });
        const file = path.join(outDir, `${theme}-${language}.webp`);
        writeFileSync(file, Buffer.from(webp, "base64"));
        console.log(path.relative(ROOT, file));
        await page.close();
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
}

function serve() {
  const outDir = path.join(HERE, "out", args.out ?? "latest");
  const port = Number(args.port ?? 8278);
  const types = { ".html": "text/html; charset=utf-8", ".png": "image/png", ".json": "application/json" };
  createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/^\/+/, "") || "report.html";
    const file = path.resolve(outDir, rel);
    if (!file.startsWith(`${outDir}${path.sep}`) || !existsSync(file)) {
      res.writeHead(404).end("not found");
      return;
    }
    res.writeHead(200, { "Content-Type": types[path.extname(file)] ?? "application/octet-stream" });
    res.end(readFileSync(file));
  }).listen(port, "127.0.0.1", () => console.log(`http://127.0.0.1:${port}/report.html`));
}

if (command === "screen" || command === "part") await screenOrPart();
else if (command === "outline") await outline();
else if (command === "serve") serve();
else if (command === "previews") await previews();
else fail("command: screen | part | outline | previews | serve (see the header of run.mjs)");
