import type { NextConfig } from "next";

const studioOrigin = (process.env.NEXUS_STUDIO_ORIGIN ?? "http://127.0.0.1:3001").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  assetPrefix: studioOrigin,
  transpilePackages: ["@nexus/ui", "@nexus/experience", "@nexus/design-tokens"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
