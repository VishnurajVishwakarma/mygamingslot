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
  slug: string;
  name: string;
  city: string;
  neighborhood: string;
  areaSlug: string;
  mapUrl: string;
  phone: string;
  category: ArenaCategory;
  price: number;
  offPeakPrice: number;
  peakPrice: number;
  squadDiscountPercent: number;
  rating: number;
  reviews: number;
  bookedToday: number;
  distance: string;
  distanceKm: number;
  image: string;
  availability: string;
  supportedGameIds: string[];
  platforms: GamingPlatform[];
  featured?: boolean;
  geo: {
    latitude: number;
    longitude: number;
  };
};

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

export type ArenaFaq = {
  question: string;
  answer: string;
};

export type ArenaDeepDive = {
  tagline: string;
  address: string;
  postalCode: string;
  hours: string;
  specs: { label: string; value: string }[];
  amenities: string[];
  gallery: ArenaPhoto[];
  ratingBreakdown: { stars: number; percent: number }[];
  reviews: ArenaReview[];
  faqs: ArenaFaq[];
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
    tagline:
      "Flagship 240Hz competitive PC gaming cafe in Bandra West built for 5-stack scrims, low-ping ranked grinds, and late-night LAN sessions.",
    address: "Level 3, Link Square Mall, Linking Rd, Bandra West, Mumbai",
    postalCode: "400050",
    hours: "12:00 PM – 12:00 AM daily",
    specs: [
      { label: "GPU & CPU", value: "RTX 4080 Super · Ryzen 7 7800X3D" },
      { label: "Display", value: "27\" 240Hz IPS · 0.5ms" },
      { label: "Peripherals", value: "Wooting 60HE · Superlight 2" },
      { label: "Network", value: "1 Gbps Symmetrical Fiber (9ms ping)" },
    ],
    amenities: ["240Hz Monitors", "AC Cooled", "Cafe & Snacks", "Private Squad Rooms", "1 Gbps Fiber"],
    gallery: [
      { src: "/nexus-arena-hero.webp", caption: "Main competitive PC floor with ambient petrol-copper lighting", tag: "Arena floor" },
      { src: PHOTO.pcCustomRig, caption: "Liquid-cooled RTX 4080 Super stations at Row A", tag: "Rig close-up" },
      { src: PHOTO.pcKeyboard, caption: "Rapid-trigger mechanical keyboards & custom desk mats", tag: "Peripherals" },
      { src: PHOTO.esportsSquad, caption: "5-stack bootcamp bay with sound-isolated glass", tag: "Squad bay" },
    ],
    ratingBreakdown: [
      { stars: 5, percent: 83 },
      { stars: 4, percent: 17 },
      { stars: 3, percent: 0 },
      { stars: 2, percent: 0 },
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
        images: ["/nexus-arena-hero.webp"],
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
      {
        id: "rev-v4",
        author: "Nikhil Salvi",
        handle: "@nikhil_s",
        rating: 5,
        date: "3 weeks ago",
        station: "PC-03",
        comment: "Best PC gaming cafe near Linking Road. QR check-in took under 30 seconds and our Mumbai Valorant ping stayed locked at 8ms.",
        helpfulCount: 11,
      },
      {
        id: "rev-v5",
        author: "Tara Deshpande",
        handle: "@tara_plays",
        rating: 5,
        date: "1 month ago",
        station: "PC-01 & PC-02",
        comment: "Super clean acoustic booths and chilled AC even during a 4-hour evening scrim. Easy UPI booking on mygamingslot.",
        helpfulCount: 6,
      },
      {
        id: "rev-v6",
        author: "Yashvardhan Singh",
        handle: "@yash_v",
        rating: 5,
        date: "1 month ago",
        station: "PC-04",
        comment: "Every mouse pad and headset is sanitized before your slot starts. Easily worth ₹180/hr for RTX 4080 Super performance.",
        helpfulCount: 9,
      },
    ],
    faqs: [
      {
        question: "What is the hourly rate at Vertex Gaming Hub?",
        answer: "Standard RTX 4080 Super PC stations start at ₹180/hr (₹150/hr off-peak weekday afternoons). Squad bookings of 2–4 rigs save 10% with mygamingslot Plus.",
      },
      {
        question: "Can I book adjacent PCs for my Valorant squad?",
        answer: "Yes. You can reserve up to 4 adjacent PCs in a single booking on mygamingslot with live seat selection.",
      },
      {
        question: "What is the cancellation policy?",
        answer: "You get free cancellation up to 2 hours before your scheduled session start time.",
      },
    ],
  },
  respawn: {
    tagline:
      "Tournament-grade esports gaming cafe & bootcamp arena in Andheri East featuring broadcast lighting, pro comms, and 360Hz FPS pods.",
    address: "2nd Floor, Pinnacle Business Park, Andheri East, Mumbai",
    postalCode: "400093",
    hours: "12:00 PM – 12:00 AM daily",
    specs: [
      { label: "GPU & CPU", value: "RTX 4090 · Core i9-14900K" },
      { label: "Display", value: "25\" 360Hz ZOWIE Esports" },
      { label: "Audio", value: "HyperX Cloud III Wireless + DAC" },
      { label: "Network", value: "Dual-ISP Failover · 7ms Mumbai route" },
    ],
    amenities: ["240Hz Monitors", "AC Cooled", "Private Squad Rooms", "Cafe & Snacks", "Parking"],
    gallery: [
      { src: PHOTO.esportsStage, caption: "Main esports stage and arena seating", tag: "Stage view" },
      { src: PHOTO.esportsSquad, caption: "Team bootcamp row set up for 5v5 scrims", tag: "Bootcamp" },
      { src: PHOTO.pcSetupNeon, caption: "Individual 360Hz competitive pod", tag: "Pro pod" },
      { src: PHOTO.pcDualScreen, caption: "Streamer & creator dual-display station", tag: "Creator desk" },
    ],
    ratingBreakdown: [
      { stars: 5, percent: 80 },
      { stars: 4, percent: 20 },
      { stars: 3, percent: 0 },
      { stars: 2, percent: 0 },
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
        comment: "Super snappy check-in with booking ID and zero thermal throttling during Call of Duty.",
        helpfulCount: 5,
      },
      {
        id: "rev-r4",
        author: "Aditya Menon",
        handle: "@adi_m",
        rating: 5,
        date: "1 month ago",
        station: "PC-04",
        comment: "Dual-ISP fiber kept us online without a single lag spike during a weekend qualifier.",
        helpfulCount: 8,
      },
      {
        id: "rev-r5",
        author: "Kriti Bhosale",
        handle: "@kriti_gg",
        rating: 5,
        date: "1 month ago",
        station: "PC-05",
        comment: "Private scrim room has great acoustics and parking right inside Pinnacle Business Park.",
        helpfulCount: 4,
      },
    ],
    faqs: [
      {
        question: "Do Respawn Arena PCs run 360Hz monitors?",
        answer: "Yes, Stage Row PCs feature 25-inch 360Hz ZOWIE esports displays paired with RTX 4090 GPUs.",
      },
      {
        question: "Is parking available at Respawn Arena in Andheri East?",
        answer: "Yes, visitor parking is available inside Pinnacle Business Park.",
      },
    ],
  },
  pixel: {
    tagline:
      "Plush PS5 gaming cafe & console lounge in Powai with 4K 120Hz OLEDs, couch co-op booths, and DualSense Edge controllers.",
    address: "Ground Wing, Galleria Arcade, Hiranandani Gardens, Powai, Mumbai",
    postalCode: "400076",
    hours: "12:00 PM – 12:00 AM daily",
    specs: [
      { label: "Console", value: "PS5 Slim & PS5 Pro Pods" },
      { label: "Display", value: "65\" LG OLED 4K 120Hz · VRR" },
      { label: "Controllers", value: "DualSense + DualSense Edge" },
      { label: "Seating", value: "4-Seater Acoustic Sofa Booths" },
    ],
    amenities: ["AC Cooled", "Cafe & Snacks", "Private Squad Rooms", "Parking", "4K 120Hz OLED"],
    gallery: [
      { src: PHOTO.ps5Lounge, caption: "Private PS5 console booths with warm ambient lighting", tag: "PS5 pods" },
      { src: PHOTO.controllerClose, caption: "Freshly charged DualSense controllers at every pod", tag: "Controllers" },
      { src: PHOTO.couchCoop, caption: "Co-op sofa seating for EA SPORTS FC 26 nights", tag: "Couch co-op" },
      { src: PHOTO.arcadeFloor, caption: "Lounge entrance & snack bar", tag: "Lounge" },
    ],
    ratingBreakdown: [
      { stars: 5, percent: 80 },
      { stars: 4, percent: 20 },
      { stars: 3, percent: 0 },
      { stars: 2, percent: 0 },
      { stars: 1, percent: 0 },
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
      {
        id: "rev-p4",
        author: "Rhea Fernandes",
        handle: "@rhea_f",
        rating: 5,
        date: "1 month ago",
        station: "PS5 Pod 03",
        comment: "₹150/hr for a 65-inch OLED PS5 pod in Powai is unbeatable. Booked via UPI in two taps.",
        helpfulCount: 7,
      },
      {
        id: "rev-p5",
        author: "Omkar Patil",
        handle: "@omkar_gt",
        rating: 5,
        date: "1 month ago",
        station: "PS5 Pod 06",
        comment: "Extra DualSense controllers are always charged and waiting at the booth.",
        helpfulCount: 5,
      },
    ],
    faqs: [
      {
        question: "How much does a PS5 booth cost at Pixel Playground?",
        answer: "PS5 pods start at ₹150/hr (₹130/hr off-peak), making it the most affordable 4K 120Hz OLED console lounge in Powai.",
      },
      {
        question: "Are extra controllers included for couch co-op?",
        answer: "Yes, every PS5 sofa booth includes up to 4 charged DualSense controllers on request.",
      },
    ],
  },
  neon: {
    tagline:
      "Room-scale wireless VR gaming cafe & arena in Lower Parel with padded motion bays, haptic vests, and 4K-per-eye headsets.",
    address: "Unit 14, High Street Phoenix Annex, Lower Parel, Mumbai",
    postalCode: "400013",
    hours: "12:00 PM – 12:00 AM daily",
    specs: [
      { label: "Headset", value: "Meta Quest 3 & Valve Index" },
      { label: "Play Space", value: "4m × 4m Padded Room-Scale Bay" },
      { label: "PCVR Backend", value: "RTX 4080 Wireless Wi-Fi 6E" },
      { label: "Extras", value: "bHaptics TactSuit & Hygiene Masks" },
    ],
    amenities: ["AC Cooled", "Private Squad Rooms", "Parking", "Disposable Face Masks", "Live Spectator TV"],
    gallery: [
      { src: PHOTO.vrPlayer, caption: "Wireless room-scale VR bay with live spectator display", tag: "VR bay" },
      { src: PHOTO.vrHeadset, caption: "Sanitized high-res VR headsets with elite straps", tag: "Headsets" },
      { src: PHOTO.arcadeFloor, caption: "Neon-lit waiting lounge for squads", tag: "Arena floor" },
      { src: PHOTO.pcSetupNeon, caption: "Dedicated RTX 4080 PCVR backend racks", tag: "PCVR rigs" },
    ],
    ratingBreakdown: [
      { stars: 5, percent: 100 },
      { stars: 4, percent: 0 },
      { stars: 3, percent: 0 },
      { stars: 2, percent: 0 },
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
      {
        id: "rev-n3",
        author: "Shreya Kamat",
        handle: "@shreya_k",
        rating: 5,
        date: "3 weeks ago",
        station: "VR Bay 01",
        comment: "Zero motion lag on wireless Wi-Fi 6E PCVR. The staff coaches first-timers patiently.",
        helpfulCount: 6,
      },
      {
        id: "rev-n4",
        author: "Arjun Shetty",
        handle: "@arjun_vr",
        rating: 5,
        date: "1 month ago",
        station: "VR Bay 02",
        comment: "Right inside Phoenix Annex so parking and food options are super convenient.",
        helpfulCount: 5,
      },
    ],
    faqs: [
      {
        question: "Do I need prior VR experience at Neon Rift VR?",
        answer: "Not at all. An on-floor coach helps fit your headset and calibrate Beat Saber or SUPERHOT VR in under 2 minutes.",
      },
      {
        question: "Are hygiene masks provided for headsets?",
        answer: "Yes, fresh disposable face masks and sanitized straps are provided for every player.",
      },
    ],
  },
  checkpoint: {
    tagline:
      "Social console & racing gaming cafe in Juhu with PS5 booths, direct-drive sim rigs, and midnight snacks.",
    address: "10th Rd, JVPD Scheme, Juhu, Mumbai",
    postalCode: "400049",
    hours: "12:00 PM – 12:00 AM daily",
    specs: [
      { label: "Console", value: "PS5 + Fanatec DD Sim Wheels" },
      { label: "Display", value: "55\" 4K 120Hz HDR Panels" },
      { label: "Controllers", value: "DualSense Wireless (Up to 4)" },
      { label: "Audio", value: "Pulse 3D & Soundbar Switch" },
    ],
    amenities: ["AC Cooled", "Cafe & Snacks", "Parking", "Private Squad Rooms", "Racing Sim Rig"],
    gallery: [
      { src: PHOTO.consolePod, caption: "Cozy console pod built for squad nights", tag: "Console pod" },
      { src: PHOTO.couchCoop, caption: "Relaxed sofa seating with dual-controller docks", tag: "Squad lounge" },
      { src: PHOTO.controllerClose, caption: "Haptic DualSense controllers maintained weekly", tag: "Controllers" },
      { src: PHOTO.ps5Lounge, caption: "Private midnight PS5 bay", tag: "Private bay" },
    ],
    ratingBreakdown: [
      { stars: 5, percent: 50 },
      { stars: 4, percent: 50 },
      { stars: 3, percent: 0 },
      { stars: 2, percent: 0 },
      { stars: 1, percent: 0 },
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
      {
        id: "rev-c3",
        author: "Manav Chawla",
        handle: "@manav_c",
        rating: 5,
        date: "3 weeks ago",
        station: "PS5 Pod 02",
        comment: "Valet parking outside JVPD makes evening meetups effortless. Great loaded fries too.",
        helpfulCount: 7,
      },
      {
        id: "rev-c4",
        author: "Nidhi Kulkarni",
        handle: "@nidhi_k",
        rating: 4,
        date: "1 month ago",
        station: "PS5 Pod 04",
        comment: "Quiet enough for 4-player FIFA nights without crowding.",
        helpfulCount: 3,
      },
    ],
    faqs: [
      {
        question: "Does Checkpoint Social have racing sim wheels?",
        answer: "Yes, select PS5 pods feature Fanatec direct-drive wheels tuned for Gran Turismo 7.",
      },
      {
        question: "Is late-night food available?",
        answer: "Yes, Checkpoint Social serves snacks and cold beverages until closing at midnight.",
      },
    ],
  },
  frag: {
    tagline:
      "High-refresh PC gaming cafe in Kurla West built for crisp aim, quiet thermals, and budget-friendly hourly packs.",
    address: "Phoenix Marketcity Road, Kurla West, Mumbai",
    postalCode: "400070",
    hours: "12:00 PM – 12:00 AM daily",
    specs: [
      { label: "GPU & CPU", value: "RTX 4070 Ti · Ryzen 7 7700X" },
      { label: "Display", value: "27\" 240Hz QHD Fast IPS" },
      { label: "Peripherals", value: "Razer Viper V3 · Huntsman Mini" },
      { label: "Network", value: "1 Gbps Dedicated Leased Line" },
    ],
    amenities: ["240Hz Monitors", "AC Cooled", "Cafe & Snacks", "Low-Ping Fiber", "Student Packs"],
    gallery: [
      { src: PHOTO.pcDualScreen, caption: "Clean dual-screen and single-240Hz PC desks", tag: "PC floor" },
      { src: PHOTO.pcCustomRig, caption: "Cool, whisper-quiet custom PC towers", tag: "Hardware" },
      { src: PHOTO.pcKeyboard, caption: "Optical-switch keyboards & XXL speed pads", tag: "Peripherals" },
      { src: PHOTO.pcSetupNeon, caption: "Corner ranked bay with extra desk depth", tag: "Ranked bay" },
    ],
    ratingBreakdown: [
      { stars: 5, percent: 75 },
      { stars: 4, percent: 25 },
      { stars: 3, percent: 0 },
      { stars: 2, percent: 0 },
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
      {
        id: "rev-f3",
        author: "Harshvardhan Kale",
        handle: "@harsh_k",
        rating: 5,
        date: "3 weeks ago",
        station: "PC-02",
        comment: "Right near Phoenix Marketcity. Great ₹160/hr pricing for QHD 240Hz rigs.",
        helpfulCount: 6,
      },
      {
        id: "rev-f4",
        author: "Deepak Tiwari",
        handle: "@deepak_t",
        rating: 4,
        date: "1 month ago",
        station: "PC-05",
        comment: "Solid leased-line ping and chilled AC throughout our evening duo queue.",
        helpfulCount: 4,
      },
    ],
    faqs: [
      {
        question: "What makes Frag House great for budget-friendly PC gaming?",
        answer: "Frag House offers 240Hz QHD RTX 4070 Ti stations starting at ₹160/hr (₹140/hr off-peak).",
      },
      {
        question: "Which games are pre-installed?",
        answer: "Valorant, Call of Duty, and Fortnite are pre-patched and ready to launch without wait times.",
      },
    ],
  },
};

export const arenas: Arena[] = [
  {
    id: "vertex",
    slug: "vertex-gaming-hub",
    name: "Vertex Gaming Hub",
    city: "Mumbai",
    neighborhood: "Bandra West, Mumbai",
    areaSlug: "bandra-west",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Level+3+Link+Square+Mall+Linking+Road+Bandra+West+Mumbai",
    phone: "+912248901101",
    category: "PC Gaming",
    price: 180,
    offPeakPrice: 150,
    peakPrice: 200,
    squadDiscountPercent: 10,
    rating: 4.9,
    reviews: arenaDetailsById.vertex.reviews.length,
    bookedToday: 24,
    distance: "1.2 km away",
    distanceKm: 1.2,
    image: "/nexus-arena-hero.webp",
    availability: "6 stations free",
    supportedGameIds: ["valorant", "call-of-duty", "fortnite"],
    platforms: ["PC"],
    featured: true,
    geo: { latitude: 19.0644, longitude: 72.8358 },
  },
  {
    id: "respawn",
    slug: "respawn-arena",
    name: "Respawn Arena",
    city: "Mumbai",
    neighborhood: "Andheri East, Mumbai",
    areaSlug: "andheri-east",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Pinnacle+Business+Park+Andheri+East+Mumbai",
    phone: "+912248901102",
    category: "Esports",
    price: 220,
    offPeakPrice: 190,
    peakPrice: 250,
    squadDiscountPercent: 10,
    rating: 4.8,
    reviews: arenaDetailsById.respawn.reviews.length,
    bookedToday: 18,
    distance: "3.4 km away",
    distanceKm: 3.4,
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1400&q=88",
    availability: "3 stations free",
    supportedGameIds: ["valorant", "call-of-duty", "fortnite"],
    platforms: ["PC"],
    featured: true,
    geo: { latitude: 19.1197, longitude: 72.8697 },
  },
  {
    id: "pixel",
    slug: "pixel-playground",
    name: "Pixel Playground",
    city: "Mumbai",
    neighborhood: "Powai, Mumbai",
    areaSlug: "powai",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Galleria+Arcade+Hiranandani+Gardens+Powai+Mumbai",
    phone: "+912248901103",
    category: "PS5",
    price: 150,
    offPeakPrice: 130,
    peakPrice: 180,
    squadDiscountPercent: 10,
    rating: 4.8,
    reviews: arenaDetailsById.pixel.reviews.length,
    bookedToday: 21,
    distance: "5.1 km away",
    distanceKm: 5.1,
    image: "https://images.unsplash.com/photo-1603481546238-487240415921?auto=format&fit=crop&w=1400&q=88",
    availability: "8 stations free",
    supportedGameIds: ["fc26", "gran-turismo", "fortnite"],
    platforms: ["PS5"],
    featured: true,
    geo: { latitude: 19.1176, longitude: 72.906 },
  },
  {
    id: "neon",
    slug: "neon-rift-vr",
    name: "Neon Rift VR",
    city: "Mumbai",
    neighborhood: "Lower Parel, Mumbai",
    areaSlug: "lower-parel",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=High+Street+Phoenix+Annex+Lower+Parel+Mumbai",
    phone: "+912248901104",
    category: "VR",
    price: 300,
    offPeakPrice: 260,
    peakPrice: 340,
    squadDiscountPercent: 10,
    rating: 5.0,
    reviews: arenaDetailsById.neon.reviews.length,
    bookedToday: 11,
    distance: "6.7 km away",
    distanceKm: 6.7,
    image: "https://images.unsplash.com/photo-1593508512255-86ab42a8e620?auto=format&fit=crop&w=1400&q=88",
    availability: "2 stations free",
    supportedGameIds: ["beat-saber", "superhot-vr"],
    platforms: ["VR"],
    featured: true,
    geo: { latitude: 18.9949, longitude: 72.8247 },
  },
  {
    id: "checkpoint",
    slug: "checkpoint-social",
    name: "Checkpoint Social",
    city: "Mumbai",
    neighborhood: "Juhu, Mumbai",
    areaSlug: "juhu",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=10th+Rd+JVPD+Scheme+Juhu+Mumbai",
    phone: "+912248901105",
    category: "PS5",
    price: 170,
    offPeakPrice: 150,
    peakPrice: 200,
    squadDiscountPercent: 10,
    rating: 4.5,
    reviews: arenaDetailsById.checkpoint.reviews.length,
    bookedToday: 14,
    distance: "7.2 km away",
    distanceKm: 7.2,
    image: "https://images.unsplash.com/photo-1598550476439-6847785fcea6?auto=format&fit=crop&w=1400&q=88",
    availability: "4 stations free",
    supportedGameIds: ["fc26", "gran-turismo", "fortnite"],
    platforms: ["PS5"],
    geo: { latitude: 19.1075, longitude: 72.8263 },
  },
  {
    id: "frag",
    slug: "frag-house",
    name: "Frag House",
    city: "Mumbai",
    neighborhood: "Kurla West, Mumbai",
    areaSlug: "kurla-west",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Phoenix+Marketcity+Road+Kurla+West+Mumbai",
    phone: "+912248901106",
    category: "PC Gaming",
    price: 160,
    offPeakPrice: 140,
    peakPrice: 180,
    squadDiscountPercent: 10,
    rating: 4.8,
    reviews: arenaDetailsById.frag.reviews.length,
    bookedToday: 16,
    distance: "8.6 km away",
    distanceKm: 8.6,
    image: "https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=1400&q=88",
    availability: "5 stations free",
    supportedGameIds: ["valorant", "call-of-duty", "fortnite"],
    platforms: ["PC"],
    geo: { latitude: 19.0865, longitude: 72.8886 },
  },
];

export const categories: {
  name: ArenaCategory;
  shortName: string;
  description: string;
  icon: "pc" | "ps" | "vr" | "esports";
}[] = [
  { name: "PC Gaming", shortName: "PC Gaming", description: "RTX-ready rigs", icon: "pc" },
  { name: "PS5", shortName: "PS5", description: "Console lounges", icon: "ps" },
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

export function getArenaDeepDive(arena: Arena): ArenaDeepDive {
  return arenaDetailsById[arena.id] ?? arenaDetailsById.vertex;
}

export function getArenaBySlug(slugOrId: string): Arena | undefined {
  return arenas.find((arena) => arena.slug === slugOrId || arena.id === slugOrId);
}

export function getArenaAltText(arena: Arena): string {
  const area = arena.neighborhood.replace(/,\s*Mumbai$/i, "");
  if (arena.platforms.includes("PC")) {
    return `${arena.name} 240Hz RTX PC gaming cafe in ${area}, ${arena.city}`;
  }
  if (arena.platforms.includes("PS5")) {
    return `${arena.name} 4K 120Hz PS5 gaming cafe in ${area}, ${arena.city}`;
  }
  return `${arena.name} room-scale VR gaming cafe in ${area}, ${arena.city}`;
}
