import {
  Activity,
  BarChart3,
  Banknote,
  BadgeCheck,
  CalendarDays,
  ChartNoAxesCombined,
  CircleDollarSign,
  ClipboardList,
  CreditCard,
  Gamepad2,
  Gauge,
  Globe,
  LayoutDashboard,
  MessageCircle,
  Monitor,
  ReceiptIndianRupee,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Store,
  Trophy,
  UserRoundCog,
  Users,
  type LucideIcon,
} from "lucide-react";

export type StudioRole = "owner" | "admin" | "manager" | "receptionist" | "cashier";
export type StudioTheme = "dark" | "light";
export type StationStatus = "available" | "active" | "paused" | "reserved" | "maintenance";
export type PaymentMethod = "cash" | "upi-manual" | "online" | "split";

// SSR fallback timestamp; client runtime syncs to the visitor's real current date on mount.
export const DEMO_NOW = new Date("2026-12-05T06:00:00+05:30");

export function formatLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function atDayOffset(base: Date, dayOffset: number, hour: number, minute = 0): string {
  const date = new Date(base);
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export type StudioModuleId =
  | "overview" | "command" | "stations" | "sessions" | "bookings" | "pricing"
  | "whatsapp" | "packages" | "pos" | "cash" | "customers" | "memberships"
  | "finance" | "analytics" | "staff" | "outlets" | "tenancy" | "marketplace"
  | "subscription" | "audit" | "settings";

export const ROLE_LABELS: Record<StudioRole, string> = {
  owner: "Organization owner",
  admin: "Administrator",
  manager: "Outlet manager",
  receptionist: "Receptionist",
  cashier: "Cashier",
};

export type StudioModule = {
  id: StudioModuleId;
  label: string;
  description: string;
  group: "Today" | "Counter" | "Bookings & events" | "Customers" | "Grow" | "My money" | "Team & security" | "Setup";
  icon: LucideIcon;
  roles: StudioRole[];
};

export type StudioSidebarShortcut = {
  key: string;
  label: string;
  href: string;
  group: StudioModule["group"];
  icon: LucideIcon;
  roles: StudioRole[];
};

const allRoles: StudioRole[] = ["owner", "admin", "manager", "receptionist", "cashier"];
const leadershipRoles: StudioRole[] = ["owner", "admin"];
const managementRoles: StudioRole[] = ["owner", "admin", "manager"];

export const STUDIO_MODULES: StudioModule[] = [
  // 1. Today
  { id: "overview", label: "Today", description: "Live floor occupancy, today's reservations and urgent money actions.", group: "Today", icon: LayoutDashboard, roles: allRoles },
  { id: "command", label: "Live floor", description: "Watch all 15 stations, Start play, Lock PC or End & settle a bill.", group: "Today", icon: Gauge, roles: allRoles },
  // 2. Counter
  { id: "sessions", label: "Sessions", description: "Track live play, pause/extend time and settle open bills.", group: "Counter", icon: Activity, roles: allRoles },
  { id: "pos", label: "Food, drinks & running tabs", description: "Khata: regulars who pay later, kitchen tickets & snacks on session bills.", group: "Counter", icon: ShoppingBag, roles: ["owner", "admin", "manager", "cashier"] },
  // 3. Bookings & events
  { id: "bookings", label: "Bookings", description: "Calendar slot grid, holds, deposits and Check in straight to Live floor.", group: "Bookings & events", icon: CalendarDays, roles: allRoles },
  { id: "packages", label: "Parties & tournaments", description: "Birthday & corporate packages, referral coins and brackets.", group: "Bookings & events", icon: Trophy, roles: ["owner", "admin", "manager", "receptionist"] },
  // 4. Customers
  { id: "customers", label: "Players & coins", description: "CRM segments, non-withdrawable off-peak coins and referral coins.", group: "Customers", icon: Users, roles: ["owner", "admin", "manager", "receptionist", "cashier"] },
  { id: "memberships", label: "Passes & prepaid", description: "Prepaid hour packs and slow-hour passes.", group: "Customers", icon: BadgeCheck, roles: ["owner", "admin", "manager", "receptionist"] },
  // 5. Grow
  { id: "pricing", label: "Pricing", description: "Peak/off-peak rules, student & morning rates, and 1-tap AI suggestions.", group: "Grow", icon: SlidersHorizontal, roles: managementRoles },
  { id: "whatsapp", label: "WhatsApp alerts", description: "6-step WhatsApp setup, consent ledger, owner alerts & off-peak blasts.", group: "Grow", icon: MessageCircle, roles: managementRoles },
  { id: "analytics", label: "Idle hours & profit proof", description: "Fill empty hours via WhatsApp and verify Month-1 ROI.", group: "Grow", icon: ChartNoAxesCombined, roles: managementRoles },
  // 6. My money
  { id: "finance", label: "My statement", description: "Today's action, Book My Game payouts owed, platform charges & GST export.", group: "My money", icon: CircleDollarSign, roles: managementRoles },
  { id: "cash", label: "Day close & cash drawer", description: "Counted drawer close, manual UPI & staff cash-leak flags.", group: "My money", icon: Banknote, roles: ["owner", "admin", "manager", "cashier"] },
  // 7. Team & security
  { id: "staff", label: "Staff & PINs", description: "Shifts, 4-digit PIN attendance and what the owner can see.", group: "Team & security", icon: UserRoundCog, roles: managementRoles },
  { id: "audit", label: "Activity log", description: "History of price overrides, voids, locks and drawer closes.", group: "Team & security", icon: ClipboardList, roles: managementRoles },
  // 8. Setup (last)
  { id: "settings", label: "Café settings", description: "Venue details, GST receipts and operational rules.", group: "Setup", icon: Settings2, roles: leadershipRoles },
  { id: "stations", label: "Stations", description: "15-station inventory, specs, hourly rates and lock agent state.", group: "Setup", icon: Monitor, roles: allRoles },
  { id: "outlets", label: "Outlets", description: "Switch active workspace across listed venues.", group: "Setup", icon: Store, roles: leadershipRoles },
  { id: "tenancy", label: "Website & domain", description: "Free <slug>.mygamingslot.com template, custom domain & API keys.", group: "Setup", icon: Globe, roles: leadershipRoles },
  { id: "marketplace", label: "Add-ons", description: "Optional extras — turn on only what helps your café.", group: "Setup", icon: ShoppingBag, roles: leadershipRoles },
  { id: "subscription", label: "Your charges", description: "Deposit-linked per-booking fee tiers, payout cadence & ₹1,00,000 calculator.", group: "Setup", icon: CreditCard, roles: leadershipRoles },
];

export const STUDIO_SHORTCUTS: StudioSidebarShortcut[] = [
  {
    key: "staff-leak-flags",
    label: "Staff leak flags",
    href: "/studio/cash#staff-leak-flags",
    group: "Team & security",
    icon: ShieldCheck,
    roles: managementRoles,
  },
];

export const MOBILE_MODULES: StudioModuleId[] = ["overview", "command", "bookings", "pos", "finance"];

export type Organization = { id: string; name: string; initials: string; plan: string };
export type Outlet = { id: string; orgId: string; name: string; city: string; code: string; status: "live" | "setup" };

export const ORGANIZATIONS: Organization[] = [
  { id: "nexus-group", name: "mygamingslot Gaming Group", initials: "MG", plan: "Scale" },
  { id: "level-up", name: "Level Up Social", initials: "LU", plan: "Growth" },
];

export const OUTLETS: Outlet[] = [
  { id: "bandra", orgId: "nexus-group", name: "Bandra Arena", city: "Mumbai", code: "MUM-01", status: "live" },
  { id: "andheri", orgId: "nexus-group", name: "Andheri Station", city: "Mumbai", code: "MUM-02", status: "live" },
  { id: "pune", orgId: "nexus-group", name: "Pune Central", city: "Pune", code: "PUN-01", status: "setup" },
  { id: "indiranagar", orgId: "level-up", name: "Indiranagar Social", city: "Bengaluru", code: "BLR-01", status: "live" },
];

export type Station = {
  id: string;
  type: "PC" | "PS5" | "VR";
  number: string;
  zone: string;
  status: StationStatus;
  hourlyRatePaise: number;
  game?: string;
  customer?: string;
  elapsedMinutes?: number;
  sessionId?: string;
  note?: string;
};

export const STATION_SEED: Station[] = [
  { id: "PC-01", number: "01", type: "PC", zone: "Neon PC bay", status: "active", hourlyRatePaise: 15000, game: "Valorant", customer: "Rohan Mehta", elapsedMinutes: 84, sessionId: "SES-2408" },
  { id: "PC-02", number: "02", type: "PC", zone: "Neon PC bay", status: "available", hourlyRatePaise: 15000 },
  { id: "PC-03", number: "03", type: "PC", zone: "Neon PC bay", status: "active", hourlyRatePaise: 15000, game: "Apex Legends", customer: "Anaya Shah", elapsedMinutes: 42, sessionId: "SES-2409" },
  { id: "PC-04", number: "04", type: "PC", zone: "Neon PC bay", status: "reserved", hourlyRatePaise: 15000, note: "Reservation at 7:30 PM" },
  { id: "PC-05", number: "05", type: "PC", zone: "Neon PC bay", status: "active", hourlyRatePaise: 15000, game: "EA SPORTS FC 26", customer: "Kabir Rao", elapsedMinutes: 62, sessionId: "SES-2410" },
  { id: "PC-06", number: "06", type: "PC", zone: "Neon PC bay", status: "maintenance", hourlyRatePaise: 15000, note: "GPU service · back at 8 PM" },
  { id: "PC-07", number: "07", type: "PC", zone: "Neon PC bay", status: "available", hourlyRatePaise: 15000 },
  { id: "PC-08", number: "08", type: "PC", zone: "Neon PC bay", status: "active", hourlyRatePaise: 15000, game: "Counter-Strike 2", customer: "Sana Khan", elapsedMinutes: 31, sessionId: "SES-2411" },
  { id: "PC-09", number: "09", type: "PC", zone: "Neon PC bay", status: "available", hourlyRatePaise: 15000 },
  { id: "PS5-1", number: "01", type: "PS5", zone: "Console lounge", status: "active", hourlyRatePaise: 22000, game: "EA SPORTS FC 26", customer: "Ishaan Patil", elapsedMinutes: 55, sessionId: "SES-2412" },
  { id: "PS5-2", number: "02", type: "PS5", zone: "Console lounge", status: "reserved", hourlyRatePaise: 22000, note: "Reservation at 8:00 PM" },
  { id: "PS5-3", number: "03", type: "PS5", zone: "Console lounge", status: "available", hourlyRatePaise: 22000 },
  { id: "VR-01", number: "01", type: "VR", zone: "Immersion room", status: "available", hourlyRatePaise: 28000 },
  { id: "VR-02", number: "02", type: "VR", zone: "Immersion room", status: "paused", hourlyRatePaise: 28000, game: "Beat Saber", customer: "Mira Joshi", elapsedMinutes: 25, sessionId: "SES-2413" },
  { id: "PC-10", number: "10", type: "PC", zone: "Pro booth", status: "available", hourlyRatePaise: 18000 },
];

export type Session = {
  id: string;
  customer: string;
  stationId: string;
  bookingId?: string;
  game: string;
  startedAt: string;
  durationMinutes: number;
  ratePaise: number;
  status: "active" | "paused" | "completed";
};

export function buildSessionSeed(baseDate: Date): Session[] {
  return STATION_SEED.filter((station) => station.sessionId).map((station) => ({
    id: station.sessionId!,
    customer: station.customer ?? "Walk-in",
    stationId: station.id,
    bookingId: station.sessionId === "SES-2410" ? "BK-6180" : undefined,
    game: station.game ?? "Open play",
    startedAt: new Date(baseDate.getTime() - (station.elapsedMinutes ?? 30) * 60_000).toISOString(),
    durationMinutes: station.elapsedMinutes ?? 30,
    ratePaise: station.hourlyRatePaise,
    status: station.status === "paused" ? "paused" : "active",
  }));
}

export const SESSION_SEED: Session[] = buildSessionSeed(DEMO_NOW);

export type Booking = {
  id: string;
  customer: string;
  phone: string;
  stationId: string;
  game: string;
  startAt: string;
  durationMinutes: number;
  guests: number;
  amountPaise: number;
  status: "confirmed" | "arrived" | "pending" | "cancelled";
};

const atToday = (hour: number, minute = 0) => {
  const date = new Date(DEMO_NOW);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
};
const atDay = (offset: number, hour: number, minute = 0) => {
  const date = new Date(DEMO_NOW);
  date.setDate(date.getDate() + offset);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
};

export function buildBookingSeed(baseDate: Date): Booking[] {
  return [
    { id: "BK-6182", customer: "Aarav Mehta", phone: "+91 98••• 2410", stationId: "PC-04", game: "Valorant", startAt: atDayOffset(baseDate, 0, 19, 30), durationMinutes: 120, guests: 1, amountPaise: 30000, status: "confirmed" },
    { id: "BK-6183", customer: "Mira Joshi", phone: "+91 99••• 5208", stationId: "PS5-2", game: "EA SPORTS FC 26", startAt: atDayOffset(baseDate, 0, 20, 0), durationMinutes: 90, guests: 2, amountPaise: 33000, status: "confirmed" },
    { id: "BK-6184", customer: "The Queue Squad", phone: "+91 97••• 1830", stationId: "PC-07", game: "Counter-Strike 2", startAt: atDayOffset(baseDate, 1, 17, 0), durationMinutes: 180, guests: 4, amountPaise: 90000, status: "pending" },
    { id: "BK-6185", customer: "Sana Khan", phone: "+91 98••• 1174", stationId: "VR-01", game: "Beat Saber", startAt: atDayOffset(baseDate, 1, 19, 0), durationMinutes: 60, guests: 1, amountPaise: 28000, status: "confirmed" },
    { id: "BK-6186", customer: "Dev Malhotra", phone: "+91 96••• 7702", stationId: "PC-10", game: "Apex Legends", startAt: atDayOffset(baseDate, 2, 16, 30), durationMinutes: 120, guests: 1, amountPaise: 36000, status: "confirmed" },
    { id: "BK-6187", customer: "Rhea Shah", phone: "+91 97••• 6431", stationId: "PS5-3", game: "EA SPORTS FC 26", startAt: atDayOffset(baseDate, 3, 18, 0), durationMinutes: 90, guests: 2, amountPaise: 33000, status: "pending" },
  ];
}

export const BOOKING_SEED: Booking[] = buildBookingSeed(DEMO_NOW);

export type Customer = { id: string; name: string; phone: string; email: string; visits: number; spendPaise: number; member: "Gold" | "Core" | "None"; lastVisit: string; status: "active" | "inactive" };
export const CUSTOMER_SEED: Customer[] = [
  { id: "CUS-1830", name: "Aarav Mehta", phone: "+91 98204 12410", email: "aarav.m@example.com", visits: 28, spendPaise: 468500, member: "Gold", lastVisit: atToday(14, 10), status: "active" },
  { id: "CUS-1831", name: "Mira Joshi", phone: "+91 98207 65208", email: "mira.j@example.com", visits: 19, spendPaise: 295000, member: "Gold", lastVisit: atToday(13, 45), status: "active" },
  { id: "CUS-1832", name: "Kabir Rao", phone: "+91 98190 34018", email: "kabir.rao@example.com", visits: 11, spendPaise: 172500, member: "Core", lastVisit: atToday(12, 20), status: "active" },
  { id: "CUS-1833", name: "Sana Khan", phone: "+91 98335 21174", email: "sana.k@example.com", visits: 8, spendPaise: 102000, member: "Core", lastVisit: atDay(-9, 18), status: "active" },
  { id: "CUS-1834", name: "Dev Malhotra", phone: "+91 98701 97702", email: "dev.m@example.com", visits: 6, spendPaise: 84000, member: "None", lastVisit: atDay(-18, 16), status: "inactive" },
  { id: "CUS-1835", name: "Anaya Shah", phone: "+91 98920 90231", email: "anaya.s@example.com", visits: 22, spendPaise: 362000, member: "Gold", lastVisit: atToday(11, 40), status: "active" },
  { id: "CUS-1836", name: "Ishaan Patil", phone: "+91 98905 32154", email: "ishaan.p@example.com", visits: 14, spendPaise: 214500, member: "Core", lastVisit: atDay(-2, 20), status: "active" },
  { id: "CUS-1837", name: "Rhea Shah", phone: "+91 97690 66431", email: "rhea.shah@example.com", visits: 3, spendPaise: 35500, member: "None", lastVisit: atDay(-31, 17), status: "inactive" },
];

export type PosProduct = { id: string; name: string; category: "Snacks" | "Drinks" | "Merch"; pricePaise: number; stock: number; icon: string };
export const PRODUCT_SEED: PosProduct[] = [
  { id: "PR-01", name: "Energy drink", category: "Drinks", pricePaise: 12000, stock: 24, icon: "bolt" },
  { id: "PR-02", name: "Cold brew", category: "Drinks", pricePaise: 16000, stock: 18, icon: "coffee" },
  { id: "PR-03", name: "Masala fries", category: "Snacks", pricePaise: 14000, stock: 12, icon: "fries" },
  { id: "PR-04", name: "Loaded nachos", category: "Snacks", pricePaise: 22000, stock: 9, icon: "snack" },
  { id: "PR-05", name: "Instant noodles", category: "Snacks", pricePaise: 9000, stock: 16, icon: "bowl" },
  { id: "PR-06", name: "mygamingslot grip socks", category: "Merch", pricePaise: 29900, stock: 15, icon: "sock" },
  { id: "PR-07", name: "Bottled water", category: "Drinks", pricePaise: 5000, stock: 32, icon: "drop" },
  { id: "PR-08", name: "Chocolate bar", category: "Snacks", pricePaise: 7000, stock: 21, icon: "chocolate" },
];

export type Transaction = {
  id: string;
  customer: string;
  method: PaymentMethod;
  amountPaise: number;
  createdAt: string;
  reference: string;
  status: "settled" | "pending" | "reversed";
  kind: "session" | "pos" | "booking" | "manual";
  sessionId?: string;
  bookingId?: string;
  stationId?: string;
};
export const TRANSACTION_SEED: Transaction[] = [
  { id: "TX-98124", customer: "Rohan Mehta", method: "upi-manual", amountPaise: 84000, createdAt: atToday(14, 12), reference: "UPI-74H2K", status: "settled", kind: "session", sessionId: "SES-2408", stationId: "PC-01" },
  { id: "TX-98123", customer: "Mira Joshi", method: "cash", amountPaise: 32000, createdAt: atToday(13, 52), reference: "CSH-1482", status: "settled", kind: "pos", sessionId: "SES-2413", stationId: "VR-02" },
  { id: "TX-98122", customer: "Kabir Rao", method: "online", amountPaise: 150000, createdAt: atToday(13, 19), reference: "PAY-2814", status: "settled", kind: "booking", bookingId: "BK-6180", sessionId: "SES-2410", stationId: "PC-05" },
  { id: "TX-98121", customer: "Sana Khan", method: "split", amountPaise: 75000, createdAt: atToday(12, 43), reference: "SPL-7621", status: "settled", kind: "session", sessionId: "SES-2411", stationId: "PC-08" },
  { id: "TX-98120", customer: "Dev Malhotra", method: "upi-manual", amountPaise: 21000, createdAt: atToday(12, 18), reference: "UPI-3F9P", status: "pending", kind: "manual" },
  { id: "TX-98119", customer: "Anaya Shah", method: "cash", amountPaise: 45000, createdAt: atToday(11, 47), reference: "CSH-1474", status: "settled", kind: "pos", sessionId: "SES-2409", stationId: "PC-03" },
];

export type StaffMember = { id: string; name: string; email: string; role: StudioRole; outlet: string; lastActive: string; status: "active" | "invited" | "suspended" };
export const STAFF_SEED: StaffMember[] = [
  { id: "ST-102", name: "Aarav Mehta", email: "aarav@mygamingslot.com", role: "owner", outlet: "All outlets", lastActive: "Now", status: "active" },
  { id: "ST-103", name: "Priya Nair", email: "priya@mygamingslot.com", role: "admin", outlet: "All outlets", lastActive: "4 min ago", status: "active" },
  { id: "ST-104", name: "Kunal Desai", email: "kunal@mygamingslot.com", role: "manager", outlet: "Bandra Arena", lastActive: "12 min ago", status: "active" },
  { id: "ST-105", name: "Aisha Khan", email: "aisha@mygamingslot.com", role: "receptionist", outlet: "Bandra Arena", lastActive: "24 min ago", status: "active" },
  { id: "ST-106", name: "Rohit Shah", email: "rohit@mygamingslot.com", role: "cashier", outlet: "Andheri Station", lastActive: "Yesterday", status: "invited" },
];

export const DAILY_ANALYTICS = [
  { day: "Mon", revenuePaise: 1294000, sessions: 78, occupancy: 66 },
  { day: "Tue", revenuePaise: 1478000, sessions: 86, occupancy: 72 },
  { day: "Wed", revenuePaise: 1325000, sessions: 74, occupancy: 64 },
  { day: "Thu", revenuePaise: 1842000, sessions: 106, occupancy: 79 },
  { day: "Fri", revenuePaise: 2236000, sessions: 128, occupancy: 88 },
  { day: "Sat", revenuePaise: 2914000, sessions: 164, occupancy: 94 },
  { day: "Sun", revenuePaise: 2488000, sessions: 143, occupancy: 90 },
];

export function formatINR(amountPaise: number, compact = false): string {
  const value = amountPaise / 100;
  return new Intl.NumberFormat("en-IN", compact
    ? { style: "currency", currency: "INR", notation: "compact", maximumFractionDigits: 1 }
    : { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(value);
}

export function sessionChargePaise(ratePaise: number, minutes: number): number {
  return Math.round((ratePaise * minutes) / 60);
}

export function formatClock(value: string | Date, options: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" }): string {
  return new Intl.DateTimeFormat("en-IN", options).format(typeof value === "string" ? new Date(value) : value);
}

export function makeReference(prefix: string): string {
  return `${prefix}-${Date.now().toString().slice(-6)}`;
}

export function moduleHref(module: StudioModuleId): string {
  return module === "overview" ? "/studio" : `/studio/${module}`;
}

export function moduleById(id: string): StudioModule | undefined {
  return STUDIO_MODULES.find((module) => module.id === id);
}

export const statusLabel: Record<StationStatus, string> = {
  available: "Available", active: "Active", paused: "Paused", reserved: "Reserved", maintenance: "Maintenance",
};

export const statusTone: Record<StationStatus, string> = {
  available: "available", active: "active", paused: "paused", reserved: "reserved", maintenance: "maintenance",
};

export const methodLabel: Record<PaymentMethod, string> = {
  cash: "Cash", "upi-manual": "Manual UPI", online: "Online Zoho UPI", split: "Split payment",
};

export const transactionTypeLabel: Record<Transaction["kind"], string> = {
  session: "Gaming session bill", pos: "Food & tab order", booking: "Online booking", manual: "Manual collection",
};

export const ANALYTICS_ICON = BarChart3;
export const FINANCE_ICON = ReceiptIndianRupee;
export const SETTINGS_ICON = ShieldCheck;
export const ORGANIZATION_ICON = Store;
export const CONTROL_ICON = Gamepad2;
