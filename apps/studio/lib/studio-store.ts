import { create } from "zustand";
import {
  BOOKING_SEED,
  buildBookingSeed,
  buildSessionSeed,
  CUSTOMER_SEED,
  DEMO_NOW,
  formatLocalDateKey,
  makeReference,
  OUTLETS,
  PRODUCT_SEED,
  SESSION_SEED,
  STAFF_SEED,
  STATION_SEED,
  TRANSACTION_SEED,
  type Booking,
  type Customer,
  type Outlet,
  type PaymentMethod,
  type PosProduct,
  type Session,
  type StaffMember,
  type Station,
  type StationStatus,
  type StudioRole,
  type StudioTheme,
  type Transaction,
} from "@/lib/studio-data";
import {
  AI_SUGGESTIONS_SEED,
  CASH_LEAK_FLAGS_SEED,
  COMMERCIAL_DEPOSIT_TIERS,
  IDLE_HOURS_SEED,
  INITIAL_STAFF_PINS,
  KHATA_SEED,
  OWNER_ALERTS_SEED,
  PARTY_ENQUIRIES_SEED,
  PARTY_PACKAGES_SEED,
  PAYOUT_STATEMENTS_SEED,
  PRICING_RULES_SEED,
  TENANTS_SEED,
  TOURNAMENTS_SEED,
  WHATSAPP_CONSENT_SEED,
  WHATSAPP_WORKFLOWS_SEED,
  type AiPriceSuggestion,
  type CashLeakFlag,
  type CommercialAdminConfig,
  type DepositTier,
  type IdleHourSlot,
  type KhataAccount,
  type OwnerAlertRule,
  type PartyEnquiry,
  type PartyPackage,
  type PayoutStatementLine,
  type PricingRule,
  type TenantConfig,
  type Tournament,
  type WhatsappConsentEntry,
  type WhatsappWorkflow,
} from "@/lib/studio-demo-data";

export type CartLine = { productId: string; quantity: number };
export type SessionSnackLine = { id: string; sessionId: string; productName: string; quantity: number; totalPaise: number; addedAt: string };
export type AuditLogEntry = { id: string; actor: string; module: string; action: string; timestamp: string };

export type RegisterState = {
  isOpen: boolean;
  openedAt: string | null;
  openingCashPaise: number;
  expectedCashPaise: number;
  lastCountedPaise: number | null;
  lastVariancePaise: number | null;
};

type NewBooking = Omit<Booking, "id" | "status"> & { status?: Booking["status"] };
type NewCustomer = Omit<Customer, "id" | "visits" | "spendPaise" | "lastVisit" | "status" | "member"> & Partial<Pick<Customer, "member">>;
type NewStaff = Omit<StaffMember, "id" | "lastActive" | "status">;
type NewTransaction = Omit<Transaction, "id" | "createdAt" | "reference" | "status"> & Partial<Pick<Transaction, "reference" | "status">> & { cashPortionPaise?: number };

type StudioState = {
  organizationId: string;
  outletId: string;
  role: StudioRole;
  theme: StudioTheme;
  sidebarCollapsed: boolean;
  notifications: number;
  outlets: Outlet[];
  enabledAddons: string[];
  addonPricesPaise: Record<string, number>;
  stations: Station[];
  lockedStationIds: string[];
  sessions: Session[];
  sessionSnacks: SessionSnackLine[];
  bookings: Booking[];
  customers: Customer[];
  loyaltyCoins: Record<string, number>;
  referralBonusReferrerCoins: number;
  referralBonusFriendCoins: number;
  staff: StaffMember[];
  staffPins: Record<string, { pin: string; checkedIn: boolean; shift: string; checkInAt: string }>;
  transactions: Transaction[];
  products: PosProduct[];
  cart: CartLine[];
  khataAccounts: KhataAccount[];
  pricingRules: PricingRule[];
  aiSuggestions: AiPriceSuggestion[];
  whatsappWorkflows: WhatsappWorkflow[];
  consentLedger: WhatsappConsentEntry[];
  ownerAlerts: OwnerAlertRule[];
  cashLeakFlags: CashLeakFlag[];
  partyPackages: PartyPackage[];
  partyEnquiries: PartyEnquiry[];
  tournaments: Tournament[];
  tenants: TenantConfig[];
  idleHours: IdleHourSlot[];
  commercialConfig: CommercialAdminConfig;
  payoutStatements: PayoutStatementLine[];
  powerCostPerHourPaise: number;
  currentDateIso: string;
  focusedStationId: string | null;
  lastSettledTxId: string | null;
  whatsappNumber: string;
  whatsappConnected: boolean;
  auditEntries: AuditLogEntry[];
  register: RegisterState;
  toast: string | null;

  syncCurrentDate: (now: Date) => void;
  setFocusedStation: (stationId: string | null) => void;
  setOrganization: (id: string) => void;
  setOutlet: (id: string) => void;
  setRole: (role: StudioRole) => void;
  setTheme: (theme: StudioTheme) => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  setToast: (message: string | null) => void;

  runStationAction: (stationId: string, action: "start" | "pause" | "resume" | "extend" | "end", game?: string) => void;
  toggleStationLock: (stationId: string, locked?: boolean) => void;
  setStationStatus: (stationId: string, status: StationStatus) => void;
  createStation: (station: Omit<Station, "id">) => void;
  createOutlet: (outlet: Omit<Outlet, "id">) => void;

  setAddonEnabled: (addonId: string, enabled: boolean) => void;
  setAddonPrice: (addonId: string, pricePaise: number) => void;

  createBooking: (booking: NewBooking) => void;
  updateBookingStatus: (bookingId: string, status: Booking["status"]) => void;

  createCustomer: (customer: NewCustomer) => void;
  updateCustomer: (customerId: string, patch: Partial<Customer>) => void;
  awardLoyaltyCoins: (customerId: string, coins: number, reason: string) => void;
  updateReferralCoins: (referrerCoins: number, friendCoins: number) => void;

  createStaff: (staff: NewStaff) => void;
  updateStaff: (staffId: string, patch: Partial<StaffMember>) => void;
  checkInStaffPin: (staffId: string, pinAttempt: string) => boolean;

  addProductItem: (item: Omit<PosProduct, "id">) => void;
  updateProductStock: (productId: string, delta: number) => void;
  addCartProduct: (productId: string) => void;
  setCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  attachCartToSession: (sessionId: string) => void;
  chargeToKhata: (khataId: string, amountPaise: number, note: string) => void;
  settleKhata: (khataId: string, amountPaise: number) => void;

  updatePricingRule: (stationType: Station["type"], patch: Partial<PricingRule>) => void;
  resolveAiSuggestion: (suggestionId: string, decision: "accepted" | "overridden", overrideRatePaise?: number) => void;

  toggleWhatsappWorkflow: (workflowId: string, enabled: boolean) => void;
  toggleConsentEntry: (entryId: string) => void;
  toggleOwnerAlert: (alertId: OwnerAlertRule["id"]) => void;
  simulateOwnerAlert: (alertId: OwnerAlertRule["id"]) => void;
  sendIdleHourOffer: (idleId: string) => void;
  setWhatsappNumber: (number: string) => void;
  toggleWhatsappConnected: () => void;

  reviewCashLeakFlag: (flagId: string) => void;
  markTransactionSettled: (txId: string) => void;
  settleSessionBill: (params: {
    stationId: string;
    totalPaise: number;
    method: PaymentMethod;
    reference?: string;
    khataId?: string;
  }) => Transaction | null;
  addPartyEnquiry: (enquiry: Omit<PartyEnquiry, "id" | "status">) => void;
  updatePartyEnquiryStatus: (enquiryId: string, status: PartyEnquiry["status"]) => void;
  advanceTournamentMatch: (tournamentId: string, matchId: string, winner: string) => void;

  updateTenantConfig: (outletId: string, patch: Partial<TenantConfig>) => void;
  rotateTenantApiKey: (outletId: string) => void;

  setCommercialPayoutFrequency: (frequency: CommercialAdminConfig["payoutFrequency"]) => void;
  setCommercialDepositTier: (tier: DepositTier) => void;
  setPowerCostPerHour: (paise: number) => void;

  addTransaction: (transaction: NewTransaction) => Transaction;
  openRegister: (openingCashPaise: number) => void;
  closeRegister: (countedCashPaise: number) => void;
};

const demoIso = new Date(DEMO_NOW).toISOString();

const seedRegister: RegisterState = {
  isOpen: true,
  openedAt: new Date(new Date(DEMO_NOW).setHours(10, 0, 0, 0)).toISOString(),
  openingCashPaise: 200000,
  expectedCashPaise: 277000,
  lastCountedPaise: null,
  lastVariancePaise: null,
};

export const useStudioStore = create<StudioState>((set, get) => ({
  organizationId: "nexus-group",
  outletId: "bandra",
  role: "owner",
  theme: "dark",
  sidebarCollapsed: false,
  notifications: 3,
  outlets: OUTLETS.map((outlet) => ({ ...outlet })),
  enabledAddons: ["whatsapp", "dynamic-pricing"],
  addonPricesPaise: { memberships: 79900, wallet: 49900, analytics: 149900, whatsappRate: 48, "dynamic-pricing": 59900, tournaments: 39900, domain: 29900 },
  stations: STATION_SEED.map((station) => ({ ...station })),
  lockedStationIds: ["PC-02", "PC-07", "PC-09", "PC-10"],
  sessions: SESSION_SEED.map((session) => ({ ...session })),
  sessionSnacks: [
    { id: "SNK-01", sessionId: "SES-2408", productName: "Cold brew", quantity: 1, totalPaise: 16000, addedAt: "5:25 PM" },
    { id: "SNK-02", sessionId: "SES-2412", productName: "Masala fries", quantity: 2, totalPaise: 28000, addedAt: "5:40 PM" },
  ],
  bookings: BOOKING_SEED.map((booking) => ({ ...booking })),
  customers: CUSTOMER_SEED.map((customer) => ({ ...customer })),
  loyaltyCoins: {
    "CUS-1830": 620,
    "CUS-1831": 440,
    "CUS-1832": 290,
    "CUS-1835": 510,
    "CUS-1836": 180,
  },
  referralBonusReferrerCoins: 250,
  referralBonusFriendCoins: 150,
  staff: STAFF_SEED.map((staff) => ({ ...staff })),
  staffPins: { ...INITIAL_STAFF_PINS },
  transactions: TRANSACTION_SEED.map((transaction) => ({ ...transaction })),
  products: PRODUCT_SEED.map((product) => ({ ...product })),
  cart: [],
  khataAccounts: KHATA_SEED.map((entry) => ({ ...entry })),
  pricingRules: PRICING_RULES_SEED.map((rule) => ({ ...rule })),
  aiSuggestions: AI_SUGGESTIONS_SEED.map((suggestion) => ({ ...suggestion })),
  whatsappWorkflows: WHATSAPP_WORKFLOWS_SEED.map((workflow) => ({ ...workflow })),
  consentLedger: WHATSAPP_CONSENT_SEED.map((entry) => ({ ...entry })),
  ownerAlerts: OWNER_ALERTS_SEED.map((alert) => ({ ...alert })),
  cashLeakFlags: CASH_LEAK_FLAGS_SEED.map((flag) => ({ ...flag })),
  partyPackages: PARTY_PACKAGES_SEED.map((pkg) => ({ ...pkg })),
  partyEnquiries: PARTY_ENQUIRIES_SEED.map((enquiry) => ({ ...enquiry })),
  tournaments: TOURNAMENTS_SEED.map((tournament) => ({ ...tournament, matches: tournament.matches.map((match) => ({ ...match })) })),
  tenants: TENANTS_SEED.map((tenant) => ({ ...tenant })),
  idleHours: IDLE_HOURS_SEED.map((slot) => ({ ...slot })),
  commercialConfig: {
    payoutFrequency: "weekly",
    depositTier: "medium_10000",
    depositPaise: 1000000,
    standardPlatformBps: 59,
    discountedPlatformBps: 35,
    zohoUpiBps: 59,
    gamerConvenienceFeePaise: 500,
    walkInCommissionPaise: 0,
  },
  payoutStatements: PAYOUT_STATEMENTS_SEED.map((item) => ({ ...item })),
  powerCostPerHourPaise: 400,
  currentDateIso: demoIso,
  focusedStationId: "PC-01",
  lastSettledTxId: null,
  whatsappNumber: "+91 98201 00412",
  whatsappConnected: true,
  auditEntries: [
    { id: "AUD-301", actor: "Kunal Desai", module: "Day close & cash drawer", action: "Flagged 25% manual counter discount (CL-104)", timestamp: "Today · 3:40 PM" },
    { id: "AUD-302", actor: "System PC Agent", module: "Live floor", action: "Locked idle unassigned stations PC-02, PC-07, PC-09 & PC-10", timestamp: "Today · 4:10 PM" },
    { id: "AUD-303", actor: "Aarav Mehta", module: "Your charges", action: "Applied ₹10,000 refundable deposit tier (0.35% per booking)", timestamp: "Yesterday · 7:15 PM" },
  ],
  register: { ...seedRegister },
  toast: null,

  syncCurrentDate: (now) => {
    const nextKey = formatLocalDateKey(now);
    const currentKey = formatLocalDateKey(new Date(get().currentDateIso));
    if (nextKey === currentKey) return;
    set({
      currentDateIso: now.toISOString(),
      bookings: buildBookingSeed(now),
      sessions: buildSessionSeed(now),
    });
  },
  setFocusedStation: (focusedStationId) => set({ focusedStationId }),
  setOrganization: (organizationId) => {
    const firstOutlet = get().outlets.find((outlet) => outlet.orgId === organizationId);
    if (!firstOutlet) return;
    set({ organizationId, outletId: firstOutlet.id });
  },
  setOutlet: (outletId) => {
    const outlet = get().outlets.find((item) => item.id === outletId);
    if (outlet) set({ organizationId: outlet.orgId, outletId });
  },
  setRole: (role) => set({ role }),
  setTheme: (theme) => set({ theme }),
  toggleTheme: () => set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setToast: (toast) => set({ toast }),

  runStationAction: (stationId, action, game) => {
    const station = get().stations.find((item) => item.id === stationId);
    if (!station) return;
    const session = get().sessions.find((item) => item.id === station.sessionId);

    if (action === "start") {
      if (station.status === "maintenance") {
        set({ toast: `${stationId} is in maintenance and cannot start a session.` });
        return;
      }
      const id = makeReference("SES");
      const nextSession: Session = {
        id,
        customer: "Walk-in guest",
        stationId,
        game: game ?? "Open play",
        startedAt: demoIso,
        durationMinutes: 0,
        ratePaise: station.hourlyRatePaise,
        status: "active",
      };
      set((state) => ({
        stations: state.stations.map((item) =>
          item.id === stationId
            ? { ...item, status: "active", game: nextSession.game, customer: nextSession.customer, elapsedMinutes: 0, sessionId: id, note: undefined }
            : item,
        ),
        lockedStationIds: state.lockedStationIds.filter((lockedId) => lockedId !== stationId),
        sessions: [nextSession, ...state.sessions],
        toast: `${stationId} unlocked and walk-in session started.`,
      }));
      return;
    }

    if (!session) return;
    if (action === "pause") {
      set((state) => ({
        stations: state.stations.map((item) => (item.id === stationId ? { ...item, status: "paused" } : item)),
        sessions: state.sessions.map((item) => (item.id === session.id ? { ...item, status: "paused" } : item)),
        toast: `${stationId} is paused.`,
      }));
    } else if (action === "resume") {
      set((state) => ({
        stations: state.stations.map((item) => (item.id === stationId ? { ...item, status: "active" } : item)),
        sessions: state.sessions.map((item) => (item.id === session.id ? { ...item, status: "active" } : item)),
        toast: `${stationId} session resumed.`,
      }));
    } else if (action === "extend") {
      set((state) => ({
        stations: state.stations.map((item) => (item.id === stationId ? { ...item, elapsedMinutes: (item.elapsedMinutes ?? 0) + 30 } : item)),
        sessions: state.sessions.map((item) => (item.id === session.id ? { ...item, durationMinutes: item.durationMinutes + 30 } : item)),
        toast: `Added 30 minutes to ${stationId}.`,
      }));
    } else if (action === "end") {
      set((state) => ({
        stations: state.stations.map((item) =>
          item.id === stationId
            ? { ...item, status: "available", game: undefined, customer: undefined, sessionId: undefined, elapsedMinutes: undefined }
            : item,
        ),
        lockedStationIds: state.lockedStationIds.includes(stationId) ? state.lockedStationIds : [...state.lockedStationIds, stationId],
        sessions: state.sessions.map((item) => (item.id === session.id ? { ...item, status: "completed" } : item)),
        toast: `${stationId} ended and locked until the pending bill is cleared.`,
      }));
    }
  },

  toggleStationLock: (stationId, locked) =>
    set((state) => {
      const currentlyLocked = state.lockedStationIds.includes(stationId);
      const nextLocked = locked ?? !currentlyLocked;
      return {
        lockedStationIds: nextLocked
          ? currentlyLocked
            ? state.lockedStationIds
            : [...state.lockedStationIds, stationId]
          : state.lockedStationIds.filter((id) => id !== stationId),
        auditEntries: [
          {
            id: makeReference("AUD"),
            actor: "Counter Desk",
            module: "PC Lock",
            action: `${nextLocked ? "Locked" : "Unlocked"} ${stationId} tied to bill state`,
            timestamp: "Just now",
          },
          ...state.auditEntries,
        ],
        toast: `${stationId} ${nextLocked ? "locked (bill pending)" : "unlocked for play"}.`,
      };
    }),

  setStationStatus: (stationId, status) => {
    const station = get().stations.find((item) => item.id === stationId);
    if (!station) return;
    if (status === "active" && station.status !== "active") {
      get().runStationAction(stationId, "start");
      return;
    }
    if (status === "available" && station.sessionId) {
      get().runStationAction(stationId, "end");
      return;
    }
    set((state) => ({
      stations: state.stations.map((item) => (item.id === stationId ? { ...item, status } : item)),
      toast: `${stationId} status updated to ${status}.`,
    }));
  },

  createStation: (input) =>
    set((state) => ({
      stations: [
        { ...input, id: `${input.type}-${String(input.number).padStart(2, "0")}` },
        ...state.stations,
      ],
      toast: `${input.type}-${input.number} was added to stations.`,
    })),

  createOutlet: (input) =>
    set((state) => ({
      outlets: [{ ...input, id: input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") }, ...state.outlets],
      toast: `${input.name} was added to outlets.`,
    })),

  setAddonEnabled: (addonId, enabled) =>
    set((state) => ({
      enabledAddons: enabled ? [...new Set([...state.enabledAddons, addonId])] : state.enabledAddons.filter((item) => item !== addonId),
      toast: `${addonId} ${enabled ? "enabled" : "paused"} for this venue.`,
    })),
  setAddonPrice: (addonId, pricePaise) =>
    set((state) => ({
      addonPricesPaise: { ...state.addonPricesPaise, [addonId]: pricePaise },
    })),

  createBooking: (input) =>
    set((state) => ({
      bookings: [{ ...input, id: makeReference("BK"), status: input.status ?? "confirmed" }, ...state.bookings],
      stations: state.stations.map((station) =>
        station.id === input.stationId && station.status === "available"
          ? { ...station, status: "reserved", note: `Reserved · ${input.customer}` }
          : station,
      ),
      toast: `Booking created for ${input.customer}.`,
    })),

  updateBookingStatus: (bookingId, status) =>
    set((state) => {
      const booking = state.bookings.find((item) => item.id === bookingId);
      const nextBookings = state.bookings.map((item) => (item.id === bookingId ? { ...item, status } : item));
      if (status !== "arrived" || !booking) {
        return { bookings: nextBookings, toast: `${bookingId} marked ${status}.` };
      }
      const id = makeReference("SES");
      const stationRate = state.stations.find((item) => item.id === booking.stationId)?.hourlyRatePaise ?? 15000;
      return {
        bookings: nextBookings,
        focusedStationId: booking.stationId,
        lockedStationIds: state.lockedStationIds.filter((lockedId) => lockedId !== booking.stationId),
        stations: state.stations.map((item) =>
          item.id === booking.stationId
            ? { ...item, status: "active", customer: booking.customer, game: booking.game, elapsedMinutes: 0, sessionId: id, note: undefined }
            : item,
        ),
        sessions: [
          {
            id,
            customer: booking.customer,
            stationId: booking.stationId,
            bookingId: booking.id,
            game: booking.game,
            startedAt: state.currentDateIso,
            durationMinutes: 0,
            ratePaise: stationRate,
            status: "active",
          },
          ...state.sessions,
        ],
        toast: `${booking.customer} checked in on ${booking.stationId}.`,
      };
    }),

  createCustomer: (input) =>
    set((state) => ({
      customers: [
        { ...input, id: makeReference("CUS"), visits: 0, spendPaise: 0, member: input.member ?? "None", lastVisit: demoIso, status: "active" },
        ...state.customers,
      ],
      toast: `${input.name} added to CRM.`,
    })),
  updateCustomer: (customerId, patch) =>
    set((state) => ({
      customers: state.customers.map((customer) => (customer.id === customerId ? { ...customer, ...patch } : customer)),
      toast: "Customer profile updated.",
    })),
  awardLoyaltyCoins: (customerId, coins, reason) =>
    set((state) => ({
      loyaltyCoins: { ...state.loyaltyCoins, [customerId]: (state.loyaltyCoins[customerId] ?? 0) + coins },
      auditEntries: [
        { id: makeReference("AUD"), actor: "CRM", module: "Loyalty", action: `Granted ${coins} off-peak coins (${reason})`, timestamp: "Just now" },
        ...state.auditEntries,
      ],
      toast: `Added ${coins} non-withdrawable off-peak coins.`,
    })),
  updateReferralCoins: (referrerCoins, friendCoins) =>
    set({
      referralBonusReferrerCoins: referrerCoins,
      referralBonusFriendCoins: friendCoins,
      toast: "Updated referral coin reward values.",
    }),

  createStaff: (input) =>
    set((state) => ({
      staff: [{ ...input, id: makeReference("ST"), lastActive: "Invite sent just now", status: "invited" }, ...state.staff],
      toast: `Invite prepared for ${input.email}.`,
    })),
  updateStaff: (staffId, patch) =>
    set((state) => ({
      staff: state.staff.map((staff) => (staff.id === staffId ? { ...staff, ...patch } : staff)),
      toast: "Staff record updated.",
    })),
  checkInStaffPin: (staffId, pinAttempt) => {
    const entry = get().staffPins[staffId];
    if (!entry) return false;
    if (entry.pin !== pinAttempt.trim()) {
      set({ toast: "Invalid 4-digit staff PIN. Check-in blocked." });
      return false;
    }
    const nextCheckedIn = !entry.checkedIn;
    set((state) => ({
      staffPins: {
        ...state.staffPins,
        [staffId]: {
          ...entry,
          checkedIn: nextCheckedIn,
          checkInAt: nextCheckedIn ? "Checked in · 6:02 PM" : "Checked out · 6:02 PM",
        },
      },
      toast: `PIN verified · Shift ${nextCheckedIn ? "started" : "ended"} without selfie camera.`,
    }));
    return true;
  },

  addProductItem: (item) =>
    set((state) => ({
      products: [{ ...item, id: makeReference("PR") }, ...state.products],
      toast: `${item.name} added to food court menu.`,
    })),
  updateProductStock: (productId, delta) =>
    set((state) => ({
      products: state.products.map((item) => (item.id === productId ? { ...item, stock: Math.max(0, item.stock + delta) } : item)),
      toast: "Menu inventory updated.",
    })),
  addCartProduct: (productId) =>
    set((state) => {
      if (!state.products.some((item) => item.id === productId)) return state;
      const current = state.cart.find((line) => line.productId === productId);
      return {
        cart: current
          ? state.cart.map((line) => (line.productId === productId ? { ...line, quantity: line.quantity + 1 } : line))
          : [...state.cart, { productId, quantity: 1 }],
      };
    }),
  setCartQuantity: (productId, quantity) =>
    set((state) => ({
      cart: quantity <= 0
        ? state.cart.filter((line) => line.productId !== productId)
        : state.cart.map((line) => (line.productId === productId ? { ...line, quantity: Math.floor(quantity) } : line)),
    })),
  clearCart: () => set({ cart: [] }),
  attachCartToSession: (sessionId) => {
    const state = get();
    const session = state.sessions.find((item) => item.id === sessionId);
    if (!session || state.cart.length === 0) return;
    const newLines: SessionSnackLine[] = state.cart
      .map((line) => {
        const product = state.products.find((item) => item.id === line.productId);
        if (!product) return null;
        return {
          id: makeReference("SNK"),
          sessionId,
          productName: product.name,
          quantity: line.quantity,
          totalPaise: product.pricePaise * line.quantity,
          addedAt: "Just now",
        };
      })
      .filter((item): item is SessionSnackLine => item !== null);
    set((current) => ({
      sessionSnacks: [...newLines, ...current.sessionSnacks],
      cart: [],
      toast: `Attached ${newLines.length} snack item(s) to ${session.stationId} bill (${session.customer}).`,
    }));
  },
  chargeToKhata: (khataId, amountPaise, note) =>
    set((state) => ({
      khataAccounts: state.khataAccounts.map((acct) =>
        acct.id === khataId
          ? { ...acct, balancePaise: acct.balancePaise + amountPaise, lastActivity: `Today · ${note}` }
          : acct,
      ),
      cart: [],
      toast: "Order added to customer Khata tab.",
    })),
  settleKhata: (khataId, amountPaise) =>
    set((state) => ({
      khataAccounts: state.khataAccounts.map((acct) =>
        acct.id === khataId
          ? { ...acct, balancePaise: Math.max(0, acct.balancePaise - amountPaise), lastActivity: "Just now · Cleared via UPI" }
          : acct,
      ),
      toast: "Khata balance settled.",
    })),

  updatePricingRule: (stationType, patch) =>
    set((state) => {
      const nextRules = state.pricingRules.map((rule) => (rule.stationType === stationType ? { ...rule, ...patch } : rule));
      const baseChanged = patch.baseRatePaise !== undefined;
      return {
        pricingRules: nextRules,
        stations: baseChanged
          ? state.stations.map((station) =>
              station.type === stationType ? { ...station, hourlyRatePaise: patch.baseRatePaise! } : station,
            )
          : state.stations,
        toast: `${stationType} pricing rule saved.`,
      };
    }),
  resolveAiSuggestion: (suggestionId, decision, overrideRatePaise) =>
    set((state) => {
      const suggestion = state.aiSuggestions.find((item) => item.id === suggestionId);
      if (!suggestion) return state;
      const appliedRate = decision === "accepted" ? suggestion.suggestedRatePaise : overrideRatePaise ?? suggestion.currentRatePaise;
      return {
        aiSuggestions: state.aiSuggestions.map((item) =>
          item.id === suggestionId
            ? { ...item, status: decision, overrideRatePaise: decision === "overridden" ? appliedRate : undefined }
            : item,
        ),
        stations: state.stations.map((station) =>
          station.type === suggestion.stationType ? { ...station, hourlyRatePaise: appliedRate } : station,
        ),
        toast: `${decision === "accepted" ? "Accepted AI rate" : "Applied custom override"} for ${suggestion.stationType}.`,
      };
    }),

  toggleWhatsappWorkflow: (workflowId, enabled) =>
    set((state) => ({
      whatsappWorkflows: state.whatsappWorkflows.map((wf) => (wf.id === workflowId ? { ...wf, enabled } : wf)),
      toast: `WhatsApp automation ${enabled ? "enabled" : "paused"}.`,
    })),
  toggleConsentEntry: (entryId) =>
    set((state) => ({
      consentLedger: state.consentLedger.map((entry) =>
        entry.id === entryId ? { ...entry, optedIn: !entry.optedIn, updatedAt: demoIso } : entry,
      ),
      toast: "Updated customer WhatsApp consent ledger.",
    })),
  toggleOwnerAlert: (alertId) =>
    set((state) => ({
      ownerAlerts: state.ownerAlerts.map((alert) => (alert.id === alertId ? { ...alert, enabled: !alert.enabled } : alert)),
      toast: "Owner remote alert rule updated.",
    })),
  simulateOwnerAlert: (alertId) =>
    set((state) => ({
      ownerAlerts: state.ownerAlerts.map((alert) => (alert.id === alertId ? { ...alert, lastTriggered: "Just now (WhatsApp sent)" } : alert)),
      toast: "Test remote alert sent to owner WhatsApp.",
    })),
  sendIdleHourOffer: (idleId) =>
    set((state) => {
      const slot = state.idleHours.find((item) => item.id === idleId);
      return {
        idleHours: state.idleHours.map((item) => (item.id === idleId ? { ...item, offered: true } : item)),
        toast: slot ? `Sent ${slot.suggestedDiscountPct}% off-peak WhatsApp offer to ${slot.eligibleRegulars} regulars.` : "Offer dispatched.",
      };
    }),

  reviewCashLeakFlag: (flagId) =>
    set((state) => ({
      cashLeakFlags: state.cashLeakFlags.map((flag) => (flag.id === flagId ? { ...flag, status: "reviewed" } : flag)),
      auditEntries: [
        { id: makeReference("AUD"), actor: "Owner", module: "Cash control", action: `Reviewed cash-leak flag ${flagId}`, timestamp: "Just now" },
        ...state.auditEntries,
      ],
      toast: `Cash-leak flag ${flagId} marked reviewed.`,
    })),

  addPartyEnquiry: (enquiry) =>
    set((state) => ({
      partyEnquiries: [{ ...enquiry, id: makeReference("ENQ"), status: "new" }, ...state.partyEnquiries],
      toast: `Party enquiry logged for ${enquiry.contactName}.`,
    })),
  updatePartyEnquiryStatus: (enquiryId, status) =>
    set((state) => ({
      partyEnquiries: state.partyEnquiries.map((item) => (item.id === enquiryId ? { ...item, status } : item)),
      toast: `Party enquiry ${enquiryId} marked ${status}.`,
    })),
  advanceTournamentMatch: (tournamentId, matchId, winner) =>
    set((state) => ({
      tournaments: state.tournaments.map((trn) =>
        trn.id === tournamentId
          ? { ...trn, matches: trn.matches.map((match) => (match.id === matchId ? { ...match, winner } : match)) }
          : trn,
      ),
      toast: `${winner} advanced in bracket.`,
    })),

  updateTenantConfig: (outletId, patch) =>
    set((state) => ({
      tenants: state.tenants.map((tenant) => (tenant.outletId === outletId ? { ...tenant, ...patch } : tenant)),
      toast: "Multi-tenant website settings saved.",
    })),
  rotateTenantApiKey: (outletId) =>
    set((state) => ({
      tenants: state.tenants.map((tenant) =>
        tenant.outletId === outletId ? { ...tenant, apiKey: `mgs_live_${tenant.slug.slice(0, 6)}_${makeReference("K").slice(-6).toLowerCase()}` } : tenant,
      ),
      toast: "Generated a fresh tenant-scoped API key.",
    })),

  setCommercialPayoutFrequency: (payoutFrequency) =>
    set((state) => ({
      commercialConfig: { ...state.commercialConfig, payoutFrequency },
      toast: `Payout cadence updated to ${payoutFrequency} (Set by Book My Game).`,
    })),
  setCommercialDepositTier: (tier) =>
    set((state) => ({
      commercialConfig: {
        ...state.commercialConfig,
        depositTier: tier,
        depositPaise: COMMERCIAL_DEPOSIT_TIERS[tier].depositPaise,
      },
      toast: `${COMMERCIAL_DEPOSIT_TIERS[tier].label} active (100% refundable on exit).`,
    })),
  setPowerCostPerHour: (powerCostPerHourPaise) => set({ powerCostPerHourPaise }),

  setWhatsappNumber: (whatsappNumber) => set({ whatsappNumber }),
  toggleWhatsappConnected: () =>
    set((state) => ({
      whatsappConnected: !state.whatsappConnected,
      toast: !state.whatsappConnected ? "WhatsApp number connected for café alerts." : "WhatsApp number paused.",
    })),

  markTransactionSettled: (txId) =>
    set((state) => {
      const tx = state.transactions.find((item) => item.id === txId);
      if (!tx || tx.status === "settled") return state;
      return {
        transactions: state.transactions.map((item) => (item.id === txId ? { ...item, status: "settled" } : item)),
        toast: `Collected pending bill ${tx.id} (${tx.customer}).`,
      };
    }),

  settleSessionBill: ({ stationId, totalPaise, method, reference, khataId }) => {
    const state = get();
    const station = state.stations.find((item) => item.id === stationId);
    if (!station) return null;
    const session = state.sessions.find((item) => item.id === station.sessionId);
    const customerName = station.customer ?? "Walk-in guest";

    if (khataId) {
      get().chargeToKhata(khataId, totalPaise, `${stationId} session bill`);
    }
    const tx = get().addTransaction({
      customer: customerName,
      method,
      amountPaise: totalPaise,
      kind: "session",
      reference: reference?.trim() || makeReference(method === "cash" ? "CSH" : "UPI"),
      sessionId: session?.id,
      bookingId: session?.bookingId,
      stationId,
    });
    if (station.status === "active" || station.status === "paused") {
      get().runStationAction(station.id, "end");
    }
    get().toggleStationLock(station.id, false);
    set({ lastSettledTxId: tx.id, toast: `Settled ${station.id} (${tx.id}) — now visible on My statement.` });
    return tx;
  },

  addTransaction: (input) => {
    const { cashPortionPaise: explicitCashPortion, ...transactionInput } = input;
    const transaction: Transaction = {
      ...transactionInput,
      id: makeReference("TX"),
      createdAt: demoIso,
      reference: transactionInput.reference ?? makeReference(transactionInput.method === "cash" ? "CSH" : "PAY"),
      status: transactionInput.status ?? "settled",
    };
    const cashPortionPaise = explicitCashPortion ?? (transaction.method === "cash" ? transaction.amountPaise : 0);
    set((state) => ({
      transactions: [transaction, ...state.transactions],
      register:
        cashPortionPaise > 0 && state.register.isOpen
          ? { ...state.register, expectedCashPaise: state.register.expectedCashPaise + cashPortionPaise }
          : state.register,
      toast: `${makePaymentToast(transaction.method)} payment recorded for ${transaction.customer}.`,
    }));
    return transaction;
  },
  openRegister: (openingCashPaise) =>
    set({
      register: {
        ...get().register,
        isOpen: true,
        openedAt: demoIso,
        openingCashPaise,
        expectedCashPaise: openingCashPaise,
      },
      toast: "Cash register opened for a new shift.",
    }),
  closeRegister: (countedCashPaise) =>
    set((state) => {
      const variance = countedCashPaise - state.register.expectedCashPaise;
      const nextFlags =
        variance !== 0
          ? [
              {
                id: makeReference("CL"),
                staffName: "Shift Cashier",
                staffRole: "Cashier",
                category: "drawer-variance" as const,
                detail: `Shift close counted ${variance < 0 ? "short" : "over"} by ₹${Math.abs(variance / 100).toFixed(0)}`,
                impactPaise: Math.abs(variance),
                timestamp: demoIso,
                status: "flagged" as const,
              },
              ...state.cashLeakFlags,
            ]
          : state.cashLeakFlags;
      return {
        register: {
          ...state.register,
          isOpen: false,
          lastCountedPaise: countedCashPaise,
          lastVariancePaise: variance,
        },
        cashLeakFlags: nextFlags,
        toast: `Day-end reconciliation recorded with ${variance === 0 ? "no variance" : "a variance flag sent to owner"}.`,
      };
    }),
}));

function makePaymentToast(method: PaymentMethod): string {
  if (method === "upi-manual") return "Manually verified UPI";
  if (method === "online") return "Zoho UPI online";
  if (method === "split") return "Split";
  return "Cash";
}

export function cartAmounts(cart: CartLine[], products: PosProduct[] = PRODUCT_SEED): { subtotalPaise: number; taxPaise: number; totalPaise: number } {
  const subtotalPaise = cart.reduce((sum, line) => {
    const product = products.find((item) => item.id === line.productId);
    return sum + (product ? product.pricePaise * line.quantity : 0);
  }, 0);
  const taxPaise = Math.round((subtotalPaise * 18) / 100);
  return { subtotalPaise, taxPaise, totalPaise: subtotalPaise + taxPaise };
}

export function recordSplitPayment(cashPaise: number, upiPaise: number, reference: string, customer: string): Transaction | null {
  if (!Number.isSafeInteger(cashPaise) || !Number.isSafeInteger(upiPaise) || cashPaise < 0 || upiPaise < 0) return null;
  const store = useStudioStore.getState();
  const totalPaise = cartAmounts(store.cart, store.products).totalPaise;
  if (cashPaise + upiPaise !== totalPaise) return null;
  return store.addTransaction({
    customer,
    method: "split",
    amountPaise: totalPaise,
    cashPortionPaise: cashPaise,
    reference: `${cashPaise / 100} cash · ${reference || "UPI"}`,
    kind: "pos",
    status: "settled",
  });
}
