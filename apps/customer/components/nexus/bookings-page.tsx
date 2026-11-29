"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { CalendarDays, Check, CheckCircle2, Clock3, CreditCard, Gamepad2, MapPin, Minus, Plus, ShieldCheck } from "lucide-react";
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
import { useNexus, type Booking } from "@/components/nexus/nexus-provider";
import { arenas, formatINR } from "@/lib/nexus-data";
import { triggerCustomerFeedback } from "@nexus/experience/lib/customer-feedback";
import { customerMotionPresets, motionDuration } from "@nexus/experience/lib/customer-motion";
import { useExperienceStore } from "@nexus/experience/lib/experience-store";

const times = ["4:00 PM", "5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM", "10:00 PM"];
const unavailableStations = new Set([3, 6, 11]);

function getDateKey(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

function formatDateLabel(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" }).format(new Date(year, month - 1, day));
}

export function BookingsPage() {
  const router = useRouter();
  const { selectedArenaId, selectArena, balance, bookings, createBooking, notify } = useNexus();
  const arena = arenas.find((item) => item.id === selectedArenaId) ?? arenas[0];
  const [selectedDate, setSelectedDate] = useState(() => getDateKey(new Date()));
  const [selectedTime, setSelectedTime] = useState("8:00 PM");
  const [duration, setDuration] = useState(2);
  const [selectedStations, setSelectedStations] = useState([4]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLock = useRef(false);
  const bookingTimeout = useRef<number | null>(null);
  const [bookingTab, setBookingTab] = useState("book");
  const [useWallet, setUseWallet] = useState(balance >= arena.price * duration);
  const motionIntensity = useExperienceStore((state) => state.animationIntensity);

  useEffect(() => () => { if (bookingTimeout.current !== null) window.clearTimeout(bookingTimeout.current); }, []);

  const dates = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index);
    return { key: getDateKey(date), day: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date), number: date.getDate() };
  }), []);
  const total = arena.price * duration * selectedStations.length;
  const savings = Math.round(total * 0.1);
  const stationPrefix = arena.category === "PS5" ? "PS5 Pod " : arena.category === "VR" ? "VR Bay " : "Station ";
  const stationNames = selectedStations.map((number) => stationPrefix + String(number).padStart(2, "0"));
  const stationName = stationNames.join(" + ");
  const upcoming = bookings.filter((booking) => booking.status === "upcoming");
  const past = bookings.filter((booking) => booking.status === "completed");

  function toggleStation(number: number) {
    if (unavailableStations.has(number)) return;
    const isSelected = selectedStations.includes(number);
    if (isSelected && selectedStations.length === 1) return;
    if (!isSelected && selectedStations.length >= 4) {
      notify("A squad booking can include up to four stations.");
      return;
    }
    setSelectedStations((current) => isSelected ? current.filter((item) => item !== number) : [...current, number].sort((a, b) => a - b));
    triggerCustomerFeedback(isSelected ? "station-remove" : "station-select");
  }

  function openCheckout() {
    setUseWallet(balance >= total - savings);
    setCheckoutOpen(true);
    triggerCustomerFeedback("checkout-open");
  }

  function confirmBooking() {
    if (submitLock.current) return;
    submitLock.current = true;
    setIsSubmitting(true);
    triggerCustomerFeedback("booking-submit");
    bookingTimeout.current = window.setTimeout(() => {
      try {
        const booking = createBooking({
          arenaId: arena.id,
          arenaName: arena.name,
          neighborhood: arena.neighborhood,
          category: arena.category,
          date: formatDateLabel(selectedDate),
          time: selectedTime,
          duration,
          station: stationName,
          total: total - savings,
        }, useWallet);
        setConfirmedBooking(booking);
        setCheckoutOpen(false);
        setConfirmationOpen(true);
        triggerCustomerFeedback("booking-success");
      } catch {
        triggerCustomerFeedback("booking-failure");
        notify("We couldn’t save that booking. Please try again.");
      } finally {
        submitLock.current = false;
        bookingTimeout.current = null;
        setIsSubmitting(false);
      }
    }, 320);
  }

  return (
    <div>
      <PageIntro
        eyebrow="Lock in your session"
        title="Your next game starts here"
        description="Choose an arena, grab a station and get your squad together."
        action={
          <Button type="button" variant="outline" onClick={() => router.push("/explore")} className="h-10 w-fit rounded-xl border-border bg-card text-foreground hover:bg-muted">
            <MapPin size={16} /> Browse arenas
          </Button>
        }
      />

      <Tabs value={bookingTab} onValueChange={(value) => { setBookingTab(value); triggerCustomerFeedback("select"); }} className="w-full">
        <TabsList className="mb-5 grid h-12 w-full max-w-md grid-cols-2 rounded-2xl border border-border bg-card p-1">
          <TabsTrigger value="book" className="h-10 rounded-xl text-sm data-active:bg-primary data-active:text-primary-foreground dark:data-active:bg-primary dark:data-active:text-primary-foreground">
            <Gamepad2 size={16} /> Book a station
          </TabsTrigger>
          <TabsTrigger value="history" className="h-10 rounded-xl text-sm data-active:bg-primary data-active:text-primary-foreground dark:data-active:bg-primary dark:data-active:text-primary-foreground">
            <CalendarDays size={16} /> My bookings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="book" className="mt-0">
          <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_350px]">
            <div className="space-y-4">
              <Card className="rounded-[20px] border-border bg-card p-4 ring-0 sm:p-5">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-xl bg-primary text-xs font-bold text-primary-foreground">01</span>
                    <div>
                      <h2 className="font-heading text-base font-semibold">Choose your arena</h2>
                      <p className="text-xs text-muted-foreground">Premium gaming spots around you</p>
                    </div>
                  </div>
                  <Button variant="ghost" onClick={() => router.push("/explore")} className="h-9 rounded-xl px-2.5 text-xs font-semibold text-primary hover:bg-primary/10 hover:text-primary">See all</Button>
                </div>
                <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {arenas.slice(0, 4).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={item.id === arena.id}
                      onClick={() => { selectArena(item.id); triggerCustomerFeedback("select"); }}
                      className={"group relative min-w-[196px] flex-1 overflow-hidden rounded-2xl border text-left transition " + (item.id === arena.id ? "border-primary ring-2 ring-primary/25" : "border-border hover:border-white/25")}
                    >
                      <ArenaImage src={item.image} alt={item.name} overlay className="aspect-[2.15]" />
                      <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                        <p className="truncate font-heading text-sm font-semibold">{item.name}</p>
                        <p className="mt-1 text-[11px] text-white/75">{formatINR(item.price)} / hour · {item.rating} ★</p>
                      </div>
                      {item.id === arena.id ? <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground"><Check size={14} /></span> : null}
                    </button>
                  ))}
                </div>
              </Card>

              <Card className="rounded-[20px] border-border bg-card p-4 ring-0 sm:p-5">
                <div className="mb-4 flex items-center gap-3">
                  <span className="grid size-8 place-items-center rounded-xl bg-primary text-xs font-bold text-primary-foreground">02</span>
                  <div>
                    <h2 className="font-heading text-base font-semibold">Pick a date & time</h2>
                    <p className="text-xs text-muted-foreground">Choose when you want to play</p>
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {dates.map((date, index) => (
                    <button
                      key={date.key}
                      type="button"
                      aria-label={(index === 0 ? "Today, " : "") + formatDateLabel(date.key)}
                      aria-pressed={selectedDate === date.key}
                      onClick={() => { setSelectedDate(date.key); triggerCustomerFeedback("date-select"); }}
                      className={"flex min-h-[66px] flex-col items-center justify-center gap-1 rounded-2xl border text-xs transition sm:min-h-[74px] " + (selectedDate === date.key ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background/50 text-muted-foreground hover:border-primary/40 hover:text-foreground")}
                    >
                      <span className="text-[10px] font-medium">{index === 0 ? "Today" : date.day}</span>
                      <span className="font-heading text-lg font-bold">{date.number}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-5 flex items-center justify-between">
                  <p className="text-sm font-semibold">Available time slots</p>
                  <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground"><span className="size-1.5 rounded-full bg-primary" /> Live availability</span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {times.map((time) => {
                    const selected = selectedTime === time;
                    return (
                      <button key={time} type="button" aria-pressed={selected} onClick={() => { setSelectedTime(time); triggerCustomerFeedback("select"); }} className={"min-h-11 rounded-xl border px-2 text-xs font-semibold transition active:scale-[.98] sm:text-sm " + (selected ? "border-primary bg-primary/10 text-primary" : "border-border bg-background/50 text-muted-foreground hover:border-primary/40 hover:text-foreground")}>
                        {time}
                      </button>
                    );
                  })}
                </div>
              </Card>

              <Card className="rounded-[20px] border-border bg-card p-4 ring-0 sm:p-5">
                <div className="mb-4 flex items-center gap-3">
                  <span className="grid size-8 place-items-center rounded-xl bg-primary text-xs font-bold text-primary-foreground">03</span>
                  <div>
                    <h2 className="font-heading text-base font-semibold">Select your station</h2>
                    <p className="text-xs text-muted-foreground">Choose up to four stations for your squad</p>
                  </div>
                </div>
                <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-2"><span className="size-3 rounded border border-border bg-background" /> Available</span>
                  <span className="flex items-center gap-2"><span className="size-3 rounded bg-primary" /> Selected · {selectedStations.length}</span>
                  <span className="flex items-center gap-2"><span className="size-3 rounded bg-muted" /> Booked</span>
                </div>
                <div className="rounded-2xl border border-border/80 bg-background/45 p-3 sm:p-4">
                  <div className="mb-5 rounded-xl border border-border bg-muted/40 py-2 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Screen & play area</div>
                  <div className="mx-auto grid max-w-lg grid-cols-3 gap-2 sm:grid-cols-4">
                    {Array.from({ length: 12 }, (_, index) => index + 1).map((number) => {
                      const unavailable = unavailableStations.has(number);
                      const selected = selectedStations.includes(number);
                      return (
                        <button
                          key={number}
                          type="button"
                          disabled={unavailable}
                          aria-label={"Station " + String(number).padStart(2, "0") + (unavailable ? ", booked" : selected ? ", selected" : ", available")}
                          aria-pressed={selected}
                          onClick={() => toggleStation(number)}
                          className={"flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-xl border text-[10px] font-semibold transition active:scale-[.97] " + (unavailable ? "cursor-not-allowed border-border/40 bg-muted/30 text-muted-foreground/50" : selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground")}
                        >
                          <Gamepad2 size={15} />
                          {String(number).padStart(2, "0")}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </Card>
            </div>

            <aside className="xl:sticky xl:top-24">
              <Card className="rounded-[22px] border-border bg-card p-0 ring-0">
                <ArenaImage src={arena.image} alt={arena.name + " preview"} overlay className="aspect-[2.15] rounded-t-[22px]" />
                <div className="p-4 sm:p-5">
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.17em] text-primary">Booking summary</p>
                  <h2 className="font-heading text-xl font-bold">{arena.name}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin size={13} /> {arena.neighborhood}</p>
                  <div className="mt-4 flex items-center justify-between rounded-xl border border-border bg-background/50 p-3">
                    <div className="flex items-center gap-2.5">
                      <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary"><Gamepad2 size={17} /></span>
                      <div><p className="text-xs font-semibold">{selectedStations.length > 1 ? `Squad · ${selectedStations.length} stations` : stationNames[0]}</p><p className="mt-0.5 text-[10px] text-muted-foreground">{selectedStations.length > 1 ? stationName + " · " : ""}{formatDateLabel(selectedDate)} · {selectedTime}</p></div>
                    </div>
                    <span className="text-xs font-semibold text-primary">Selected</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div><p className="text-sm font-semibold">Play duration</p><p className="text-xs text-muted-foreground">{formatINR(arena.price)} / station / hour</p></div>
                    <div className="flex items-center gap-2 rounded-xl border border-border bg-background p-1">
                      <Button type="button" variant="ghost" size="icon" aria-label="Reduce duration" disabled={duration <= 1} onClick={() => { setDuration((current) => Math.max(1, current - 1)); triggerCustomerFeedback("duration-decrease"); }} className="size-9 rounded-lg text-foreground hover:bg-muted"><Minus size={15} /></Button>
                      <motion.span key={duration} initial={{ opacity: 0.55, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: motionDuration(0.13, motionIntensity) }} className="w-12 text-center text-sm font-bold tabular-nums">{duration} hr{duration > 1 ? "s" : ""}</motion.span>
                      <Button type="button" variant="ghost" size="icon" aria-label="Add an hour" disabled={duration >= 6} onClick={() => { setDuration((current) => Math.min(6, current + 1)); triggerCustomerFeedback("duration-increase"); }} className="size-9 rounded-lg text-foreground hover:bg-muted"><Plus size={15} /></Button>
                    </div>
                  </div>
                  <div className="my-4 border-t border-border" />
                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between text-muted-foreground"><span>{formatINR(arena.price)} × {selectedStations.length} station{selectedStations.length > 1 ? "s" : ""} × {duration} hr</span><span className="text-foreground">{formatINR(total)}</span></div>
                    <div className="flex justify-between text-muted-foreground"><span>Platform fee</span><span className="text-primary">FREE</span></div>
                    <div className="flex justify-between text-muted-foreground"><span>Member discount</span><span className="text-primary">−{formatINR(savings)}</span></div>
                  </div>
                  <div className="mt-4 flex items-end justify-between border-t border-border pt-4">
                    <span className="text-sm font-semibold">Total</span>
                    <div className="text-right"><span className="font-heading text-2xl font-bold text-primary">{formatINR(total - savings)}</span><p className="text-[10px] text-muted-foreground">Inclusive of taxes</p></div>
                  </div>
                  <Button type="button" onClick={openCheckout} className="mt-4 h-12 w-full rounded-xl text-sm font-bold">
                    Continue to checkout <CreditCard size={16} />
                  </Button>
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground"><ShieldCheck size={13} className="text-primary" /> Free cancellation up to 2 hours before</p>
                </div>
              </Card>
            </aside>
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-0">
          <BookingHistory upcoming={upcoming} past={past} />
        </TabsContent>
      </Tabs>

      <Dialog open={checkoutOpen} onOpenChange={(open) => { if (!open && checkoutOpen && !isSubmitting) triggerCustomerFeedback("modal-dismiss"); if (!isSubmitting) setCheckoutOpen(open); }}>
        <DialogContent className="max-h-[calc(100dvh-24px)] overflow-y-auto rounded-[24px] border border-border bg-card p-0 sm:max-w-md">
          <div className="p-5 sm:p-6">
            <DialogHeader>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Almost game time</p>
              <DialogTitle className="font-heading text-2xl font-bold">Review your booking</DialogTitle>
              <DialogDescription>Confirm your session details and payment method.</DialogDescription>
            </DialogHeader>
            <div className="mt-5 flex gap-3 rounded-2xl border border-border bg-background/50 p-3">
              <ArenaImage src={arena.image} alt="" className="size-[74px] shrink-0 rounded-xl" />
              <div className="min-w-0 py-1">
                <p className="truncate font-heading text-sm font-semibold">{arena.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{formatDateLabel(selectedDate)} · {selectedTime}</p>
                <p className="mt-1 text-xs text-muted-foreground">{stationName} · {duration} hour{duration > 1 ? "s" : ""}</p>
              </div>
            </div>
            <p className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Payment method</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" aria-pressed={useWallet} onClick={() => { setUseWallet(true); triggerCustomerFeedback("payment-select"); }} disabled={balance < total - savings} className={"min-h-[70px] rounded-xl border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-45 " + (useWallet ? "border-primary bg-primary/10" : "border-border bg-background/50")}>
                <span className="flex items-center justify-between text-xs font-semibold">mygamingslot Wallet {useWallet ? <CheckCircle2 size={15} className="text-primary" /> : null}</span>
                <span className="mt-1 block text-[11px] text-muted-foreground">{formatINR(balance)} available</span>
              </button>
              <button type="button" aria-pressed={!useWallet} onClick={() => { setUseWallet(false); triggerCustomerFeedback("payment-select"); }} className={"min-h-[70px] rounded-xl border p-3 text-left transition " + (!useWallet ? "border-primary bg-primary/10" : "border-border bg-background/50")}>
                <span className="flex items-center justify-between text-xs font-semibold">Pay at arena {!useWallet ? <CheckCircle2 size={15} className="text-primary" /> : null}</span>
                <span className="mt-1 block text-[11px] text-muted-foreground">Pay on arrival</span>
              </button>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <span className="text-sm font-medium text-muted-foreground">Amount due</span>
              <span className="font-heading text-2xl font-bold text-primary">{formatINR(total - savings)}</span>
            </div>
          </div>
          <DialogFooter className="mx-0 mb-0 border-border bg-background/40 p-4 sm:px-6">
            <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => { triggerCustomerFeedback("modal-dismiss"); setCheckoutOpen(false); }} className="h-11 rounded-xl border-border bg-card">Back</Button>
            <Button type="button" disabled={isSubmitting} onClick={confirmBooking} className="h-11 rounded-xl font-bold">{isSubmitting ? <><span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" /> Reserving…</> : <><CheckCircle2 size={16} /> Confirm booking</>}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmationOpen} onOpenChange={(open) => { if (!open && confirmationOpen) triggerCustomerFeedback("modal-dismiss"); setConfirmationOpen(open); }}>
        <DialogContent className="max-h-[calc(100dvh-24px)] overflow-y-auto rounded-[24px] border border-border bg-card p-0 sm:max-w-md">
          <div className="relative overflow-hidden px-5 pb-6 pt-8 text-center sm:px-7">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-[radial-gradient(ellipse_at_top,rgba(189,121,85,.19),transparent_70%)]" />
            <motion.div initial={motionIntensity === "off" ? false : { scale: 0.72, opacity: 0 }} animate={customerMotionPresets.success} className="relative mx-auto grid size-[76px] place-items-center rounded-full border border-primary/35 bg-primary/10 text-primary shadow-[0_0_40px_rgba(189,121,85,.18)]">
              <motion.svg viewBox="0 0 48 48" className="size-10" fill="none" aria-hidden="true">
                <motion.circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="1.7" initial={motionIntensity === "off" ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: motionDuration(0.62, motionIntensity), ease: "easeOut" }} />
                <motion.path d="m15 24.5 6 6L34 17.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" initial={motionIntensity === "off" ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: motionDuration(0.42, motionIntensity), delay: motionIntensity === "full" ? 0.28 : 0, ease: "easeOut" }} />
              </motion.svg>
              <span aria-hidden="true" className="nexus-success-spark nexus-success-spark-one" />
              <span aria-hidden="true" className="nexus-success-spark nexus-success-spark-two" />
              <span aria-hidden="true" className="nexus-success-spark nexus-success-spark-three" />
            </motion.div>
            <p className="relative mt-5 text-[10px] font-bold uppercase tracking-[0.2em] text-primary">You’re all set</p>
            <DialogHeader className="relative mt-1 space-y-1 text-center">
              <DialogTitle className="font-heading text-2xl font-bold">Arena locked in.</DialogTitle>
              <DialogDescription>Your session is confirmed. See you in the game.</DialogDescription>
            </DialogHeader>
            {confirmedBooking ? (
              <div className="relative mt-5 rounded-2xl border border-border bg-background/55 p-4 text-left">
                <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate font-heading text-sm font-bold">{confirmedBooking.arenaName}</p><p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><MapPin size={12} /> {confirmedBooking.neighborhood}</p></div><span className="shrink-0 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[10px] font-bold text-primary">Confirmed</span></div>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3 text-xs"><div><p className="text-[10px] uppercase tracking-wide text-muted-foreground">When</p><p className="mt-1 font-semibold">{confirmedBooking.date} · {confirmedBooking.time}</p></div><div><p className="text-[10px] uppercase tracking-wide text-muted-foreground">Loadout</p><p className="mt-1 truncate font-semibold">{confirmedBooking.station} · {confirmedBooking.duration} hr</p></div></div>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-muted/55 px-3 py-2.5"><span className="text-[10px] text-muted-foreground">Booking reference</span><span className="font-mono text-xs font-semibold text-foreground">{confirmedBooking.id}</span></div>
              </div>
            ) : null}
            <Button type="button" onClick={() => { setBookingTab("history"); setConfirmationOpen(false); }} className="relative mt-5 h-11 w-full rounded-xl font-bold">View my bookings <CheckCircle2 size={16} /></Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function BookingHistory({ upcoming, past }: { upcoming: Booking[]; past: Booking[] }) {
  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
      <BookingList title="Upcoming sessions" bookings={upcoming} icon={<Clock3 size={17} className="text-primary" />} emptyTitle="No upcoming sessions" emptyText="Find an arena and book your next game night." />
      <BookingList title="Past sessions" bookings={past} icon={<CheckCircle2 size={17} className="text-primary" />} emptyTitle="No past sessions yet" emptyText="Your completed bookings will show up here." />
    </div>
  );
}

function BookingList({
  title,
  bookings: items,
  icon,
  emptyTitle,
  emptyText,
}: {
  title: string;
  bookings: Booking[];
  icon: React.ReactNode;
  emptyTitle: string;
  emptyText: string;
}) {
  const router = useRouter();
  return (
    <section>
      <div className="mb-3 flex items-center gap-2">{icon}<h2 className="font-heading text-lg font-semibold">{title}</h2><span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{items.length}</span></div>
      <div className="space-y-3">
        {items.length ? items.map((booking) => (
          <Card key={booking.id} className="flex flex-row gap-3 rounded-2xl border-border bg-card p-3 ring-0 sm:gap-4 sm:p-4">
            <ArenaImage src={arenas.find((item) => item.id === booking.arenaId)?.image ?? arenas[0].image} alt={booking.arenaName} className="h-[94px] w-[110px] shrink-0 rounded-xl sm:h-[110px] sm:w-[145px]" />
            <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
              <div>
                <p className="truncate font-heading text-sm font-semibold sm:text-base">{booking.arenaName}</p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground sm:text-xs"><MapPin size={12} /> {booking.neighborhood}</p>
                <p className="mt-2 text-[11px] font-medium text-foreground/80">{booking.date} · {booking.time} · {booking.duration} hrs</p>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-muted-foreground">{booking.station}</span>
                <span className="font-heading text-sm font-bold text-primary">{formatINR(booking.total)}</span>
              </div>
            </div>
          </Card>
        )) : (
          <EmptyState title={emptyTitle} description={emptyText} action={<Button onClick={() => router.push("/explore")} className="mt-4 h-10 rounded-xl">Explore arenas</Button>} />
        )}
      </div>
    </section>
  );
}
