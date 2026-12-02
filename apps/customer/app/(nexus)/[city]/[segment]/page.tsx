import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CityLandingView } from "@/components/nexus/city-landing-view";
import { JsonLd } from "@/components/seo/json-ld";
import { arenas } from "@/lib/nexus-data";
import { SITE_URL, buildListingJsonLd, mumbaiSegmentConfigs } from "@/lib/seo-data";

type Props = {
  params: Promise<{ city: string; segment: string }>;
};

export function generateStaticParams() {
  return Object.values(mumbaiSegmentConfigs).map((segment) => ({
    city: segment.citySlug,
    segment: segment.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, segment } = await params;
  if (city.toLowerCase() !== "mumbai") return {};
  const config = mumbaiSegmentConfigs[segment.toLowerCase()];
  if (!config) return {};
  const canonicalPath = `/${config.citySlug}/${config.slug}`;

  return {
    title: config.title,
    description: config.description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      url: `${SITE_URL}${canonicalPath}`,
      title: config.title,
      description: config.description,
      images: [
        {
          url: "/nexus-arena-hero.webp",
          width: 1200,
          height: 675,
          alt: `${config.h1} on mygamingslot`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: config.title,
      description: config.description,
      images: ["/nexus-arena-hero.webp"],
    },
  };
}

export default async function CitySegmentPage({ params }: Props) {
  const { city, segment } = await params;
  if (city.toLowerCase() !== "mumbai") notFound();
  const config = mumbaiSegmentConfigs[segment.toLowerCase()];
  if (!config) notFound();

  const matchedArenas = arenas.filter(config.filter);
  const jsonLd = buildListingJsonLd(
    config.title,
    `${SITE_URL}/${config.citySlug}/${config.slug}`,
    matchedArenas,
    [
      { name: "Home", item: `${SITE_URL}/` },
      { name: "Mumbai gaming cafes", item: `${SITE_URL}/mumbai` },
      { name: config.label, item: `${SITE_URL}/${config.citySlug}/${config.slug}` },
    ],
  );

  return (
    <>
      <JsonLd data={jsonLd} />
      <CityLandingView
        cityName="Mumbai"
        eyebrow={`Mumbai · ${config.label}`}
        title={config.h1}
        intro={config.intro}
        matchedArenas={matchedArenas}
        activeSegmentSlug={config.slug}
        active
      />
    </>
  );
}
