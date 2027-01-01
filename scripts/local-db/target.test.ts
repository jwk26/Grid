import { readFileSync } from "node:fs";
import path from "node:path";
import { parseEnv } from "node:util";
import { describe, expect, it } from "vitest";
import { appElsewhere, describeTarget, localTarget, resetArgs, toScreenEnv } from "./target.ts";

const CONFIG = readFileSync(path.resolve(__dirname, "../../supabase/config.toml"), "utf8");
const FIRST = [
  "NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=key",
  "",
  "# a comment with :54321 stays",
  "BACKUP_S3_ENDPOINT=http://host.docker.internal:54321/storage/v1/s3",
  "BACKUP_FUNCTION_URL=http://host.docker.internal:54321/functions/v1/backup",
  "HEALTHCHECKS_DAILY_PING_URL=http://host.docker.internal:54390/ping",
  "R2_DEV_SECRET_ACCESS_KEY=abc54321def",
  "",
].join("\n");

describe("toScreenEnv", () => {
  const second = toScreenEnv(FIRST);

  it("moves every address of the first stack and leaves the other lines as they are", () => {
    const env = parseEnv(second);
    expect(env.NEXT_PUBLIC_SUPABASE_URL).toBe("http://127.0.0.1:54421");
    expect(env.BACKUP_S3_ENDPOINT).toBe("http://host.docker.internal:54421/storage/v1/s3");
    expect(env.BACKUP_FUNCTION_URL).toBe("http://host.docker.internal:54421/functions/v1/backup");
    expect(env.HEALTHCHECKS_DAILY_PING_URL).toBe("http://host.docker.internal:54490/ping");
    expect(env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).toBe("key");
    expect(env.R2_DEV_SECRET_ACCESS_KEY).toBe("abc54321def");
    expect(second).toContain("# a comment with :54321 stays");
  });

  it("gives the same text when it is run again", () => {
    expect(toScreenEnv(second)).toBe(second);
  });

  it("replaces a line of its own that has another value", () => {
    expect(parseEnv(toScreenEnv(`SUPABASE_DB_PORT=1\n${FIRST}`)).SUPABASE_DB_PORT).toBe("54422");
    expect(toScreenEnv(`SUPABASE_DB_PORT=1\n${FIRST}`).match(/SUPABASE_DB_PORT=/g)).toHaveLength(1);
  });
});

describe("localTarget", () => {
  it("is the first stack, by the committed config.toml, for a worktree that says nothing", () => {
    const target = localTarget(parseEnv(FIRST), CONFIG);
    expect(target).toEqual({ name: "grid", dbPort: "54322" });
    expect(describeTarget(target)).toBe('local database "grid" (the first), 127.0.0.1:54322');
  });

  it("is the second stack once `.env.local` was changed", () => {
    const target = localTarget(parseEnv(toScreenEnv(FIRST)), CONFIG);
    expect(target).toEqual({ name: "screen-grid", dbPort: "54422" });
    expect(describeTarget(target)).toBe('local database "screen-grid" (the second, for the screens), 127.0.0.1:54422');
  });
});

describe("appElsewhere", () => {
  it("tells of a worktree whose app and CLI are on two stacks", () => {
    const halfCopied = { ...parseEnv(FIRST), SUPABASE_PROJECT_ID: "screen-grid" };
    expect(appElsewhere(halfCopied, "http://127.0.0.1:54421")).toBe(
      "the app of this worktree uses port 54321 and the Supabase CLI port 54421",
    );
    expect(appElsewhere(halfCopied, undefined)).toContain("the Supabase CLI port none");
  });

  it("says nothing of one stack, of no address and of one that is not local", () => {
    expect(appElsewhere(parseEnv(FIRST), "http://127.0.0.1:54321")).toBeNull();
    expect(appElsewhere(parseEnv(toScreenEnv(FIRST)), "http://127.0.0.1:54421")).toBeNull();
    expect(appElsewhere({}, "http://127.0.0.1:54321")).toBeNull();
    expect(appElsewhere({ NEXT_PUBLIC_SUPABASE_URL: "https://ref.supabase.co" }, "http://127.0.0.1:54321")).toBeNull();
  });
});

describe("resetArgs", () => {
  it("lets through nothing but a version", () => {
    expect(resetArgs([])).toEqual([]);
    expect(resetArgs(["--version", "20261058000000"])).toEqual(["--version", "20261058000000"]);
    for (const argv of [["--linked"], ["--db-url", "postgres://x"], ["--version"], ["--version", "1"], ["--version", "20261058000000", "--linked"]]) {
      expect(resetArgs(argv)).toBeNull();
    }
  });
});
