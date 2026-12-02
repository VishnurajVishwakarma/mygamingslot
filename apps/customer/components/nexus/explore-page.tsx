"use client";

import { useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDownUp, Check, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Input } from "@nexus/ui/components/ui/input";
import { ArenaCard, EmptyState, PageIntro, arenas } from "@/components/nexus/nexus-ui";
import { categories, getArenaDeepDive } from "@/lib/nexus-data";
import { useNexus } from "@/components/nexus/nexus-provider";
import { triggerCustomerFeedback } from "@nexus/experience/lib/customer-feedback";

type PriceBand = "" | "under-150" | "150-250" | "250-plus";
type DistanceBand = "" | "3" | "5";

const AMENITY_FILTERS = [
  "240Hz Monitors",
  "AC Cooled",
  "Cafe & Snacks",
  "Private Squad Rooms",
  "Parking",
] as const;

const subscribeLocationSearch = (onStoreChange: () => void) => {
  window.addEventListener("popstate", onStoreChange);
  return () => window.removeEventListener("popstate", onStoreChange);
};
const getLocationSearchSnapshot = () => window.location.search;
const getServerLocationSearchSnapshot = () => "";

export function ExplorePage() {
  const router = useRouter();
  const { city, setCity, selectArena } = useNexus();
  const urlSearch = useSyncExternalStore(
    subscribeLocationSearch,
    getLocationSearchSnapshot,
    getServerLocationSearchSnapshot,
  );
  const urlParams = useMemo(() => new URLSearchParams(urlSearch), [urlSearch]);
  const [queryOverride, setQueryOverride] = useState<string | null>(null);
  const [categoryOverride, setCategoryOverride] = useState<string | null>(null);
  const [platformOverride, setPlatformOverride] = useState<"" | "PC" | "PS5" | "VR" | null>(null);

  const query = queryOverride ?? (urlParams.get("search") ?? "");
  const urlCategory = urlParams.get("category") ?? "";
  const category =
    categoryOverride ?? (categories.some((item) => item.name === urlCategory) ? urlCategory : "");
  const urlPlatform = urlParams.get("platform") ?? "";
  const platformFilter =
    platformOverride ??
    (urlPlatform === "PC" || urlPlatform === "PS5" || urlPlatform === "VR" ? urlPlatform : "");

  const setQuery = (value: string) => setQueryOverride(value);
  const setCategory = (value: string) => setCategoryOverride(value);
  const setPlatformFilter = (value: "" | "PC" | "PS5" | "VR") => setPlatformOverride(value);

  const [priceBand, setPriceBand] = useState<PriceBand>("");
  const [distanceBand, setDistanceBand] = useState<DistanceBand>("");
  const [selectedAmenity, setSelectedAmenity] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortByRating, setSortByRating] = useState(false);

  const cityArenas = useMemo(() => arenas.filter((arena) => arena.city === city), [city]);

  const filteredArenas = useMemo(() => {
    const search = query.trim().toLowerCase();
    const matches = cityArenas.filter((arena) => {
      const deepDive = getArenaDeepDive(arena);
      const matchesSearch =
        !search ||
        [arena.name, arena.neighborhood, arena.category, ...arena.platforms, ...deepDive.amenities].some((value) =>
          value.toLowerCase().includes(search),
        );
      const matchesCategory = !category || arena.category === category;
      const matchesPlatform = !platformFilter || arena.platforms.includes(platformFilter);
      const matchesAvailability = !availableOnly || Number.parseInt(arena.availability, 10) > 0;
      const matchesPrice =
        !priceBand ||
        (priceBand === "under-150" && arena.price <= 150) ||
        (priceBand === "150-250" && arena.price >= 150 && arena.price <= 250) ||
        (priceBand === "250-plus" && arena.price > 250);
      const matchesDistance =
        !distanceBand ||
        (distanceBand === "3" && arena.distanceKm <= 3) ||
        (distanceBand === "5" && arena.distanceKm <= 5);
      const matchesAmenity = !selectedAmenity || deepDive.amenities.includes(selectedAmenity);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPlatform &&
        matchesAvailability &&
        matchesPrice &&
        matchesDistance &&
        matchesAmenity
      );
    });
    return sortByRating ? [...matches].sort((a, b) => b.rating - a.rating) : matches;
  }, [cityArenas, query, category, platformFilter, availableOnly, priceBand, distanceBand, selectedAmenity, sortByRating]);

  const hasActiveFilters = Boolean(
    query || category || platformFilter || priceBand || distanceBand || selectedAmenity || availableOnly || sortByRating,
  );

  function resetFilters() {
    triggerCustomerFeedback("filter-remove");
    setQuery("");
    setCategory("");
    setPlatformFilter("");
    setPriceBand("");
    setDistanceBand("");
    setSelectedAmenity("");
    setAvailableOnly(false);
    setSortByRating(false);
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    triggerCustomerFeedback("select");
    router.replace("/explore" + (query.trim() ? "?search=" + encodeURIComponent(query.trim()) : ""), { scroll: false });
  }

  function bookArena(arena: (typeof arenas)[number]) {
    selectArena(arena.id);
  }

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Browse gaming cafes"
        title={`Gaming cafes in ${city}`}
        description={`Compare verified gaming cafes and arenas across ${city} by hardware setup, amenities, hourly price, and live station availability.`}
        action={
          <div className="hidden items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-[14px] text-muted-foreground sm:flex">
            <MapPin size={16} strokeWidth={1.75} className="text-primary" aria-hidden="true" />
            Showing cafes in <span className="font-semibold text-foreground">{city}</span>
          </div>
        }
      />

      <form
        onSubmit={handleSearchSubmit}
        role="search"
        className="nexus-search-pill flex min-h-12 items-center gap-2 rounded-xl border border-border bg-card pl-3.5 pr-1.5"
      >
        <Search size={17} strokeWidth={1.75} className="shrink-0 text-muted-foreground" aria-hidden="true" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => triggerCustomerFeedback("search-open")}
          aria-label="Search gaming cafes, neighbourhoods or games"
          placeholder="Search gaming cafes, Bandra, PS5, Valorant..."
          className="h-11 border-0 bg-transparent px-0 text-[15px] shadow-none"
        />
        {query ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Clear search"
            onClick={() => setQuery("")}
            className="size-11 shrink-0 rounded-lg text-muted-foreground"
          >
            <X size={17} strokeWidth={1.75} />
          </Button>
        ) : null}
        <button
          type="submit"
          className="nexus-btn-primary min-h-11 shrink-0 rounded-lg px-4 text-[14px] font-bold transition-colors"
        >
          Search
        </button>
      </form>

      {/* Primary Category / Platform Filters (wrap cleanly so Esports is never clipped) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              triggerCustomerFeedback(category ? "filter-remove" : "filter-select");
              setCategory("");
            }}
            aria-pressed={!category}
            className={
              "min-h-11 shrink-0 rounded-lg border px-4 text-[14px] font-medium transition-colors " +
              (!category
                ? "border-primary bg-primary/15 text-primary"
                : "border-border bg-card text-foreground hover:border-primary/45")
            }
          >
            All arenas
          </button>
          {categories.map((item) => {
            const active = category === item.name;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => {
                  triggerCustomerFeedback(active ? "filter-remove" : "filter-select");
                  setCategory(active ? "" : item.name);
                }}
                aria-pressed={active}
                className={
                  "min-h-11 shrink-0 rounded-lg border px-4 text-[14px] font-medium transition-colors " +
                  (active
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-card text-foreground hover:border-primary/45")
                }
              >
                {item.name}
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={availableOnly}
            onClick={() => {
              triggerCustomerFeedback(availableOnly ? "filter-remove" : "filter-select");
              setAvailableOnly((current) => !current);
            }}
            className={
              "inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-4 text-[14px] font-medium transition-colors " +
              (availableOnly
                ? "border-primary bg-primary/15 text-primary"
                : "border-border bg-card text-foreground hover:border-primary/45")
            }
          >
            {availableOnly ? <Check size={15} /> : <SlidersHorizontal size={15} />} Available now
          </button>
          <button
            type="button"
            aria-pressed={sortByRating}
            onClick={() => {
              triggerCustomerFeedback(sortByRating ? "filter-remove" : "filter-select");
              setSortByRating((current) => !current);
            }}
            className={
              "inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-4 text-[14px] font-medium transition-colors " +
              (sortByRating
                ? "border-primary bg-primary/15 text-primary"
                : "border-border bg-card text-foreground hover:border-primary/45")
            }
          >
            <ArrowDownUp size={15} /> Top rated
          </button>
        </div>

        {/* Price, Distance & Amenities Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: "under-150", label: "Under ₹150/hr" },
              { key: "150-250", label: "₹150–₹250/hr" },
              { key: "250-plus", label: "₹250+/hr" },
            ] as const
          ).map((band) => {
            const active = priceBand === band.key;
            return (
              <button
                key={band.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  triggerCustomerFeedback(active ? "filter-remove" : "filter-select");
                  setPriceBand(active ? "" : band.key);
                }}
                className={
                  "min-h-11 rounded-lg border px-3.5 text-[13px] font-medium transition-colors lg:text-sm " +
                  (active
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-card text-muted-foreground hover:text-foreground")
                }
              >
                {band.label}
              </button>
            );
          })}
          {(
            [
              { key: "3", label: "Within 3 km" },
              { key: "5", label: "Within 5 km" },
            ] as const
          ).map((band) => {
            const active = distanceBand === band.key;
            return (
              <button
                key={band.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  triggerCustomerFeedback(active ? "filter-remove" : "filter-select");
                  setDistanceBand(active ? "" : band.key);
                }}
                className={
                  "min-h-11 rounded-lg border px-3.5 text-[13px] font-medium transition-colors lg:text-sm " +
                  (active
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-card text-muted-foreground hover:text-foreground")
                }
              >
                {band.label}
              </button>
            );
          })}
          {AMENITY_FILTERS.map((amenity) => {
            const active = selectedAmenity === amenity;
            return (
              <button
                key={amenity}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  triggerCustomerFeedback(active ? "filter-remove" : "filter-select");
                  setSelectedAmenity(active ? "" : amenity);
                }}
                className={
                  "min-h-11 rounded-lg border px-3.5 text-[13px] font-medium transition-colors lg:text-sm " +
                  (active
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-card text-muted-foreground hover:text-foreground")
                }
              >
                {amenity}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[26px]">
          {category || "Gaming cafes near you"}{" "}
          <span className="ml-1 font-mono text-[15px] font-normal tabular-nums text-muted-foreground">
            ({filteredArenas.length})
          </span>
        </h2>
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={resetFilters}
            className="min-h-11 rounded-lg px-3 text-[13px] font-medium text-primary hover:bg-primary/10 lg:text-sm"
          >
            Clear filters
          </button>
        ) : null}
      </div>

      {!cityArenas.length ? (
        <EmptyState
          title={`Launching soon in ${city}`}
          description={`Partner gaming cafes in ${city} are being verified for instant booking. Switch to Mumbai to browse active venues today.`}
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
      ) : filteredArenas.length ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredArenas.map((arena) => (
            <ArenaCard key={arena.id} arena={arena} onBook={bookArena} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No gaming cafes match your filters"
          description="Try a wider distance, price tier, or clear your search term."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="nexus-btn-secondary mt-4 min-h-11 rounded-lg px-5 text-[14px] font-semibold"
            >
              Reset filters
            </button>
          }
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-2 text-[14px] text-muted-foreground sm:px-5">
        <span className="flex flex-wrap items-center gap-x-2">
          <span>
            Showing live station availability in <strong className="font-semibold text-foreground">{city}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <Link href="/mumbai" className="inline-flex min-h-11 items-center text-primary hover:underline">
            View Mumbai directory
          </Link>
        </span>
        <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#34D399]">
          <span className="size-1.5 rounded-full bg-[#34D399]" aria-hidden="true" /> Updated just now
        </span>
      </div>
    </div>
  );
}
