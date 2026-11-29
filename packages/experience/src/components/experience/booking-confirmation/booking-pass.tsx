"use client";

import Image from "next/image";
import { CalendarDays, CheckCircle2, Clock3, CreditCard, Gamepad2, MapPin, QrCode } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { BookingPassDetails } from "./types";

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

function PassItem({ label, value, icon: Icon }: { label: string; value: string; icon: LucideIcon }) {
  return (
    <div className="flex min-w-0 gap-2.5">
      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-[#25424B] text-[#D39B79]"><Icon size={14} aria-hidden="true" /></span>
      <div className="min-w-0"><p className="text-[9px] font-bold uppercase tracking-[.13em] text-[#ACBCBA]">{label}</p><p className="mt-0.5 truncate text-xs font-semibold text-[#F5F1E9]">{value}</p></div>
    </div>
  );
}

export function BookingPass({ details }: { details: BookingPassDetails }) {
  const paymentLabel = details.paymentStatus === "paid" ? "Paid · Wallet" : "Due at arena";
  return (
    <section aria-label="Confirmed booking pass" className="rounded-2xl border border-[#52737A]/55 bg-[#14272F]/75 p-3.5 text-left sm:p-4">
      <div className="flex items-start justify-between gap-3">
      <div className="min-w-0"><p className="break-words font-heading text-sm font-bold text-[#F5F1E9]">{details.arenaName}</p><p className="mt-1 flex items-center gap-1 text-[11px] text-[#ACBCBA]"><MapPin size={11} aria-hidden="true" /> <span className="break-words">{details.neighborhood}</span></p></div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#BD7955]/40 bg-[#BD7955]/10 px-2.5 py-1 text-[9px] font-bold text-[#D39B79]"><CheckCircle2 size={12} aria-hidden="true" /> Confirmed</span>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-x-3 gap-y-3.5 border-t border-[#355760]/80 pt-3.5 min-[400px]:grid-cols-2">
        <PassItem label="Booking date" value={details.date} icon={CalendarDays} />
        <PassItem label="Station" value={details.station} icon={Gamepad2} />
        <PassItem label="Play window" value={`${details.startTime} — ${getEndTime(details.startTime, details.duration)}`} icon={Clock3} />
        <PassItem label="Platform" value={details.platform} icon={Gamepad2} />
        <PassItem label="Session" value={`${details.duration} hour${details.duration === 1 ? "" : "s"}`} icon={Clock3} />
        <PassItem label="Payment" value={paymentLabel} icon={CreditCard} />
      </div>
      <div className="mt-4 flex items-center justify-between rounded-xl border border-[#355760]/80 bg-[#183B45] px-3 py-2.5">
        <div><p className="text-[9px] font-bold uppercase tracking-[.13em] text-[#ACBCBA]">Booking reference</p><p className="mt-0.5 font-mono text-xs font-bold tracking-wide text-[#F5F1E9]">{details.reference}</p></div>
        <div className="text-right"><p className="text-[9px] font-bold uppercase tracking-[.13em] text-[#ACBCBA]">Total</p><p className="mt-0.5 text-sm font-bold text-[#D39B79]">{formatMoney(details.total)}</p></div>
      </div>
      {details.checkInQr ? (
        <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#355760]/80 bg-[#183B45] p-3">
          <Image src={details.checkInQr} alt={`Check-in QR code for ${details.reference}`} width={76} height={76} unoptimized className="rounded-lg bg-white p-1" />
          <div><p className="flex items-center gap-1.5 text-xs font-bold text-[#F5F1E9]"><QrCode size={14} aria-hidden="true" /> Arena check-in</p><p className="mt-1 text-[10px] leading-4 text-[#ACBCBA]">Show this code at reception when you arrive.</p></div>
        </div>
      ) : <p className="mt-3 text-center text-[10px] text-[#ACBCBA]">Show this booking reference at reception for check-in.</p>}
      <p className="mt-2 text-center text-[9px] text-[#ACBCBA]">{details.paymentMethod === "wallet" ? "Paid with your mygamingslot wallet" : "Pay at the arena before your session begins"}</p>
    </section>
  );
}
