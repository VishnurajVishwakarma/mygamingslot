import type { Metadata } from "next";
import { BookingsPage } from "@/components/nexus/bookings-page";
import { SITE_URL } from "@/lib/seo-data";

export const metadata: Metadata = {
  title: "Book a Gaming Slot – Pick Date, Showtime & Stations",
  description:
    "Reserve your PC, PS5, or VR gaming cafe slot in Mumbai. Pick your date, tappable showtime, and adjacent squad stations with instant UPI confirmation.",
  alternates: {
    canonical: "/bookings",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/bookings`,
    title: "Book a Gaming Slot – Pick Date, Showtime & Stations | mygamingslot",
    description:
      "Reserve your PC, PS5, or VR gaming cafe slot in Mumbai. Pick your date, tappable showtime, and adjacent squad stations with instant UPI confirmation.",
    images: [
      {
        url: "/nexus-arena-hero.webp",
        width: 1200,
        height: 675,
        alt: "Book a gaming cafe slot on mygamingslot",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Book a Gaming Slot – Pick Date, Showtime & Stations | mygamingslot",
    description:
      "Reserve your PC, PS5, or VR gaming cafe slot in Mumbai. Pick your date, tappable showtime, and adjacent squad stations with instant UPI confirmation.",
    images: ["/nexus-arena-hero.webp"],
  },
};

export default function Page() {
  return <BookingsPage />;
}
