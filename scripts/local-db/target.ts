// The two local Supabase stacks of one machine (CLAUDE.md, Local Supabase). The Supabase CLI reads
// SUPABASE_<SECTION>_<KEY> over config.toml, so a worktree belongs to the second stack when its
// `.env.local` has the lines below, and to the first when it has none of them.
// Pure parts only; screen.mjs (`pnpm db:screen`) and reset.mjs (`pnpm db:reset`) run them.

export const SCREEN_PROJECT = "screen-grid";

/** Lines every worktree of the second stack has: its own name and ports, and only the containers the app and the suites need. */
const SCREEN_LINES: Record<string, string> = {
  SUPABASE_PROJECT_ID: SCREEN_PROJECT,
  SUPABASE_API_PORT: "54421",
  SUPABASE_DB_PORT: "54422",
  SUPABASE_DB_SHADOW_PORT: "54420",
  SUPABASE_STUDIO_ENABLED: "false",
  SUPABASE_ANALYTICS_ENABLED: "false",
  SUPABASE_REALTIME_ENABLED: "false",
  SUPABASE_LOCAL_SMTP_ENABLED: "false",
  SUPABASE_EDGE_RUNTIME_ENABLED: "false", // `pnpm test:db` serves the backup function itself
};

/** Values that hold an address of the first stack; the last one is the stub the function tests listen on. */
const MOVED_PORTS: Record<string, [string, string]> = {
  NEXT_PUBLIC_SUPABASE_URL: ["54321", "54421"],
  BACKUP_S3_ENDPOINT: ["54321", "54421"],
  BACKUP_FUNCTION_URL: ["54321", "54421"],
  HEALTHCHECKS_DAILY_PING_URL: ["54390", "54490"],
};

const HEADING = "# The second local Supabase, for an app-lane phase (written by `pnpm db:screen`)";

/** The text of a `.env.local` that points at the second stack. The same text again when it does already. */
export function toScreenEnv(text: string): string {
  const own = new Set(Object.keys(SCREEN_LINES));
  const kept = text
    .split("\n")
    .filter((line) => line !== HEADING && !own.has(/^([A-Z0-9_]+)=/.exec(line)?.[1] ?? ""))
    .map((line) => {
      const key = /^([A-Z0-9_]+)=/.exec(line)?.[1] ?? "";
      const ports = MOVED_PORTS[key];
      return ports ? line.replace(`:${ports[0]}`, `:${ports[1]}`) : line;
    });
  while (kept.at(-1) === "") kept.pop();
  const lines = Object.entries(SCREEN_LINES).map(([key, value]) => `${key}=${value}`);
  return [...kept, "", HEADING, ...lines, ""].join("\n");
}

export type LocalTarget = { name: string; dbPort: string };

/** The stack the CLI works on, by its own order: the environment (with `.env.local` loaded), then config.toml. */
export function localTarget(env: Record<string, string | undefined>, configToml: string): LocalTarget {
  const name = env.SUPABASE_PROJECT_ID || /^project_id\s*=\s*"([^"]+)"/m.exec(configToml)?.[1];
  const db = /^\[db\]\s*\n((?:(?!\[).*\n?)*)/m.exec(configToml)?.[1] ?? "";
  const dbPort = env.SUPABASE_DB_PORT || /^port\s*=\s*(\d+)/m.exec(db)?.[1];
  if (!name || !dbPort) throw new Error("no project_id or [db] port in supabase/config.toml");
  return { name, dbPort };
}

/**
 * Why the app of this worktree and the CLI are not on the same stack, or null: a `.env.local` copied in
 * part has the second's name while the app still opens the first.
 */
export function appElsewhere(env: Record<string, string | undefined>, apiUrl: string | undefined): string | null {
  const app = env.NEXT_PUBLIC_SUPABASE_URL;
  if (!app || !URL.canParse(app) || !["127.0.0.1", "localhost"].includes(new URL(app).hostname)) return null;
  const [appPort, apiPort] = [new URL(app).port, apiUrl ? new URL(apiUrl).port : "none"];
  return appPort === apiPort ? null : `the app of this worktree uses port ${appPort} and the Supabase CLI port ${apiPort}`;
}

/** The arguments of `supabase db reset` that are let through: `--version <timestamp>`, for a migration applied alone after it. */
export function resetArgs(argv: string[]): string[] | null {
  if (argv.length === 0) return [];
  return argv.length === 2 && argv[0] === "--version" && /^\d{14}$/.test(argv[1]) ? argv : null;
}

/** One line for the person who is about to lose what the database holds. */
export function describeTarget({ name, dbPort }: LocalTarget): string {
  const which = { grid: "the first", [SCREEN_PROJECT]: "the second, for the screens" }[name] ?? "neither of the two";
  return `local database "${name}" (${which}), 127.0.0.1:${dbPort}`;
}
