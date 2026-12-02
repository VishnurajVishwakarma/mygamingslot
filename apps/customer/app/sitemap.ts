import type { MetadataRoute } from "next";
import { arenas } from "@/lib/nexus-data";
import { SITE_URL, mumbaiSegmentConfigs } from "@/lib/seo-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-03T00:00:00.000Z");

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/explore`,
      lastModified,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/bookings`,
      lastModified,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/mumbai`,
      lastModified,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/refund-policy`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/grievance`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/partner-terms`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/delete-account`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  const segmentRoutes: MetadataRoute.Sitemap = Object.values(mumbaiSegmentConfigs).map((segment) => ({
    url: `${SITE_URL}/${segment.citySlug}/${segment.slug}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const arenaRoutes: MetadataRoute.Sitemap = arenas.map((arena) => ({
    url: `${SITE_URL}/arenas/${arena.slug}`,
    lastModified,
    changeFrequency: "daily",
    priority: 0.85,
  }));

  return [...staticRoutes, ...segmentRoutes, ...arenaRoutes];
}
