import type { Station } from "@/lib/studio-data";

export type PricingRule = {
  stationType: Station["type"];
  baseRatePaise: number;
  offPeakRatePaise: number;
  peakRatePaise: number;
  weekendRatePaise: number;
  studentDiscountPct: number;
  morningDiscountPct: number;
  happyHoursLabel: string;
  packageThreeHourPaise: number;
  perExtraControllerPaise: number;
  minimumSessionMinutes: 30 | 60;
  billingStepMinutes: 15 | 30;
  roundingMode: "nearest-10" | "exact";
  autoAdjustPeak: boolean;
};

export type AiPriceSuggestion = {
  id: string;
  stationType: Station["type"];
  windowLabel: string;
  reason: string;
  currentRatePaise: number;
  suggestedRatePaise: number;
  projectedExtraRevenuePaise: number;
  status: "pending" | "accepted" | "overridden";
  overrideRatePaise?: number;
};

export type WhatsappWorkflow = {
  id: string;
  category: "confirmation" | "reminder" | "no-show" | "win-back" | "off-peak" | "review";
  title: string;
  description: string;
  templatePreview: string;
  unitCostPaise: number;
  sentCount: number;
  enabled: boolean;
};

export type WhatsappConsentEntry = {
  id: string;
  customer: string;
  phone: string;
  optedIn: boolean;
  source: "Online booking" | "Walk-in counter" | "QR menu";
  updatedAt: string;
};

export type OwnerAlertRule = {
  id: "idle-peak" | "big-discount" | "drawer-mismatch" | "no-show";
  title: string;
  threshold: string;
  enabled: boolean;
  lastTriggered: string;
};

export type CashLeakFlag = {
  id: string;
  staffName: string;
  staffRole: string;
  category: "void" | "discount" | "manual-time-edit" | "drawer-variance";
  detail: string;
  impactPaise: number;
  timestamp: string;
  status: "flagged" | "reviewed";
};

export type KhataAccount = {
  id: string;
  customer: string;
  phone: string;
  balancePaise: number;
  limitPaise: number;
  lastActivity: string;
};

export type PartyPackage = {
  id: string;
  name: string;
  category: "Birthday" | "Corporate" | "Bootcamp";
  playersIncluded: number;
  durationHours: number;
  pricePaise: number;
  depositPct: number;
  includes: string;
};

export type PartyEnquiry = {
  id: string;
  contactName: string;
  phone: string;
  packageName: string;
  eventDate: string;
  guests: number;
  depositPaise: number;
  status: "new" | "quoted" | "deposit-paid";
};

export type TournamentMatch = {
  id: string;
  round: "Quarter-final" | "Semi-final" | "Final";
  playerA: string;
  playerB: string;
  winner?: string;
};

export type Tournament = {
  id: string;
  title: string;
  game: string;
  entryFeePaise: number;
  registeredCount: number;
  maxTeams: number;
  status: "open" | "live" | "completed";
  payoutNote: string;
  matches: TournamentMatch[];
};

export type TenantWebsiteTemplate = "dark-esports" | "copper-lounge" | "minimal-cafe";

export type TenantConfig = {
  outletId: string;
  slug: string;
  subdomain: string;
  customDomain: string;
  dnsVerified: boolean;
  template: TenantWebsiteTemplate;
  headline: string;
  apiKey: string;
  webhookEnabled: boolean;
  perCafeWhatsapp: boolean;
  routePaymentsViaBookMyGame: boolean;
};

export type DepositTier = "standard_0" | "small_5000" | "medium_10000" | "large_15000";

export type CommercialAdminConfig = {
  payoutFrequency: "weekly" | "monthly";
  depositTier: DepositTier;
  depositPaise: number;
  standardPlatformBps: number; // 59 = 0.59%
  discountedPlatformBps: number; // 35 = 0.35% with refundable deposit
  zohoUpiBps: number; // 59 = ~0.59% passed through at cost
  gamerConvenienceFeePaise: number; // 500 = ₹5
  walkInCommissionPaise: number; // 0
};

export type IdleHourSlot = {
  id: string;
  windowLabel: string;
  emptyStations: number;
  utilizationPct: number;
  suggestedDiscountPct: number;
  eligibleRegulars: number;
  estimatedBlastCostPaise: number;
  offered: boolean;
};

export const PRICING_RULES_SEED: PricingRule[] = [
  {
    stationType: "PC",
    baseRatePaise: 15000,
    offPeakRatePaise: 11000,
    peakRatePaise: 18000,
    weekendRatePaise: 19000,
    studentDiscountPct: 15,
    morningDiscountPct: 25,
    happyHoursLabel: "12:00 PM – 4:00 PM Mon–Thu",
    packageThreeHourPaise: 39000,
    perExtraControllerPaise: 0,
    minimumSessionMinutes: 30,
    billingStepMinutes: 15,
    roundingMode: "nearest-10",
    autoAdjustPeak: true,
  },
  {
    stationType: "PS5",
    baseRatePaise: 22000,
    offPeakRatePaise: 17000,
    peakRatePaise: 26000,
    weekendRatePaise: 28000,
    studentDiscountPct: 10,
    morningDiscountPct: 20,
    happyHoursLabel: "1:00 PM – 4:00 PM Mon–Thu",
    packageThreeHourPaise: 58000,
    perExtraControllerPaise: 8000,
    minimumSessionMinutes: 60,
    billingStepMinutes: 30,
    roundingMode: "nearest-10",
    autoAdjustPeak: true,
  },
  {
    stationType: "VR",
    baseRatePaise: 30000,
    offPeakRatePaise: 24000,
    peakRatePaise: 35000,
    weekendRatePaise: 38000,
    studentDiscountPct: 10,
    morningDiscountPct: 15,
    happyHoursLabel: "12:00 PM – 3:00 PM Mon–Thu",
    packageThreeHourPaise: 78000,
    perExtraControllerPaise: 0,
    minimumSessionMinutes: 30,
    billingStepMinutes: 15,
    roundingMode: "nearest-10",
    autoAdjustPeak: false,
  },
];

export const AI_SUGGESTIONS_SEED: AiPriceSuggestion[] = [
  {
    id: "AI-01",
    stationType: "PC",
    windowLabel: "Tue–Thu · 2:00 PM – 5:00 PM (Off-peak)",
    reason: "4 of 9 RTX rigs sat idle for 3 afternoons straight; dropping ₹150 → ₹100 lifts fill to ~68%.",
    currentRatePaise: 15000,
    suggestedRatePaise: 10000,
    projectedExtraRevenuePaise: 420000,
    status: "pending",
  },
  {
    id: "AI-02",
    stationType: "PS5",
    windowLabel: "Fri–Sun · 6:00 PM – 10:00 PM (Peak)",
    reason: "92% occupancy + waitlist last weekend; +₹40/hr peak bump adds margin with zero booking drop.",
    currentRatePaise: 22000,
    suggestedRatePaise: 26000,
    projectedExtraRevenuePaise: 310000,
    status: "pending",
  },
  {
    id: "AI-03",
    stationType: "VR",
    windowLabel: "Sat Morning · 10:00 AM – 1:00 PM",
    reason: "Morning VR booths convert well with student & family combos at ₹240/hr.",
    currentRatePaise: 30000,
    suggestedRatePaise: 24000,
    projectedExtraRevenuePaise: 192000,
    status: "accepted",
  },
];

export const GOOGLE_REVIEW_LINK = "https://g.page/r/bandra-gaming-arena/review";

export const WHATSAPP_WORKFLOWS_SEED: WhatsappWorkflow[] = [
  {
    id: "WA-CONF",
    category: "confirmation",
    title: "Instant booking confirmation + station code",
    description: "Sent immediately after Zoho UPI checkout or counter hold.",
    templatePreview: "Hi {{name}}, your {{station}} slot at {{cafe}} is confirmed for {{time}}. Booking ID: {{id}}.",
    unitCostPaise: 15,
    sentCount: 148,
    enabled: true,
  },
  {
    id: "WA-REM",
    category: "reminder",
    title: "30-min arrival reminder",
    description: "Cuts late arrivals and peak-hour no-shows.",
    templatePreview: "Heads up {{name}} — your {{station}} warm-up starts in 30 mins at {{cafe}}. Reply RESCHEDULE if delayed.",
    unitCostPaise: 15,
    sentCount: 132,
    enabled: true,
  },
  {
    id: "WA-NOSHOW",
    category: "no-show",
    title: "No-show gentle recovery",
    description: "Follows up 15 mins after missed hold to convert into later off-peak play.",
    templatePreview: "Missed you at {{time}}, {{name}}. Your seat expired, but you can rebook an evening or afternoon slot at {{bookingUrl}}.",
    unitCostPaise: 48,
    sentCount: 11,
    enabled: true,
  },
  {
    id: "WA-OFFPEAK",
    category: "off-peak",
    title: "Off-peak empty seat offer",
    description: "Targets local regulars who opted in during 2 PM – 5 PM idle dips.",
    templatePreview: "4 RTX PCs open right now (2–5 PM) at ₹100/hr. Grab yours on {{bookingUrl}} — walk-ins welcome too.",
    unitCostPaise: 48,
    sentCount: 74,
    enabled: true,
  },
  {
    id: "WA-WINBACK",
    category: "win-back",
    title: "14-day win-back nudge",
    description: "Invites regulars who have not visited in 2+ weeks.",
    templatePreview: "Long time no clutch, {{name}}! Drop by {{cafe}} this week — view open rigs live at {{bookingUrl}}.",
    unitCostPaise: 48,
    sentCount: 39,
    enabled: false,
  },
  {
    id: "WA-REVIEW",
    category: "review",
    title: "Google review request (compliant equal link)",
    description: "Sent 45 mins after check-out. Every player gets the identical public review link — zero score gating, zero rewards.",
    templatePreview: `Thanks for playing at {{cafe}}, {{name}}! Share an honest review on Google: ${GOOGLE_REVIEW_LINK}`,
    unitCostPaise: 15,
    sentCount: 96,
    enabled: true,
  },
];

export const WHATSAPP_CONSENT_SEED: WhatsappConsentEntry[] = [
  { id: "WC-1", customer: "Rohan Mehta", phone: "+91 98201 44120", optedIn: true, source: "Online booking", updatedAt: "2026-11-29T16:15:00+05:30" },
  { id: "WC-2", customer: "Anaya Shah", phone: "+91 98204 71802", optedIn: true, source: "Online booking", updatedAt: "2026-11-29T14:10:00+05:30" },
  { id: "WC-3", customer: "Kabir Rao", phone: "+91 98190 52019", optedIn: true, source: "Walk-in counter", updatedAt: "2026-11-28T19:40:00+05:30" },
  { id: "WC-4", customer: "Sana Khan", phone: "+91 98332 61094", optedIn: false, source: "QR menu", updatedAt: "2026-11-27T18:22:00+05:30" },
  { id: "WC-5", customer: "Vikram Joshi", phone: "+91 99208 11932", optedIn: true, source: "Walk-in counter", updatedAt: "2026-11-27T15:05:00+05:30" },
];

export const OWNER_ALERTS_SEED: OwnerAlertRule[] = [
  { id: "idle-peak", title: "Idle station alert", threshold: "≥ 3 rigs idle for 45 mins during peak (5–10 PM)", enabled: true, lastTriggered: "Yesterday, 6:15 PM" },
  { id: "big-discount", title: "Big discount alert", threshold: "Counter discount > 20% or ₹150+", enabled: true, lastTriggered: "Today, 3:40 PM" },
  { id: "drawer-mismatch", title: "Cash drawer mismatch alert", threshold: "Register variance > ₹50 at shift close", enabled: true, lastTriggered: "2 days ago" },
  { id: "no-show", title: "Online booking no-show alert", threshold: "Confirmed booking unclaimed +15 mins past slot", enabled: true, lastTriggered: "Today, 5:15 PM" },
];

export const CASH_LEAK_FLAGS_SEED: CashLeakFlag[] = [
  { id: "CL-104", staffName: "Nikhil Verma", staffRole: "Cashier", category: "discount", detail: "Applied 25% manual discount on SES-2409 without manager code", impactPaise: 9000, timestamp: "2026-11-29T15:40:00+05:30", status: "flagged" },
  { id: "CL-103", staffName: "Dev Patel", staffRole: "Receptionist", category: "manual-time-edit", detail: "Reduced billed elapsed time by 20 min on PC-07 walk-in", impactPaise: 5000, timestamp: "2026-11-29T13:15:00+05:30", status: "flagged" },
  { id: "CL-102", staffName: "Nikhil Verma", staffRole: "Cashier", category: "void", detail: "Voided 2x Cold Brew line after Kitchen ticket print on POS-118", impactPaise: 24000, timestamp: "2026-11-28T21:05:00+05:30", status: "reviewed" },
  { id: "CL-101", staffName: "Meera Nair", staffRole: "Manager", category: "drawer-variance", detail: "Shift handover counted ₹120 short vs expected register total", impactPaise: 12000, timestamp: "2026-11-27T23:10:00+05:30", status: "reviewed" },
];

export const KHATA_SEED: KhataAccount[] = [
  { id: "KH-01", customer: "Rohan Mehta", phone: "+91 98201 44120", balancePaise: 42000, limitPaise: 150000, lastActivity: "Today · Snack + 1h extension" },
  { id: "KH-02", customer: "Ishaan Patil", phone: "+91 98921 30118", balancePaise: 65000, limitPaise: 200000, lastActivity: "Yesterday · Squad PS5 tab" },
  { id: "KH-03", customer: "Kabir Rao", phone: "+91 98190 52019", balancePaise: 0, limitPaise: 100000, lastActivity: "Cleared via UPI on 27 Nov" },
];

export const PARTY_PACKAGES_SEED: PartyPackage[] = [
  {
    id: "PKG-BDAY",
    name: "Birthday Squad Lockout",
    category: "Birthday",
    playersIncluded: 10,
    durationHours: 3,
    pricePaise: 599900,
    depositPct: 30,
    includes: "10 RTX PCs or 2 PS5 couches · 10 cold brews + loaded fries · Dedicated LAN lobby",
  },
  {
    id: "PKG-CORP",
    name: "Corporate Team Offsite",
    category: "Corporate",
    playersIncluded: 20,
    durationHours: 4,
    pricePaise: 1299900,
    depositPct: 40,
    includes: "Full PC + PS5 lounge · Bracket host · Snacks platter & GST B2B tax invoice",
  },
  {
    id: "PKG-BOOT",
    name: "Collegiate Bootcamp Pack",
    category: "Bootcamp",
    playersIncluded: 6,
    durationHours: 4,
    pricePaise: 420000,
    depositPct: 25,
    includes: "6 tournament-spec 240Hz PCs · Off-peak afternoon slot · Fiber scrim setup",
  },
];

export const PARTY_ENQUIRIES_SEED: PartyEnquiry[] = [
  { id: "ENQ-91", contactName: "Aryan Kapoor", phone: "+91 98209 33104", packageName: "Birthday Squad Lockout", eventDate: "2026-12-06", guests: 12, depositPaise: 180000, status: "deposit-paid" },
  { id: "ENQ-92", contactName: "Rhea D'Souza", phone: "+91 98195 41002", packageName: "Corporate Team Offsite", eventDate: "2026-12-12", guests: 18, depositPaise: 520000, status: "quoted" },
];

export const TOURNAMENTS_SEED: Tournament[] = [
  {
    id: "TRN-VAL-11",
    title: "Bandra Sunday Valorant 5v5",
    game: "Valorant",
    entryFeePaise: 50000,
    registeredCount: 8,
    maxTeams: 8,
    status: "live",
    payoutNote: "Entry fee collected on mygamingslot.com via Zoho UPI. Prizes settled directly at café (outside platform).",
    matches: [
      { id: "M-QF1", round: "Quarter-final", playerA: "Team Ghost", playerB: "Bandra Five", winner: "Team Ghost" },
      { id: "M-QF2", round: "Quarter-final", playerA: "Khar Clutch", playerB: "Pali Peekers", winner: "Khar Clutch" },
      { id: "M-SF1", round: "Semi-final", playerA: "Team Ghost", playerB: "Khar Clutch", winner: "Team Ghost" },
      { id: "M-FIN", round: "Final", playerA: "Team Ghost", playerB: "Juhu Aimers" },
    ],
  },
  {
    id: "TRN-FC-26",
    title: "Friday Night EA FC 26 Knockout",
    game: "EA SPORTS FC 26",
    entryFeePaise: 25000,
    registeredCount: 12,
    maxTeams: 16,
    status: "open",
    payoutNote: "Entry fee via Zoho UPI on mygamingslot.com. Trophy & prize settled offline by venue.",
    matches: [
      { id: "M-FC1", round: "Semi-final", playerA: "Ishaan P.", playerB: "Kabir R." },
      { id: "M-FC2", round: "Semi-final", playerA: "Rohan M.", playerB: "TBD" },
    ],
  },
];

export const TENANTS_SEED: TenantConfig[] = [
  {
    outletId: "bandra",
    slug: "bandra-arena",
    subdomain: "bandra-arena.mygamingslot.com",
    customDomain: "book.bandraarena.in",
    dnsVerified: true,
    template: "copper-lounge",
    headline: "Book 240Hz RTX PCs & PS5 Lounges in Bandra West — Live Availability",
    apiKey: "mgs_live_bandra_92f4c81a",
    webhookEnabled: true,
    perCafeWhatsapp: true,
    routePaymentsViaBookMyGame: true,
  },
  {
    outletId: "andheri",
    slug: "andheri-station",
    subdomain: "andheri-station.mygamingslot.com",
    customDomain: "slots.andherigaming.com",
    dnsVerified: false,
    template: "dark-esports",
    headline: "Zero Walk-In Surprises — Reserve RTX 4080 Rigs in Andheri",
    apiKey: "mgs_live_andheri_44e9b10c",
    webhookEnabled: true,
    perCafeWhatsapp: true,
    routePaymentsViaBookMyGame: true,
  },
];

export const IDLE_HOURS_SEED: IdleHourSlot[] = [
  {
    id: "IDLE-1",
    windowLabel: "Tue–Thu · 2:00 PM – 5:00 PM",
    emptyStations: 5,
    utilizationPct: 28,
    suggestedDiscountPct: 25,
    eligibleRegulars: 38,
    estimatedBlastCostPaise: 38 * 48,
    offered: false,
  },
  {
    id: "IDLE-2",
    windowLabel: "Mon · 11:00 AM – 2:00 PM",
    emptyStations: 7,
    utilizationPct: 19,
    suggestedDiscountPct: 30,
    eligibleRegulars: 24,
    estimatedBlastCostPaise: 24 * 48,
    offered: false,
  },
];

export const OWNER_TRANSPARENCY_DISCLOSURE = [
  "PIN check-in & shift start/end timestamps (zero selfie camera tracking)",
  "Counter voids, >15% discounts, and manual elapsed-time overrides",
  "Cash drawer opening float, UPI reference numbers, and closeout variance",
  "Station bill lock/unlock history tied directly to active customer tabs",
];

export const COMMERCIAL_DEPOSIT_TIERS: Record<
  DepositTier,
  { label: string; depositPaise: number; platformBps: number; note: string }
> = {
  standard_0: {
    label: "₹0 deposit (Standard open tier)",
    depositPaise: 0,
    platformBps: 59,
    note: "0.59% Book My Game fee (0.50% + 18% GST) + ~0.59% Zoho UPI · ₹0 walk-ins",
  },
  small_5000: {
    label: "₹5,000 refundable deposit (≤12 stations)",
    depositPaise: 500000,
    platformBps: 45,
    note: "Lower 0.45% Book My Game fee + ~0.59% Zoho UPI · 100% refundable on exit",
  },
  medium_10000: {
    label: "₹10,000 refundable deposit (13–25 stations)",
    depositPaise: 1000000,
    platformBps: 35,
    note: "Lower 0.35% Book My Game fee + ~0.59% Zoho UPI · 100% refundable on exit",
  },
  large_15000: {
    label: "₹15,000 refundable deposit (26+ stations / multi-zone)",
    depositPaise: 1500000,
    platformBps: 25,
    note: "Lowest 0.25% Book My Game fee + ~0.59% Zoho UPI · 100% refundable on exit",
  },
};

export type PayoutStatementLine = {
  id: string;
  windowLabel: string;
  settledDate: string;
  grossOnlinePaise: number;
  platformSharePaise: number;
  platformShareRateLabel: string;
  gatewayFeePaise: number;
  gatewayDetailLabel: string;
  netPayoutPaise: number;
  status: "owed" | "paid";
};

export const PAYOUT_STATEMENTS_SEED: PayoutStatementLine[] = [
  {
    id: "PO-2026-W49",
    windowLabel: "Current payout cycle (owed to café)",
    settledDate: "Next payout",
    grossOnlinePaise: 8_450_000, // ₹84,500.00
    platformSharePaise: 29_575, // ₹295.75 (0.35%)
    platformShareRateLabel: "0.35% (₹10,000 deposit tier)",
    gatewayFeePaise: 49_855, // ₹498.55 (~0.59%)
    gatewayDetailLabel: "Payout to your bank · Zoho, at cost",
    netPayoutPaise: 8_370_570, // ₹83,705.70
    status: "owed",
  },
  {
    id: "PO-2026-W48",
    windowLabel: "Previous 7-day cycle",
    settledDate: "7 days ago",
    grossOnlinePaise: 7_820_000,
    platformSharePaise: 27_370,
    platformShareRateLabel: "0.35%",
    gatewayFeePaise: 46_138,
    gatewayDetailLabel: "Payout to your bank · Zoho, at cost",
    netPayoutPaise: 7_746_492,
    status: "paid",
  },
  {
    id: "PO-2026-W47",
    windowLabel: "Prior 7-day cycle",
    settledDate: "14 days ago",
    grossOnlinePaise: 7_140_000,
    platformSharePaise: 24_990,
    platformShareRateLabel: "0.35%",
    gatewayFeePaise: 42_126,
    gatewayDetailLabel: "Payout to your bank · Zoho, at cost",
    netPayoutPaise: 7_072_884,
    status: "paid",
  },
];

export function computeNextPayoutLabel(baseDate: Date, frequency: "weekly" | "monthly"): string {
  const next = new Date(baseDate);
  if (frequency === "monthly") {
    next.setMonth(next.getMonth() + 1, 1);
  } else {
    const day = next.getDay(); // 0 Sun .. 6 Sat
    const daysUntilMonday = day === 1 ? 7 : (8 - day) % 7 || 7;
    next.setDate(next.getDate() + daysUntilMonday);
  }
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(next);
}

export const INITIAL_STAFF_PINS: Record<string, { pin: string; checkedIn: boolean; shift: string; checkInAt: string }> = {
  "ST-102": { pin: "1101", checkedIn: true, shift: "10:00 AM – 8:00 PM", checkInAt: "10:04 AM" },
  "ST-103": { pin: "2402", checkedIn: true, shift: "12:00 PM – 9:00 PM", checkInAt: "12:02 PM" },
  "ST-104": { pin: "4821", checkedIn: true, shift: "2:00 PM – 11:00 PM", checkInAt: "1:58 PM" },
  "ST-105": { pin: "7319", checkedIn: false, shift: "4:00 PM – 12:00 AM", checkInAt: "Not checked in" },
  "ST-106": { pin: "5590", checkedIn: false, shift: "6:00 PM – 1:00 AM", checkInAt: "Not checked in" },
};
