import { transformAsync, type PluginItem } from "@babel/core";
import { getReactCompilerLoader } from "next/dist/build/get-babel-loader-config";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { defineConfig } from "vitest/config";
import path from "path";
import nextConfig from "./next.config";

const SRC = path.resolve(__dirname, "./src") + path.sep;

// The app's own setting, with the options that Next.js gives the React Compiler in a production build.
const { reactCompiler: setting } = nextConfig(PHASE_PRODUCTION_BUILD);
const loader = getReactCompilerLoader(setting, __dirname, false, undefined, false);
const { reactCompilerPlugins } = loader?.options as { reactCompilerPlugins: PluginItem[] };

/**
 * The unit tests run the app's own files as the React Compiler compiles them for the app; the tests
 * themselves stay as written (Phase 64, Task 306). `src/lib/dev/compiled-probe.test.tsx` fails without it.
 */
const reactCompiler = {
  name: "react-compiler",
  enforce: "pre" as const,
  async transform(code: string, id: string) {
    const file = id.split("?")[0];
    if (!file.startsWith(SRC) || !/\.tsx?$/.test(file) || /\.test\.tsx?$/.test(file)) return;
    const result = await transformAsync(code, {
      babelrc: false,
      configFile: false,
      filename: file,
      sourceMaps: true,
      parserOpts: { plugins: file.endsWith("x") ? ["typescript", "jsx"] : ["typescript"] },
      plugins: reactCompilerPlugins,
    });
    if (typeof result?.code !== "string") throw new Error(`The React Compiler gave no code for ${file}`);
    return { code: result.code, map: result.map };
  },
};

export default defineConfig({
  plugins: [reactCompiler],
  test: {
    environment: "jsdom",
    include: [
      "src/**/*.test.{ts,tsx}",
      "supabase/functions/_shared/**/*.test.ts",
      "scripts/backup-restore-check/**/*.test.ts",
      "scripts/backup-ops/**/*.test.ts",
      "scripts/backup-measure/**/*.test.ts",
      "scripts/dev-fixtures/**/*.test.ts",
      "scripts/visual-compare/**/*.test.ts",
      "scripts/local-db/**/*.test.ts",
    ],
    passWithNoTests: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@edge-shared": path.resolve(__dirname, "./supabase/functions/_shared"),
    },
  },
});
