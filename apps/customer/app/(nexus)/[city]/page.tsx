import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CityLandingView } from "@/components/nexus/city-landing-view";
import { JsonLd } from "@/components/seo/json-ld";
import { arenas } from "@/lib/nexus-data";
import { SITE_URL, buildListingJsonLd, cityConfigs } from "@/lib/seo-data";

type Props = {
  params: Promise<{ city: string }>;
};

export function generateStaticParams() {
  return Object.keys(cityConfigs).map((city) => ({ city }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const config = cityConfigs[city.toLowerCase()];
  if (!config) return {};
  const canonicalPath = `/${config.slug}`;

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
          alt: `Gaming cafes in ${config.name} on mygamingslot`,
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

export default async function CityPage({ params }: Props) {
  const { city } = await params;
  const config = cityConfigs[city.toLowerCase()];
  if (!config) notFound();

  const cityArenas = arenas.filter((arena) => arena.city.toLowerCase() === config.slug);
  const jsonLd = buildListingJsonLd(config.title, `${SITE_URL}/${config.slug}`, cityArenas, [
    { name: "Home", item: `${SITE_URL}/` },
    { name: `${config.name} gaming cafes`, item: `${SITE_URL}/${config.slug}` },
  ]);

  return (
    <>
      <JsonLd data={jsonLd} />
      <CityLandingView
        cityName={config.name}
        eyebrow={`${config.name} gaming cafes`}
        title={config.h1}
        intro={config.intro}
        matchedArenas={cityArenas}
        active={config.active}
      />
    </>
  );
}
