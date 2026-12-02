"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, ChevronRight, MapPin, ShieldCheck, Star } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { ArenaCard, ArenaImage, CategoryTile, EmptyState, SectionHeading, arenas, formatINR } from "@/components/nexus/nexus-ui";
import { gameLibrary, categories } from "@/lib/nexus-data";
import { useNexus } from "@/components/nexus/nexus-provider";
import { triggerCustomerFeedback } from "@nexus/experience/lib/customer-feedback";
import { motionDuration } from "@nexus/experience/lib/customer-motion";
import { useExperienceStore } from "@nexus/experience/lib/experience-store";

export function HomePage() {
  const router = useRouter();
  const { selectArena, city, setCity } = useNexus();
  const motionIntensity = useExperienceStore((state) => state.animationIntensity);
  const cityArenas = useMemo(() => arenas.filter((arena) => arena.city === city), [city]);
  const heroArena = useMemo(() => cityArenas.find((arena) => arena.id === "vertex") ?? cityArenas[0] ?? arenas[0], [cityArenas]);
  const popular = useMemo(
    () => cityArenas.filter((arena) => arena.featured && arena.id !== heroArena.id).slice(0, 3),
    [cityArenas, heroArena.id],
  );

  function bookArena(arena: (typeof arenas)[number]) {
    selectArena(arena.id);
    router.push("/bookings?arena=" + encodeURIComponent(arena.id));
  }

  return (
    <div className="space-y-9 lg:space-y-12">
      <section aria-labelledby="home-title" className="grid items-center gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-8">
        <div>
          <p className="mb-2 text-xs font-medium text-primary">{city} gaming arenas</p>
          <h1 id="home-title" className="font-heading text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-foreground sm:text-4xl lg:text-[44px]">
            Lock your RTX rig or PS5 tonight
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
            Book verified PC, PS5, and VR arenas with live station holds and upfront hourly pricing
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              onClick={() => { triggerCustomerFeedback("tap"); router.push("/bookings"); }}
              className="h-12 w-full rounded-lg px-6 text-sm font-semibold sm:w-auto"
            >
              Book a slot <ArrowRight size={16} strokeWidth={1.75} />
            </Button>
            <Button
              variant="ghost"
              onClick={() => { triggerCustomerFeedback("select"); router.push("/explore"); }}
              className="h-11 w-full justify-center rounded-lg px-4 text-sm font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground sm:w-auto sm:justify-start"
            >
              Explore {cityArenas.length || arenas.length} arenas <ChevronRight size={15} strokeWidth={1.75} />
            </Button>
          </div>
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 text-foreground/85">
              <ShieldCheck size={14} strokeWidth={1.75} className="text-primary" aria-hidden="true" />
              Instant UPI confirmation
            </span>
            <span aria-hidden="true">·</span>
            <span>Free cancellation up to 2h before</span>
          </p>
        </div>

        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: motionDuration(0.28, motionIntensity), ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-xl border border-border bg-card"
        >
          <ArenaImage
            src={heroArena.image}
            alt={`Rows of gaming stations at ${heroArena.name}`}
            overlay
            className="aspect-[16/10] w-full"
          />
          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
            <span className="rounded-md border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-white backdrop-blur-sm">
              From {formatINR(heroArena.price)}/hr
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/60 px-2.5 py-1 text-xs font-medium tabular-nums text-white backdrop-blur-sm">
              <Star size={12} className="fill-primary text-primary" aria-hidden="true" /> {heroArena.rating} ({heroArena.reviews})
            </span>
          </div>
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-4 text-white">
            <div className="min-w-0">
              <p className="font-heading text-base font-semibold">{heroArena.name}</p>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-white/80">
                <span>Bandra West · 240Hz PC floor</span>
                <a
                  href={heroArena.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                >
                  <MapPin size={12} aria-hidden="true" /> {heroArena.distance} · Directions
                </a>
              </div>
            </div>
            <button
              type="button"
              onClick={() => bookArena(heroArena)}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-white/20 bg-black/65 px-3 text-xs font-semibold tabular-nums text-white backdrop-blur-sm transition-colors hover:border-primary hover:text-primary"
            >
              <span className="size-1.5 rounded-full bg-[#4BB883]" /> {heroArena.availability}
            </button>
          </div>
        </motion.div>
      </section>

      <section aria-label="Gaming categories">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categories.map((category) => (
            <CategoryTile
              key={category.name}
              name={category.name}
              description={category.description}
              onClick={() => router.push("/explore?category=" + encodeURIComponent(category.name))}
            />
          ))}
        </div>
      </section>

      <section>
        <SectionHeading title="Popular arenas" detail={cityArenas.length ? "Top-rated arenas open tonight in " + city : "Expansion schedule for " + city} href="/explore" />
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
            description={`We're onboarding partner gaming arenas in ${city}. Browse verified arenas open right now in Mumbai.`}
            action={
              <Button type="button" onClick={() => setCity("Mumbai")} className="mt-4 h-11 rounded-lg px-5 text-sm font-semibold">
                Explore Mumbai arenas
              </Button>
            }
          />
        )}
      </section>

      <section>
        <SectionHeading title="Pick up where you left off" detail="Jump directly to arenas with your game installed" />
        <div className="-mx-4 flex snap-x snap-mandatory scroll-pl-6 gap-4 overflow-x-auto overscroll-x-contain pb-2 pl-6 pr-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-2 md:scroll-pl-0 md:overflow-visible md:px-0 xl:grid-cols-4">
          {gameLibrary.map((game, index) => (
            <motion.article
              key={game.id}
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: motionIntensity === "full" ? index * 0.04 : 0, duration: motionDuration(0.22, motionIntensity), ease: [0.22, 1, 0.36, 1] }}
              onClick={() => { triggerCustomerFeedback("select"); router.push("/bookings?game=" + encodeURIComponent(game.id)); }}
              className="group relative h-44 w-[min(68vw,260px)] shrink-0 cursor-pointer snap-start overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/45 md:w-auto"
            >
              <ArenaImage src={game.image} alt={game.title + " game artwork"} overlay className="absolute inset-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <p className="mb-1 text-xs font-medium text-primary">{game.platform}</p>
                <h3 className="font-heading text-base font-semibold text-white">{game.title}</h3>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={(event) => { event.stopPropagation(); triggerCustomerFeedback("select"); router.push("/bookings?game=" + encodeURIComponent(game.id)); }}
                    className="inline-flex min-h-9 items-center gap-1 text-xs font-medium text-white/90 transition-colors hover:text-primary"
                  >
                    Find a setup <ChevronRight size={14} strokeWidth={1.75} />
                  </button>
                  <span className="font-mono text-xs text-white/75">{game.spec}</span>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="grid gap-4 border-t border-border pt-8 sm:grid-cols-3">
        {[
          { title: "Squad seating", text: "Reserve up to 4 adjacent stations in a single booking" },
          { title: "Flexible windows", text: "Choose any duration from 30 minutes to 6 hours in 5-minute steps" },
          { title: "Member wallet", text: "Save 10% on hourly station rates when paying with Plus" },
        ].map(({ title, text }) => (
          <div key={title} className="rounded-xl border border-border bg-card p-5">
            <p className="font-heading text-sm font-semibold text-foreground">{title}</p>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
