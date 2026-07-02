/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Standalone output makes the Docker image self-contained (server.js + traced
  // deps). Opt-in via env so plain `next start` keeps working outside Docker.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  // better-sqlite3 is a native module and pg is loaded conditionally at
  // runtime; keep both external to the server bundle.
  webpack: (config) => {
    config.externals = config.externals || [];
    config.externals.push({ 'better-sqlite3': 'commonjs better-sqlite3', pg: 'commonjs pg' });
    return config;
  },
};
module.exports = nextConfig;
