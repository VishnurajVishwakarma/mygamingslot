export type ArenaCategory = "PC Gaming" | "PS5" | "VR" | "Esports";
export type GamingPlatform = "PC" | "PS5" | "VR";

export type GamingGame = {
  id: string;
  title: string;
  genre: string;
  platform: GamingPlatform;
  image: string;
};

export type Arena = {
  id: string;
  name: string;
  city: string;
  neighborhood: string;
  mapUrl: string;
  phone: string;
  category: ArenaCategory;
  price: number;
  rating: number;
  reviews: number;
  distance: string;
  image: string;
  availability: string;
  supportedGameIds: string[];
  platforms: GamingPlatform[];
  featured?: boolean;
};

export const arenas: Arena[] = [
  {
    id: "vertex",
    name: "Vertex Gaming Hub",
    city: "Mumbai",
    neighborhood: "Bandra West, Mumbai",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Level+3+Link+Square+Mall+Linking+Road+Bandra+West+Mumbai",
    phone: "+912248901101",
    category: "PC Gaming",
    price: 180,
    rating: 4.9,
    reviews: 284,
    distance: "1.2 km away",
    image: "/nexus-arena-hero.jpg",
    availability: "6 stations free",
    supportedGameIds: ["valorant", "call-of-duty", "fortnite"],
    platforms: ["PC"],
    featured: true,
  },
  {
    id: "respawn",
    name: "Respawn Arena",
    city: "Mumbai",
    neighborhood: "Andheri East, Mumbai",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Pinnacle+Business+Park+Andheri+East+Mumbai",
    phone: "+912248901102",
    category: "Esports",
    price: 220,
    rating: 4.8,
    reviews: 192,
    distance: "3.4 km away",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1400&q=88",
    availability: "3 stations free",
    supportedGameIds: ["valorant", "call-of-duty", "fortnite"],
    platforms: ["PC"],
    featured: true,
  },
  {
    id: "pixel",
    name: "Pixel Playground",
    city: "Mumbai",
    neighborhood: "Powai, Mumbai",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Galleria+Arcade+Hiranandani+Gardens+Powai+Mumbai",
    phone: "+912248901103",
    category: "PS5",
    price: 150,
    rating: 4.7,
    reviews: 156,
    distance: "5.1 km away",
    image: "https://images.unsplash.com/photo-1603481546238-487240415921?auto=format&fit=crop&w=1400&q=88",
    availability: "8 stations free",
    supportedGameIds: ["fc26", "gran-turismo", "fortnite"],
    platforms: ["PS5"],
    featured: true,
  },
  {
    id: "neon",
    name: "Neon Rift VR",
    city: "Mumbai",
    neighborhood: "Lower Parel, Mumbai",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=High+Street+Phoenix+Annex+Lower+Parel+Mumbai",
    phone: "+912248901104",
    category: "VR",
    price: 300,
    rating: 4.9,
    reviews: 98,
    distance: "6.7 km away",
    image: "https://images.unsplash.com/photo-1593508512255-86ab42a8e620?auto=format&fit=crop&w=1400&q=88",
    availability: "2 stations free",
    supportedGameIds: ["beat-saber", "superhot-vr"],
    platforms: ["VR"],
    featured: true,
  },
  {
    id: "checkpoint",
    name: "Checkpoint Social",
    city: "Mumbai",
    neighborhood: "Juhu, Mumbai",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=10th+Rd+JVPD+Scheme+Juhu+Mumbai",
    phone: "+912248901105",
    category: "PS5",
    price: 170,
    rating: 4.6,
    reviews: 121,
    distance: "7.2 km away",
    image: "https://images.unsplash.com/photo-1598550476439-6847785fcea6?auto=format&fit=crop&w=1400&q=88",
    availability: "4 stations free",
    supportedGameIds: ["fc26", "gran-turismo", "fortnite"],
    platforms: ["PS5"],
  },
  {
    id: "frag",
    name: "Frag House",
    city: "Mumbai",
    neighborhood: "Kurla West, Mumbai",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Phoenix+Marketcity+Road+Kurla+West+Mumbai",
    phone: "+912248901106",
    category: "PC Gaming",
    price: 160,
    rating: 4.8,
    reviews: 87,
    distance: "8.6 km away",
    image: "https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=1400&q=88",
    availability: "5 stations free",
    supportedGameIds: ["valorant", "call-of-duty", "fortnite"],
    platforms: ["PC"],
  },
];

export const categories: {
  name: ArenaCategory;
  shortName: string;
  description: string;
  icon: "pc" | "ps" | "vr" | "esports";
}[] = [
  { name: "PC Gaming", shortName: "PC Gaming", description: "RTX-ready rigs", icon: "pc" },
  { name: "PS5", shortName: "PS5", description: "Console nights", icon: "ps" },
  { name: "VR", shortName: "VR", description: "Step inside", icon: "vr" },
  { name: "Esports", shortName: "Esports", description: "Play to win", icon: "esports" },
];

export const gameLibrary = [
  {
    id: "valorant",
    title: "Valorant",
    platform: "PC · Tactical shooter",
    spec: "240Hz · Low ping",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=720&q=82",
  },
  {
    id: "fc26",
    title: "EA SPORTS FC 26",
    platform: "PS5 · Sports",
    spec: "4K 120Hz · DualSense",
    image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=720&q=82",
  },
  {
    id: "call-of-duty",
    title: "Call of Duty",
    platform: "PC · Action",
    spec: "RTX 4080 · 240Hz",
    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=720&q=82",
  },
  {
    id: "gran-turismo",
    title: "Gran Turismo 7",
    platform: "PS5 · Racing",
    spec: "4K OLED · 120fps",
    image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=720&q=82",
  },
];

export const bookingGames: GamingGame[] = [
  {
    id: "valorant",
    title: "Valorant",
    genre: "Tactical shooter",
    platform: "PC",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=720&q=82",
  },
  {
    id: "fc26",
    title: "EA SPORTS FC 26",
    genre: "Football",
    platform: "PS5",
    image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=720&q=82",
  },
  {
    id: "call-of-duty",
    title: "Call of Duty",
    genre: "Action",
    platform: "PC",
    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=720&q=82",
  },
  {
    id: "gran-turismo",
    title: "Gran Turismo 7",
    genre: "Racing",
    platform: "PS5",
    image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=720&q=82",
  },
  {
    id: "beat-saber",
    title: "Beat Saber",
    genre: "Rhythm · VR",
    platform: "VR",
    image: "https://images.unsplash.com/photo-1593508512255-86ab42a8e620?auto=format&fit=crop&w=720&q=82",
  },
  {
    id: "fortnite",
    title: "Fortnite",
    genre: "Battle royale",
    platform: "PC",
    image: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=720&q=82",
  },
  {
    id: "superhot-vr",
    title: "SUPERHOT VR",
    genre: "Action · VR",
    platform: "VR",
    image: "https://images.unsplash.com/photo-1593508512255-86ab42a8e620?auto=format&fit=crop&w=720&q=82",
  },
];

export const formatINR = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export type ArenaPhoto = {
  src: string;
  caption: string;
  tag: string;
};

export type ArenaReview = {
  id: string;
  author: string;
  handle: string;
  rating: number;
  date: string;
  station: string;
  comment: string;
  helpfulCount: number;
  images?: string[];
};

export type ArenaDeepDive = {
  tagline: string;
  address: string;
  hours: string;
  specs: { label: string; value: string }[];
  amenities: string[];
  gallery: ArenaPhoto[];
  ratingBreakdown: { stars: number; percent: number }[];
  reviews: ArenaReview[];
};

const PHOTO = {
  esportsStage: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1400&q=88",
  pcDualScreen: "https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=1400&q=88",
  pcCustomRig: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1200&q=85",
  pcKeyboard: "https://images.unsplash.com/photo-1547394765-185e1e68f34e?auto=format&fit=crop&w=1200&q=85",
  pcSetupNeon: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=1200&q=85",
  arcadeFloor: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=85",
  ps5Lounge: "https://images.unsplash.com/photo-1603481546238-487240415921?auto=format&fit=crop&w=1400&q=88",
  consolePod: "https://images.unsplash.com/photo-1598550476439-6847785fcea6?auto=format&fit=crop&w=1400&q=88",
  controllerClose: "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=1200&q=85",
  couchCoop: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1200&q=85",
  vrPlayer: "https://images.unsplash.com/photo-1593508512255-86ab42a8e620?auto=format&fit=crop&w=1400&q=88",
  vrHeadset: "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?auto=format&fit=crop&w=1200&q=85",
  esportsSquad: "https://images.unsplash.com/photo-1560253023-3ec5d502959f?auto=format&fit=crop&w=1200&q=85",
};

export const arenaDetailsById: Record<string, ArenaDeepDive> = {
  vertex: {
    tagline: "Flagship 240Hz competitive PC floor built for 5-stack scrims, low-ping ranked grinds, and late-night LAN sessions.",
    address: "Level 3, Link Square Mall, Linking Rd, Bandra West, Mumbai",
    hours: "12:00 PM – 12:00 AM daily",
    specs: [
      { label: "GPU & CPU", value: "RTX 4080 Super · Ryzen 7 7800X3D" },
      { label: "Display", value: "27\" 240Hz IPS · 0.5ms" },
      { label: "Peripherals", value: "Wooting 60HE · Superlight 2" },
      { label: "Network", value: "1 Gbps Symmetrical Fiber (9ms ping)" },
    ],
    amenities: ["1 Gbps Fiber", "Acoustic Booths", "Cafe & Cold Brew", "Tournament LAN", "Gear Sanitized"],
    gallery: [
      { src: "/nexus-arena-hero.jpg", caption: "Main competitive PC floor with ambient petrol-violet lighting", tag: "Arena floor" },
      { src: PHOTO.pcCustomRig, caption: "Liquid-cooled RTX 4080 Super stations at Row A", tag: "Rig close-up" },
      { src: PHOTO.pcKeyboard, caption: "Rapid-trigger mechanical keyboards & custom desk mats", tag: "Peripherals" },
      { src: PHOTO.esportsSquad, caption: "5-stack bootcamp bay with sound-isolated glass", tag: "Squad bay" },
    ],
    ratingBreakdown: [
      { stars: 5, percent: 84 },
      { stars: 4, percent: 12 },
      { stars: 3, percent: 3 },
      { stars: 2, percent: 1 },
      { stars: 1, percent: 0 },
    ],
    reviews: [
      {
        id: "rev-v1",
        author: "Rohan Kapoor",
        handle: "@rohan_fps",
        rating: 5,
        date: "2 days ago",
        station: "PC-04 · Row A",
        comment: "Zero packet loss during our 3-hour Valorant Premier match. The 240Hz panels are calibrated cleanly and the Wooting keyboards feel brand new.",
        helpfulCount: 19,
        images: [PHOTO.pcCustomRig, PHOTO.pcKeyboard],
      },
      {
        id: "rev-v2",
        author: "Ananya Iyer",
        handle: "@ananya_gg",
        rating: 5,
        date: "1 week ago",
        station: "PC-01 & PC-02",
        comment: "Booked two adjacent rigs with a friend—staff already had Discord and our games pre-updated before we arrived. Cold brew at the counter is a bonus.",
        helpfulCount: 12,
        images: ["/nexus-arena-hero.jpg"],
      },
      {
        id: "rev-v3",
        author: "Kabir Malhotra",
        handle: "@kabir_m",
        rating: 4,
        date: "2 weeks ago",
        station: "PC-05",
        comment: "Chairs have solid lumbar support for long sessions. Gets lively around 8 PM on weekends, so booking Row A early is the move.",
        helpfulCount: 7,
      },
    ],
  },
  respawn: {
    tagline: "Tournament-grade esports stage & bootcamp arena featuring broadcast lighting, pro comms, and 360Hz FPS pods.",
    address: "2nd Floor, Pinnacle Business Park, Andheri East, Mumbai",
    hours: "12:00 PM – 12:00 AM daily",
    specs: [
      { label: "GPU & CPU", value: "RTX 4090 · Core i9-14900K" },
      { label: "Display", value: "25\" 360Hz ZOWIE Esports" },
      { label: "Audio", value: "HyperX Cloud III Wireless + DAC" },
      { label: "Network", value: "Dual-ISP Failover · 7ms Mumbai route" },
    ],
    amenities: ["360Hz Stage Pods", "Dual-ISP Fiber", "Private Scrim Room", "Locker Storage", "Energy Bar"],
    gallery: [
      { src: PHOTO.esportsStage, caption: "Main esports stage and arena seating", tag: "Stage view" },
      { src: PHOTO.esportsSquad, caption: "Team bootcamp row set up for 5v5 scrims", tag: "Bootcamp" },
      { src: PHOTO.pcSetupNeon, caption: "Individual 360Hz competitive pod", tag: "Pro pod" },
      { src: PHOTO.pcDualScreen, caption: "Streamer & creator dual-display station", tag: "Creator desk" },
    ],
    ratingBreakdown: [
      { stars: 5, percent: 79 },
      { stars: 4, percent: 15 },
      { stars: 3, percent: 4 },
      { stars: 2, percent: 2 },
      { stars: 1, percent: 0 },
    ],
    reviews: [
      {
        id: "rev-r1",
        author: "Devansh Nair",
        handle: "@dev_igl",
        rating: 5,
        date: "4 days ago",
        station: "PC-02 · Stage Row",
        comment: "360Hz monitors make a real difference if you play CS2 or Valorant. Comms stay crystal clear even with another squad playing next door.",
        helpfulCount: 24,
        images: [PHOTO.esportsStage, PHOTO.esportsSquad],
      },
      {
        id: "rev-r2",
        author: "Meera Joshi",
        handle: "@meeraj",
        rating: 5,
        date: "1 week ago",
        station: "PC-03",
        comment: "Cleanest peripherals in Andheri. They wipe down mice and headsets between every single booking.",
        helpfulCount: 11,
        images: [PHOTO.pcSetupNeon],
      },
      {
        id: "rev-r3",
        author: "Siddharth Rao",
        handle: "@sid_r",
        rating: 4,
        date: "3 weeks ago",
        station: "PC-01",
        comment: "Super snappy check-in with QR pass and zero thermal throttling during Call of Duty.",
        helpfulCount: 5,
      },
    ],
  },
  pixel: {
    tagline: "Plush PS5 console lounge with 4K 120Hz OLEDs, couch co-op booths, and DualSense Edge controllers.",
    address: "Ground Wing, Galleria Arcade, Hiranandani Gardens, Powai, Mumbai",
    hours: "12:00 PM – 12:00 AM daily",
    specs: [
      { label: "Console", value: "PS5 Slim & PS5 Pro Pods" },
      { label: "Display", value: "65\" LG OLED 4K 120Hz · VRR" },
      { label: "Controllers", value: "DualSense + DualSense Edge" },
      { label: "Seating", value: "4-Seater Acoustic Sofa Booths" },
    ],
    amenities: ["4K 120Hz OLED", "4-Player Couch Pods", "Snack Service", "Extra Controllers", "Parking Available"],
    gallery: [
      { src: PHOTO.ps5Lounge, caption: "Private PS5 console booths with warm ambient lighting", tag: "PS5 pods" },
      { src: PHOTO.controllerClose, caption: "Freshly charged DualSense controllers at every pod", tag: "Controllers" },
      { src: PHOTO.couchCoop, caption: "Co-op sofa seating for EA SPORTS FC 26 nights", tag: "Couch co-op" },
      { src: PHOTO.arcadeFloor, caption: "Lounge entrance & snack bar", tag: "Lounge" },
    ],
    ratingBreakdown: [
      { stars: 5, percent: 76 },
      { stars: 4, percent: 17 },
      { stars: 3, percent: 5 },
      { stars: 2, percent: 1 },
      { stars: 1, percent: 1 },
    ],
    reviews: [
      {
        id: "rev-p1",
        author: "Aryan Deshmukh",
        handle: "@aryan_fc",
        rating: 5,
        date: "3 days ago",
        station: "PS5 Pod 02",
        comment: "Brought 3 friends for an EA SPORTS FC 26 mini-tournament. The 65-inch OLED at 120Hz looks unreal and zero stick drift on any controller.",
        helpfulCount: 16,
        images: [PHOTO.ps5Lounge, PHOTO.controllerClose],
      },
      {
        id: "rev-p2",
        author: "Neha Kulkarni",
        handle: "@neha_plays",
        rating: 5,
        date: "9 days ago",
        station: "PS5 Pod 05",
        comment: "Way comfier than a typical gaming cafe—feels like a private cinema lounge with great sound isolation.",
        helpfulCount: 9,
        images: [PHOTO.couchCoop],
      },
      {
        id: "rev-p3",
        author: "Tanay Shah",
        handle: "@tanay_s",
        rating: 4,
        date: "3 weeks ago",
        station: "PS5 Pod 01",
        comment: "Gran Turismo 7 runs buttery smooth. Nachos and iced tea delivered right to the booth.",
        helpfulCount: 4,
      },
    ],
  },
  neon: {
    tagline: "Room-scale wireless VR arena with padded motion bays, haptic vests, and 4K-per-eye headsets.",
    address: "Unit 14, High Street Phoenix Annex, Lower Parel, Mumbai",
    hours: "12:00 PM – 12:00 AM daily",
    specs: [
      { label: "Headset", value: "Meta Quest 3 & Valve Index" },
      { label: "Play Space", value: "4m × 4m Padded Room-Scale Bay" },
      { label: "PCVR Backend", value: "RTX 4080 Wireless Wi-Fi 6E" },
      { label: "Extras", value: "bHaptics TactSuit & Hygiene Masks" },
    ],
    amenities: ["Room-Scale Bays", "Disposable Face Masks", "Live Spectator TV", "On-Floor Coach", "AC Cooled"],
    gallery: [
      { src: PHOTO.vrPlayer, caption: "Wireless room-scale VR bay with live spectator display", tag: "VR bay" },
      { src: PHOTO.vrHeadset, caption: "Sanitized high-res VR headsets with elite straps", tag: "Headsets" },
      { src: PHOTO.arcadeFloor, caption: "Neon-lit waiting lounge for squads", tag: "Arena floor" },
      { src: PHOTO.pcSetupNeon, caption: "Dedicated RTX 4080 PCVR backend racks", tag: "PCVR rigs" },
    ],
    ratingBreakdown: [
      { stars: 5, percent: 86 },
      { stars: 4, percent: 11 },
      { stars: 3, percent: 2 },
      { stars: 2, percent: 1 },
      { stars: 1, percent: 0 },
    ],
    reviews: [
      {
        id: "rev-n1",
        author: "Zoya Merchant",
        handle: "@zoya_vr",
        rating: 5,
        date: "5 days ago",
        station: "VR Bay 01",
        comment: "First time trying Beat Saber and SUPERHOT VR in a full 4m×4m padded space—no cables tugging at you and the floor host gets you started in 2 minutes.",
        helpfulCount: 21,
        images: [PHOTO.vrPlayer, PHOTO.vrHeadset],
      },
      {
        id: "rev-n2",
        author: "Vikram Sethi",
        handle: "@vikram_s",
        rating: 5,
        date: "2 weeks ago",
        station: "VR Bay 02",
        comment: "Booked both VR bays back-to-back for a birthday outing. Super hygienic face covers and spectator screen lets everyone watch.",
        helpfulCount: 8,
      },
    ],
  },
  checkpoint: {
    tagline: "Social console & racing hangout in Juhu with PS5 booths, direct-drive sim rigs, and midnight snacks.",
    address: "10th Rd, JVPD Scheme, Juhu, Mumbai",
    hours: "12:00 PM – 12:00 AM daily",
    specs: [
      { label: "Console", value: "PS5 + Fanatec DD Sim Wheels" },
      { label: "Display", value: "55\" 4K 120Hz HDR Panels" },
      { label: "Controllers", value: "DualSense Wireless (Up to 4)" },
      { label: "Audio", value: "Pulse 3D & Soundbar Switch" },
    ],
    amenities: ["Racing Sim Rig", "4-Player Co-op", "Late-Night Kitchen", "Valet Parking", "Loyalty Rewards"],
    gallery: [
      { src: PHOTO.consolePod, caption: "Cozy console pod built for squad nights", tag: "Console pod" },
      { src: PHOTO.couchCoop, caption: "Relaxed sofa seating with dual-controller docks", tag: "Squad lounge" },
      { src: PHOTO.controllerClose, caption: "Haptic DualSense controllers maintained weekly", tag: "Controllers" },
      { src: PHOTO.ps5Lounge, caption: "Private midnight PS5 bay", tag: "Private bay" },
    ],
    ratingBreakdown: [
      { stars: 5, percent: 72 },
      { stars: 4, percent: 19 },
      { stars: 3, percent: 6 },
      { stars: 2, percent: 2 },
      { stars: 1, percent: 1 },
    ],
    reviews: [
      {
        id: "rev-c1",
        author: "Karan Verma",
        handle: "@karan_gt",
        rating: 5,
        date: "6 days ago",
        station: "PS5 Pod 03",
        comment: "Gran Turismo 7 on their wheel setup is addictive. Chill Juhu vibe and super responsive staff.",
        helpfulCount: 14,
        images: [PHOTO.consolePod, PHOTO.couchCoop],
      },
      {
        id: "rev-c2",
        author: "Ishita Bose",
        handle: "@ishita_b",
        rating: 4,
        date: "2 weeks ago",
        station: "PS5 Pod 01",
        comment: "Great spot for casual Friday Fortnite & FC 26 sessions. Lighting is easy on the eyes.",
        helpfulCount: 6,
      },
    ],
  },
  frag: {
    tagline: "High-refresh PC gaming house built for crisp aim, quiet thermals, and budget-friendly hourly packs.",
    address: "Phoenix Marketcity Road, Kurla West, Mumbai",
    hours: "12:00 PM – 12:00 AM daily",
    specs: [
      { label: "GPU & CPU", value: "RTX 4070 Ti · Ryzen 7 7700X" },
      { label: "Display", value: "27\" 240Hz QHD Fast IPS" },
      { label: "Peripherals", value: "Razer Viper V3 · Huntsman Mini" },
      { label: "Network", value: "1 Gbps Dedicated Leased Line" },
    ],
    amenities: ["240Hz QHD", "Low-Ping Fiber", "Student Packs", "Cold Drinks", "Gear Locker"],
    gallery: [
      { src: PHOTO.pcDualScreen, caption: "Clean dual-screen and single-240Hz PC desks", tag: "PC floor" },
      { src: PHOTO.pcCustomRig, caption: "Cool, whisper-quiet custom PC towers", tag: "Hardware" },
      { src: PHOTO.pcKeyboard, caption: "Optical-switch keyboards & XXL speed pads", tag: "Peripherals" },
      { src: PHOTO.pcSetupNeon, caption: "Corner ranked bay with extra desk depth", tag: "Ranked bay" },
    ],
    ratingBreakdown: [
      { stars: 5, percent: 81 },
      { stars: 4, percent: 14 },
      { stars: 3, percent: 4 },
      { stars: 2, percent: 1 },
      { stars: 1, percent: 0 },
    ],
    reviews: [
      {
        id: "rev-f1",
        author: "Pranav Kulkarni",
        handle: "@pranav_val",
        rating: 5,
        date: "3 days ago",
        station: "PC-03",
        comment: "Best value 240Hz setup in central Mumbai. Steady 400+ FPS in Valorant and plenty of mouse space.",
        helpfulCount: 15,
        images: [PHOTO.pcDualScreen, PHOTO.pcKeyboard],
      },
      {
        id: "rev-f2",
        author: "Sanya Arora",
        handle: "@sanya_cod",
        rating: 5,
        date: "10 days ago",
        station: "PC-01",
        comment: "Love the extra desk depth and comfy chairs. No loud background noise so you can focus.",
        helpfulCount: 9,
        images: [PHOTO.pcCustomRig],
      },
    ],
  },
};

export function getArenaDeepDive(arena: Arena): ArenaDeepDive {
  return arenaDetailsById[arena.id] ?? arenaDetailsById.vertex;
}
