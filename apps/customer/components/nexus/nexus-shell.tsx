"use client";

import { useEffect, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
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
  Moon,
  Search,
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
  { label: "Receipts", href: "/wallet", icon: WalletCards },
  { label: "Profile", href: "/profile", icon: UserRound },
];
const cities = ["Mumbai", "Pune", "Bengaluru", "Delhi"];

function Brand() {
  return (
    <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg px-1">
      <span className="grid size-7 place-items-center text-foreground">
        <MyGamingSlotMark className="size-full" />
      </span>
      <span className="font-heading text-base font-semibold tracking-[-0.02em] text-foreground">
        mygamingslot<span className="text-primary">.</span>
        <span className="sr-only"> home</span>
      </span>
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
        onClick={() => {
          setOpen((current) => {
            triggerCustomerFeedback(current ? "close" : "open");
            return !current;
          });
        }}
        className="min-h-11 gap-1.5 rounded-lg px-3 text-[14px] font-medium text-foreground hover:bg-muted"
      >
        <MapPin size={16} strokeWidth={1.75} className="text-primary" aria-hidden="true" />
        <span className="sr-only">Current city: </span>
        <span>{city}</span>
        <ChevronDown size={14} strokeWidth={1.75} className="hidden text-muted-foreground sm:block" aria-hidden="true" />
      </Button>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-12 z-50 w-52 space-y-1 rounded-xl border border-border bg-popover p-2 shadow-lg"
          >
            <p className="px-2.5 py-1 text-[13px] font-medium text-muted-foreground">Choose city</p>
            {cities.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  if (item !== city) triggerCustomerFeedback("select");
                  setCity(item);
                  setOpen(false);
                }}
                className={
                  "flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-[14px] transition-colors hover:bg-muted " +
                  (item === city ? "bg-muted/80 font-semibold text-primary" : "text-foreground")
                }
              >
                <span>{item}</span>
                {item === city ? (
                  <LocateFixed size={15} strokeWidth={1.75} aria-hidden="true" />
                ) : item !== "Mumbai" ? (
                  <span className="text-[13px] text-muted-foreground">Soon</span>
                ) : null}
              </button>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

const subscribeOnline = (callback: () => void) => {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
};

export function NexusShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { notice, theme, setTheme } = useNexus();
  const [query, setQuery] = useState("");
  const isOnline = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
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
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-4 sm:h-16 sm:px-6 lg:px-10">
            <Brand />
            <nav aria-label="Main navigation" className="hidden items-center gap-2 lg:flex">
              {navigation.map(({ label, href }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => {
                      if (!active) triggerCustomerFeedback("navigation");
                    }}
                    aria-current={active ? "page" : undefined}
                    className={
                      "inline-flex min-h-11 items-center rounded-lg px-3.5 text-sm font-medium transition-colors duration-150 " +
                      (active
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground")
                    }
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>
            <div className="flex items-center gap-2">
              <form
                onSubmit={submitSearch}
                role="search"
                className="nexus-search-pill hidden h-11 w-[min(22vw,260px)] items-center gap-2 rounded-xl border border-border bg-card px-3 lg:flex"
              >
                <Search size={16} strokeWidth={1.75} className="shrink-0 text-muted-foreground" aria-hidden="true" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onFocus={() => triggerCustomerFeedback("search-open")}
                  aria-label="Search gaming cafes and games"
                  placeholder="Search gaming cafes or games"
                  className="h-full border-0 bg-transparent px-0 text-sm shadow-none"
                />
              </form>
              <LocationSelect />
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} appearance`}
                aria-pressed={theme === "light"}
                onClick={() => {
                  triggerCustomerFeedback("settings-toggle");
                  setTheme(theme === "dark" ? "light" : "dark");
                }}
                className="size-11 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {theme === "dark" ? <Sun size={18} strokeWidth={1.75} /> : <Moon size={18} strokeWidth={1.75} />}
              </Button>
              <Link
                href="/profile"
                className="hidden size-11 items-center justify-center rounded-lg border border-border bg-muted font-heading text-[13px] font-semibold text-foreground transition-colors hover:border-foreground/25 sm:flex"
              >
                <span aria-hidden="true">AM</span>
                <span className="sr-only">Open profile</span>
              </Link>
            </div>
          </div>
          {pathname === "/" ? (
            <div className="mx-auto max-w-[1440px] px-4 pb-3 sm:px-6 lg:hidden">
              <form
                onSubmit={submitSearch}
                role="search"
                className="nexus-search-pill flex min-h-12 items-center gap-2 rounded-xl border border-border bg-card pl-3.5 pr-1"
              >
                <Search size={16} strokeWidth={1.75} className="shrink-0 text-muted-foreground" aria-hidden="true" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onFocus={() => triggerCustomerFeedback("search-open")}
                  aria-label="Search gaming cafes and games"
                  placeholder="Search gaming cafes, games, or areas"
                  className="h-11 flex-1 border-0 bg-transparent px-0 text-[15px] shadow-none"
                />
                <button
                  type="submit"
                  className="nexus-btn-secondary min-h-11 min-w-11 shrink-0 rounded-lg px-3.5 text-[13px] font-semibold transition-colors"
                >
                  Search
                </button>
              </form>
            </div>
          ) : null}
        </header>
        <main
          id="main-content"
          className="mx-auto min-h-[calc(100dvh-120px)] w-full max-w-[1440px] px-4 pb-32 pt-5 sm:px-6 lg:min-h-[calc(100dvh-64px)] lg:px-10 lg:pb-12 lg:pt-8"
        >
          {!isOnline ? (
            <div
              role="status"
              aria-live="polite"
              className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-[13px] font-medium text-foreground lg:text-sm"
            >
              <span>You are currently offline. Live arena updates and booking confirmation will resume once reconnected.</span>
              <span className="font-mono text-[13px] text-primary">Offline mode</span>
            </div>
          ) : null}
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: motionIntensity === "off" ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: motionDuration(0.2, motionIntensity),
              ease: [0.22, 1, 0.36, 1],
            }}
            className="nexus-page-transition min-w-0"
          >
            {children}
          </motion.div>
        </main>
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-2 pb-[max(env(safe-area-inset-bottom),6px)] pt-1.5 backdrop-blur-md lg:hidden"
        >
          <ul className="mx-auto grid max-w-xl grid-cols-5 gap-2">
            {navigation.map(({ label, href, icon: Icon }) => {
              const active = pathname === href;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => {
                      if (!active) triggerCustomerFeedback("navigation");
                    }}
                    aria-current={active ? "page" : undefined}
                    className={
                      "flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-[13px] font-medium leading-none transition-colors " +
                      (active ? "bg-muted text-primary" : "text-muted-foreground hover:text-foreground")
                    }
                  >
                    <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <AnimatePresence>
          {notice ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              role="status"
              aria-live="polite"
              className="fixed bottom-24 left-1/2 z-[60] flex max-w-[calc(100vw-32px)] -translate-x-1/2 items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground shadow-lg lg:bottom-6"
            >
              <span className="size-2 shrink-0 rounded-full bg-primary" aria-hidden="true" /> {notice}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
