/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially useful
 * for Docker builds.
 */
import "./src/env.js";

/** @type {import("next").NextConfig} */
const config = {
  // Stop `next dev` writing AGENTS.md / CLAUDE.md into the repository
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
