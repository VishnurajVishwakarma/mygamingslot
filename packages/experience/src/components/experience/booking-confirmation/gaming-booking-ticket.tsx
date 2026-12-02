"use client";

import Image from "next/image";
import { useState } from "react";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Copy,
  CreditCard,
  Gamepad2,
  Headset,
  MapPin,
  MonitorPlay,
  Share2,
  TicketCheck,
  XCircle,
} from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Card } from "@nexus/ui/components/ui/card";
import type { BookingPassDetails } from "./types";
import type { LucideIcon } from "lucide-react";

type Props = {
  details: BookingPassDetails;
  onBack?: () => void;
  onMyBookings?: () => void;
  onMarketplace?: () => void;
  onContactArena?: () => void;
  onSupport?: () => void;
  onCancel?: () => boolean;
};

function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

function getEndTime(startTime: string, duration: number) {
  const parsed = startTime.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!parsed) return startTime;
  let hours = Number(parsed[1]) % 12;
  if (parsed[3].toUpperCase() === "PM") hours += 12;
  const start = new Date();
  start.setHours(hours, Number(parsed[2]), 0, 0);
  start.setMinutes(start.getMinutes() + duration * 60);
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" }).format(start).replace(/\b(am|pm)\b/i, (period) => period.toUpperCase());
}

function TicketFact({ label, value, icon: Icon }: { label: string; value: string; icon: LucideIcon }) {
  return (
    <div className="flex min-w-0 items-start gap-2.5">
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl border border-[#52737A]/35 bg-[#25424B] text-[#D39B79]"><Icon size={15} aria-hidden="true" /></span>
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-[#ACBCBA]">{label}</p>
        <p className="mt-0.5 break-words text-[13px] font-semibold leading-5 text-[#F5F1E9]">{value}</p>
      </div>
    </div>
  );
}

export function GamingBookingTicket({ details, onBack, onMyBookings, onMarketplace, onContactArena, onSupport, onCancel }: Props) {
  const [notice, setNotice] = useState("");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [cancelPrompt, setCancelPrompt] = useState(false);
  const [cancelledHere, setCancelledHere] = useState(false);
  const bookingStatus = cancelledHere ? "cancelled" : (details.bookingStatus ?? "confirmed");
  const isCancelled = bookingStatus === "cancelled";
  const isCompleted = bookingStatus === "completed";
  const stationNames = details.stationNames?.length ? details.stationNames : details.station.split(/\s+\+\s+/).filter(Boolean);
  const stationCount = details.stationCount ?? stationNames.length;
  const durationLabel = details.durationLabel ?? `${details.duration} hour${details.duration === 1 ? "" : "s"}`;
  const endTime = details.endTime ?? getEndTime(details.startTime, details.duration);
  const paymentLabel = details.paymentStatus === "paid"
    ? details.paymentMethod === "upi"
      ? "Paid · UPI (Zoho)"
      : details.paymentMethod === "card"
        ? "Paid · Card (Zoho)"
        : "Paid · Direct"
    : details.paymentStatus === "due"
      ? "Due at café"
      : details.paymentStatus === "refund-pending"
        ? "Refund initiated (5–7 business days)"
        : "Not charged";
  const baseAmount = details.baseAmount ?? Math.round((details.total * 100) / 118);
  const gstAmount = details.gstAmount ?? (details.total - baseAmount);
  const platformFee = details.platformFee ?? 0;
  const venueGstin = details.venueGstin ?? "[VENUE_GSTIN]";
  const sacCode = details.sacCode ?? "999652";
  const invoiceNumber = details.invoiceNumber ?? `MGS-INV-${details.reference.replace(/[^A-Z0-9]/gi, "")}`;

  async function shareTicket() {
    const shareText = `MyGamingSlot ticket ${details.reference} · ${details.gameName ?? details.platform} at ${details.arenaName} · ${details.date}, ${details.startTime}–${endTime}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Your MyGamingSlot ticket", text: shareText });
        setNotice("Ticket shared.");
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        setNotice("Ticket details copied to your clipboard.");
      } else {
        setNotice("Sharing isn't available in this browser.");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setNotice("Couldn't share the ticket. You can still use the booking reference at reception.");
    }
  }

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(details.reference);
      setNotice("Booking ID copied.");
    } catch {
      setNotice("Clipboard access isn't available. Keep this booking ID visible at reception.");
    }
  }

  function confirmCancellation() {
    const cancelled = onCancel?.() ?? false;
    if (cancelled) {
      setCancelledHere(true);
      setCancelPrompt(false);
      setNotice(details.paymentStatus === "paid"
        ? "Reservation cancelled. Payment refund status is unavailable in this demo."
        : "Reservation cancelled. No payment was collected.");
    } else {
      setNotice("This reservation can no longer be cancelled online.");
      setCancelPrompt(false);
    }
  }

  return (
    <section aria-label="Your digital gaming ticket" className="gaming-ticket-print w-full text-left text-[#F5F1E9]">
      <header className="mb-4 flex items-center justify-between gap-2">
        <Button type="button" variant="ghost" onClick={onBack} className="h-11 min-w-11 rounded-xl px-3 text-[#D3DEDA] hover:bg-[#25424B] hover:text-white" aria-label="Back from your gaming ticket">
          <ArrowLeft size={17} aria-hidden="true" /><span className="hidden min-[370px]:inline">Back</span>
        </Button>
        <h2 className="flex-1 whitespace-nowrap text-center font-heading text-sm font-bold tracking-tight sm:text-base">Your Gaming Ticket</h2>
        <Button type="button" variant="outline" onClick={shareTicket} className="gaming-ticket-action h-11 min-w-11 rounded-xl border-[#52737A]/70 bg-transparent px-3.5 text-xs text-[#F5F1E9] hover:bg-[#25424B]">
          <Share2 size={14} aria-hidden="true" /> <span className="hidden min-[370px]:inline">Share</span>
        </Button>
      </header>

      <div role="status" aria-live="polite" className={`mb-4 flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-xs leading-5 ${isCancelled ? "border-[#8B6966]/55 bg-[#614541]/20 text-[#F0C2AF]" : isCompleted ? "border-[#52737A]/60 bg-[#25424B]/55 text-[#D3DEDA]" : "border-[#94BD84]/35 bg-[#66824C]/15 text-[#E4EDD9]"}`}>
        {isCancelled ? <XCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" /> : <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#B8D898]" aria-hidden="true" />}
        <span className="font-medium">{isCancelled ? "This booking has been cancelled." : isCompleted ? "Your gaming session is complete." : "Booking confirmed! Keep this ticket handy when entering the gaming arena."}</span>
      </div>

      <Card className="relative overflow-hidden rounded-[22px] border border-[#52737A]/65 bg-[#14272F] p-0 text-[#F5F1E9] shadow-[0_18px_48px_rgba(5,22,27,.3)] ring-0">
        <div className="grid grid-cols-[minmax(0,1fr)_30px] gap-3 p-3.5 sm:grid-cols-[minmax(0,1fr)_36px] sm:gap-4 sm:p-5">
          <div className="flex min-w-0 gap-3 sm:gap-4">
            <div className="relative h-[112px] w-[82px] shrink-0 overflow-hidden rounded-xl border border-[#52737A]/45 bg-[#1B3841] sm:h-[132px] sm:w-[100px]">
              {details.gameArtwork ? <Image src={details.gameArtwork} alt={`${details.gameName ?? "Game"} artwork`} width={200} height={264} unoptimized className="size-full object-cover" /> : <div className="grid size-full place-items-center text-[#D39B79]"><Gamepad2 size={28} aria-hidden="true" /></div>}
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071116]/95 to-transparent px-1.5 pb-1.5 pt-5 text-center text-[8px] font-bold uppercase tracking-[.15em] text-white">Game pass</span>
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[.17em] text-[#D39B79]">{details.gamePlatform ?? details.platform}</p>
                <h3 className="mt-1 line-clamp-2 font-heading text-base font-bold leading-tight sm:text-lg">{details.gameName ?? "Gaming session"}</h3>
                <p className="mt-2 line-clamp-1 text-[11px] font-semibold text-[#F5F1E9]">{details.arenaName}</p>
                <p className="mt-1 flex items-start gap-1.5 text-[10px] leading-4 text-[#ACBCBA]"><MapPin size={11} className="mt-0.5 shrink-0" aria-hidden="true" /><span className="line-clamp-2">{details.neighborhood}</span></p>
              </div>
              <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-semibold tabular-nums text-[#E7E0D4]">
                <span className="inline-flex items-center gap-1"><CalendarDays size={11} className="text-[#D39B79]" aria-hidden="true" />{details.date}</span>
                <span className="inline-flex items-center gap-1"><Clock3 size={11} className="text-[#D39B79]" aria-hidden="true" />{details.startTime}–{endTime}</span>
              </div>
            </div>
          </div>
          <div aria-hidden="true" className="flex items-center justify-center border-l border-[#52737A]/50 text-[9px] font-bold tracking-[.24em] text-[#D39B79] [writing-mode:vertical-rl]">G-TICKET</div>
        </div>

        <div className="relative border-t border-dashed border-[#D39B79]/70 px-3.5 py-4 sm:px-5 sm:py-5 before:absolute before:-left-3 before:top-1/2 before:size-6 before:-translate-y-1/2 before:rounded-full before:bg-[#183B45] after:absolute after:-right-3 after:top-1/2 after:size-6 after:-translate-y-1/2 after:rounded-full after:bg-[#183B45]">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <TicketFact label="Stations booked" value={`${stationCount} ${stationCount === 1 ? "station" : "stations"}`} icon={MonitorPlay} />
            <TicketFact label={`Station number${stationCount === 1 ? "" : "s"}`} value={stationNames.join(" · ") || "Assigned at arena"} icon={Gamepad2} />
            <TicketFact label="Gaming zone" value={details.zone ?? details.platform} icon={TicketCheck} />
            <TicketFact label="Play duration" value={durationLabel} icon={Clock3} />
          </div>

          <div className="mt-4 grid gap-2.5 rounded-2xl border border-[#52737A]/45 bg-[#19333C] p-3 sm:grid-cols-2 sm:items-center sm:p-3.5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#25424B] text-[#D39B79]"><Copy size={14} aria-hidden="true" /></span>
              <div className="min-w-0"><p className="text-[13px] font-semibold text-[#ACBCBA]">Booking ID</p><p className="mt-0.5 truncate font-mono text-[13px] font-bold tracking-wide">{details.reference}</p></div>
              <Button type="button" variant="ghost" size="icon" onClick={copyReference} aria-label="Copy booking ID" className="gaming-ticket-action size-11 shrink-0 rounded-lg text-[#D3DEDA] hover:bg-[#25424B]"><Copy size={16} /></Button>
            </div>
            <div className="flex min-w-0 items-center gap-2 rounded-xl border border-dashed border-[#52737A]/55 px-2.5 py-2 sm:px-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#25424B] text-[#D39B79]"><TicketCheck size={15} aria-hidden="true" /></span>
              <div className="min-w-0"><p className="text-[13px] font-semibold text-[#ACBCBA]">Check-in code</p><p className="mt-0.5 text-[13px] font-semibold leading-4">Show booking ID at desk</p></div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:col-span-2">
              <div><p className="text-[13px] font-semibold text-[#ACBCBA]">Payment</p><p className={`mt-1 text-[13px] font-bold ${details.paymentStatus === "paid" ? "text-[#C6DFA7]" : "text-[#E1C59E]"}`}>{paymentLabel}</p></div>
              <div><p className="text-[13px] font-semibold text-[#ACBCBA]">Booking</p><p className={`mt-1 text-[13px] font-bold ${isCancelled ? "text-[#F0C2AF]" : "text-[#C6DFA7]"}`}>{isCancelled ? "Cancelled" : isCompleted ? "Completed" : "Confirmed"}</p></div>
            </div>
          </div>
          <p className="mt-2.5 text-center text-[13px] leading-5 text-[#ACBCBA]">Present your booking ID to gaming cafe reception upon arrival.</p>
        </div>

        <footer className="border-t border-[#52737A]/45 bg-[#10232B]/70 px-3.5 py-3.5 sm:px-5 sm:py-4">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <div className="space-y-2 text-[13px] leading-5 text-[#ACBCBA]">
              <p><span className="font-bold text-[#E7E0D4]">Arrival:</span> Show this ticket and your booking ID at café reception.</p>
              <p>
                <span className="font-bold text-[#E7E0D4]">Cancellation:</span>{" "}
                <a href="/refund-policy" className="text-[#DF9A76] underline underline-offset-4 hover:text-[#E7B18E]">
                  Free cancellation up to 2 hours before your session
                </a>{" "}
                (5–7 business day refund to original UPI/card).
              </p>
              <p className="font-mono text-[13px]">
                Invoice: {invoiceNumber} · Venue GSTIN: {venueGstin} · SAC: {sacCode}
              </p>
            </div>
            <div className="rounded-xl border border-[#D39B79]/35 bg-[#D39B79]/10 px-3.5 py-2.5 text-left font-mono tabular-nums sm:min-w-52 sm:text-right">
              <div className="flex justify-between gap-4 text-[13px] text-[#ACBCBA]">
                <span>Base rate</span>
                <span>{formatMoney(baseAmount)}</span>
              </div>
              <div className="flex justify-between gap-4 text-[13px] text-[#ACBCBA]">
                <span>GST (18%)</span>
                <span>{formatMoney(gstAmount)}</span>
              </div>
              <div className="flex justify-between gap-4 text-[13px] text-[#ACBCBA]">
                <span>Platform fee</span>
                <span>{formatMoney(platformFee)}</span>
              </div>
              <div className="mt-1.5 flex items-baseline justify-between gap-4 border-t border-[#D39B79]/30 pt-1.5">
                <span className="text-[13px] font-semibold text-[#F5F1E9]">Total</span>
                <span className="text-lg font-bold text-[#E7B18E]">{formatMoney(details.total)}</span>
              </div>
              <p className="mt-0.5 text-[13px] text-[#ACBCBA]">{paymentLabel}</p>
            </div>
          </div>
        </footer>
      </Card>

      <div className="gaming-ticket-action mt-3 grid grid-cols-2 gap-2.5">
        <Button type="button" variant="outline" aria-expanded={detailsOpen} onClick={() => setDetailsOpen((value) => !value)} className="min-h-11 rounded-xl border-[#52737A]/65 bg-transparent text-[13px] text-[#F5F1E9] hover:bg-[#25424B]">
          Booking details <ChevronDown size={14} className={detailsOpen ? "rotate-180 transition-transform" : "transition-transform"} />
        </Button>
        <Button type="button" variant="outline" onClick={() => window.print()} className="min-h-11 rounded-xl border-[#52737A]/65 bg-transparent text-[13px] text-[#F5F1E9] hover:bg-[#25424B]">
          Save as PDF <ArrowDownToLine size={14} />
        </Button>
        <Button type="button" variant="outline" onClick={onContactArena} className="min-h-11 rounded-xl border-[#52737A]/65 bg-transparent text-[13px] text-[#F5F1E9] hover:bg-[#25424B]">
          Directions <MapPin size={14} />
        </Button>
        <Button type="button" variant="outline" onClick={onSupport} className="min-h-11 rounded-xl border-[#52737A]/65 bg-transparent text-[13px] text-[#F5F1E9] hover:bg-[#25424B]">
          Get support <Headset size={14} />
        </Button>
      </div>

      {detailsOpen ? (
        <div className="mt-3 grid gap-3 rounded-2xl border border-[#52737A]/55 bg-[#14272F]/80 p-3 sm:grid-cols-2 sm:p-4">
          <TicketFact label="Game and platform" value={`${details.gameName ?? "Gaming session"} · ${details.gamePlatform ?? details.platform}`} icon={Gamepad2} />
          <TicketFact label="Arena" value={`${details.arenaName} · ${details.neighborhood}`} icon={MapPin} />
          <TicketFact label="Session window" value={`${details.date} · ${details.startTime}–${endTime}`} icon={CalendarDays} />
          <TicketFact label="Payment status" value={paymentLabel} icon={CreditCard} />
        </div>
      ) : null}

      <div className="gaming-ticket-action mt-6 grid grid-cols-2 gap-3">
        <Button type="button" onClick={onMyBookings} className="min-h-12 rounded-xl bg-[#D08762] text-[14px] font-bold text-[#0D1418] hover:bg-[#DF9A76]">
          My bookings <Check size={15} />
        </Button>
        <Button type="button" variant="outline" onClick={onMarketplace ?? onBack} className="min-h-12 rounded-xl border-[#52737A]/65 bg-transparent text-[14px] text-[#F5F1E9] hover:bg-[#25424B]">{onMarketplace ? <>Find an arena <ArrowRight size={15} /></> : "Back to bookings"}</Button>
      </div>

      {onCancel && !isCancelled && !isCompleted ? (
        details.cancellationEligible ? (
          <div className="gaming-ticket-action mt-6 border-t border-[#52737A]/35 pt-6">
            {cancelPrompt ? (
              <div role="alertdialog" aria-labelledby="cancel-ticket-title" aria-describedby="cancel-ticket-description" className="rounded-2xl border border-[#B07C68]/50 bg-[#533C38]/30 p-3.5">
                <p id="cancel-ticket-title" className="text-[13px] font-bold text-[#F0C2AF]">Cancel this gaming reservation?</p>
                <p id="cancel-ticket-description" className="mt-1 text-[13px] leading-5 text-[#D9BCB2]">The selected stations will be released. Prepaid refund handling is not connected in this demo.</p>
                <div className="mt-3 flex gap-3">
                  <Button type="button" variant="outline" onClick={() => setCancelPrompt(false)} className="min-h-11 flex-1 rounded-lg border-[#52737A]/70 bg-transparent text-[13px] text-[#F5F1E9]">Keep booking</Button>
                  <Button type="button" onClick={confirmCancellation} className="min-h-11 flex-1 rounded-lg bg-[#D08762] text-[13px] font-bold text-[#0D1418] hover:bg-[#DF9A76]">Cancel reservation</Button>
                </div>
              </div>
            ) : (
              <Button type="button" variant="ghost" onClick={() => setCancelPrompt(true)} className="min-h-11 w-full rounded-xl text-[13px] text-[#D9A88F] hover:bg-[#533C38]/30 hover:text-[#F0C2AF]">Cancel reservation</Button>
            )}
          </div>
        ) : (
          <p className="gaming-ticket-action mt-6 text-center text-[13px] text-[#ACBCBA]">{details.cancellationEligible === false ? "The 2-hour cancellation window has closed." : "Cancellation eligibility can't be verified for this sample booking."}</p>
        )
      ) : null}
      {notice ? <p role="status" aria-live="polite" className="mt-2.5 text-center text-[13px] text-[#D6C5B8]">{notice}</p> : null}
      <p className="mt-4 text-center text-[13px] font-semibold tracking-[-.02em] text-[#ACBCBA]">mygamingslot<span className="text-[#D39B79]">.</span> <span className="font-normal">· Game on. Get there early.</span></p>
    </section>
  );
}
