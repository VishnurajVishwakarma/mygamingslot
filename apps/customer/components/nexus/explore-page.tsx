"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { ArrowDownUp, Check, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Input } from "@nexus/ui/components/ui/input";
import { ArenaCard, EmptyState, PageIntro, arenas } from "@/components/nexus/nexus-ui";
import { categories } from "@/lib/nexus-data";
import { useNexus } from "@/components/nexus/nexus-provider";
import { triggerCustomerFeedback } from "@nexus/experience/lib/customer-feedback";
import { motionDuration } from "@nexus/experience/lib/customer-motion";
import { useExperienceStore } from "@nexus/experience/lib/experience-store";

export function ExplorePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { city, selectArena } = useNexus();
  const motionIntensity = useExperienceStore((state) => state.animationIntensity);
  const [query, setQuery] = useState(() => searchParams.get("search") ?? "");
  const initialCategory = searchParams.get("category") ?? "";
  const [category, setCategory] = useState(() => categories.some((item) => item.name === initialCategory) ? initialCategory : "");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortByRating, setSortByRating] = useState(false);

  const filteredArenas = useMemo(() => {
    const search = query.trim().toLowerCase();
    const matches = arenas.filter((arena) => {
      const matchesSearch = !search || [arena.name, arena.neighborhood, arena.category].some((value) => value.toLowerCase().includes(search));
      const matchesCategory = !category || arena.category === category;
      const matchesAvailability = !availableOnly || Number.parseInt(arena.availability, 10) > 0;
      return matchesSearch && matchesCategory && matchesAvailability;
    });
    return sortByRating ? [...matches].sort((a, b) => b.rating - a.rating) : matches;
  }, [query, category, availableOnly, sortByRating]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    triggerCustomerFeedback("select");
    router.replace("/explore" + (query.trim() ? "?search=" + encodeURIComponent(query.trim()) : ""), { scroll: false });
  }

  function bookArena(arena: (typeof arenas)[number]) {
    selectArena(arena.id);
    router.push("/bookings");
  }

  return (
    <div>
      <PageIntro
        eyebrow="Get in the game"
        title="Find your next arena"
        description={"Discover gaming spaces around " + city + ". Pick your setup, find your squad and book a station in seconds."}
        action={
          <div className="hidden items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs text-muted-foreground sm:flex">
            <MapPin size={15} className="text-primary" /> Showing arenas in <span className="font-semibold text-foreground">{city}</span>
          </div>
        }
      />

      <form onSubmit={search} role="search" className="mb-4 flex min-h-12 items-center gap-2 rounded-2xl border border-border bg-card px-3.5 focus-within:border-primary/50">
        <Search size={18} className="shrink-0 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => triggerCustomerFeedback("search-open")}
          aria-label="Search arenas"
          placeholder="Search arenas, neighbourhoods or game types"
          className="h-12 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
        />
        {query ? (
          <Button type="button" variant="ghost" size="icon" aria-label="Clear search" onClick={() => setQuery("")} className="size-9 rounded-lg text-muted-foreground"><X size={16} /></Button>
        ) : null}
        <Button type="submit" className="h-9 shrink-0 rounded-xl px-3 sm:px-5">Search</Button>
      </form>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <div className="flex max-w-full gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => { if (category) triggerCustomerFeedback("filter-remove"); else triggerCustomerFeedback("filter-select"); setCategory(""); }}
            aria-pressed={!category}
            className={"h-10 shrink-0 rounded-xl border px-4 text-sm font-semibold transition " + (!category ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground")}
          >All arenas</button>
          {categories.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => { const removing = category === item.name; triggerCustomerFeedback(removing ? "filter-remove" : "filter-select"); setCategory(removing ? "" : item.name); }}
              aria-pressed={category === item.name}
              className={"h-10 shrink-0 rounded-xl border px-4 text-sm font-semibold transition " + (category === item.name ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground")}
            >{item.name}</button>
          ))}
        </div>
        <span className="hidden h-8 w-px bg-border sm:block" />
        <Button
          type="button"
          variant={availableOnly ? "default" : "outline"}
          aria-pressed={availableOnly}
          onClick={() => { triggerCustomerFeedback(availableOnly ? "filter-remove" : "filter-select"); setAvailableOnly((current) => !current); }}
          className={"h-10 rounded-xl px-3.5 " + (!availableOnly ? "border-border bg-card text-foreground hover:bg-muted" : "")}
        >
          {availableOnly ? <Check size={15} /> : <SlidersHorizontal size={15} />} Available now
        </Button>
        <Button
          type="button"
          variant="outline"
          aria-pressed={sortByRating}
          onClick={() => { triggerCustomerFeedback(sortByRating ? "filter-remove" : "filter-select"); setSortByRating((current) => !current); }}
          className={"h-10 rounded-xl border-border bg-card px-3.5 text-foreground hover:bg-muted " + (sortByRating ? "border-primary/40 text-primary" : "")}
        >
          <ArrowDownUp size={15} /> Top rated
        </Button>
      </div>

      <div className="mb-4 flex items-end justify-between">
        <h2 className="font-heading text-lg font-semibold sm:text-xl">
          {category || "Arenas near you"} <span className="ml-1 text-sm font-medium text-muted-foreground">({filteredArenas.length})</span>
        </h2>
        {query || category || availableOnly ? (
          <button type="button" onClick={() => { triggerCustomerFeedback("filter-remove"); setQuery(""); setCategory(""); setAvailableOnly(false); }} className="h-10 px-2 text-xs font-semibold text-muted-foreground hover:text-primary">
            Clear filters
          </button>
        ) : null}
      </div>

      {filteredArenas.length ? (
        <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredArenas.map((arena, index) => (
            <motion.div
              layout
              key={arena.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: motionDuration(0.22, motionIntensity), delay: motionIntensity === "full" ? index * 0.035 : 0 }}
            >
              <ArenaCard arena={arena} onBook={bookArena} />
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <EmptyState
          title="No arenas match your search"
          description="Try a different area, category or search term. New arenas are joining mygamingslot every week."
          action={<Button variant="outline" onClick={() => { setQuery(""); setCategory(""); setAvailableOnly(false); }} className="mt-4 h-10 rounded-xl border-border bg-card">Reset filters</Button>}
        />
      )}

      <div className="mt-7 flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground sm:px-5 sm:text-sm">
        <span>Showing live availability in <strong className="font-semibold text-foreground">{city}</strong></span>
        <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-primary shadow-[0_0_9px_#b8ff32]" /> Updated just now</span>
      </div>
    </div>
  );
}
