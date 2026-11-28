import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  transpilePackages: ["@nexus/ui", "@nexus/experience", "@nexus/design-tokens"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    const studioOrigin = (process.env.NEXUS_STUDIO_ORIGIN ?? "http://127.0.0.1:3001").replace(/\/+$/, "");
    return [
      { source: "/studio", destination: `${studioOrigin}/studio` },
      { source: "/studio/:path*", destination: `${studioOrigin}/studio/:path*` },
    ];
  },
};

export default nextConfig;
