import type { Metadata } from "next";
import { HomePage } from "@/components/nexus/home-page";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE_URL, buildHomeJsonLd } from "@/lib/seo-data";

export const metadata: Metadata = {
  title: {
    absolute: "Book Gaming Cafes in Mumbai – PC, PS5 & VR Slots from ₹150/hr | mygamingslot",
  },
  description:
    "Compare and book top gaming cafes in Mumbai. Reserve 240Hz RTX PCs, PS5 lounges & VR arenas near you with live availability and instant UPI confirmation.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/`,
    title: "Book Gaming Cafes in Mumbai – PC, PS5 & VR Slots from ₹150/hr | mygamingslot",
    description:
      "Compare and book top gaming cafes in Mumbai. Reserve 240Hz RTX PCs, PS5 lounges & VR arenas near you with live availability and instant UPI confirmation.",
    images: [
      {
        url: "/nexus-arena-hero.webp",
        width: 1200,
        height: 675,
        alt: "Vertex Gaming Hub 240Hz RTX PC gaming cafe in Bandra West, Mumbai",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Book Gaming Cafes in Mumbai – PC, PS5 & VR Slots from ₹150/hr | mygamingslot",
    description:
      "Compare and book top gaming cafes in Mumbai. Reserve 240Hz RTX PCs, PS5 lounges & VR arenas near you with live availability and instant UPI confirmation.",
    images: ["/nexus-arena-hero.webp"],
  },
};

export default function Page() {
  return (
    <>
      <JsonLd data={buildHomeJsonLd()} />
      <HomePage />
    </>
  );
}
