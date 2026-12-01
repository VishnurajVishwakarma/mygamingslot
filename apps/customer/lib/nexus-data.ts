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
  neighborhood: string;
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
    neighborhood: "Bandra West, Mumbai",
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
    neighborhood: "Andheri East, Mumbai",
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
    neighborhood: "Powai, Mumbai",
    category: "PS5",
    price: 150,
    rating: 4.7,
    reviews: 156,
    distance: "5.1 km away",
    image: "https://images.unsplash.com/photo-1603481546238-487240415921?auto=format&fit=crop&w=1400&q=88",
    availability: "8 stations free",
    supportedGameIds: ["fc26", "gran-turismo", "fortnite"],
    platforms: ["PS5"],
  },
  {
    id: "neon",
    name: "Neon Rift VR",
    neighborhood: "Lower Parel, Mumbai",
    category: "VR",
    price: 300,
    rating: 4.9,
    reviews: 98,
    distance: "6.7 km away",
    image: "https://images.unsplash.com/photo-1593508512255-86ab42a8e620?auto=format&fit=crop&w=1400&q=88",
    availability: "2 stations free",
    supportedGameIds: ["beat-saber", "superhot-vr"],
    platforms: ["VR"],
  },
  {
    id: "checkpoint",
    name: "Checkpoint Social",
    neighborhood: "Juhu, Mumbai",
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
    neighborhood: "Kurla West, Mumbai",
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
    title: "Valorant",
    platform: "PC · Tactical shooter",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=720&q=82",
  },
  {
    title: "EA SPORTS FC 26",
    platform: "PS5 · Sports",
    image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=720&q=82",
  },
  {
    title: "Call of Duty",
    platform: "PC · Action",
    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=720&q=82",
  },
  {
    title: "Gran Turismo 7",
    platform: "PS5 · Racing",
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
