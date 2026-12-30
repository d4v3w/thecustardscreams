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
  // The media list is public data that other sites may read. No other path.
  headers: async () => [
    {
      source: "/media.json",
      headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
    },
  ],
};

export default config;
