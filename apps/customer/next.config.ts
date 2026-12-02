import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  transpilePackages: ["@nexus/ui", "@nexus/experience", "@nexus/design-tokens"],
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "mygamingslot.com" }],
        destination: "https://www.mygamingslot.com/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [
          { type: "host", value: "www.mygamingslot.com" },
          { type: "header", key: "x-forwarded-proto", value: "http" },
        ],
        destination: "https://www.mygamingslot.com/:path*",
        permanent: true,
      },
    ];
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
