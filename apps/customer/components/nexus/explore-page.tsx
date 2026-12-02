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
  const { city, setCity, selectArena } = useNexus();
  const motionIntensity = useExperienceStore((state) => state.animationIntensity);
  const [query, setQuery] = useState(() => searchParams.get("search") ?? "");
  const initialCategory = searchParams.get("category") ?? "";
  const [category, setCategory] = useState(() => categories.some((item) => item.name === initialCategory) ? initialCategory : "");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortByRating, setSortByRating] = useState(false);

  const cityArenas = useMemo(() => arenas.filter((arena) => arena.city === city), [city]);

  const filteredArenas = useMemo(() => {
    const search = query.trim().toLowerCase();
    const matches = cityArenas.filter((arena) => {
      const matchesSearch = !search || [arena.name, arena.neighborhood, arena.category].some((value) => value.toLowerCase().includes(search));
      const matchesCategory = !category || arena.category === category;
      const matchesAvailability = !availableOnly || Number.parseInt(arena.availability, 10) > 0;
      return matchesSearch && matchesCategory && matchesAvailability;
    });
    return sortByRating ? [...matches].sort((a, b) => b.rating - a.rating) : matches;
  }, [cityArenas, query, category, availableOnly, sortByRating]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    triggerCustomerFeedback("select");
    router.replace("/explore" + (query.trim() ? "?search=" + encodeURIComponent(query.trim()) : ""), { scroll: false });
  }

  function bookArena(arena: (typeof arenas)[number]) {
    selectArena(arena.id);
    router.push("/bookings?arena=" + encodeURIComponent(arena.id));
  }

  return (
    <div>
      <PageIntro
        eyebrow="Browse venues"
        title="Arenas in your city"
        description={"Compare gaming arenas around " + city + " by hardware setup, hourly rate and live station availability"}
        action={
          <div className="hidden items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm text-muted-foreground sm:flex">
            <MapPin size={15} strokeWidth={1.75} className="text-primary" /> Showing arenas in <span className="font-medium text-foreground">{city}</span>
          </div>
        }
      />

      <form onSubmit={search} role="search" className="mb-4 flex h-12 items-center gap-2 rounded-xl border border-border bg-card pl-3.5 pr-1.5 transition-shadow focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/35">
        <Search size={16} strokeWidth={1.75} className="shrink-0 text-muted-foreground" aria-hidden="true" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => triggerCustomerFeedback("search-open")}
          aria-label="Search arenas"
          placeholder="Search arenas or areas"
          className="h-full border-0 bg-transparent px-0 text-sm shadow-none outline-none focus-visible:border-transparent focus-visible:outline-none focus-visible:ring-0"
        />
        {query ? (
          <Button type="button" variant="ghost" size="icon" aria-label="Clear search" onClick={() => setQuery("")} className="size-11 shrink-0 rounded-lg text-muted-foreground"><X size={16} strokeWidth={1.75} /></Button>
        ) : null}
        <Button type="submit" className="h-11 shrink-0 rounded-lg px-4 text-xs font-semibold sm:text-sm">Search</Button>
      </form>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <div className="flex max-w-full gap-2 overflow-x-auto overscroll-x-contain pb-1 pr-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => { if (category) triggerCustomerFeedback("filter-remove"); else triggerCustomerFeedback("filter-select"); setCategory(""); }}
            aria-pressed={!category}
            className={"h-11 shrink-0 rounded-lg border px-4 text-sm font-medium transition-colors " + (!category ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground")}
          >All arenas</button>
          {categories.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => { const removing = category === item.name; triggerCustomerFeedback(removing ? "filter-remove" : "filter-select"); setCategory(removing ? "" : item.name); }}
              aria-pressed={category === item.name}
              className={"h-11 shrink-0 rounded-lg border px-4 text-sm font-medium transition-colors " + (category === item.name ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground")}
            >{item.name}</button>
          ))}
        </div>
        <span className="hidden h-6 w-px bg-border sm:block" />
        <Button
          type="button"
          variant={availableOnly ? "default" : "outline"}
          aria-pressed={availableOnly}
          onClick={() => { triggerCustomerFeedback(availableOnly ? "filter-remove" : "filter-select"); setAvailableOnly((current) => !current); }}
          className={"h-11 rounded-lg px-4 text-sm " + (!availableOnly ? "border-border bg-card text-foreground hover:bg-muted" : "")}
        >
          {availableOnly ? <Check size={15} strokeWidth={1.75} /> : <SlidersHorizontal size={15} strokeWidth={1.75} />} Available now
        </Button>
        <Button
          type="button"
          variant="outline"
          aria-pressed={sortByRating}
          onClick={() => { triggerCustomerFeedback(sortByRating ? "filter-remove" : "filter-select"); setSortByRating((current) => !current); }}
          className={"h-11 rounded-lg border-border bg-card px-4 text-sm text-foreground hover:bg-muted " + (sortByRating ? "border-primary/50 text-primary" : "")}
        >
          <ArrowDownUp size={15} strokeWidth={1.75} /> Top rated
        </Button>
      </div>

      <div className="mb-4 flex items-end justify-between">
        <h2 className="font-heading text-lg font-semibold sm:text-xl">
          {category || "Arenas near you"} <span className="ml-1.5 font-mono text-sm font-normal tabular-nums text-muted-foreground">({filteredArenas.length})</span>
        </h2>
        {query || category || availableOnly ? (
          <button type="button" onClick={() => { triggerCustomerFeedback("filter-remove"); setQuery(""); setCategory(""); setAvailableOnly(false); }} className="h-11 px-2 text-xs font-medium text-muted-foreground hover:text-primary">
            Clear filters
          </button>
        ) : null}
      </div>

      {!cityArenas.length ? (
        <EmptyState
          title={`Launching soon in ${city}`}
          description={`Partner arenas in ${city} are being verified for instant booking. Switch to Mumbai to browse active venues today.`}
          action={<Button onClick={() => setCity("Mumbai")} className="mt-4 h-11 rounded-lg px-5">Explore Mumbai arenas</Button>}
        />
      ) : filteredArenas.length ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredArenas.map((arena, index) => (
            <motion.div
              key={arena.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: motionDuration(0.2, motionIntensity), delay: motionIntensity === "full" ? index * 0.03 : 0, ease: [0.22, 1, 0.36, 1] }}
            >
              <ArenaCard arena={arena} onBook={bookArena} />
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No arenas match your search"
          description="Try a different area, category or search term."
          action={<Button variant="outline" onClick={() => { setQuery(""); setCategory(""); setAvailableOnly(false); }} className="mt-4 h-9 rounded-lg border-border bg-card">Reset filters</Button>}
        />
      )}

      <div className="mt-8 flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground sm:px-5">
        <span>Showing demo availability in <strong className="font-medium text-foreground">{city}</strong></span>
        <span className="flex items-center gap-2 text-xs"><span className="size-2 rounded-full bg-[#4BB883]" /> Updated just now</span>
      </div>
    </div>
  );
}
