"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { isBookingCancellationEligible } from "@/lib/booking-policies";

export type BookingPaymentMethod = "upi" | "card" | "wallet" | "pay-at-outlet";

export type Booking = {
  id: string;
  arenaId: string;
  arenaName: string;
  neighborhood: string;
  category: string;
  gameId?: string;
  date: string;
  dateKey?: string;
  time: string;
  startMinute?: number;
  duration: number;
  durationMinutes?: number;
  station: string;
  stationIds?: string[];
  total: number;
  status: "upcoming" | "completed" | "cancelled";
  paymentStatus: "paid" | "due" | "refund-pending" | "void";
  paymentMethod: BookingPaymentMethod;
  checkInQr?: string;
};

export type WalletTransaction = {
  id: string;
  title: string;
  detail: string;
  amount: number;
  date: string;
  kind: "credit" | "debit";
};

type NewBooking = Omit<Booking, "id" | "status" | "paymentStatus" | "paymentMethod">;

type NexusContextValue = {
  city: string;
  setCity: (city: string) => void;
  theme: "dark" | "light";
  setTheme: (theme: "dark" | "light") => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  balance: number;
  transactions: WalletTransaction[];
  topUp: (amount: number) => void;
  bookings: Booking[];
  createBooking: (booking: NewBooking, paymentMethod: BookingPaymentMethod | boolean) => Booking;
  cancelBooking: (bookingId: string) => boolean;
  selectedArenaId: string;
  selectArena: (id: string) => void;
  notice: string;
  notify: (message: string) => void;
};

type NexusTheme = "dark" | "light";
const subscribeTheme = (onStoreChange: () => void) => {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("nexus-theme-change", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("nexus-theme-change", onStoreChange);
  };
};
const getThemeSnapshot = (): NexusTheme => {
  try { return window.localStorage.getItem("nexus-theme") === "light" ? "light" : "dark"; }
  catch { return "dark"; }
};
const getThemeServerSnapshot = (): NexusTheme => "dark";

const NexusContext = createContext<NexusContextValue | null>(null);

const initialBookings: Booking[] = [
  {
    id: "MGS-2481",
    arenaId: "vertex",
    arenaName: "Vertex Gaming Hub",
    neighborhood: "Bandra West, Mumbai",
    category: "PC Gaming",
    date: "Today",
    time: "8:30 PM",
    duration: 2,
    station: "Station 04",
    total: 360,
    status: "upcoming",
    paymentStatus: "paid",
    paymentMethod: "wallet",
  },
  {
    id: "MGS-2264",
    arenaId: "pixel",
    arenaName: "Pixel Playground",
    neighborhood: "Powai, Mumbai",
    category: "PS5",
    date: "Nov 22",
    time: "5:00 PM",
    duration: 2,
    station: "PS5 Pod 02",
    total: 300,
    status: "completed",
    paymentStatus: "paid",
    paymentMethod: "wallet",
  },
];

const initialTransactions: WalletTransaction[] = [
  { id: "tx-1", title: "Arena booking", detail: "Vertex Gaming Hub · 2 hrs", amount: -360, date: "Today, 8:30 PM", kind: "debit" },
  { id: "tx-2", title: "Wallet top-up", detail: "UPI · Added funds", amount: 1000, date: "Nov 24, 2026", kind: "credit" },
  { id: "tx-3", title: "Arena booking", detail: "Respawn Arena · 3 hrs", amount: -660, date: "Nov 18, 2026", kind: "debit" },
];

const bookingsStorageKey = "nexus-customer-bookings-v1";
let browserBookingsSnapshot: Booking[] = initialBookings;
let browserBookingsLoaded = false;
const bookingListeners = new Set<() => void>();

function isStoredBooking(value: unknown): value is Booking {
  if (!value || typeof value !== "object") return false;
  const booking = value as Partial<Booking>;
  return typeof booking.id === "string"
    && typeof booking.arenaId === "string"
    && typeof booking.arenaName === "string"
    && typeof booking.date === "string"
    && typeof booking.time === "string"
    && typeof booking.duration === "number"
    && typeof booking.station === "string"
    && typeof booking.total === "number"
    && ["upcoming", "completed", "cancelled"].includes(booking.status ?? "")
    && ["paid", "due", "refund-pending", "void"].includes(booking.paymentStatus ?? "")
    && ["upi", "card", "wallet", "pay-at-outlet"].includes(booking.paymentMethod ?? "");
}

function getBookingsSnapshot() {
  if (typeof window === "undefined") return initialBookings;
  if (!browserBookingsLoaded) {
    try {
      const saved = window.localStorage.getItem(bookingsStorageKey);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        browserBookingsSnapshot = Array.isArray(parsed) && parsed.every(isStoredBooking) ? parsed : initialBookings;
      } else {
        browserBookingsSnapshot = initialBookings;
      }
    } catch {
      browserBookingsSnapshot = initialBookings;
    }
    browserBookingsLoaded = true;
  }
  return browserBookingsSnapshot;
}

function subscribeBookings(listener: () => void) {
  bookingListeners.add(listener);
  const syncFromStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== bookingsStorageKey) return;
    browserBookingsLoaded = false;
    getBookingsSnapshot();
    bookingListeners.forEach((subscriber) => subscriber());
  };
  const syncFromPrivacyClear = () => {
    browserBookingsLoaded = false;
    getBookingsSnapshot();
    bookingListeners.forEach((subscriber) => subscriber());
  };
  window.addEventListener("storage", syncFromStorage);
  window.addEventListener("mgs-privacy-store-change", syncFromPrivacyClear);
  return () => {
    bookingListeners.delete(listener);
    window.removeEventListener("storage", syncFromStorage);
    window.removeEventListener("mgs-privacy-store-change", syncFromPrivacyClear);
  };
}

function saveBookingsSnapshot(bookings: Booking[]) {
  browserBookingsSnapshot = bookings;
  browserBookingsLoaded = true;
  try { window.localStorage.setItem(bookingsStorageKey, JSON.stringify(bookings)); }
  catch { /* Keep this session usable when local storage is unavailable. */ }
  bookingListeners.forEach((listener) => listener());
}

export function NexusProvider({ children }: { children: ReactNode }) {
  const [city, setCity] = useState("Mumbai");
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getThemeServerSnapshot);
  const [favorites, setFavorites] = useState(["vertex", "neon"]);
  const [balance, setBalance] = useState(2480);
  const [transactions, setTransactions] = useState(initialTransactions);
  const bookings = useSyncExternalStore(subscribeBookings, getBookingsSnapshot, () => initialBookings);
  const [selectedArenaId, selectArena] = useState("vertex");
  const [notice, setNotice] = useState("");

  const setTheme = useCallback((nextTheme: "dark" | "light") => {
    try { window.localStorage.setItem("nexus-theme", nextTheme); }
    catch { /* Keep the current browser session usable if storage is unavailable. */ }
    window.dispatchEvent(new Event("nexus-theme-change"));
  }, []);

  useEffect(() => {
    if (theme === "light") document.documentElement.dataset.nexusTheme = "light";
    else delete document.documentElement.dataset.nexusTheme;
    return () => { delete document.documentElement.dataset.nexusTheme; };
  }, [theme]);

  const notify = useCallback((message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3200);
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((current) =>
      current.includes(id) ? current.filter((favorite) => favorite !== id) : [...current, id],
    );
  }, []);

  const topUp = useCallback((amount: number) => {
    setBalance((current) => current + amount);
    setTransactions((current) => [
      {
        id: "tx-" + Date.now(),
        title: "Wallet top-up",
        detail: "mygamingslot Wallet · Added funds",
        amount,
        date: "Just now",
        kind: "credit",
      },
      ...current,
    ]);
    notify("Wallet topped up with ₹" + amount.toLocaleString("en-IN"));
  }, [notify]);

  const createBooking = useCallback((booking: NewBooking, paymentChoice: BookingPaymentMethod | boolean) => {
    const resolvedMethod: BookingPaymentMethod =
      typeof paymentChoice === "boolean" ? (paymentChoice ? "wallet" : "pay-at-outlet") : paymentChoice;
    const isInstantPaid = resolvedMethod === "upi" || resolvedMethod === "card" || resolvedMethod === "wallet";
    const confirmedBooking: Booking = {
      ...booking,
      id: "MGS-" + String(Date.now()).slice(-5),
      status: "upcoming",
      paymentStatus: isInstantPaid ? "paid" : "due",
      paymentMethod: resolvedMethod,
    };
    saveBookingsSnapshot([confirmedBooking, ...getBookingsSnapshot()]);
    if (resolvedMethod === "wallet") {
      setBalance((current) => current - booking.total);
      setTransactions((current) => [
        {
          id: "tx-" + Date.now(),
          title: "Arena booking",
          detail: booking.arenaName + " · " + booking.duration + " hrs",
          amount: -booking.total,
          date: "Just now",
          kind: "debit",
        },
        ...current,
      ]);
    }
    notify("Demo booking saved in this browser.");
    return confirmedBooking;
  }, [notify]);

  const cancelBooking = useCallback((bookingId: string) => {
    const current = getBookingsSnapshot();
    const booking = current.find((item) => item.id === bookingId);
    if (!booking || !isBookingCancellationEligible(booking)) return false;
    saveBookingsSnapshot(current.map((item) => item.id === bookingId
      ? { ...item, status: "cancelled", paymentStatus: item.paymentStatus === "paid" ? "refund-pending" : "void" }
      : item));
    notify(booking.paymentStatus === "paid"
      ? "Demo reservation cancelled. Wallet refund status is not connected."
      : "Demo reservation cancelled. No payment was collected.");
    return true;
  }, [notify]);

  const value = useMemo(
    () => ({
      city,
      setCity,
      theme,
      setTheme,
      favorites,
      toggleFavorite,
      balance,
      transactions,
      topUp,
      bookings,
      createBooking,
      cancelBooking,
      selectedArenaId,
      selectArena,
      notice,
      notify,
    }),
    [city, theme, setTheme, favorites, toggleFavorite, balance, transactions, topUp, bookings, createBooking, cancelBooking, selectedArenaId, notice, notify],
  );

  return <NexusContext.Provider value={value}>{children}</NexusContext.Provider>;
}

export function useNexus() {
  const context = useContext(NexusContext);
  if (!context) throw new Error("useNexus must be used inside NexusProvider");
  return context;
}
