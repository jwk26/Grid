// `pnpm db:reset`: `supabase db reset` of this worktree's local database, which says in one line which
// one that is before it deletes anything. `pnpm test:db` begins with it. It stops, with nothing deleted,
// when the name and the port do not belong to the same running database, or the app of this worktree is
// on the other one. `pnpm db:reset --version <timestamp>` stops at that migration, as the CLI's does.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { appElsewhere, describeTarget, localTarget, resetArgs } from "./target.ts";

function stop(message) {
  console.error(`db:reset: ${message}; nothing was deleted`);
  process.exit(1);
}
const run = (command, args) => {
  try {
    return execFileSync(command, args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return "";
  }
};

const args = resetArgs(process.argv.slice(2));
if (!args) stop("it takes nothing but --version <14 digits>");
if (existsSync(".env.local")) loadEnvFile(".env.local");
const target = localTarget(process.env, readFileSync("supabase/config.toml", "utf8"));

const published = run("docker", ["port", `supabase_db_${target.name}`, "5432/tcp"]);
if (!published) stop(`the ${describeTarget(target)} is not running (\`pnpm exec supabase start\`, or \`pnpm db:screen\` for the second)`);
const status = run("pnpm", ["exec", "supabase", "status", "-o", "env"]);
const ofCli = /^DB_URL="?[^"\n]*@127\.0\.0\.1:(\d+)\//m.exec(status)?.[1];
if (ofCli !== target.dbPort || !published.split("\n").some((line) => line.endsWith(`:${target.dbPort}`))) {
  const at = published.split("\n")[0].split(":").at(-1);
  stop(`this worktree names the ${describeTarget(target)}, but that database is on port ${at} and the Supabase CLI would use port ${ofCli ?? "none"}`);
}
const elsewhere = appElsewhere(process.env, /^API_URL="?([^"\n]+)/m.exec(status)?.[1]);
if (elsewhere) stop(`${elsewhere}, by .env.local`);

console.log(`db:reset: deleting and rebuilding the ${describeTarget(target)}${args.length ? `, up to ${args[1]}` : ""}`);
const reset = spawnSync("pnpm", ["exec", "supabase", "db", "reset", "--local", ...args], { stdio: "inherit" });
process.exit(reset.status ?? 1);
