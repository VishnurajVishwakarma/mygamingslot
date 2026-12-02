import { arenas, getArenaAltText, getArenaDeepDive, type Arena, type ArenaDeepDive } from "@/lib/nexus-data";

export const SITE_URL = "https://www.mygamingslot.com";
export const SITE_NAME = "mygamingslot";

export type CitySeoConfig = {
  slug: string;
  name: string;
  active: boolean;
  title: string;
  description: string;
  h1: string;
  intro: string;
};

export const cityConfigs: Record<string, CitySeoConfig> = {
  mumbai: {
    slug: "mumbai",
    name: "Mumbai",
    active: true,
    title: "Gaming Cafes in Mumbai – Compare Verified PC, PS5 & VR Arenas",
    description:
      "Compare and book top gaming cafes in Mumbai. Reserve 240Hz RTX PCs, PS5 lounges & VR arenas in Bandra West, Andheri East, Powai, and Lower Parel with instant UPI confirmation.",
    h1: "Gaming cafes in Mumbai",
    intro:
      "Compare verified gaming cafes in Mumbai by GPU specs, hourly rates from ₹150/hr, live station availability, and neighbourhood. Reserve solo or squad seats with instant UPI confirmation and free cancellation up to 2 hours before.",
  },
  pune: {
    slug: "pune",
    name: "Pune",
    active: false,
    title: "Gaming Cafes in Pune – Launching Soon",
    description:
      "mygamingslot is onboarding partner PC, PS5, and VR gaming cafes in Pune. Explore active Mumbai gaming cafes today.",
    h1: "Gaming cafes in Pune",
    intro:
      "Partner gaming cafes in Pune are currently being verified for live station availability and instant UPI booking.",
  },
  bengaluru: {
    slug: "bengaluru",
    name: "Bengaluru",
    active: false,
    title: "Gaming Cafes in Bengaluru – Launching Soon",
    description:
      "mygamingslot is onboarding partner PC, PS5, and VR gaming cafes in Bengaluru. Explore active Mumbai gaming cafes today.",
    h1: "Gaming cafes in Bengaluru",
    intro:
      "Partner gaming cafes in Bengaluru are currently being verified for live station availability and instant UPI booking.",
  },
  delhi: {
    slug: "delhi",
    name: "Delhi",
    active: false,
    title: "Gaming Cafes in Delhi – Launching Soon",
    description:
      "mygamingslot is onboarding partner PC, PS5, and VR gaming cafes in Delhi. Explore active Mumbai gaming cafes today.",
    h1: "Gaming cafes in Delhi",
    intro:
      "Partner gaming cafes in Delhi are currently being verified for live station availability and instant UPI booking.",
  },
};

export type SegmentSeoConfig = {
  slug: string;
  citySlug: string;
  label: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  filter: (arena: Arena) => boolean;
};

export const mumbaiSegmentConfigs: Record<string, SegmentSeoConfig> = {
  "bandra-west": {
    slug: "bandra-west",
    citySlug: "mumbai",
    label: "Bandra West",
    title: "Gaming Cafes in Bandra West, Mumbai – 240Hz RTX PCs & Slots",
    description:
      "Book gaming cafes in Bandra West, Mumbai. Reserve 240Hz RTX 4080 Super PC stations at Vertex Gaming Hub on Linking Road with live availability and instant UPI confirmation.",
    h1: "Gaming cafes in Bandra West, Mumbai",
    intro:
      "Reserve high-refresh RTX PC gaming cafes in Bandra West, Mumbai. Check real-time seat availability near Linking Road and lock your session with upfront hourly pricing.",
    filter: (arena) => arena.city === "Mumbai" && arena.areaSlug === "bandra-west",
  },
  "pc-gaming": {
    slug: "pc-gaming",
    citySlug: "mumbai",
    label: "PC Gaming",
    title: "PC Gaming Cafes in Mumbai – 240Hz & 360Hz RTX Rigs from ₹160/hr",
    description:
      "Compare and book the best PC gaming cafes in Mumbai. Reserve 240Hz and 360Hz RTX PCs for Valorant, Call of Duty, and Fortnite with instant UPI confirmation.",
    h1: "PC gaming cafes in Mumbai",
    intro:
      "Browse competitive PC gaming cafes across Mumbai equipped with RTX 4070 Ti, 4080 Super, and 4090 rigs, 240Hz–360Hz displays, and symmetrical fiber ping.",
    filter: (arena) => arena.city === "Mumbai" && arena.platforms.includes("PC"),
  },
  ps5: {
    slug: "ps5",
    citySlug: "mumbai",
    label: "PS5 & Console",
    title: "PS5 Gaming Cafes & Console Lounges in Mumbai from ₹150/hr",
    description:
      "Book private PS5 gaming cafes and 4K 120Hz OLED console lounges in Mumbai. Play EA SPORTS FC 26 and Gran Turismo 7 in Powai and Juhu with instant UPI confirmation.",
    h1: "PS5 gaming cafes in Mumbai",
    intro:
      "Reserve private PS5 console booths and 4K 120Hz OLED couch co-op gaming cafes in Mumbai starting at ₹150/hr.",
    filter: (arena) => arena.city === "Mumbai" && arena.platforms.includes("PS5"),
  },
  vr: {
    slug: "vr",
    citySlug: "mumbai",
    label: "VR Arenas",
    title: "VR Gaming Cafes & Arenas in Mumbai – Wireless Room-Scale VR",
    description:
      "Reserve room-scale VR gaming cafes in Mumbai. Play Beat Saber and SUPERHOT VR on wireless Quest 3 and PCVR rigs in Lower Parel with live bay availability.",
    h1: "VR gaming cafes in Mumbai",
    intro:
      "Step into padded 4m × 4m wireless room-scale VR gaming bays in Mumbai with RTX PCVR backends, sanitized headsets, and live spectator screens.",
    filter: (arena) => arena.city === "Mumbai" && arena.platforms.includes("VR"),
  },
};

export const homeFaqs = [
  {
    question: "How much do gaming cafes in Mumbai cost on mygamingslot?",
    answer:
      "Verified gaming cafes in Mumbai start from ₹150/hr for 4K 120Hz PS5 lounges and ₹160–₹220/hr for 240Hz–360Hz RTX PC gaming cafes, with off-peak discounts and 10% mygamingslot Plus savings.",
  },
  {
    question: "Can I book adjacent PCs or a PS5 booth for my squad?",
    answer:
      "Yes. Pick your game, date, and start time on mygamingslot to reserve up to 4 adjacent PC stations or a private couch co-op PS5 booth in one booking.",
  },
  {
    question: "How does payment and cancellation work?",
    answer:
      "Slots confirm instantly with UPI, cards, or wallet credits, and include free cancellation up to 2 hours before your session starts.",
  },
];

export function buildHomeJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
      description:
        "Book gaming cafes in Mumbai with live PC, PS5, and VR station availability and instant UPI confirmation.",
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/explore?search={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/icon.svg`,
      sameAs: ["https://www.mygamingslot.com"],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: homeFaqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ];
}

export function buildArenaJsonLd(arena: Arena, deepDive: ArenaDeepDive) {
  const imageUrl = arena.image.startsWith("http") ? arena.image : `${SITE_URL}${arena.image}`;
  const canonicalUrl = `${SITE_URL}/arenas/${arena.slug}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": ["LocalBusiness", "SportsActivityLocation"],
      name: arena.name,
      description: deepDive.tagline,
      url: canonicalUrl,
      image: [imageUrl],
      telephone: arena.phone,
      priceRange: `₹${arena.offPeakPrice}–₹${arena.peakPrice}/hr`,
      address: {
        "@type": "PostalAddress",
        streetAddress: deepDive.address,
        addressLocality: arena.city,
        addressRegion: "MH",
        postalCode: deepDive.postalCode,
        addressCountry: "IN",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: arena.geo.latitude,
        longitude: arena.geo.longitude,
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          opens: "12:00",
          closes: "23:59",
        },
      ],
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: arena.rating,
        reviewCount: deepDive.reviews.length,
        bestRating: 5,
        worstRating: 1,
      },
      potentialAction: {
        "@type": "ReserveAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${SITE_URL}/bookings?arena=${arena.id}`,
          inLanguage: "en-IN",
          actionPlatform: [
            "http://schema.org/DesktopWebPlatform",
            "http://schema.org/MobileWebPlatform",
          ],
        },
        result: {
          "@type": "Reservation",
          name: `Book a gaming slot at ${arena.name}`,
        },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${SITE_URL}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: `${arena.city} gaming cafes`,
          item: `${SITE_URL}/${arena.city.toLowerCase()}`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: arena.name,
          item: canonicalUrl,
        },
      ],
    },
  ];
}

export function buildListingJsonLd(title: string, url: string, listedArenas: Arena[], breadcrumbs: { name: string; item: string }[]) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: title,
      url,
      numberOfItems: listedArenas.length,
      itemListElement: listedArenas.map((arena, index) => {
        const deepDive = getArenaDeepDive(arena);
        return {
          "@type": "ListItem",
          position: index + 1,
          url: `${SITE_URL}/arenas/${arena.slug}`,
          name: arena.name,
          item: {
            "@type": "LocalBusiness",
            name: arena.name,
            address: deepDive.address,
            priceRange: `From ₹${arena.price}/hr`,
            image: arena.image.startsWith("http") ? arena.image : `${SITE_URL}${arena.image}`,
            description: getArenaAltText(arena),
          },
        };
      }),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((crumb, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: crumb.name,
        item: crumb.item,
      })),
    },
  ];
}

export function getAllArenaSlugs() {
  return arenas.map((arena) => arena.slug);
}
