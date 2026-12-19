import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

// Development-only routes are `page.dev.tsx` files: the development server reads the `dev.tsx`
// extension and every other phase (build, production server) does not, so those routes do not
// exist outside `next dev` (the parts catalog, Task 279). Decided by Next's phase, not NODE_ENV.
export function pageExtensionsFor(phase: string): string[] {
  const base = ["tsx", "ts", "jsx", "js"];
  return phase === PHASE_DEVELOPMENT_SERVER ? ["dev.tsx", ...base] : base;
}

export default function nextConfig(phase: string): NextConfig {
  return {
    reactCompiler: true,
    // CLAUDE.md is the only agent instruction file: Next.js writes no AGENTS.md
    // (user, 2026-12-13, Phase 55 Task 268).
    agentRules: false,
    // No idle development indicator: at its default bottom-left place it covered the
    // sidebar's last button, and errors and Insights still show without it
    // (user, 2026-12-19, Phase 57 Task 278 mi-3).
    devIndicators: false,
    pageExtensions: pageExtensionsFor(phase),
    experimental: {
      agentUpgrade: false,
    },
  };
}
