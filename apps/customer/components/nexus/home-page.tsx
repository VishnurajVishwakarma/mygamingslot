"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, ChevronRight, MapPin, ShieldCheck, Star } from "lucide-react";
import {
  ArenaCard,
  ArenaImage,
  CategoryTile,
  EmptyState,
  SectionHeading,
  StationStatusPill,
  arenas,
  formatINR,
} from "@/components/nexus/nexus-ui";
import { categories, gameLibrary, getArenaAltText } from "@/lib/nexus-data";
import { homeFaqs } from "@/lib/seo-data";
import { useNexus } from "@/components/nexus/nexus-provider";
import { triggerCustomerFeedback } from "@nexus/experience/lib/customer-feedback";
import { motionDuration } from "@nexus/experience/lib/customer-motion";
import { useExperienceStore } from "@nexus/experience/lib/experience-store";

export function HomePage() {
  const router = useRouter();
  const { selectArena, city, setCity } = useNexus();
  const motionIntensity = useExperienceStore((state) => state.animationIntensity);
  const cityArenas = useMemo(() => arenas.filter((arena) => arena.city === city), [city]);
  const heroArena = useMemo(
    () => cityArenas.find((arena) => arena.id === "vertex") ?? cityArenas[0] ?? arenas[0],
    [cityArenas],
  );
  const popular = useMemo(
    () => cityArenas.filter((arena) => arena.id !== heroArena.id).slice(0, 3),
    [cityArenas, heroArena.id],
  );

  function bookArena(arena: (typeof arenas)[number]) {
    selectArena(arena.id);
    router.push("/bookings?arena=" + encodeURIComponent(arena.id));
  }

  return (
    <div className="space-y-10 lg:space-y-14">
      <section
        aria-labelledby="home-title"
        className="grid items-center gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-10"
      >
        <div>
          <p className="mb-2 text-[13px] font-medium text-primary lg:text-sm">
            {city} gaming cafes &amp; arenas · From ₹150/hr
          </p>
          <h1
            id="home-title"
            className="font-heading text-[30px] font-semibold leading-[1.12] tracking-[-0.025em] text-foreground lg:text-[48px] lg:leading-[1.06]"
          >
            Book top gaming cafes in {city}
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-6 text-muted-foreground lg:text-base">
            Compare verified PC, PS5, and VR gaming cafes and arenas near you with live station availability, upfront
            hourly rates, and instant UPI confirmation.
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/bookings"
              onClick={() => triggerCustomerFeedback("tap")}
              className="nexus-btn-primary inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg px-6 text-[15px] font-bold transition-colors sm:w-auto"
            >
              Book a slot <ArrowRight size={17} strokeWidth={2} aria-hidden="true" />
            </Link>
            <Link
              href="/explore"
              onClick={() => triggerCustomerFeedback("select")}
              className="nexus-btn-secondary inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-lg px-5 text-[14px] font-medium transition-colors sm:w-auto"
            >
              Explore {cityArenas.length || arenas.length} arenas <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-muted-foreground lg:text-sm">
            <span className="inline-flex items-center gap-1.5 text-foreground/90">
              <ShieldCheck size={15} strokeWidth={1.75} className="text-primary" aria-hidden="true" />
              Instant UPI confirmation
            </span>
            <span aria-hidden="true">·</span>
            <Link
              href="/refund-policy"
              className="inline-flex min-h-11 items-center text-primary underline underline-offset-4 hover:text-primary/80"
            >
              Free cancellation up to 2h before
            </Link>
          </div>
        </div>

        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: motionDuration(0.28, motionIntensity), ease: [0.22, 1, 0.36, 1] }}
          className="group relative overflow-hidden rounded-2xl border border-border bg-card"
        >
          <Link href={`/arenas/${heroArena.slug}`} className="block">
            <ArenaImage
              src={heroArena.image}
              alt={getArenaAltText(heroArena)}
              overlay
              priority
              sizes="(max-width: 1024px) 100vw, 720px"
              className="aspect-[16/10] w-full"
            />
          </Link>
          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
            <span className="rounded-md border border-white/15 bg-black/70 px-3 py-1.5 font-mono text-[13px] font-semibold tabular-nums text-white backdrop-blur-sm">
              From {formatINR(heroArena.price)}/hr
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-black/70 px-3 py-1.5 text-[13px] font-medium tabular-nums text-white backdrop-blur-sm">
              <Star size={13} className="fill-primary text-primary" aria-hidden="true" /> {heroArena.rating.toFixed(1)} (
              {heroArena.reviews})
            </span>
          </div>
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-4 text-white">
            <div className="min-w-0">
              <p className="font-heading text-[16px] font-semibold lg:text-[18px]">
                <Link href={`/arenas/${heroArena.slug}`} className="inline-flex min-h-11 items-center hover:text-primary">
                  {heroArena.name}
                </Link>
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-white/85">
                <span>Bandra West · 240Hz RTX PC cafe</span>
                <a
                  href={heroArena.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1 font-medium text-primary hover:underline"
                >
                  <MapPin size={13} aria-hidden="true" /> {heroArena.distance} · Directions
                </a>
              </div>
            </div>
            <Link
              href={`/bookings?arena=${encodeURIComponent(heroArena.id)}`}
              onClick={() => selectArena(heroArena.id)}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-white/20 bg-black/75 px-3 backdrop-blur-sm transition-colors hover:border-primary"
            >
              <StationStatusPill state="available" label={heroArena.availability} className="border-0 bg-transparent px-0 py-0" />
            </Link>
          </div>
        </motion.div>
      </section>

      <section aria-label="Browse by gaming category">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categories.map((category) => (
            <CategoryTile
              key={category.name}
              name={category.name}
              description={category.description}
              href={`/explore?category=${encodeURIComponent(category.name)}`}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="popular-arenas-heading">
        <SectionHeading
          title={`Popular gaming cafes in ${city}`}
          detail={
            cityArenas.length
              ? `Live availability & hourly rates across verified ${city} arenas`
              : `Expansion schedule for ${city}`
          }
          href="/explore"
        />
        {popular.length ? (
          <div className="-mx-4 flex snap-x snap-mandatory scroll-pl-6 gap-4 overflow-x-auto overscroll-x-contain pb-2 pl-6 pr-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-2 md:scroll-pl-0 md:overflow-visible md:px-0 lg:grid-cols-3">
            {popular.map((arena) => (
              <div key={arena.id} className="w-[min(80vw,360px)] shrink-0 snap-start md:w-auto">
                <ArenaCard arena={arena} compact onBook={bookArena} />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title={`Launching soon in ${city}`}
            description={`We're onboarding partner gaming cafes in ${city}. Browse verified arenas open right now in Mumbai.`}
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
        )}
      </section>

      <section aria-labelledby="games-heading">
        <SectionHeading
          title="Pick a game, find your setup"
          detail="Jump straight to gaming cafes with your title pre-installed"
        />
        <div className="-mx-4 flex snap-x snap-mandatory scroll-pl-6 gap-4 overflow-x-auto overscroll-x-contain pb-2 pl-6 pr-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-2 md:scroll-pl-0 md:overflow-visible md:px-0 xl:grid-cols-4">
          {gameLibrary.map((game, index) => (
            <motion.article
              key={game.id}
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: motionIntensity === "full" ? index * 0.04 : 0,
                duration: motionDuration(0.22, motionIntensity),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group relative h-48 w-[min(70vw,280px)] shrink-0 snap-start overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/45 md:w-auto"
            >
              <Link
                href={`/bookings?game=${encodeURIComponent(game.id)}`}
                onClick={() => triggerCustomerFeedback("select")}
                className="block size-full"
              >
                <ArenaImage
                  src={game.image}
                  alt={`${game.title} — ${game.platform}`}
                  overlay
                  sizes="(max-width: 768px) 70vw, 25vw"
                  className="absolute inset-0"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <p className="mb-1 text-[13px] font-medium text-primary">{game.platform}</p>
                  <h3 className="font-heading text-[16px] font-semibold text-white lg:text-[18px]">{game.title}</h3>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="inline-flex min-h-11 items-center gap-1 text-[13px] font-medium text-white/90 transition-colors group-hover:text-primary">
                      Find a setup <ChevronRight size={14} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[13px] text-white/80">{game.spec}</span>
                  </div>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>
      </section>

      <section aria-label="Explore Mumbai gaming cafes by category" className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-heading text-[20px] font-semibold lg:text-[26px]">Explore Mumbai gaming cafes</h2>
            <p className="mt-1 text-[14px] text-muted-foreground lg:text-[15px]">
              Browse curated local guides for PC rigs, PS5 lounges, and VR bays across Mumbai.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "All Mumbai cafes", href: "/mumbai" },
              { label: "Bandra West", href: "/mumbai/bandra-west" },
              { label: "PC Gaming", href: "/mumbai/pc-gaming" },
              { label: "PS5 Lounges", href: "/mumbai/ps5" },
              { label: "VR Arenas", href: "/mumbai/vr" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="nexus-btn-secondary inline-flex min-h-11 items-center rounded-lg px-4 text-[13px] font-medium lg:text-sm"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Booking guarantees" className="grid gap-4 border-t border-border pt-8 sm:grid-cols-3">
        {[
          { title: "Squad seating", text: "Reserve up to 4 adjacent stations in a single booking" },
          { title: "Flexible windows", text: "Choose any duration from 30 minutes to 6 hours in 5-minute steps" },
          { title: "Instant UPI & wallet", text: "Pay via UPI, cards, or save 10% with mygamingslot Plus" },
        ].map(({ title, text }) => (
          <div key={title} className="rounded-xl border border-border bg-card p-5">
            <p className="font-heading text-[16px] font-semibold text-foreground">{title}</p>
            <p className="mt-1.5 text-[14px] leading-6 text-muted-foreground lg:text-[15px]">{text}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="home-faq-heading" className="space-y-4">
        <h2 id="home-faq-heading" className="font-heading text-[20px] font-semibold lg:text-[26px]">
          Frequently asked questions
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          {homeFaqs.map((faq) => (
            <div key={faq.question} className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-heading text-[16px] font-semibold text-foreground">{faq.question}</h3>
              <p className="mt-2 text-[14px] leading-6 text-muted-foreground lg:text-[15px]">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
