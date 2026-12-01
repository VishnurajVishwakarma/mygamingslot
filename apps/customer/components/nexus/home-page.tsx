"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { ArenaCard, ArenaImage, CategoryTile, SectionHeading, arenas } from "@/components/nexus/nexus-ui";
import { gameLibrary, categories } from "@/lib/nexus-data";
import { useNexus } from "@/components/nexus/nexus-provider";
import { triggerCustomerFeedback } from "@nexus/experience/lib/customer-feedback";
import { motionDuration } from "@nexus/experience/lib/customer-motion";
import { useExperienceStore } from "@nexus/experience/lib/experience-store";

export function HomePage() {
  const router = useRouter();
  const { selectArena, city } = useNexus();
  const motionIntensity = useExperienceStore((state) => state.animationIntensity);
  const popular = useMemo(() => arenas.filter((arena) => arena.featured), []);

  function bookArena(arena: (typeof arenas)[number]) {
    selectArena(arena.id);
    router.push("/bookings?arena=" + encodeURIComponent(arena.id));
  }

  return (
    <div className="space-y-10 lg:space-y-14">
      <section aria-labelledby="home-title" className="grid items-center gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-10">
        <div>
          <p className="mb-2 text-xs font-medium text-primary">{city} gaming lounges</p>
          <h1 id="home-title" className="font-heading text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-foreground sm:text-4xl lg:text-[44px]">
            Find a seat at a local arena
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
            Compare PC, PS5 and VR lounges by hourly rate, hardware specs and live station availability
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              onClick={() => { triggerCustomerFeedback("tap"); router.push("/explore"); }}
              className="h-11 rounded-lg px-5 text-sm font-semibold"
            >
              Explore arenas <ArrowRight size={16} strokeWidth={1.75} />
            </Button>
            <Button
              variant="outline"
              onClick={() => { triggerCustomerFeedback("select"); router.push("/bookings"); }}
              className="h-11 rounded-lg border-border bg-card px-5 text-sm font-medium text-foreground hover:bg-muted"
            >
              Book a slot
            </Button>
          </div>
        </div>

        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: motionDuration(0.28, motionIntensity), ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-xl border border-border bg-card"
        >
          <ArenaImage
            src="/nexus-arena-hero.jpg"
            alt="Rows of gaming stations at Vertex Gaming Hub"
            overlay
            className="aspect-[16/10] w-full"
          />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-4 text-white">
            <div>
              <p className="font-heading text-sm font-semibold">Vertex Gaming Hub</p>
              <p className="text-xs text-white/75">Bandra West · 240Hz PC floor</p>
            </div>
            <span className="rounded-md border border-white/15 bg-black/55 px-2.5 py-1 text-xs font-medium tabular-nums backdrop-blur-sm">
              6 stations free
            </span>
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
        <SectionHeading title="Popular arenas" detail={"Handpicked places to play in " + city} href="/explore" />
        <div className="-mx-1.5 flex snap-x gap-4 overflow-x-auto px-1.5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3">
          {popular.map((arena) => (
            <div key={arena.id} className="w-[min(84vw,390px)] shrink-0 snap-start md:w-auto">
              <ArenaCard arena={arena} compact onBook={bookArena} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionHeading title="Pick up where you left off" detail="Your gaming library, ready to play" />
        <div className="-mx-1.5 flex snap-x gap-4 overflow-x-auto px-1.5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 xl:grid-cols-4">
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
                    className="inline-flex items-center gap-1 text-xs font-medium text-white/90 transition-colors hover:text-primary"
                  >
                    Find a setup <ChevronRight size={14} strokeWidth={1.75} />
                  </button>
                  <span className="font-mono text-xs text-white/70">{game.spec}</span>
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
