import { create } from "zustand";
import {
  BOOKING_SEED,
  CUSTOMER_SEED,
  makeReference,
  OUTLETS,
  PRODUCT_SEED,
  SESSION_SEED,
  STAFF_SEED,
  STATION_SEED,
  TRANSACTION_SEED,
  type Booking,
  type Customer,
  type PaymentMethod,
  type Outlet,
  type Session,
  type StaffMember,
  type Station,
  type StationStatus,
  type StudioRole,
  type StudioTheme,
  type Transaction,
} from "@/lib/studio-data";

export type CartLine = { productId: string; quantity: number };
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
  sessions: Session[];
  bookings: Booking[];
  customers: Customer[];
  staff: StaffMember[];
  transactions: Transaction[];
  cart: CartLine[];
  register: RegisterState;
  toast: string | null;
  setOrganization: (id: string) => void;
  setOutlet: (id: string) => void;
  setRole: (role: StudioRole) => void;
  setTheme: (theme: StudioTheme) => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  setToast: (message: string | null) => void;
  runStationAction: (stationId: string, action: "start" | "pause" | "resume" | "extend" | "end", game?: string) => void;
  setStationStatus: (stationId: string, status: StationStatus) => void;
  createStation: (station: Omit<Station, "id">) => void;
  createOutlet: (outlet: Omit<Outlet, "id">) => void;
  setAddonEnabled: (addonId: string, enabled: boolean) => void;
  setAddonPrice: (addonId: string, pricePaise: number) => void;
  createBooking: (booking: NewBooking) => void;
  updateBookingStatus: (bookingId: string, status: Booking["status"]) => void;
  createCustomer: (customer: NewCustomer) => void;
  updateCustomer: (customerId: string, patch: Partial<Customer>) => void;
  createStaff: (staff: NewStaff) => void;
  updateStaff: (staffId: string, patch: Partial<StaffMember>) => void;
  addCartProduct: (productId: string) => void;
  setCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  addTransaction: (transaction: NewTransaction) => Transaction;
  openRegister: (openingCashPaise: number) => void;
  closeRegister: (countedCashPaise: number) => void;
};

const seedRegister: RegisterState = {
  isOpen: true,
  openedAt: new Date(new Date().setHours(10, 0, 0, 0)).toISOString(),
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
  enabledAddons: [],
  addonPricesPaise: { memberships: 79900, wallet: 49900, analytics: 149900, whatsappRate: 35 },
  stations: STATION_SEED.map((station) => ({ ...station })),
  sessions: SESSION_SEED.map((session) => ({ ...session })),
  bookings: BOOKING_SEED.map((booking) => ({ ...booking })),
  customers: CUSTOMER_SEED.map((customer) => ({ ...customer })),
  staff: STAFF_SEED.map((staff) => ({ ...staff })),
  transactions: TRANSACTION_SEED.map((transaction) => ({ ...transaction })),
  cart: [],
  register: { ...seedRegister },
  toast: null,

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
        startedAt: new Date().toISOString(),
        durationMinutes: 0,
        ratePaise: station.hourlyRatePaise,
        status: "active",
      };
      set((state) => ({
        stations: state.stations.map((item) => item.id === stationId ? { ...item, status: "active", game: nextSession.game, customer: nextSession.customer, elapsedMinutes: 0, sessionId: id, note: undefined } : item),
        sessions: [nextSession, ...state.sessions],
        toast: `Session started on ${stationId}.`,
      }));
      return;
    }

    if (!session) return;
    if (action === "pause") {
      set((state) => ({ stations: state.stations.map((item) => item.id === stationId ? { ...item, status: "paused" } : item), sessions: state.sessions.map((item) => item.id === session.id ? { ...item, status: "paused" } : item), toast: `${stationId} is paused.` }));
    } else if (action === "resume") {
      set((state) => ({ stations: state.stations.map((item) => item.id === stationId ? { ...item, status: "active" } : item), sessions: state.sessions.map((item) => item.id === session.id ? { ...item, status: "active" } : item), toast: `${stationId} session resumed.` }));
    } else if (action === "extend") {
      set((state) => ({ stations: state.stations.map((item) => item.id === stationId ? { ...item, elapsedMinutes: (item.elapsedMinutes ?? 0) + 30 } : item), sessions: state.sessions.map((item) => item.id === session.id ? { ...item, durationMinutes: item.durationMinutes + 30 } : item), toast: `Added 30 minutes to ${stationId}.` }));
    } else if (action === "end") {
      set((state) => ({ stations: state.stations.map((item) => item.id === stationId ? { ...item, status: "available", game: undefined, customer: undefined, sessionId: undefined, elapsedMinutes: undefined } : item), sessions: state.sessions.map((item) => item.id === session.id ? { ...item, status: "completed" } : item), toast: `${stationId} session ended. Review the balance before collecting.` }));
    }
  },

  setStationStatus: (stationId, status) => {
    const station = get().stations.find((item) => item.id === stationId);
    if (!station) return;
    if (status === "active" && station.status !== "active") {
      get().runStationAction(stationId, "start");
      return;
    }
    set((state) => ({ stations: state.stations.map((item) => item.id === stationId ? { ...item, status } : item), toast: `${stationId} status set to ${status}.` }));
  },
  createStation: (station) => set((state) => ({ stations: [...state.stations, { ...station, id: `${station.type}-${station.number.padStart(2, "0")}` }], toast: "Gaming station added to this outlet." })),
  createOutlet: (outlet) => set((state) => ({ outlets: [...state.outlets, { ...outlet, id: makeReference("OUT") }], toast: `${outlet.name} was added to the outlet list.` })),
  setAddonEnabled: (addonId, enabled) => set((state) => ({ enabledAddons: enabled ? [...new Set([...state.enabledAddons, addonId])] : state.enabledAddons.filter((id) => id !== addonId), toast: `${addonId} ${enabled ? "activated" : "paused"} in demo state.` })),
  setAddonPrice: (addonId, pricePaise) => set((state) => ({ addonPricesPaise: Number.isSafeInteger(pricePaise) && pricePaise >= 0 ? { ...state.addonPricesPaise, [addonId]: pricePaise } : state.addonPricesPaise })),

  createBooking: (input) => {
    const booking: Booking = { ...input, id: makeReference("BK"), status: input.status ?? "confirmed" };
    set((state) => ({
      bookings: [booking, ...state.bookings],
      stations: state.stations.map((station) => station.id === booking.stationId && station.status === "available" ? { ...station, status: "reserved", note: `Reserved for ${booking.customer}` } : station),
      toast: `Reservation ${booking.id} confirmed.`,
    }));
  },
  updateBookingStatus: (bookingId, status) => set((state) => {
    const booking = state.bookings.find((item) => item.id === bookingId);
    return {
      bookings: state.bookings.map((item) => item.id === bookingId ? { ...item, status } : item),
      stations: booking && status === "cancelled" ? state.stations.map((station) => station.id === booking.stationId && station.status === "reserved" ? { ...station, status: "available", note: undefined } : station) : state.stations,
      toast: status === "arrived" ? `${booking?.customer ?? "Guest"} checked in.` : status === "cancelled" ? "Reservation cancelled." : "Reservation updated.",
    };
  }),

  createCustomer: (input) => set((state) => ({ customers: [{ ...input, id: makeReference("CUS"), visits: 0, spendPaise: 0, member: input.member ?? "None", lastVisit: new Date().toISOString(), status: "active" }, ...state.customers], toast: `${input.name} was added to customers.` })),
  updateCustomer: (customerId, patch) => set((state) => ({ customers: state.customers.map((customer) => customer.id === customerId ? { ...customer, ...patch } : customer), toast: "Customer profile updated." })),
  createStaff: (input) => set((state) => ({ staff: [{ ...input, id: makeReference("ST"), lastActive: "Invite sent just now", status: "invited" }, ...state.staff], toast: `Invite prepared for ${input.email}.` })),
  updateStaff: (staffId, patch) => set((state) => ({ staff: state.staff.map((staff) => staff.id === staffId ? { ...staff, ...patch } : staff), toast: "Staff record updated." })),

  addCartProduct: (productId) => set((state) => {
    if (!PRODUCT_SEED.some((item) => item.id === productId)) return state;
    const current = state.cart.find((line) => line.productId === productId);
    return { cart: current ? state.cart.map((line) => line.productId === productId ? { ...line, quantity: line.quantity + 1 } : line) : [...state.cart, { productId, quantity: 1 }] };
  }),
  setCartQuantity: (productId, quantity) => set((state) => ({ cart: quantity <= 0 ? state.cart.filter((line) => line.productId !== productId) : state.cart.map((line) => line.productId === productId ? { ...line, quantity: Math.floor(quantity) } : line) })),
  clearCart: () => set({ cart: [] }),
  addTransaction: (input) => {
    const { cashPortionPaise: explicitCashPortion, ...transactionInput } = input;
    const transaction: Transaction = { ...transactionInput, id: makeReference("TX"), createdAt: new Date().toISOString(), reference: transactionInput.reference ?? makeReference(transactionInput.method === "cash" ? "CSH" : "PAY"), status: transactionInput.status ?? "settled" };
    const cashPortionPaise = explicitCashPortion ?? (transaction.method === "cash" ? transaction.amountPaise : 0);
    set((state) => ({ transactions: [transaction, ...state.transactions], register: cashPortionPaise > 0 && state.register.isOpen ? { ...state.register, expectedCashPaise: state.register.expectedCashPaise + cashPortionPaise } : state.register, toast: `${makePaymentToast(transaction.method)} payment recorded for ${transaction.customer}.` }));
    return transaction;
  },
  openRegister: (openingCashPaise) => set({ register: { ...get().register, isOpen: true, openedAt: new Date().toISOString(), openingCashPaise, expectedCashPaise: openingCashPaise }, toast: "Cash register opened for a new shift." }),
  closeRegister: (countedCashPaise) => set((state) => ({ register: { ...state.register, isOpen: false, lastCountedPaise: countedCashPaise, lastVariancePaise: countedCashPaise - state.register.expectedCashPaise }, toast: `Day-end reconciliation recorded with ${countedCashPaise - state.register.expectedCashPaise === 0 ? "no variance" : "a variance"}.` })),
}));

function makePaymentToast(method: PaymentMethod): string {
  if (method === "upi-manual") return "Manually verified UPI";
  if (method === "online") return "Simulated online";
  if (method === "split") return "Split";
  return "Cash";
}

export function cartAmounts(cart: CartLine[]): { subtotalPaise: number; taxPaise: number; totalPaise: number } {
  const subtotalPaise = cart.reduce((sum, line) => {
    const product = PRODUCT_SEED.find((item) => item.id === line.productId);
    return sum + (product ? product.pricePaise * line.quantity : 0);
  }, 0);
  const taxPaise = Math.round(subtotalPaise * 18 / 100);
  return { subtotalPaise, taxPaise, totalPaise: subtotalPaise + taxPaise };
}

export function recordSplitPayment(cashPaise: number, upiPaise: number, reference: string, customer: string): Transaction | null {
  if (!Number.isSafeInteger(cashPaise) || !Number.isSafeInteger(upiPaise) || cashPaise < 0 || upiPaise < 0) return null;
  const store = useStudioStore.getState();
  const totalPaise = cartAmounts(store.cart).totalPaise;
  if (cashPaise + upiPaise !== totalPaise) return null;
  return store.addTransaction({ customer, method: "split", amountPaise: totalPaise, reference: `${cashPaise} cash · ${reference || "UPI"}`, kind: "pos", status: "settled" });
}
