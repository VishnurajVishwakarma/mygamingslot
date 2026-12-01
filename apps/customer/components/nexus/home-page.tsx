"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowRight,
  ChevronRight,
  Clock3,
  Search,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Input } from "@nexus/ui/components/ui/input";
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
  const [query, setQuery] = useState("");
  const popular = useMemo(() => arenas.filter((arena) => arena.featured), []);

  function searchArenas(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    triggerCustomerFeedback("select");
    router.push("/explore" + (query.trim() ? "?search=" + encodeURIComponent(query.trim()) : ""));
  }

  function bookArena(arena: (typeof arenas)[number]) {
    selectArena(arena.id);
    router.push("/bookings");
  }

  return (
    <div className="space-y-8 sm:space-y-10 lg:space-y-14">
      <section aria-labelledby="home-title">
        <motion.div
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: motionDuration(0.4, motionIntensity), ease: "easeOut" }}
        >
          <div className="group relative">
            <ArenaImage
              src="/nexus-arena-hero.jpg"
              alt="Rows of premium gaming stations glowing under violet and blue lights"
              overlay
              className="aspect-[1.8] w-full rounded-[18px] border border-white/10 sm:rounded-[24px]"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-start gap-2 p-2.5 sm:p-4">
              <span className="rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[9px] font-semibold text-white/90 backdrop-blur-md sm:text-[10px]">MYGAMINGSLOT ARENA SPOTLIGHT</span>
            </div>
          </div>
        </motion.div>
        <div className="relative mt-2 sm:mt-5">
          <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-primary sm:mb-2 sm:text-xs">The ultimate gaming experience</p>
          <h1 id="home-title" className="font-heading text-[20px] font-bold tracking-tight sm:text-4xl">Find your arena.</h1>
          <p className="mt-2 max-w-2xl text-xs leading-5 text-muted-foreground sm:text-base">
            Your favourite games. Premium setups. Endless possibilities.
          </p>
          <Button
            onClick={() => { triggerCustomerFeedback("tap"); router.push("/explore"); }}
            className="mt-[10px] h-10 w-full rounded-xl text-sm font-bold sm:mt-5 sm:h-12 sm:text-base"
          >
            Explore gaming arenas <ArrowRight size={17} />
          </Button>
        </div>
      </section>

      <section aria-label="Gaming categories" className="-mt-6 sm:mt-0">
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {categories.map((category) => (
            <CategoryTile
              key={category.name}
              name={category.name}
              onClick={() => router.push("/explore?category=" + encodeURIComponent(category.name))}
            />
          ))}
        </div>
      </section>

      <section>
        <SectionHeading title="Popular arenas" detail={"Handpicked places to play in " + city} href="/explore" />
        <form onSubmit={searchArenas} role="search" className="mb-4 flex h-12 items-center gap-2 rounded-2xl border border-border bg-card px-3.5 transition focus-within:border-primary/50">
          <Search size={17} className="shrink-0 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => triggerCustomerFeedback("search-open")}
            aria-label="Search arenas in your city"
            placeholder="Search by arena, area or game"
            className="h-full border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
          />
          <Button type="submit" size="sm" className="h-9 shrink-0 rounded-xl px-3">Search</Button>
        </form>
        <div className="-mx-1.5 flex snap-x gap-3 overflow-x-auto px-1.5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3">
          {popular.map((arena) => (
            <div key={arena.id} className="w-[min(84vw,390px)] shrink-0 snap-start md:w-auto">
              <ArenaCard arena={arena} compact onBook={bookArena} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionHeading title="Pick up where you left off" detail="Your gaming library, ready to play" />
        <div className="-mx-1.5 flex snap-x gap-3 overflow-x-auto px-1.5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 xl:grid-cols-4">
          {gameLibrary.map((game, index) => (
            <motion.article
              key={game.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: motionIntensity === "full" ? index * 0.06 : 0, duration: motionDuration(0.25, motionIntensity) }}
              className="nexus-motion-reducible group relative h-44 w-[min(68vw,260px)] shrink-0 snap-start overflow-hidden rounded-[18px] border border-white/10 bg-card md:w-auto"
            >
              <ArenaImage src={game.image} alt={game.title + " game artwork"} overlay className="absolute inset-0 transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3 text-white sm:p-4">
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.13em] text-primary">{game.platform}</p>
                <h3 className="font-heading text-lg font-bold text-white">{game.title}</h3>
                <button
                  type="button"
                  onClick={() => router.push("/explore")}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-white/80 transition hover:text-primary"
                >
                  Find a setup <ChevronRight size={14} />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { icon: UsersRound, title: "Play together", text: "Squad up at 120+ local arenas" },
          { icon: Clock3, title: "Book by the hour", text: "Plans that fit your play" },
          { icon: Sparkles, title: "mygamingslot rewards", text: "Earn points every session" },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Icon size={18} /></span>
            <div><p className="font-heading text-sm font-semibold">{title}</p><p className="mt-0.5 text-xs text-muted-foreground">{text}</p></div>
          </div>
        ))}
      </section>
    </div>
  );
}
