"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { CalendarDays, CheckCircle2, CreditCard, Gamepad2, MapPin, ShieldCheck, TicketCheck } from "lucide-react";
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
import { ArenaSelector, BookingDateSelector, GameSelector, PlayDurationSelector, StationSelector, type BookingDateOption } from "@/components/nexus/booking/booking-selectors";
import { AvailabilityTimeline, type TimelineSegment } from "@/components/nexus/booking/availability-timeline";
import { useNexus, type Booking } from "@/components/nexus/nexus-provider";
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
import type { BookingConfirmationState, BookingPassDetails } from "@nexus/experience/components/experience/booking-confirmation/types";
import { isBookingCancellationEligible } from "@/lib/booking-policies";

function formatDateLabel(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" }).format(new Date(year, month - 1, day, 12));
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
  const game = bookingGames.find((item) => item.id === booking.gameId)
    ?? bookingGames.find((item) => item.platform === platform)
    ?? bookingGames[0];
  const stationNames = booking.station.split(/\s+\+\s+/).filter(Boolean);
  const durationMinutes = booking.durationMinutes ?? Math.round(booking.duration * 60);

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
    bookingStatus: booking.status === "upcoming" ? "confirmed" : booking.status,
    cancellationEligible: booking.dateKey && booking.startMinute !== undefined
      ? isBookingCancellationEligible(booking)
      : undefined,
    paymentStatus: booking.paymentStatus,
    paymentMethod: booking.paymentMethod,
  };
}

export function BookingsPage() {
  const router = useRouter();
  const { selectedArenaId, selectArena: selectArenaContext, balance, bookings, createBooking, cancelBooking, notify } = useNexus();
  const [selectedGameId, setSelectedGameId] = useState("valorant");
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
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [confirmationStatus, setConfirmationStatus] = useState<BookingConfirmationState>("idle");
  const [confirmationRun, setConfirmationRun] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [useWallet, setUseWallet] = useState(false);
  const [bookingTab, setBookingTab] = useState("book");
  const submitLock = useRef(false);
  const bookingTimeout = useRef<number | null>(null);
  const motionIntensity = useExperienceStore((state) => state.animationIntensity);

  useEffect(() => {
    const timer = window.setInterval(() => setAvailabilityNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => () => { if (bookingTimeout.current !== null) window.clearTimeout(bookingTimeout.current); }, []);

  const selectedGame = bookingGames.find((game) => game.id === selectedGameId) ?? bookingGames[0];
  const compatibleArenas = useMemo(
    () => arenas.filter((arena) => arena.platforms.includes(selectedGame.platform) && arena.supportedGameIds.includes(selectedGame.id)),
    [selectedGame.id, selectedGame.platform],
  );
  const arena = compatibleArenas.find((item) => item.id === selectedArenaId) ?? compatibleArenas[0] ?? arenas[0];
  const arenaConfig = getBookingArenaConfig(arena.id);
  const settings = arenaConfig.settings;
  const localReservationBlocks = useMemo(() => {
    const blocks: Record<string, AvailabilityBlock[]> = {};
    for (const booking of bookings) {
      if (booking.status !== "upcoming" || !booking.dateKey || booking.startMinute === undefined) continue;
      const duration = booking.durationMinutes ?? Math.round(booking.duration * 60);
      for (const stationId of booking.stationIds ?? []) {
        blocks[stationId] = [...(blocks[stationId] ?? []), {
          startMinute: booking.startMinute,
          endMinute: booking.startMinute + duration,
          dateKey: booking.dateKey,
          kind: "booking",
        }];
      }
    }
    return blocks;
  }, [bookings]);
  const stations = useMemo(() => arenaConfig.stations.map((station) => ({
    ...station,
    blocks: [...station.blocks, ...(localReservationBlocks[station.id] ?? [])],
  })), [arenaConfig.stations, localReservationBlocks]);
  const compatibleStations = useMemo(
    () => stations.filter((station) => station.platform === selectedGame.platform && station.supportedGameIds.includes(selectedGame.id)),
    [selectedGame.id, selectedGame.platform, stations],
  );
  const maxStationCount = Math.max(1, Math.min(4, compatibleStations.length));
  const stationCount = Math.min(requestedStationCount, maxStationCount);

  useEffect(() => {
    if (compatibleArenas.length && !compatibleArenas.some((item) => item.id === selectedArenaId)) selectArenaContext(compatibleArenas[0].id);
  }, [compatibleArenas, selectArenaContext, selectedArenaId]);

  const dates = useMemo<BookingDateOption[]>(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date(availabilityNow);
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + index);
    const key = getLocalDateKey(date);
    const dateQuery = makeAvailabilityQuery(key, selectedGame.id, selectedGame.platform, durationMinutes, stationCount, settings, availabilityNow);
    const available = findAvailableStartTimes(stations, dateQuery).length > 0;
    return {
      key,
      day: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date),
      number: date.getDate(),
      label: formatDateLabel(key),
      available,
      isToday: index === 0,
    };
  }), [availabilityNow, durationMinutes, selectedGame.id, selectedGame.platform, settings, stationCount, stations]);

  const query = useMemo(
    () => makeAvailabilityQuery(selectedDate, selectedGame.id, selectedGame.platform, durationMinutes, stationCount, settings, availabilityNow),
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

  const alternatives = useMemo(() => [30, 60, 90, 120, 180, 240]
    .filter((duration) => duration !== durationMinutes && duration >= settings.minimumDurationMinutes && duration <= settings.maximumDurationMinutes && duration % settings.durationStepMinutes === 0)
    .filter((duration) => findAvailableStartTimes(stations, { ...query, durationMinutes: duration }).length > 0)
    .slice(0, 3), [durationMinutes, query, settings.durationStepMinutes, settings.maximumDurationMinutes, settings.minimumDurationMinutes, stations]);

  const selectedStations = selectedStationIds.map((id) => stations.find((station) => station.id === id)).filter((station) => station !== undefined);
  const selectionComplete = selectedStations.length === stationCount && selectedStations.every((station) => availableStationIds.has(station.id));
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
    setUseWallet(balance >= total);
    setCheckoutOpen(true);
    triggerCustomerFeedback("checkout-open");
  }

  function confirmBooking() {
    if (submitLock.current) return;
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
        const booking = createBooking({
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
        }, useWallet);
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
        eyebrow="Lock in your session"
        title="Your next game starts here"
        description="Choose a game, find a compatible arena and place your session on its live timeline."
        action={
          <Button type="button" variant="outline" onClick={() => router.push("/explore")} className="h-10 w-fit rounded-xl border-border bg-card text-foreground hover:bg-muted">
            <MapPin size={16} /> Browse arenas
          </Button>
        }
      />

      <Tabs value={bookingTab} onValueChange={(value) => { setBookingTab(value); triggerCustomerFeedback("select"); }} className="w-full">
        <TabsList className="mb-5 grid h-auto min-h-12 w-full max-w-md grid-cols-2 gap-1 rounded-2xl border border-border bg-card p-1">
          <TabsTrigger value="book" className="h-10 rounded-xl text-sm data-active:bg-primary data-active:text-primary-foreground dark:data-active:bg-primary dark:data-active:text-primary-foreground"><Gamepad2 size={16} /> Book a station</TabsTrigger>
          <TabsTrigger value="history" className="h-10 rounded-xl text-sm data-active:bg-primary data-active:text-primary-foreground dark:data-active:bg-primary dark:data-active:text-primary-foreground"><CalendarDays size={16} /> My bookings</TabsTrigger>
        </TabsList>

        <TabsContent value="book" className="mt-0">
          {compatibleArenas.length ? (
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-2">
              <GameSelector games={bookingGames} selectedGameId={selectedGame.id} onSelect={(game) => selectGame(game.id)} />
              <ArenaSelector arenas={compatibleArenas} selectedArenaId={arena.id} onSelect={(item) => selectArena(item.id)} />

              <BookingDateSelector dates={dates} selectedDate={selectedDate} onSelect={(date) => { setSelectedDate(date); setBookingNotice(""); triggerCustomerFeedback("date-select"); }} />
              <PlayDurationSelector
                durationMinutes={durationMinutes}
                settings={settings}
                isCustom={isCustomDuration || ![30, 60, 90, 120, 180, 240].includes(durationMinutes)}
                onSelect={renderDurationChange}
                onCustomChange={(value) => { if (Number.isFinite(value) && value > 0) updateDuration(value, true); }}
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
                <StationSelector stations={stationsWithState} selectedStationIds={selectedStationIds} requiredCount={stationCount} onToggle={toggleStation} />
              </div>

              <div className="xl:col-span-2">
                <Card className="rounded-[22px] border-border bg-card p-4 ring-0 sm:p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-xl bg-primary text-xs font-bold text-primary-foreground">07</span>
                    <div>
                      <h2 className="font-heading text-base font-semibold">Review & confirm</h2>
                      <p className="text-xs text-muted-foreground">Check your session and payment before reserving</p>
                    </div>
                  </div>
                  <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(250px,.8fr)_minmax(220px,.7fr)] lg:items-center">
                    <div className="flex min-w-0 gap-3 rounded-2xl border border-border bg-background/45 p-3">
                      <ArenaImage src={arena.image} alt="" className="size-[76px] shrink-0 rounded-xl" />
                      <div className="min-w-0 py-1">
                        <p className="truncate font-heading text-sm font-bold">{arena.name}</p>
                        <p className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground"><MapPin size={11} aria-hidden="true" />{arena.neighborhood}</p>
                        <p className="mt-1 truncate text-[10px] font-medium text-foreground/80">{selectedGame.title} · {selectedStations.map((station) => station.name).join(" + ") || "Select stations"}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-2xl border border-border bg-background/45 p-3 text-xs">
                      <div><p className="text-[9px] uppercase tracking-wide text-muted-foreground">Play window</p><p className="mt-1 font-semibold">{formatDateLabel(selectedDate)}</p><p className="mt-0.5 font-semibold tabular-nums">{formatTime(selectedStartMinute)} – {formatTime(selectedStartMinute + durationMinutes)}</p></div>
                      <div><p className="text-[9px] uppercase tracking-wide text-muted-foreground">Duration</p><p className="mt-1 font-semibold">{formatDuration(durationMinutes)}</p><p className="mt-0.5 text-[10px] text-muted-foreground">{stationCount} station{stationCount === 1 ? "" : "s"}</p></div>
                    </div>
                    <div className="rounded-2xl border border-border bg-background/45 p-3">
                      <div className="space-y-1.5 text-xs">
                        <div className="flex justify-between text-muted-foreground"><span>{formatINR(arena.price)}/hr × {formatDuration(durationMinutes)} × {stationCount}</span><span>{subtotal}</span></div>
                        <div className="flex justify-between text-muted-foreground"><span>Member discount</span><span className="text-primary">−{savings}</span></div>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2.5">
                        <span className="text-xs font-semibold">Total</span>
                        <motion.span key={price.totalPaise} initial={{ opacity: 0.5, y: 2 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: motionDuration(0.15, motionIntensity) }} className="font-heading text-xl font-bold text-primary">{formatINR(price.totalPaise / 100)}</motion.span>
                      </div>
                    </div>
                  </div>
                  {bookingNotice ? <p className="mt-3 text-xs text-[#BD7955]" role="status">{bookingNotice}</p> : null}
                  <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="flex items-center gap-1.5 text-[10px] text-muted-foreground"><ShieldCheck size={13} className="text-primary" aria-hidden="true" /> Mock availability updates from each station’s interval schedule.</p>
                    <Button type="button" disabled={!isStartAvailable || !selectionComplete} onClick={openCheckout} className="h-12 w-full rounded-xl text-sm font-bold sm:w-auto sm:min-w-56">
                      Continue to checkout <CreditCard size={16} />
                    </Button>
                  </div>
                </Card>
              </div>
            </div>
          ) : (
            <EmptyState title="No arenas support this game" description="Choose another game to continue booking." action={<Button onClick={() => router.push("/explore")} className="mt-4 h-10 rounded-xl">Explore arenas</Button>} />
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

      <Dialog open={checkoutOpen} onOpenChange={(open) => { if (!open && checkoutOpen && !isSubmitting) triggerCustomerFeedback("modal-dismiss"); if (!isSubmitting) setCheckoutOpen(open); }}>
        <DialogContent className="max-h-[calc(100dvh-24px)] overflow-y-auto rounded-[24px] border border-border bg-card p-0 sm:max-w-md">
          <div className="p-5 sm:p-6">
            <DialogHeader>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Almost game time</p>
              <DialogTitle className="font-heading text-2xl font-bold">Review your booking</DialogTitle>
              <DialogDescription>This local demo uses mock availability and simulated wallet checkout.</DialogDescription>
            </DialogHeader>
            <div className="mt-5 flex gap-3 rounded-2xl border border-border bg-background/50 p-3">
              <ArenaImage src={arena.image} alt="" className="size-[74px] shrink-0 rounded-xl" />
              <div className="min-w-0 py-1">
                <p className="truncate font-heading text-sm font-semibold">{arena.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{selectedGame.title} · {formatDateLabel(selectedDate)}</p>
                <p className="mt-1 text-xs text-muted-foreground">{formatTime(selectedStartMinute)}–{formatTime(selectedStartMinute + durationMinutes)} · {formatDuration(durationMinutes)}</p>
                <p className="mt-1 truncate text-xs text-muted-foreground">{selectedStations.map((station) => station.name).join(" + ")}</p>
              </div>
            </div>
            <p className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Payment method</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" aria-pressed={useWallet} onClick={() => { setUseWallet(true); triggerCustomerFeedback("payment-select"); }} disabled={balance < total} className={`min-h-[70px] rounded-xl border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-45 ${useWallet ? "border-primary bg-primary/10" : "border-border bg-background/50"}`}>
                <span className="flex items-center justify-between text-xs font-semibold">mygamingslot Wallet {useWallet ? <CheckCircle2 size={15} className="text-primary" /> : null}</span>
                <span className="mt-1 block text-[11px] text-muted-foreground">{formatINR(balance)} available</span>
              </button>
              <button type="button" aria-pressed={!useWallet} onClick={() => { setUseWallet(false); triggerCustomerFeedback("payment-select"); }} className={`min-h-[70px] rounded-xl border p-3 text-left transition ${!useWallet ? "border-primary bg-primary/10" : "border-border bg-background/50"}`}>
                <span className="flex items-center justify-between text-xs font-semibold">Pay at arena {!useWallet ? <CheckCircle2 size={15} className="text-primary" /> : null}</span>
                <span className="mt-1 block text-[11px] text-muted-foreground">Pay on arrival</span>
              </button>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <span className="text-sm font-medium text-muted-foreground">Amount due</span>
              <span className="font-heading text-2xl font-bold text-primary">{formatINR(total)}</span>
            </div>
          </div>
          <DialogFooter className="mx-0 mb-0 border-border bg-background/40 p-4 sm:px-6">
            <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => { triggerCustomerFeedback("modal-dismiss"); setCheckoutOpen(false); }} className="h-11 rounded-xl border-border bg-card">Back</Button>
            <Button type="button" disabled={isSubmitting} onClick={confirmBooking} className="h-11 rounded-xl font-bold">{isSubmitting ? <><span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" /> Reserving…</> : <><CheckCircle2 size={16} /> Confirm booking</>}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(selectedTicketBooking)} onOpenChange={(open) => { if (!open) setSelectedTicketId(null); }}>
        <DialogContent className="max-h-[calc(100dvh-20px)] w-[calc(100vw-20px)] max-w-[760px] overflow-y-auto rounded-[26px] border border-[#355760] bg-[#183B45] p-3.5 text-[#F5F1E9] shadow-[0_28px_100px_rgba(5,22,27,.65)] sm:max-w-[760px] sm:p-5">
          <DialogHeader className="sr-only">
            <DialogTitle>Your Gaming Ticket</DialogTitle>
            <DialogDescription>Booking details and check-in information.</DialogDescription>
          </DialogHeader>
          {selectedTicketBooking ? (
            <GamingBookingTicket
              details={toBookingTicketDetails(selectedTicketBooking)}
              onBack={() => setSelectedTicketId(null)}
              onMyBookings={() => { setSelectedTicketId(null); setBookingTab("history"); }}
              onContactArena={() => notify("Arena contact details aren't available in this frontend demo yet.")}
              onSupport={() => notify("Booking support isn't connected in this frontend demo. Keep your booking ID handy.")}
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
        onViewBooking={() => { setBookingTab("history"); setConfirmationOpen(false); }}
        onMarketplace={() => { setConfirmationOpen(false); router.push("/explore"); }}
        onRetry={() => { setConfirmationOpen(false); setConfirmationStatus("idle"); openCheckout(); }}
        onContactArena={() => notify("Arena contact details aren't available in this frontend demo yet.")}
        onSupport={() => notify("Booking support isn't connected in this frontend demo. Keep your booking ID handy.")}
        onCancelBooking={(reference) => cancelBooking(reference)}
      />
    </div>
  );
}

function BookingHistory({ upcoming, past, cancelled, onViewTicket }: {
  upcoming: Booking[];
  past: Booking[];
  cancelled: Booking[];
  onViewTicket: (booking: Booking) => void;
}) {
  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
      <BookingList title="Upcoming sessions" bookings={upcoming} icon={<CalendarDays size={17} className="text-primary" />} emptyTitle="No upcoming sessions" emptyText="Find an arena and book your next game night." onViewTicket={onViewTicket} />
      <BookingList title="Past sessions" bookings={past} icon={<CheckCircle2 size={17} className="text-primary" />} emptyTitle="No past sessions yet" emptyText="Your completed bookings will show up here." onViewTicket={onViewTicket} />
      <BookingList title="Cancelled" bookings={cancelled} icon={<TicketCheck size={17} className="text-primary" />} emptyTitle="No cancelled sessions" emptyText="Reservations you cancel will be listed here." onViewTicket={onViewTicket} />
    </div>
  );
}

function BookingList({ title, bookings: items, icon, emptyTitle, emptyText, onViewTicket }: {
  title: string;
  bookings: Booking[];
  icon: React.ReactNode;
  emptyTitle: string;
  emptyText: string;
  onViewTicket: (booking: Booking) => void;
}) {
  const router = useRouter();
  return (
    <section>
      <div className="mb-3 flex items-center gap-2">{icon}<h2 className="font-heading text-lg font-semibold">{title}</h2><span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{items.length}</span></div>
      <div className="space-y-3">
        {items.length ? items.map((booking) => (
          <Card key={booking.id} className="rounded-2xl border-border bg-card p-3 ring-0 sm:p-4">
            <div className="flex min-w-0 gap-3 sm:gap-4">
              <ArenaImage src={arenas.find((item) => item.id === booking.arenaId)?.image ?? arenas[0].image} alt={booking.arenaName} className="h-[94px] w-[110px] shrink-0 rounded-xl sm:h-[110px] sm:w-[145px]" />
              <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                <div>
                  <p className="truncate font-heading text-sm font-semibold sm:text-base">{booking.arenaName}</p>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground sm:text-xs"><MapPin size={12} /> {booking.neighborhood}</p>
                  <p className="mt-2 text-[11px] font-medium text-foreground/80">{booking.date} · {booking.time} · {formatDuration(booking.durationMinutes ?? Math.round(booking.duration * 60))}</p>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] text-muted-foreground">{booking.station}</span>
                  <span className="shrink-0 font-heading text-sm font-bold text-primary">{formatINR(booking.total)}</span>
                </div>
              </div>
            </div>
            <Button type="button" variant="outline" onClick={() => onViewTicket(booking)} className="mt-3 h-10 w-full rounded-xl border-border bg-background/45 text-xs font-semibold hover:bg-muted">
              View digital ticket <TicketCheck size={14} />
            </Button>
          </Card>
        )) : (
          <EmptyState title={emptyTitle} description={emptyText} action={<Button onClick={() => router.push("/explore")} className="mt-4 h-10 rounded-xl">Explore arenas</Button>} />
        )}
      </div>
    </section>
  );
}
