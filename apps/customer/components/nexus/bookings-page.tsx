"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Gamepad2,
  MapPin,
  QrCode,
  RefreshCw,
  ShieldCheck,
  TicketCheck,
} from "lucide-react";
import { AgeAndConsentGate, useComplianceGateReady } from "@/components/legal/AgeAndConsentGate";
import { LEGAL_CONFIG } from "@/src/config/legal";
import { Button } from "@nexus/ui/components/ui/button";
import { Card } from "@nexus/ui/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@nexus/ui/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@nexus/ui/components/ui/tabs";
import { ArenaImage, EmptyState, PageIntro } from "@/components/nexus/nexus-ui";
import {
  ArenaSelector,
  BookingDateSelector,
  GameSelector,
  PlayDurationSelector,
  StationSelector,
  type BookingDateOption,
} from "@/components/nexus/booking/booking-selectors";
import { AvailabilityTimeline, type TimelineSegment } from "@/components/nexus/booking/availability-timeline";
import { useNexus, type Booking, type BookingPaymentMethod } from "@/components/nexus/nexus-provider";
import { bookingGames, arenas, formatINR } from "@/lib/nexus-data";
import {
  calculateBookingPricePaise,
  findAvailableStartTimes,
  formatDuration,
  formatTime,
  getAvailableStationsForInterval,
  getLocalDateKey,
  getStationAvailabilityState,
  getTimelineStartState,
  nearestAvailableStart,
  type AvailabilityBlock,
  type StartAvailabilityQuery,
} from "@/lib/booking-availability";
import { getBookingArenaConfig } from "@/lib/booking-catalog";
import { triggerCustomerFeedback } from "@nexus/experience/lib/customer-feedback";
import { motionDuration } from "@nexus/experience/lib/customer-motion";
import { useExperienceStore } from "@nexus/experience/lib/experience-store";
import { BookingConfirmationDialog } from "@nexus/experience/components/experience/booking-confirmation/booking-confirmation";
import { GamingBookingTicket } from "@nexus/experience/components/experience/booking-confirmation/gaming-booking-ticket";
import type {
  BookingConfirmationState,
  BookingPassDetails,
} from "@nexus/experience/components/experience/booking-confirmation/types";
import { isBookingCancellationEligible } from "@/lib/booking-policies";

function formatDateLabel(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" }).format(
    new Date(year, month - 1, day, 12),
  );
}

function makeAvailabilityQuery(
  dateKey: string,
  gameId: string,
  platform: StartAvailabilityQuery["platform"],
  durationMinutes: number,
  stationCount: number,
  settings: StartAvailabilityQuery["settings"],
  now: Date,
): StartAvailabilityQuery {
  return { dateKey, gameId, platform, durationMinutes, stationCount, settings, now };
}

function toBookingTicketDetails(booking: Booking): BookingPassDetails {
  const platform = booking.category === "PS5" ? "PS5" : booking.category === "VR" ? "VR" : "PC";
  const game =
    bookingGames.find((item) => item.id === booking.gameId) ??
    bookingGames.find((item) => item.platform === platform) ??
    bookingGames[0];
  const stationNames = booking.station.split(/\s+\+\s+/).filter(Boolean);
  const durationMinutes = booking.durationMinutes ?? Math.round(booking.duration * 60);

  const baseAmount = Math.round((booking.total * 100) / (100 + LEGAL_CONFIG.gstRatePercent));
  const gstAmount = booking.total - baseAmount;

  return {
    reference: booking.id,
    arenaName: booking.arenaName,
    neighborhood: booking.neighborhood,
    gameName: game.title,
    gameArtwork: game.image,
    gamePlatform: game.platform,
    station: booking.station,
    stationNames,
    stationCount: booking.stationIds?.length ?? stationNames.length,
    zone: booking.category,
    platform: booking.category,
    date: booking.date,
    startTime: booking.time,
    endTime: booking.startMinute === undefined ? undefined : formatTime(booking.startMinute + durationMinutes),
    duration: booking.duration,
    durationLabel: formatDuration(durationMinutes),
    total: booking.total,
    baseAmount,
    gstAmount,
    platformFee: 0,
    venueGstin: LEGAL_CONFIG.venueGstinPlaceholder,
    sacCode: LEGAL_CONFIG.defaultSacCode,
    invoiceNumber: `${LEGAL_CONFIG.invoiceNumberPrefix}${booking.id.replace(/[^A-Z0-9]/gi, "")}`,
    bookingStatus: booking.status === "upcoming" ? "confirmed" : booking.status,
    cancellationEligible:
      booking.dateKey && booking.startMinute !== undefined ? isBookingCancellationEligible(booking) : undefined,
    paymentStatus: booking.paymentStatus,
    paymentMethod: booking.paymentMethod,
  };
}

const subscribeLocationSearch = (onStoreChange: () => void) => {
  window.addEventListener("popstate", onStoreChange);
  return () => window.removeEventListener("popstate", onStoreChange);
};
const getLocationSearchSnapshot = () => window.location.search;
const getServerLocationSearchSnapshot = () => "";

export function BookingsPage() {
  const router = useRouter();
  const {
    city,
    setCity,
    selectedArenaId,
    selectArena: selectArenaContext,
    bookings,
    createBooking,
    cancelBooking,
    notify,
  } = useNexus();
  const { isReady: isComplianceReady } = useComplianceGateReady();
  const urlSearch = useSyncExternalStore(
    subscribeLocationSearch,
    getLocationSearchSnapshot,
    getServerLocationSearchSnapshot,
  );
  const urlParams = useMemo(() => new URLSearchParams(urlSearch), [urlSearch]);
  const arenaParam = urlParams.get("arena");
  const gameParam = urlParams.get("game");

  const [selectedGameIdOverride, setSelectedGameIdOverride] = useState<string | null>(null);
  const selectedGameId = useMemo(() => {
    if (selectedGameIdOverride) return selectedGameIdOverride;
    if (gameParam && bookingGames.some((game) => game.id === gameParam)) return gameParam;
    if (arenaParam) {
      const targetArena = arenas.find((item) => item.id === arenaParam);
      if (targetArena) {
        const matchGame = bookingGames.find(
          (game) => targetArena.supportedGameIds.includes(game.id) && targetArena.platforms.includes(game.platform),
        );
        if (matchGame) return matchGame.id;
      }
    }
    return "valorant";
  }, [selectedGameIdOverride, gameParam, arenaParam]);
  const setSelectedGameId = (id: string) => setSelectedGameIdOverride(id);

  const [selectedDate, setSelectedDate] = useState(() => getLocalDateKey(new Date()));
  const [requestedStartMinute, setRequestedStartMinute] = useState(20 * 60);
  const [durationMinutes, setDurationMinutes] = useState(120);
  const [isCustomDuration, setIsCustomDuration] = useState(false);
  const [requestedStationCount, setRequestedStationCount] = useState(1);
  const [requestedStationIds, setRequestedStationIds] = useState(["vertex-pc-01"]);
  const [bookingNotice, setBookingNotice] = useState("");
  const [availabilityNow, setAvailabilityNow] = useState(() => new Date());
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [holdSecondsLeft, setHoldSecondsLeft] = useState(300);
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [confirmationStatus, setConfirmationStatus] = useState<BookingConfirmationState>("idle");
  const [confirmationRun, setConfirmationRun] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<BookingPaymentMethod>("upi");
  const [userPickedArena, setUserPickedArena] = useState(false);
  const [bookingTab, setBookingTab] = useState("book");
  const submitLock = useRef(false);
  const bookingTimeout = useRef<number | null>(null);
  const motionIntensity = useExperienceStore((state) => state.animationIntensity);

  useEffect(() => {
    if (!checkoutOpen) return;
    const timer = window.setInterval(() => {
      setHoldSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [checkoutOpen]);

  useEffect(() => {
    const timer = window.setInterval(() => setAvailabilityNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => () => { if (bookingTimeout.current !== null) window.clearTimeout(bookingTimeout.current); }, []);

  const selectedGame = bookingGames.find((game) => game.id === selectedGameId) ?? bookingGames[0];
  const cityArenas = useMemo(() => arenas.filter((item) => item.city === city), [city]);
  const compatibleArenas = useMemo(
    () =>
      cityArenas.filter(
        (arena) => arena.platforms.includes(selectedGame.platform) && arena.supportedGameIds.includes(selectedGame.id),
      ),
    [cityArenas, selectedGame.id, selectedGame.platform],
  );
  const activeArenaId =
    !userPickedArena && arenaParam && compatibleArenas.some((item) => item.id === arenaParam) ? arenaParam : selectedArenaId;
  const arena = compatibleArenas.find((item) => item.id === activeArenaId) ?? compatibleArenas[0] ?? arenas[0];
  const arenaConfig = getBookingArenaConfig(arena.id);
  const settings = arenaConfig.settings;

  const localReservationBlocks = useMemo(() => {
    const blocks: Record<string, AvailabilityBlock[]> = {};
    for (const booking of bookings) {
      if (booking.status !== "upcoming" || !booking.dateKey || booking.startMinute === undefined) continue;
      const duration = booking.durationMinutes ?? Math.round(booking.duration * 60);
      for (const stationId of booking.stationIds ?? []) {
        blocks[stationId] = [
          ...(blocks[stationId] ?? []),
          {
            startMinute: booking.startMinute,
            endMinute: booking.startMinute + duration,
            dateKey: booking.dateKey,
            kind: "booking",
          },
        ];
      }
    }
    return blocks;
  }, [bookings]);

  const stations = useMemo(
    () =>
      arenaConfig.stations.map((station) => ({
        ...station,
        blocks: [...station.blocks, ...(localReservationBlocks[station.id] ?? [])],
      })),
    [arenaConfig.stations, localReservationBlocks],
  );
  const compatibleStations = useMemo(
    () =>
      stations.filter(
        (station) => station.platform === selectedGame.platform && station.supportedGameIds.includes(selectedGame.id),
      ),
    [selectedGame.id, selectedGame.platform, stations],
  );
  const maxStationCount = Math.max(1, Math.min(4, compatibleStations.length));
  const stationCount = Math.min(requestedStationCount, maxStationCount);

  useEffect(() => {
    if (compatibleArenas.length && !compatibleArenas.some((item) => item.id === selectedArenaId)) {
      selectArenaContext(compatibleArenas[0].id);
    }
  }, [compatibleArenas, selectArenaContext, selectedArenaId]);

  const dates = useMemo<BookingDateOption[]>(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const date = new Date(availabilityNow);
        date.setHours(12, 0, 0, 0);
        date.setDate(date.getDate() + index);
        const key = getLocalDateKey(date);
        const dateQuery = makeAvailabilityQuery(
          key,
          selectedGame.id,
          selectedGame.platform,
          durationMinutes,
          stationCount,
          settings,
          availabilityNow,
        );
        const available = findAvailableStartTimes(stations, dateQuery).length > 0;
        return {
          key,
          day: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date),
          number: date.getDate(),
          label: formatDateLabel(key),
          available,
          isToday: index === 0,
        };
      }),
    [availabilityNow, durationMinutes, selectedGame.id, selectedGame.platform, settings, stationCount, stations],
  );

  const query = useMemo(
    () =>
      makeAvailabilityQuery(
        selectedDate,
        selectedGame.id,
        selectedGame.platform,
        durationMinutes,
        stationCount,
        settings,
        availabilityNow,
      ),
    [availabilityNow, durationMinutes, selectedDate, selectedGame.id, selectedGame.platform, settings, stationCount],
  );
  const availableStartTimes = useMemo(() => findAvailableStartTimes(stations, query), [query, stations]);
  const selectedStartMinute = availableStartTimes.length
    ? nearestAvailableStart(requestedStartMinute, availableStartTimes) ?? requestedStartMinute
    : requestedStartMinute;
  const timelineSegments = useMemo<TimelineSegment[]>(() => {
    const segments: TimelineSegment[] = [];
    for (let startMinute = settings.openMinute; startMinute < settings.closeMinute; startMinute += settings.incrementMinutes) {
      segments.push({ startMinute, state: getTimelineStartState(stations, query, startMinute) });
    }
    return segments;
  }, [query, settings.closeMinute, settings.incrementMinutes, settings.openMinute, stations]);
  const currentAvailableStations = useMemo(
    () => getAvailableStationsForInterval(stations, query, selectedStartMinute),
    [query, selectedStartMinute, stations],
  );
  const availableStationIds = useMemo(() => new Set(currentAvailableStations.map((station) => station.id)), [currentAvailableStations]);
  const stationsWithState = useMemo(
    () => stations.map((station) => ({ station, state: getStationAvailabilityState(station, query, selectedStartMinute) })),
    [query, selectedStartMinute, stations],
  );
  const selectedStationIds = useMemo(() => {
    const retained = requestedStationIds.filter((id) => availableStationIds.has(id)).slice(0, stationCount);
    return [
      ...retained,
      ...currentAvailableStations.filter((station) => !retained.includes(station.id)).map((station) => station.id),
    ].slice(0, stationCount);
  }, [availableStationIds, currentAvailableStations, requestedStationIds, stationCount]);

  const alternatives = useMemo(
    () =>
      [30, 60, 90, 120, 180, 240]
        .filter(
          (duration) =>
            duration !== durationMinutes &&
            duration >= settings.minimumDurationMinutes &&
            duration <= settings.maximumDurationMinutes &&
            duration % settings.durationStepMinutes === 0,
        )
        .filter((duration) => findAvailableStartTimes(stations, { ...query, durationMinutes: duration }).length > 0)
        .slice(0, 3),
    [durationMinutes, query, settings.durationStepMinutes, settings.maximumDurationMinutes, settings.minimumDurationMinutes, stations],
  );

  const selectedStations = selectedStationIds
    .map((id) => stations.find((station) => station.id === id))
    .filter((station) => station !== undefined);
  const selectionComplete =
    selectedStations.length === stationCount && selectedStations.every((station) => availableStationIds.has(station.id));
  const isStartAvailable = availableStartTimes.includes(selectedStartMinute);
  const price = calculateBookingPricePaise(arena.price * 100, durationMinutes, stationCount);
  const subtotal = formatINR(price.subtotalPaise / 100);
  const savings = formatINR(price.discountPaise / 100);
  const total = Math.round(price.totalPaise / 100);
  const upcoming = bookings.filter((booking) => booking.status === "upcoming");
  const past = bookings.filter((booking) => booking.status === "completed");
  const cancelled = bookings.filter((booking) => booking.status === "cancelled");
  const selectedTicketBooking = bookings.find((booking) => booking.id === selectedTicketId);

  const confirmationDetails = useMemo<BookingPassDetails | undefined>(() => {
    if (!confirmedBooking) return undefined;
    const current = bookings.find((booking) => booking.id === confirmedBooking.id) ?? confirmedBooking;
    return toBookingTicketDetails(current);
  }, [bookings, confirmedBooking]);

  function selectGame(gameId: string) {
    const game = bookingGames.find((item) => item.id === gameId) ?? bookingGames[0];
    const firstArena = arenas.find((item) => item.platforms.includes(game.platform) && item.supportedGameIds.includes(game.id));
    setUserPickedArena(true);
    setSelectedGameId(game.id);
    if (firstArena) selectArenaContext(firstArena.id);
    setRequestedStationIds([]);
    setRequestedStartMinute(20 * 60);
    setBookingNotice("");
    triggerCustomerFeedback("select");
  }

  function selectArena(nextArenaId: string) {
    const nextArena = compatibleArenas.find((item) => item.id === nextArenaId);
    if (!nextArena) return;
    setUserPickedArena(true);
    selectArenaContext(nextArena.id);
    setRequestedStationIds([]);
    setRequestedStartMinute(20 * 60);
    setDurationMinutes((current) => Math.min(getBookingArenaConfig(nextArena.id).settings.maximumDurationMinutes, current));
    setBookingNotice("");
    triggerCustomerFeedback("select");
  }

  function onStartAttempt(startMinute: number) {
    if (availableStartTimes.includes(startMinute)) {
      setRequestedStartMinute(startMinute);
      setBookingNotice("");
      triggerCustomerFeedback("select");
      return true;
    }
    setBookingNotice("That period overlaps a booking, hold or maintenance window. The timeline stayed at the last available time.");
    return false;
  }

  function changeStationCount(count: number) {
    const nextCount = Math.max(1, Math.min(maxStationCount, 4, count));
    setRequestedStationCount(nextCount);
    setRequestedStationIds((current) => current.slice(0, nextCount));
    setBookingNotice("");
    triggerCustomerFeedback("select");
  }

  function toggleStation(stationId: string) {
    if (!availableStationIds.has(stationId)) return;
    if (selectedStationIds.includes(stationId)) {
      if (selectedStationIds.length <= 1) return;
      setRequestedStationCount((count) => Math.max(1, count - 1));
      setRequestedStationIds((current) => current.filter((id) => id !== stationId));
    } else if (selectedStationIds.length < stationCount) {
      setRequestedStationIds((current) => [...current, stationId].sort());
    } else {
      setRequestedStationIds((current) => [...current.slice(1), stationId].sort());
    }
    triggerCustomerFeedback("station-select");
  }

  function updateDuration(nextDuration: number, custom: boolean) {
    const bounded = Math.max(settings.minimumDurationMinutes, Math.min(settings.maximumDurationMinutes, nextDuration));
    const rounded = Math.round(bounded / settings.durationStepMinutes) * settings.durationStepMinutes;
    setDurationMinutes(rounded);
    setIsCustomDuration(custom);
    setBookingNotice("");
    triggerCustomerFeedback("duration-increase");
  }

  function openCheckout() {
    if (!isStartAvailable || !selectionComplete) {
      setBookingNotice("Choose a continuous available period and the required number of stations before checkout.");
      return;
    }
    setPaymentMethod("upi");
    setHoldSecondsLeft(300);
    setCheckoutOpen(true);
    triggerCustomerFeedback("checkout-open");
  }

  function refreshHold() {
    setAvailabilityNow(new Date());
    setHoldSecondsLeft(300);
    triggerCustomerFeedback("select");
    notify("Availability refreshed and 5:00 slot hold renewed.");
  }

  function contactVenueById(arenaId: string) {
    const target = arenas.find((item) => item.id === arenaId) ?? arena;
    window.open(target.mapUrl, "_blank", "noopener,noreferrer");
  }

  function confirmBooking() {
    if (submitLock.current) return;
    if (!isComplianceReady) {
      setBookingNotice("Confirm your 18+ / parental consent and check DPDP & Terms boxes before paying.");
      return;
    }
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setCheckoutOpen(false);
      setBookingNotice("You appear offline. Reconnect to confirm your demo reservation.");
      setConfirmationStatus("failed");
      setConfirmationRun((run) => run + 1);
      setConfirmationOpen(true);
      return;
    }
    if (holdSecondsLeft <= 0) {
      setBookingNotice("Your temporary slot hold expired. Refresh availability to continue.");
      return;
    }
    if (!isStartAvailable || !selectionComplete || !selectedStations.every((station) => availableStationIds.has(station.id))) {
      setCheckoutOpen(false);
      setBookingNotice("Availability changed before confirmation. Select an open time and stations again.");
      setConfirmationStatus("failed");
      setConfirmationRun((run) => run + 1);
      setConfirmationOpen(true);
      return;
    }

    submitLock.current = true;
    setIsSubmitting(true);
    setConfirmedBooking(null);
    setConfirmationStatus("processing");
    setConfirmationRun((run) => run + 1);
    setCheckoutOpen(false);
    setConfirmationOpen(true);
    triggerCustomerFeedback("booking-submit");
    bookingTimeout.current = window.setTimeout(() => {
      try {
        const booking = createBooking(
          {
            arenaId: arena.id,
            arenaName: arena.name,
            neighborhood: arena.neighborhood,
            category: arena.category,
            gameId: selectedGame.id,
            date: formatDateLabel(selectedDate),
            dateKey: selectedDate,
            time: formatTime(selectedStartMinute),
            startMinute: selectedStartMinute,
            duration: durationMinutes / 60,
            durationMinutes,
            station: selectedStations.map((station) => station.name).join(" + "),
            stationIds: selectedStations.map((station) => station.id),
            total,
          },
          paymentMethod,
        );
        setConfirmedBooking(booking);
        setConfirmationStatus("confirmed");
      } catch {
        setConfirmationStatus("failed");
        notify("We couldn’t save that demo booking. Please try again.");
      } finally {
        submitLock.current = false;
        bookingTimeout.current = null;
        setIsSubmitting(false);
      }
    }, 320);
  }

  function renderDurationChange(duration: number) {
    updateDuration(duration, false);
  }

  return (
    <div>
      <PageIntro
        eyebrow="Showtime station booking"
        title="Book a gaming slot"
        description="Pick your game and cafe, choose a date and showtime, pick adjacent squad stations, and confirm with UPI."
        action={
          <Link
            href="/explore"
            className="nexus-btn-secondary inline-flex min-h-11 w-fit items-center gap-2 rounded-lg px-4 text-[14px] font-medium"
          >
            <MapPin size={16} strokeWidth={1.75} className="text-primary" aria-hidden="true" /> Browse gaming cafes
          </Link>
        }
      />

      <Tabs
        value={bookingTab}
        onValueChange={(value) => {
          setBookingTab(value);
          triggerCustomerFeedback("select");
        }}
        className="w-full"
      >
        <TabsList className="mb-5 grid h-auto min-h-[54px] w-full max-w-md grid-cols-2 gap-2 rounded-xl border border-border bg-card p-1.5">
          <TabsTrigger
            value="book"
            className="min-h-11 rounded-lg text-[14px] font-medium data-active:bg-primary/18 data-active:text-primary dark:data-active:bg-primary/18 dark:data-active:text-primary"
          >
            <Gamepad2 size={16} strokeWidth={1.75} /> Book a station
          </TabsTrigger>
          <TabsTrigger
            value="history"
            className="min-h-11 rounded-lg text-[14px] font-medium data-active:bg-primary/18 data-active:text-primary dark:data-active:bg-primary/18 dark:data-active:text-primary"
          >
            <CalendarDays size={16} strokeWidth={1.75} /> My bookings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="book" className="mt-0 pb-44 lg:pb-20">
          {!cityArenas.length ? (
            <EmptyState
              title={`Launching soon in ${city}`}
              description={`Partner gaming cafes in ${city} are launching shortly. Switch back to Mumbai to reserve stations now.`}
              action={
                <button
                  type="button"
                  onClick={() => setCity("Mumbai")}
                  className="nexus-btn-primary mt-4 min-h-11 rounded-lg px-5 text-[14px] font-bold"
                >
                  Explore Mumbai gaming cafes
                </button>
              }
            />
          ) : compatibleArenas.length ? (
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-2">
              <GameSelector games={bookingGames} selectedGameId={selectedGame.id} onSelect={(game) => selectGame(game.id)} />
              <ArenaSelector arenas={compatibleArenas} selectedArenaId={arena.id} onSelect={(item) => selectArena(item.id)} />

              <BookingDateSelector
                dates={dates}
                selectedDate={selectedDate}
                onSelect={(date) => {
                  setSelectedDate(date);
                  setBookingNotice("");
                  triggerCustomerFeedback("date-select");
                }}
                onTonightShortcut={() => {
                  if (dates[0]?.available) {
                    setSelectedDate(dates[0].key);
                    setRequestedStartMinute(20 * 60);
                    setBookingNotice("");
                    triggerCustomerFeedback("date-select");
                  }
                }}
              />
              <PlayDurationSelector
                durationMinutes={durationMinutes}
                settings={settings}
                isCustom={isCustomDuration || ![30, 60, 90, 120, 180, 240].includes(durationMinutes)}
                onSelect={renderDurationChange}
                onCustomChange={(value) => {
                  if (Number.isFinite(value) && value > 0) updateDuration(value, true);
                }}
                onCustomMode={() => updateDuration(Math.max(settings.minimumDurationMinutes, 75), true)}
              />

              <div className="xl:col-span-2">
                <AvailabilityTimeline
                  openMinute={settings.openMinute}
                  closeMinute={settings.closeMinute}
                  incrementMinutes={settings.incrementMinutes}
                  durationMinutes={durationMinutes}
                  selectedStartMinute={selectedStartMinute}
                  stationCount={stationCount}
                  maxStationCount={maxStationCount}
                  segments={timelineSegments}
                  availableStartTimes={availableStartTimes}
                  alternativeDurations={alternatives}
                  invalidMessage={bookingNotice}
                  onStartAttempt={onStartAttempt}
                  onStationCountChange={changeStationCount}
                  onDurationSuggestion={(duration) => updateDuration(duration, false)}
                />
              </div>

              <div className="xl:col-span-2">
                <StationSelector
                  stations={stationsWithState}
                  selectedStationIds={selectedStationIds}
                  requiredCount={stationCount}
                  onToggle={toggleStation}
                />
              </div>

              <div className="xl:col-span-2">
                <Card className="rounded-xl border-border bg-card p-4 ring-0 sm:p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-lg bg-primary font-mono text-[13px] font-semibold tabular-nums text-primary-foreground">
                      07
                    </span>
                    <div>
                      <h2 className="font-heading text-[16px] font-semibold lg:text-[18px]">Review &amp; confirm</h2>
                      <p className="text-[13px] text-muted-foreground lg:text-sm">Check your session and upfront price math</p>
                    </div>
                  </div>
                  <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(250px,.8fr)_minmax(220px,.7fr)] lg:items-center">
                    <div className="flex min-w-0 gap-3 rounded-lg border border-border bg-background/45 p-3">
                      <ArenaImage src={arena.image} alt={arena.name} sizes="96px" className="size-20 shrink-0 rounded-lg" />
                      <div className="min-w-0 py-0.5">
                        <p className="truncate font-heading text-[15px] font-semibold">{arena.name}</p>
                        <p className="mt-1 flex items-center gap-1 text-[13px] text-muted-foreground">
                          <MapPin size={13} strokeWidth={1.75} aria-hidden="true" />
                          {arena.neighborhood}
                        </p>
                        <p className="mt-1 truncate text-[13px] font-medium text-foreground/85">
                          {selectedGame.title} · {selectedStations.map((station) => station.name).join(" + ") || "Select stations"}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-lg border border-border bg-background/45 p-3 text-[13px]">
                      <div>
                        <p className="text-muted-foreground">Play window</p>
                        <p className="mt-1 font-semibold">{formatDateLabel(selectedDate)}</p>
                        <p className="mt-0.5 font-mono font-semibold tabular-nums">
                          {formatTime(selectedStartMinute)} – {formatTime(selectedStartMinute + durationMinutes)}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Duration</p>
                        <p className="mt-1 font-semibold">{formatDuration(durationMinutes)}</p>
                        <p className="mt-0.5 text-muted-foreground">
                          {stationCount} station{stationCount === 1 ? "" : "s"}
                        </p>
                      </div>
                    </div>
                    <div className="rounded-lg border border-border bg-background/45 p-3">
                      <div className="space-y-1.5 text-[13px]">
                        <div className="flex justify-between text-muted-foreground">
                          <span>
                            {formatINR(arena.price)}/hr × {formatDuration(durationMinutes)} × {stationCount}
                          </span>
                          <span className="font-mono tabular-nums">{subtotal}</span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                          <span>Squad / off-peak discount</span>
                          <span className="font-mono tabular-nums text-primary">−{savings}</span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                          <span>Base station rate (excl. GST)</span>
                          <span className="font-mono tabular-nums">
                            {formatINR(Math.round((total * 100) / (100 + LEGAL_CONFIG.gstRatePercent)))}
                          </span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                          <span>GST ({LEGAL_CONFIG.gstRatePercent}% — confirm with CA)</span>
                          <span className="font-mono tabular-nums">
                            {formatINR(total - Math.round((total * 100) / (100 + LEGAL_CONFIG.gstRatePercent)))}
                          </span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                          <span>Platform fee</span>
                          <span className="font-mono tabular-nums">₹0</span>
                        </div>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2.5">
                        <span className="text-[14px] font-semibold">Total</span>
                        <motion.span
                          key={price.totalPaise}
                          initial={false}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: motionDuration(0.15, motionIntensity) }}
                          className="font-mono text-xl font-semibold tabular-nums text-primary"
                        >
                          {formatINR(price.totalPaise / 100)}
                        </motion.span>
                      </div>
                    </div>
                  </div>
                  {bookingNotice ? (
                    <p className="mt-3 text-[13px] text-primary" role="status">
                      {bookingNotice}
                    </p>
                  ) : null}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5 text-[13px] text-muted-foreground lg:text-sm">
                    <Link
                      href="/refund-policy"
                      className="inline-flex min-h-11 items-center gap-1.5 text-primary underline underline-offset-4 hover:text-primary/80"
                    >
                      <ShieldCheck size={15} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
                      Free cancellation up to 2h before your session
                    </Link>
                    <span>Instant UPI via Zoho Payments · Station hold 05:00</span>
                  </div>
                </Card>
              </div>

              {isStartAvailable && selectionComplete ? (
                <div className="sticky bottom-[84px] z-30 xl:col-span-2 lg:bottom-4">
                  <div className="flex flex-col gap-3 rounded-xl border border-primary/40 bg-card/95 p-3.5 shadow-2xl backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] text-muted-foreground lg:text-sm">
                        {arena.name} · {formatDateLabel(selectedDate)} ·{" "}
                        <span className="font-mono text-foreground">
                          {formatTime(selectedStartMinute)}–{formatTime(selectedStartMinute + durationMinutes)}
                        </span>
                      </p>
                      <p className="mt-0.5 truncate text-[14px] font-semibold text-foreground">
                        {selectedStations.map((station) => station.name).join(" + ")} ·{" "}
                        <span className="font-mono text-primary">{formatINR(price.totalPaise / 100)}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openCheckout}
                      className="nexus-btn-primary inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-lg px-6 text-[15px] font-bold transition-colors sm:ml-auto sm:w-auto sm:min-w-56"
                    >
                      Hold &amp; pay {formatINR(price.totalPaise / 100)} <CreditCard size={17} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <EmptyState
              title="No gaming cafes support this game"
              description="Choose another game to continue booking."
              action={
                <button
                  type="button"
                  onClick={() => router.push("/explore")}
                  className="nexus-btn-primary mt-4 min-h-11 rounded-xl px-5 text-[14px] font-bold"
                >
                  Explore gaming cafes
                </button>
              }
            />
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-0">
          <BookingHistory
            upcoming={upcoming}
            past={past}
            cancelled={cancelled}
            onViewTicket={(booking) => setSelectedTicketId(booking.id)}
          />
        </TabsContent>
      </Tabs>

      <Dialog
        open={checkoutOpen}
        disablePointerDismissal
        onOpenChange={(open) => {
          if (!open && checkoutOpen && !isSubmitting) triggerCustomerFeedback("modal-dismiss");
          if (!isSubmitting) setCheckoutOpen(open);
        }}
      >
        <DialogContent className="max-h-[calc(100dvh-24px)] overflow-y-auto rounded-2xl border border-border bg-card p-0 sm:max-w-md">
          <div className="p-5 sm:p-6">
            <DialogHeader>
              <div className="flex items-center justify-between gap-2 pr-12">
                <p className="text-[13px] font-medium text-primary">Checkout</p>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 font-mono text-[13px] tabular-nums ${
                    holdSecondsLeft <= 0
                      ? "border-destructive/50 bg-destructive/15 text-destructive"
                      : "border-border bg-background text-muted-foreground"
                  }`}
                >
                  <Clock3 size={13} aria-hidden="true" />
                  {holdSecondsLeft > 0
                    ? `Hold ${String(Math.floor(holdSecondsLeft / 60)).padStart(2, "0")}:${String(
                        holdSecondsLeft % 60,
                      ).padStart(2, "0")}`
                    : "Hold expired"}
                </span>
              </div>
              <DialogTitle className="font-heading text-xl font-semibold">Review &amp; pay</DialogTitle>
              <DialogDescription className="text-[13px] lg:text-sm">
                Slot held for 5 minutes · Instant demo checkout
              </DialogDescription>
            </DialogHeader>
            {holdSecondsLeft <= 0 ? (
              <div role="alert" className="mt-4 flex flex-col gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-3.5 text-[13px]">
                <div className="flex items-start gap-2">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0 text-destructive" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-foreground">Your 5-minute slot hold expired</p>
                    <p className="mt-0.5 text-muted-foreground">Refresh station availability to re-hold this window before confirming.</p>
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={refreshHold}
                  className="min-h-11 w-fit gap-1.5 rounded-lg border-border bg-card px-4 text-[13px]"
                >
                  <RefreshCw size={14} aria-hidden="true" /> Re-hold slot (05:00)
                </Button>
              </div>
            ) : null}
            <div className="mt-5 flex gap-3 rounded-xl border border-border bg-background/50 p-3">
              <ArenaImage src={arena.image} alt={arena.name} sizes="96px" className="size-20 shrink-0 rounded-lg" />
              <div className="min-w-0 py-0.5">
                <p className="truncate font-heading text-[15px] font-semibold">{arena.name}</p>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  {selectedGame.title} · {formatDateLabel(selectedDate)}
                </p>
                <p className="mt-1 font-mono text-[13px] tabular-nums text-muted-foreground">
                  {formatTime(selectedStartMinute)}–{formatTime(selectedStartMinute + durationMinutes)} ·{" "}
                  {formatDuration(durationMinutes)}
                </p>
                <p className="mt-1 truncate text-[13px] text-muted-foreground">
                  {selectedStations.map((station) => station.name).join(" + ")}
                </p>
              </div>
            </div>

            <p className="mb-2 mt-5 text-[13px] font-medium text-muted-foreground">
              Hosted payment via {LEGAL_CONFIG.paymentAggregatorName}
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <button
                type="button"
                aria-pressed={paymentMethod === "upi"}
                onClick={() => {
                  setPaymentMethod("upi");
                  triggerCustomerFeedback("payment-select");
                }}
                className={`min-h-[76px] rounded-lg border p-3 text-left transition-colors ${
                  paymentMethod === "upi" ? "border-primary bg-primary/12" : "border-border bg-background/50"
                }`}
              >
                <span className="flex items-center justify-between text-[13px] font-semibold">
                  UPI (Intent + QR){" "}
                  {paymentMethod === "upi" ? (
                    <CheckCircle2 size={15} className="text-primary" />
                  ) : (
                    <QrCode size={14} className="text-muted-foreground" />
                  )}
                </span>
                <span className="mt-1 block text-[13px] text-muted-foreground">Zoho UPI · ~0.59%</span>
              </button>
              <button
                type="button"
                aria-pressed={paymentMethod === "card"}
                onClick={() => {
                  setPaymentMethod("card");
                  triggerCustomerFeedback("payment-select");
                }}
                className={`min-h-[76px] rounded-lg border p-3 text-left transition-colors ${
                  paymentMethod === "card" ? "border-primary bg-primary/12" : "border-border bg-background/50"
                }`}
              >
                <span className="flex items-center justify-between text-[13px] font-semibold">
                  Cards{" "}
                  {paymentMethod === "card" ? (
                    <CheckCircle2 size={15} className="text-primary" />
                  ) : (
                    <CreditCard size={14} className="text-muted-foreground" />
                  )}
                </span>
                <span className="mt-1 block text-[13px] text-muted-foreground">Hosted SAQ-A</span>
              </button>
              <button
                type="button"
                aria-pressed={paymentMethod === "pay-at-outlet"}
                onClick={() => {
                  setPaymentMethod("pay-at-outlet");
                  triggerCustomerFeedback("payment-select");
                }}
                className={`min-h-[76px] rounded-lg border p-3 text-left transition-colors ${
                  paymentMethod === "pay-at-outlet" ? "border-primary bg-primary/12" : "border-border bg-background/50"
                }`}
              >
                <span className="flex items-center justify-between text-[13px] font-semibold">
                  Pay at café {paymentMethod === "pay-at-outlet" ? <CheckCircle2 size={15} className="text-primary" /> : null}
                </span>
                <span className="mt-1 block text-[13px] text-muted-foreground">₹0 walk-in fee</span>
              </button>
            </div>

            {paymentMethod === "upi" || paymentMethod === "card" ? (
              <div className="mt-3 flex items-center gap-3 rounded-lg border border-border bg-background/60 p-3 text-[13px]">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-primary/35 bg-primary/10 text-primary">
                  {paymentMethod === "upi" ? <QrCode size={18} aria-hidden="true" /> : <CreditCard size={18} aria-hidden="true" />}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">
                    {paymentMethod === "upi" ? "Hosted Zoho UPI Intent / QR" : "Hosted PCI-DSS SAQ-A Card Checkout"}
                  </p>
                  <p className="mt-0.5 text-muted-foreground">
                    No raw card numbers are stored on our servers. Funds settle T+1 directly to the venue.
                  </p>
                </div>
              </div>
            ) : null}

            {/* Mandatory DPDP Consent + Age Gate */}
            <div className="mt-4">
              <AgeAndConsentGate contextLabel="checkout" />
            </div>

            {/* Itemized GST Summary */}
            <div className="mt-4 space-y-2 rounded-xl border border-border bg-background/50 p-3.5 font-mono text-[13px] tabular-nums">
              <div className="flex justify-between text-muted-foreground">
                <span>Base station rate</span>
                <span className="text-foreground">
                  {formatINR(Math.round((total * 100) / (100 + LEGAL_CONFIG.gstRatePercent)))}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>GST ({LEGAL_CONFIG.gstRatePercent}% — confirm with CA)</span>
                <span className="text-foreground">
                  {formatINR(total - Math.round((total * 100) / (100 + LEGAL_CONFIG.gstRatePercent)))}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Platform fee</span>
                <span className="text-foreground">₹0</span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2">
                <span className="font-sans text-[14px] font-semibold text-foreground">Amount due</span>
                <span className="text-xl font-semibold text-primary">{formatINR(total)}</span>
              </div>
              <p className="font-sans text-[13px] text-muted-foreground">
                Venue GSTIN: <span className="font-mono text-foreground">{LEGAL_CONFIG.venueGstinPlaceholder}</span> · SAC{" "}
                <span className="font-mono text-foreground">{LEGAL_CONFIG.defaultSacCode}</span>
              </p>
            </div>

            <div className="mt-3">
              <Link
                href="/refund-policy"
                className="inline-flex min-h-11 items-center gap-1.5 text-[13px] font-medium text-primary underline underline-offset-4 hover:text-primary/80"
              >
                <ShieldCheck size={14} className="shrink-0" aria-hidden="true" />
                Free cancellation up to 2 hours before start time
              </Link>
            </div>
          </div>
          <DialogFooter className="mx-0 mb-0 flex flex-col-reverse gap-4 border-border bg-background/40 p-4 sm:flex-row sm:gap-4 sm:px-6">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                triggerCustomerFeedback("modal-dismiss");
                setCheckoutOpen(false);
              }}
              className="nexus-btn-secondary inline-flex min-h-12 w-full items-center justify-center rounded-lg px-5 text-[14px] font-semibold disabled:opacity-50 sm:w-auto sm:min-w-28"
            >
              Back
            </button>
            <button
              type="button"
              disabled={isSubmitting || holdSecondsLeft <= 0 || !isComplianceReady}
              onClick={confirmBooking}
              className="nexus-btn-primary inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg px-5 text-[15px] font-bold disabled:cursor-not-allowed disabled:opacity-50 sm:flex-1"
            >
              {isSubmitting ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" /> Reserving…
                </>
              ) : (
                <>
                  <CheckCircle2 size={17} strokeWidth={2} /> Confirm booking
                </>
              )}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(selectedTicketBooking)} onOpenChange={(open) => { if (!open) setSelectedTicketId(null); }}>
        <DialogContent className="max-h-[calc(100dvh-20px)] w-[calc(100vw-20px)] max-w-[760px] overflow-y-auto rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-2xl sm:max-w-[760px] sm:p-5">
          <DialogHeader className="sr-only">
            <DialogTitle>Your Gaming Ticket</DialogTitle>
            <DialogDescription>Booking details and check-in information.</DialogDescription>
          </DialogHeader>
          {selectedTicketBooking ? (
            <GamingBookingTicket
              details={toBookingTicketDetails(selectedTicketBooking)}
              onBack={() => setSelectedTicketId(null)}
              onMyBookings={() => {
                setSelectedTicketId(null);
                setBookingTab("history");
              }}
              onContactArena={() => contactVenueById(selectedTicketBooking.arenaId)}
              onSupport={() => notify(`Share booking ID ${selectedTicketBooking.id} at ${selectedTicketBooking.arenaName} reception.`)}
              onCancel={() => cancelBooking(selectedTicketBooking.id)}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <BookingConfirmationDialog
        open={confirmationOpen}
        onOpenChange={setConfirmationOpen}
        status={confirmationStatus}
        details={confirmationDetails}
        replayKey={confirmationRun}
        onViewBooking={() => {
          setBookingTab("history");
          setConfirmationOpen(false);
        }}
        onMarketplace={() => {
          setConfirmationOpen(false);
          router.push("/explore");
        }}
        onRetry={() => {
          setConfirmationOpen(false);
          setConfirmationStatus("idle");
          openCheckout();
        }}
        onContactArena={() => contactVenueById(confirmedBooking?.arenaId ?? arena.id)}
        onSupport={() =>
          notify(`Keep booking ID ${confirmedBooking?.id ?? ""} handy for reception check-in or 2h-prior cancellation.`)
        }
        onCancelBooking={(reference) => cancelBooking(reference)}
      />
    </div>
  );
}

function BookingHistory({
  upcoming,
  past,
  cancelled,
  onViewTicket,
}: {
  upcoming: Booking[];
  past: Booking[];
  cancelled: Booking[];
  onViewTicket: (booking: Booking) => void;
}) {
  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
      <BookingList
        title="Upcoming sessions"
        bookings={upcoming}
        icon={<CalendarDays size={18} className="text-primary" aria-hidden="true" />}
        emptyTitle="No upcoming sessions"
        emptyText="Find a gaming cafe and book your next game night."
        onViewTicket={onViewTicket}
      />
      <BookingList
        title="Past sessions"
        bookings={past}
        icon={<CheckCircle2 size={18} className="text-primary" aria-hidden="true" />}
        emptyTitle="No past sessions yet"
        emptyText="Your completed bookings will show up here."
        onViewTicket={onViewTicket}
      />
      <BookingList
        title="Cancelled"
        bookings={cancelled}
        icon={<TicketCheck size={18} className="text-primary" aria-hidden="true" />}
        emptyTitle="No cancelled sessions"
        emptyText="Reservations you cancel will be listed here."
        onViewTicket={onViewTicket}
      />
    </div>
  );
}

function BookingList({
  title,
  bookings: items,
  icon,
  emptyTitle,
  emptyText,
  onViewTicket,
}: {
  title: string;
  bookings: Booking[];
  icon: React.ReactNode;
  emptyTitle: string;
  emptyText: string;
  onViewTicket: (booking: Booking) => void;
}) {
  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        {icon}
        <h2 className="font-heading text-[20px] font-semibold">{title}</h2>
        <span className="rounded-md bg-muted px-2.5 py-0.5 font-mono text-[13px] tabular-nums text-muted-foreground">
          {items.length}
        </span>
      </div>
      <div className="space-y-3">
        {items.length ? (
          items.map((booking) => (
            <Card key={booking.id} className="rounded-xl border-border bg-card p-3.5 ring-0 sm:p-4">
              <div className="flex min-w-0 gap-3 sm:gap-4">
                <ArenaImage
                  src={arenas.find((item) => item.id === booking.arenaId)?.image ?? arenas[0].image}
                  alt={booking.arenaName}
                  sizes="144px"
                  className="h-24 w-28 shrink-0 rounded-lg sm:h-28 sm:w-36"
                />
                <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                  <div>
                    <p className="truncate font-heading text-[16px] font-semibold">{booking.arenaName}</p>
                    <p className="mt-1 flex items-center gap-1 text-[13px] text-muted-foreground">
                      <MapPin size={13} strokeWidth={1.75} aria-hidden="true" /> {booking.neighborhood}
                    </p>
                    <p className="mt-2 text-[13px] font-medium text-foreground/85">
                      {booking.date} · {booking.time} ·{" "}
                      {formatDuration(booking.durationMinutes ?? Math.round(booking.duration * 60))}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[13px] text-muted-foreground">{booking.station}</span>
                    <span className="shrink-0 font-mono text-[14px] font-semibold tabular-nums text-primary">
                      {formatINR(booking.total)}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onViewTicket(booking)}
                className="nexus-btn-secondary mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg text-[13px] font-semibold"
              >
                View digital ticket <TicketCheck size={15} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </Card>
          ))
        ) : (
          <EmptyState
            title={emptyTitle}
            description={emptyText}
            action={
              <Link
                href="/explore"
                className="nexus-btn-secondary mt-4 inline-flex min-h-11 items-center rounded-lg px-5 text-[14px] font-semibold"
              >
                Explore gaming cafes
              </Link>
            }
          />
        )}
      </div>
    </section>
  );
}
