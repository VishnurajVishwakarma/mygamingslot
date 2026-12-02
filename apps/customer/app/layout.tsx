import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { ExperienceProvider } from "@nexus/experience/components/experience/experience-provider";
import { Footer } from "@/components/legal/Footer";
import { CookieStorageNotice } from "@/components/legal/CookieStorageNotice";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0D1418",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.mygamingslot.com"),
  title: {
    default: "Book Gaming Cafes in Mumbai – PC, PS5 & VR Slots from ₹150/hr | mygamingslot",
    template: "%s | mygamingslot",
  },
  description:
    "Compare and book top gaming cafes in Mumbai. Reserve 240Hz RTX PCs, PS5 lounges & VR arenas near you with live availability and instant UPI confirmation.",
  applicationName: "mygamingslot",
  keywords: [
    "gaming cafes in Mumbai",
    "gaming cafe near me",
    "PC gaming cafe Mumbai",
    "PS5 gaming lounge Mumbai",
    "VR gaming arena Mumbai",
    "book gaming slot online",
    "mygamingslot",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://www.mygamingslot.com/",
    siteName: "mygamingslot",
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
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={[
        spaceGrotesk.variable,
        plusJakartaSans.variable,
        jetbrainsMono.variable,
        "h-full antialiased",
      ].join(" ")}
    >
      <body className="min-h-full flex flex-col">
        <ExperienceProvider>
          <div className="flex-1">{children}</div>
          <Footer />
          <CookieStorageNotice />
        </ExperienceProvider>
      </body>
    </html>
  );
}
