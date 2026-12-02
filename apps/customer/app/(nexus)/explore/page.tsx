import type { Metadata } from "next";
import { ExplorePage } from "@/components/nexus/explore-page";
import { JsonLd } from "@/components/seo/json-ld";
import { arenas } from "@/lib/nexus-data";
import { SITE_URL, buildListingJsonLd } from "@/lib/seo-data";

export const metadata: Metadata = {
  title: "Explore Gaming Cafes in Mumbai – Compare PC, PS5 & VR Arenas",
  description:
    "Browse verified gaming cafes in Mumbai by platform (PC, PS5, VR), amenities, hourly rate from ₹150/hr, distance, and live station availability.",
  alternates: {
    canonical: "/explore",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/explore`,
    title: "Explore Gaming Cafes in Mumbai – Compare PC, PS5 & VR Arenas | mygamingslot",
    description:
      "Browse verified gaming cafes in Mumbai by platform (PC, PS5, VR), amenities, hourly rate from ₹150/hr, distance, and live station availability.",
    images: [
      {
        url: "/nexus-arena-hero.webp",
        width: 1200,
        height: 675,
        alt: "Explore gaming cafes in Mumbai on mygamingslot",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Explore Gaming Cafes in Mumbai – Compare PC, PS5 & VR Arenas | mygamingslot",
    description:
      "Browse verified gaming cafes in Mumbai by platform (PC, PS5, VR), amenities, hourly rate from ₹150/hr, distance, and live station availability.",
    images: ["/nexus-arena-hero.webp"],
  },
};

export default function Page() {
  const mumbaiArenas = arenas.filter((arena) => arena.city === "Mumbai");
  const jsonLd = buildListingJsonLd(
    "Explore gaming cafes in Mumbai",
    `${SITE_URL}/explore`,
    mumbaiArenas,
    [
      { name: "Home", item: `${SITE_URL}/` },
      { name: "Explore gaming cafes", item: `${SITE_URL}/explore` },
    ],
  );

  return (
    <>
      <JsonLd data={jsonLd} />
      <ExplorePage />
    </>
  );
}
