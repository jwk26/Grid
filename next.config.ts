import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // CLAUDE.md is the only agent instruction file: Next.js writes no AGENTS.md
  // (user, 2026-12-13, Phase 55 Task 268).
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
