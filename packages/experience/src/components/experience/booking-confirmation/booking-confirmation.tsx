"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CircleAlert, Clock3, Gamepad2, RotateCcw, X } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@nexus/ui/components/ui/dialog";
import { scheduleBookingConfirmationHaptic, triggerCustomerFeedback } from "@nexus/experience/lib/customer-feedback";
import { useExperienceStore } from "@nexus/experience/lib/experience-store";
import { GamingBookingTicket } from "./gaming-booking-ticket";
import { AnimatedBrandMark } from "./animated-brand-mark";
import type { BookingConfirmationState, BookingPassDetails } from "./types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  status: BookingConfirmationState;
  details?: BookingPassDetails;
  replayKey: string | number;
  onViewBooking?: () => void;
  onMarketplace?: () => void;
  onRetry?: () => void;
  onContactArena?: () => void;
  onSupport?: () => void;
  onCancelBooking?: (reference: string) => boolean;
};

const successTimeline: Array<[number, number]> = [[1, 150], [2, 650], [3, 1000], [4, 1500], [5, 2200]];

export function BookingConfirmationDialog({ open, onOpenChange, status, details, replayKey, onViewBooking, onMarketplace, onRetry, onContactArena, onSupport, onCancelBooking }: Props) {
  const intensity = useExperienceStore((state) => state.animationIntensity);
  const decorative = useExperienceStore((state) => state.decorativeAnimationsEnabled);
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState(0);
  const handledRun = useRef<string | null>(null);
  const isConfirmed = status === "confirmed";
  const paymentConfirmed = isConfirmed && details?.paymentStatus === "paid";
  const pending = status === "processing" || status === "payment-pending" || status === "booking-pending";
  const key = `${String(replayKey)}:${status}:${details?.paymentStatus ?? "unknown"}`;

  useEffect(() => {
    if (!open || handledRun.current === key) return;
    handledRun.current = key;
    if (!isConfirmed) {
      setStage(5);
      if (status === "failed" || status === "expired") triggerCustomerFeedback("booking-failure");
      return;
    }

    if (!paymentConfirmed) {
      setStage(5);
      return;
    }

    triggerCustomerFeedback("booking-success");
    const cancelHaptic = scheduleBookingConfirmationHaptic();
    if (intensity === "off") {
      setStage(5);
      return cancelHaptic;
    }
    setStage(0);
    const scale = intensity === "reduced" || prefersReducedMotion ? 0.42 : 1;
    const timers = successTimeline.map(([nextStage, at]) => window.setTimeout(() => setStage(nextStage), Math.round(at * scale)));
    return () => {
      timers.forEach(window.clearTimeout);
      cancelHaptic();
    };
  }, [intensity, isConfirmed, key, open, paymentConfirmed, prefersReducedMotion, status]);

  const visibleTitle = status === "confirmed" ? "Slot confirmed." : status === "failed" ? "We couldn't confirm this slot." : status === "expired" ? "Your slot timed out." : status === "payment-pending" ? "Payment is still pending." : status === "booking-pending" || status === "processing" ? "Finishing your booking." : "Ready when you are.";
  const visibleDescription = status === "confirmed" ? "You're booked. Game on." : status === "failed" ? "No booking was saved. Your selected session is still here to retry." : status === "expired" ? "That availability hold has expired. Choose a fresh slot to continue." : status === "payment-pending" ? "We have not marked this reservation as confirmed." : status === "booking-pending" || status === "processing" ? "We're checking the selected slot before confirming it." : "Your reservation details will appear here.";
  const showMessage = !isConfirmed || stage >= 3;
  const motionOff = intensity === "off" || prefersReducedMotion;

  return (
    <Dialog open={open} onOpenChange={(next) => {
      if (!next && pending) return;
      if (!next) triggerCustomerFeedback("modal-dismiss");
      onOpenChange(next);
    }}>
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-24px)] w-[calc(100vw-20px)] max-w-[600px] overflow-y-auto rounded-[24px] border border-[#355760] bg-[#183B45] p-0 text-[#F5F1E9] shadow-[0_28px_100px_rgba(5,22,27,.65)] sm:max-w-[600px]">
        <div className="sticky top-2 z-20 flex justify-end px-2 pt-2 pointer-events-none">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close booking confirmation"
            onClick={() => {
              if (!pending) {
                triggerCustomerFeedback("modal-dismiss");
                onOpenChange(false);
              }
            }}
            disabled={pending}
            className="pointer-events-auto size-11 rounded-full border border-[#52737A]/70 bg-[#102830]/90 text-[#F5F1E9] backdrop-blur-md hover:bg-[#25424B]"
          >
            <X size={18} aria-hidden="true" />
          </Button>
        </div>
        <div className="relative isolate -mt-11 overflow-hidden px-3.5 pb-5 pt-5 sm:px-6 sm:pb-6 sm:pt-6">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-52 bg-[radial-gradient(ellipse_at_top,rgba(189,121,85,.14),transparent_70%)]" />
          <DialogHeader className="sr-only"><DialogTitle>{visibleTitle}</DialogTitle><DialogDescription>{visibleDescription}</DialogDescription></DialogHeader>
          <p aria-live="polite" role="status" className="sr-only">{isConfirmed ? "Slot confirmed. Your mygamingslot booking pass is ready." : visibleTitle}</p>

          {isConfirmed ? (
            <AnimatedBrandMark key={String(replayKey)} stage={stage} intensity={!paymentConfirmed ? "off" : prefersReducedMotion && intensity === "full" ? "reduced" : intensity} decorative={decorative && paymentConfirmed && !prefersReducedMotion} />
          ) : (
            <div aria-hidden="true" className="mx-auto grid size-[112px] place-items-center text-[#D39B79]">
              {pending ? <motion.span animate={motionOff ? undefined : { rotate: 360 }} transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}><Clock3 size={44} strokeWidth={1.6} /></motion.span> : <CircleAlert size={44} strokeWidth={1.6} />}
            </div>
          )}

          <AnimatePresence mode="wait">
            {showMessage ? (
              <motion.div key={`${status}-message`} initial={motionOff ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={motionOff ? undefined : { opacity: 0, y: -4 }} transition={{ duration: motionOff ? 0.12 : 0.32, ease: "easeOut" }} className="mt-4 text-center">
                <p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#D39B79]">{isConfirmed ? "MYGAMINGSLOT SIGNATURE BOOKING" : pending ? "RESERVATION STATUS" : status === "expired" ? "TIME WINDOW ENDED" : "BOOKING NOT CONFIRMED"}</p>
                <h2 className="mt-2 font-heading text-[25px] font-bold tracking-tight text-[#F5F1E9] sm:text-[28px]">{visibleTitle}</h2>
                <p className="mt-1 text-sm text-[#ACBCBA]">{visibleDescription}</p>
              </motion.div>
            ) : <div className="mt-4 h-[70px]" aria-hidden="true" />}
          </AnimatePresence>

          {isConfirmed && details && stage >= 4 ? (
            <motion.div key={`${String(replayKey)}-ticket`} initial={motionOff ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: motionOff ? 0.12 : 0.42, ease: [0.22, 1, 0.36, 1] }} className="mt-5">
              <GamingBookingTicket
                details={details}
                onBack={() => onOpenChange(false)}
                onMyBookings={onViewBooking}
                onMarketplace={onMarketplace}
                onContactArena={onContactArena}
                onSupport={onSupport}
                onCancel={onCancelBooking ? () => onCancelBooking(details.reference) : undefined}
              />
            </motion.div>
          ) : null}

          {!isConfirmed ? (
            <div className="mx-auto mt-5 flex max-w-sm flex-col gap-2">
              {status === "failed" || status === "expired" ? <Button type="button" onClick={onRetry} className="h-11 rounded-xl bg-[#BD7955] font-bold text-[#14272F] hover:bg-[#D39B79]">Choose another time <RotateCcw size={15} /></Button> : null}
              {!pending ? <Button type="button" variant="outline" onClick={onMarketplace} className="h-10 rounded-xl border-[#52737A] bg-transparent text-[#F5F1E9] hover:bg-[#25424B]">Back to arenas <Gamepad2 size={15} /></Button> : null}
            </div>
          ) : null}

          <div className="mt-5 flex items-center justify-center gap-2 border-t border-[#355760]/80 pt-3">
            <span className="text-[11px] font-bold tracking-[-.04em] text-[#F5F1E9]">mygamingslot<span className="text-[#D39B79]">.</span></span>
            <span className="text-[9px] text-[#ACBCBA]">Sound and vibration are optional. This frontend demo saves reservations in this browser.</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
