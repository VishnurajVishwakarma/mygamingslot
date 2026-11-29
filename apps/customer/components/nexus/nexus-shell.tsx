"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  CalendarDays,
  ChevronDown,
  Compass,
  Gamepad2,
  LocateFixed,
  MapPin,
  Search,
  Moon,
  Sun,
  UserRound,
  WalletCards,
} from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Input } from "@nexus/ui/components/ui/input";
import { MyGamingSlotMark } from "@nexus/ui/components/mygamingslot-mark";
import { useNexus } from "@/components/nexus/nexus-provider";
import { triggerCustomerFeedback } from "@nexus/experience/lib/customer-feedback";
import { useExperienceStore } from "@nexus/experience/lib/experience-store";
import { motionDuration } from "@nexus/experience/lib/customer-motion";

const navigation = [
  { label: "Home", href: "/", icon: Gamepad2 },
  { label: "Explore", href: "/explore", icon: Compass },
  { label: "Bookings", href: "/bookings", icon: CalendarDays },
  { label: "Wallet", href: "/wallet", icon: WalletCards },
  { label: "Profile", href: "/profile", icon: UserRound },
];
const cities = ["Mumbai", "Pune", "Bengaluru", "Delhi"];

function Brand() {
  return (
    <Link href="/" aria-label="mygamingslot home" className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
      <span className="grid size-6 place-items-center text-[#E8DFD2] sm:size-7">
        <MyGamingSlotMark className="size-full" />
      </span>
      <span className="font-heading text-[14px] font-bold tracking-[-0.055em] text-foreground sm:text-base">mygaming<span>slot</span><span className="text-[#BD7955]">.</span></span>
    </Link>
  );
}

function LocationSelect() {
  const { city, setCity } = useNexus();
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <Button
        variant="ghost"
        aria-expanded={open}
        aria-label={"Current city: " + city}
        onClick={() => { setOpen((current) => { triggerCustomerFeedback(current ? "close" : "open"); return !current; }); }}
        className="h-9 gap-1 px-1.5 text-xs font-medium text-foreground hover:bg-muted sm:h-10 sm:gap-2 sm:px-2.5 sm:text-sm"
      >
        <MapPin size={14} className="text-primary sm:size-[15px]" /> <span>{city}</span> <ChevronDown size={14} className="hidden text-muted-foreground sm:block" />
      </Button>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 5, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5 }}
            className="absolute right-0 top-12 z-50 w-48 rounded-2xl border border-border bg-card p-2 shadow-2xl"
          >
            <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Choose your city</p>
            {cities.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => { if (item !== city) triggerCustomerFeedback("select"); setCity(item); setOpen(false); }}
                className={"flex h-10 w-full items-center justify-between rounded-xl px-3 text-sm transition hover:bg-muted " + (item === city ? "text-primary" : "text-foreground")}
              >
                {item}{item === city ? <LocateFixed size={14} /> : null}
              </button>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function NexusShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { notice, theme, setTheme } = useNexus();
  const [query, setQuery] = useState("");
  const motionIntensity = useExperienceStore((state) => state.animationIntensity);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    triggerCustomerFeedback("select");
    router.push("/explore" + (query.trim() ? "?search=" + encodeURIComponent(query.trim()) : ""));
  }

  return (
    <MotionConfig reducedMotion={motionIntensity === "full" ? "user" : "always"}>
    <div className="nexus-app min-h-dvh bg-background text-foreground">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[38px] max-w-[1440px] items-center justify-between gap-3 px-1.5 sm:h-[58px] sm:px-6 lg:h-[72px] lg:px-10">
          <Brand />
          <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
            {navigation.map(({ label, href }) => {
              const active = pathname === href;
              return (
                <Link key={href} href={href} onClick={() => { if (!active) triggerCustomerFeedback("navigation"); }} aria-current={active ? "page" : undefined} className={"relative isolate rounded-xl px-4 py-2.5 text-sm font-semibold transition " + (active ? "text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
                  {active ? <motion.span layoutId="nexus-desktop-active-nav" aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 rounded-xl bg-primary/10" transition={{ type: "spring", stiffness: 420, damping: 34 }} /> : null}
                  <span className="relative z-10">{label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-1 sm:gap-2.5">
            <form onSubmit={submitSearch} role="search" className="hidden w-[min(25vw,280px)] items-center gap-2 rounded-xl border border-border bg-card px-3 lg:flex">
              <Search size={16} className="shrink-0 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onFocus={() => triggerCustomerFeedback("search-open")}
                aria-label="Search arenas and games"
                placeholder="Find an arena or game"
                className="h-10 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
              />
            </form>
            <LocationSelect />
            <Button variant="ghost" size="icon" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} appearance`} aria-pressed={theme === "light"} onClick={() => { triggerCustomerFeedback("settings-toggle"); setTheme(theme === "dark" ? "light" : "dark"); }} className="size-8 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground sm:size-9">
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </Button>
            <Link href="/profile" aria-label="Open profile" className="hidden size-9 items-center justify-center overflow-hidden rounded-full border border-border bg-gradient-to-br from-primary to-secondary text-sm font-bold text-primary-foreground sm:flex">
              A
            </Link>
          </div>
        </div>
      </header>
      <main id="main-content" className={"mx-auto min-h-[calc(100dvh-110px)] w-full max-w-[1440px] px-1.5 pb-28 sm:min-h-[calc(100dvh-130px)] sm:px-6 sm:pt-6 lg:min-h-[calc(100dvh-72px)] lg:px-10 lg:pb-12 lg:pt-8 " + (pathname === "/" ? "pt-0" : "pt-1.5")}>
        <motion.div key={pathname} initial={{ opacity: 0, y: motionIntensity === "off" ? 0 : 7 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: motionDuration(0.28, motionIntensity), ease: "easeOut" }} className="nexus-page-transition min-w-0">
          {children}
        </motion.div>
      </main>
      <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/95 px-2 pb-[max(env(safe-area-inset-bottom),6px)] pt-1 backdrop-blur-2xl lg:hidden">
        <ul className="mx-auto grid max-w-xl grid-cols-5 gap-1">
          {navigation.map(({ label, href, icon: Icon }) => {
            const active = pathname === href;
            return (
              <li key={href}>
                <Link href={href} onClick={() => { if (!active) triggerCustomerFeedback("navigation"); }} aria-current={active ? "page" : undefined} className={"relative isolate flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[10px] font-medium transition " + (active ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
                  {active ? <motion.span layoutId="nexus-mobile-active-nav" aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 rounded-xl bg-primary/[.08]" transition={{ type: "spring", stiffness: 420, damping: 34 }} /> : null}
                  <Icon className="relative z-10" size={17} strokeWidth={active ? 2.1 : 1.7} />
                  <span className="relative z-10">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <AnimatePresence>
        {notice ? (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-24 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-2xl border border-primary/30 bg-card px-4 py-3 text-sm font-semibold text-foreground shadow-2xl lg:bottom-8"
          >
            <span className="size-2 rounded-full bg-primary" /> {notice}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}
