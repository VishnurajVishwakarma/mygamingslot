"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@nexus/ui/components/ui/button";
import { Switch } from "@nexus/ui/components/ui/switch";
import { BookingConfirmationDialog } from "./booking-confirmation";
import type { BookingConfirmationState, BookingPassDetails } from "./types";
import { unlockCustomerAudio } from "@nexus/experience/lib/customer-feedback";
import { useExperienceStore } from "@nexus/experience/lib/experience-store";

const mockBooking: BookingPassDetails = {
  reference: "MGS-72841",
  arenaName: "Vertex Gaming Hub",
  neighborhood: "Bandra West, Mumbai",
  gameName: "Valorant",
  gameArtwork: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=720&q=82",
  gamePlatform: "PC",
  station: "PC-04",
  stationNames: ["PC-04"],
  stationCount: 1,
  zone: "PC Gaming",
  platform: "PC Gaming",
  date: "Tue, 1 Dec",
  startTime: "8:00 PM",
  duration: 2,
  durationLabel: "2 hours",
  total: 360,
  bookingStatus: "confirmed",
  cancellationEligible: true,
  paymentStatus: "paid",
  paymentMethod: "wallet",
};

function ControlRow({ label, description, checked, onCheckedChange }: { label: string; description: string; checked: boolean; onCheckedChange: (checked: boolean) => void }) {
  return (
    <div className="flex min-h-14 items-center justify-between gap-4 border-b border-border py-3 last:border-0">
      <span><span className="block text-sm font-semibold">{label}</span><span className="mt-0.5 block text-xs text-muted-foreground">{description}</span></span>
      <Switch checked={checked} onCheckedChange={onCheckedChange} aria-label={label} />
    </div>
  );
}

export function BookingConfirmationPreview() {
  const soundEnabled = useExperienceStore((state) => state.soundEnabled);
  const setSoundEnabled = useExperienceStore((state) => state.setSoundEnabled);
  const hapticsEnabled = useExperienceStore((state) => state.hapticsEnabled);
  const setHapticsEnabled = useExperienceStore((state) => state.setHapticsEnabled);
  const decorative = useExperienceStore((state) => state.decorativeAnimationsEnabled);
  const setDecorative = useExperienceStore((state) => state.setDecorativeAnimationsEnabled);
  const animationIntensity = useExperienceStore((state) => state.animationIntensity);
  const setAnimationIntensity = useExperienceStore((state) => state.setAnimationIntensity);
  const soundVolume = useExperienceStore((state) => state.soundVolume);
  const setSoundVolume = useExperienceStore((state) => state.setSoundVolume);
  const soundTheme = useExperienceStore((state) => state.soundTheme);
  const setSoundTheme = useExperienceStore((state) => state.setSoundTheme);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [status, setStatus] = useState<BookingConfirmationState>("confirmed");
  const [run, setRun] = useState(0);
  const [open, setOpen] = useState(false);
  const originalTheme = useRef<string | undefined>(undefined);

  useEffect(() => {
    originalTheme.current = document.documentElement.dataset.nexusTheme;
    try {
      const saved = window.localStorage.getItem("nexus-theme");
      if (saved === "light") setTheme("light");
    } catch { /* The preview remains usable without local storage. */ }
    return () => {
      if (originalTheme.current) document.documentElement.dataset.nexusTheme = originalTheme.current;
      else delete document.documentElement.dataset.nexusTheme;
    };
  }, []);

  useEffect(() => {
    if (theme === "light") document.documentElement.dataset.nexusTheme = "light";
    else delete document.documentElement.dataset.nexusTheme;
  }, [theme]);

  function replay(nextStatus: BookingConfirmationState) {
    setStatus(nextStatus);
    setRun((current) => current + 1);
    setOpen(true);
  }

  function toggleSound(enabled: boolean) {
    setSoundEnabled(enabled);
    if (enabled) unlockCustomerAudio();
  }

  return (
    <main className="min-h-dvh bg-background px-4 py-8 text-foreground sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-[11px] font-bold uppercase tracking-[.22em] text-[#BD7955]">mygamingslot · development preview</p><h1 className="mt-2 font-heading text-3xl font-bold tracking-tight">Signature booking confirmation</h1><p className="mt-2 max-w-xl text-sm text-muted-foreground">Preview the play-to-check animation, booking pass and optional feedback. These controls never create a reservation or payment.</p></div>
          <div className="flex gap-2 rounded-xl border border-border bg-card p-1" aria-label="Preview theme">
            {(["dark", "light"] as const).map((value) => <Button key={value} type="button" size="sm" variant={theme === value ? "default" : "ghost"} aria-pressed={theme === value} onClick={() => setTheme(value)} className="h-9 rounded-lg capitalize">{value}</Button>)}
          </div>
        </header>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
            <div className="mb-6"><h2 className="font-heading text-lg font-bold">State preview</h2><p className="mt-1 text-sm text-muted-foreground">Replay a booking outcome to check its announcement and recovery path.</p></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button type="button" onClick={() => replay("confirmed")} className="h-12 rounded-xl font-bold">Replay confirmed booking</Button>
              <Button type="button" variant="outline" onClick={() => replay("failed")} className="h-12 rounded-xl">Preview failure and retry</Button>
              <Button type="button" variant="outline" onClick={() => replay("processing")} className="h-12 rounded-xl">Preview processing</Button>
              <Button type="button" variant="outline" onClick={() => replay("payment-pending")} className="h-12 rounded-xl">Preview payment pending</Button>
            </div>
            <div className="mt-6 rounded-xl border border-border bg-background/60 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[.16em] text-muted-foreground">Mock booking pass</p>
              <div className="mt-3 grid grid-cols-2 gap-4 text-sm"><div><p className="text-xs text-muted-foreground">Arena</p><p className="mt-1 font-semibold">{mockBooking.arenaName}</p></div><div><p className="text-xs text-muted-foreground">Station</p><p className="mt-1 font-semibold">{mockBooking.station} · {mockBooking.platform}</p></div><div><p className="text-xs text-muted-foreground">Session</p><p className="mt-1 font-semibold">{mockBooking.date} · {mockBooking.startTime}</p></div><div><p className="text-xs text-muted-foreground">Reference</p><p className="mt-1 font-mono font-semibold">{mockBooking.reference}</p></div></div>
            </div>
          </section>

          <aside className="rounded-2xl border border-border bg-card p-5">
            <div className="mb-4"><h2 className="font-heading text-lg font-bold">Experience controls</h2><p className="mt-1 text-sm text-muted-foreground">Saved through the same customer preference store.</p></div>
            <ControlRow label="Booking sound" description="Original D major confirmation motif" checked={soundEnabled} onCheckedChange={toggleSound} />
            <ControlRow label="Haptic feedback" description="Short pulses on supported devices" checked={hapticsEnabled} onCheckedChange={setHapticsEnabled} />
            <ControlRow label="Decorative ripple" description="The copper arrival flourish" checked={decorative} onCheckedChange={setDecorative} />
            <div className="mt-5">
              <div className="flex items-center justify-between gap-3"><label htmlFor="preview-volume" className="text-sm font-semibold">Master volume</label><output htmlFor="preview-volume" className="font-mono text-xs text-muted-foreground">{Math.round(soundVolume * 100)}%</output></div>
              <input id="preview-volume" type="range" min="0" max="1" step="0.01" value={soundVolume} onChange={(event) => setSoundVolume(Number(event.target.value))} className="mt-3 h-2 w-full cursor-pointer accent-[#BD7955]" />
            </div>
            <div className="mt-5 grid gap-2">
              <label htmlFor="preview-sound-theme" className="text-sm font-semibold">Sound theme</label>
              <select id="preview-sound-theme" value={soundTheme} onChange={(event) => setSoundTheme(event.target.value as typeof soundTheme)} className="h-10 rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#BD7955]">
                <option value="cyberpunk">Cyberpunk</option><option value="mechanical">Mechanical</option><option value="arcade">Arcade</option><option value="glass">Glass</option><option value="minimal">Minimal</option><option value="silent">Silent</option>
              </select>
            </div>
            <div className="mt-5 grid gap-2">
              <label htmlFor="preview-motion" className="text-sm font-semibold">Motion preview</label>
              <select id="preview-motion" value={animationIntensity} onChange={(event) => setAnimationIntensity(event.target.value as typeof animationIntensity)} className="h-10 rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#BD7955]">
                <option value="full">Full motion</option><option value="reduced">Reduced motion</option><option value="off">Motion off</option>
              </select>
              <p className="text-[11px] leading-4 text-muted-foreground">System reduced-motion preference is applied automatically too.</p>
            </div>
          </aside>
        </div>
      </div>
      <BookingConfirmationDialog open={open} onOpenChange={setOpen} status={status} details={mockBooking} replayKey={run} onViewBooking={() => setOpen(false)} onMarketplace={() => setOpen(false)} onRetry={() => setOpen(false)} />
    </main>
  );
}
