// `pnpm db:screen`: makes this worktree use the second local Supabase, and starts it when it is not up.
// For every worktree of the app lane, once, before anything else uses the database (CLAUDE.md, Local
// Supabase); never in the integration worktree, whose `.env.local` every new worktree gets. Changes the git-ignored `.env.local` only (target.ts says which lines);
// prints no value. Back to the first stack, for example for local OAuth: copy `.env.local` again from
// a worktree that uses the first. A dev server that runs already has to be started again.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { describeTarget, localTarget, toScreenEnv } from "./target.ts";

const FILE = ".env.local";
if (execFileSync("git", ["branch", "--show-current"], { encoding: "utf8" }).trim() === "main") {
  console.error("db:screen: not on main: new worktrees copy this folder's .env.local, the DB lane's too");
  process.exit(1);
}
if (!existsSync(FILE)) {
  console.error(`db:screen: no ${FILE} here; copy it from the integration worktree first`);
  process.exit(1);
}
const before = readFileSync(FILE, "utf8");
const after = toScreenEnv(before);
if (after !== before) writeFileSync(FILE, after);
loadEnvFile(FILE);
console.log(`db:screen: this worktree uses the ${describeTarget(localTarget(process.env, readFileSync("supabase/config.toml", "utf8")))}`);

// The CLI's own output holds the local keys, so only its end is told.
const start = spawnSync("pnpm", ["exec", "supabase", "start"], { stdio: ["ignore", "ignore", "pipe"], encoding: "utf8" });
if (start.status !== 0) {
  console.error(start.stderr.trim().split("\n").slice(-5).join("\n"));
  process.exit(start.status ?? 1);
}
console.log("db:screen: it is up, with the schema and data of its last reset. `pnpm db:reset`, under its hold file, gives it this branch's.");
console.log(`db:screen: the seeds of scripts/dev-fixtures/ need supabaseUrl: "${process.env.NEXT_PUBLIC_SUPABASE_URL}" here; without it they write into the first`);
