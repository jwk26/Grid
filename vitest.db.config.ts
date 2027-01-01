import { defineConfig } from "vitest/config";
import { existsSync } from "fs";
import path from "path";

// Under the NODE_ENV=test that Vitest sets, `supabase functions serve` takes its project name without
// `.env.local`, so a suite on the second local stack would replace and remove the function container of the
// first. Loaded here, the lines reach the setup, the workers and every command they start.
const local = path.resolve(__dirname, ".env.local");
if (existsSync(local)) process.loadEnvFile(local);

export default defineConfig({
  test: {
    environment: "node",
    include: ["supabase/tests/**/*.db.test.ts"],
    globalSetup: ["supabase/tests/helpers/global-setup.ts"],
    fileParallelism: false,
    testTimeout: 20000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@edge-shared": path.resolve(__dirname, "./supabase/functions/_shared"),
    },
  },
});
