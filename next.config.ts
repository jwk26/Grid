import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // CLAUDE.md is the only agent instruction file: Next.js writes no AGENTS.md
  // (user, 2026-12-13, Phase 55 Task 268).
  agentRules: false,
  // No idle development indicator: at its default bottom-left place it covered the
  // sidebar's last button, and errors and Insights still show without it
  // (user, 2026-12-19, Phase 57 Task 278 mi-3).
  devIndicators: false,
  // Development-only routes are `page.dev.tsx` files: `next dev` reads the `dev.tsx` extension and a
  // production build does not, so those routes do not exist there (the parts catalog, Task 279).
  pageExtensions:
    process.env.NODE_ENV === "development" ? ["dev.tsx", "tsx", "ts", "jsx", "js"] : ["tsx", "ts", "jsx", "js"],
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
