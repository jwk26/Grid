import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// The hook boundary (CLAUDE.md Architecture Rule 2, PLANNING_STANDARD §6 "Hook API boundary"): only hooks
// and the modules that own the store reach it. `connection`, `write-errors` and `write-failure` hold no
// data and stay allowed. Matched by the end of the path, so a relative one counts too.
const STORE_MODULES = "(^|/)db/(datastore|supabase-store|supabase-calls|snapshot-store|supabase-client)(\\.[jt]s)?$";
const HOOK_BOUNDARY =
  "Hook API boundary (CLAUDE.md Architecture Rule 2): only types may come from here. Read and write through a hook in src/hooks.";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Every folder but the hooks, so that a new one is under the rule from its first file.
    files: ["src/**/*.{js,jsx,mjs,mts,ts,tsx}"],
    ignores: ["src/hooks/**", "**/*.test.{ts,tsx}", "src/lib/db/**", "src/lib/auth/session.ts", "src/lib/dev/state-switch.ts"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        { patterns: [{ regex: STORE_MODULES, allowTypeImports: true, message: HOOK_BOUNDARY }] },
      ],
      "no-restricted-syntax": [
        "error",
        ...["source.value", "source.quasis.0.value.raw"].map((path) => ({
          selector: `ImportExpression[${path}=/${STORE_MODULES.replaceAll("/", "\\u002F")}/]`,
          message: HOOK_BOUNDARY,
        })),
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Deno code, checked by `pnpm check:edge`.
    "supabase/functions/backup/**",
    "scripts/backup-measure/measure-fn/**",
  ]),
]);

export default eslintConfig;
