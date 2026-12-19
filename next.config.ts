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
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
