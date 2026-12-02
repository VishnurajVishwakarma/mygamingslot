"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Cpu,
  Expand,
  ExternalLink,
  Gamepad2,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  Sparkles,
  Star,
  ThumbsUp,
  X,
} from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@nexus/ui/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@nexus/ui/components/ui/tabs";
import { cn } from "@nexus/ui/lib/utils";
import { useNexus } from "@/components/nexus/nexus-provider";
import { getBookingArenaConfig } from "@/lib/booking-catalog";
import {
  bookingGames,
  formatINR,
  getArenaDeepDive,
  type Arena,
} from "@/lib/nexus-data";
import { triggerCustomerFeedback } from "@nexus/experience/lib/customer-feedback";

type LightboxPhoto = {
  src: string;
  title: string;
  subtitle: string;
};

export function ArenaDetailDialog({
  arena,
  open,
  onOpenChange,
  onBook,
}: {
  arena: Arena;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBook: (arena: Arena) => void;
}) {
  const { favorites, toggleFavorite, notify } = useNexus();
  const isFavorite = favorites.includes(arena.id);
  const details = useMemo(() => getArenaDeepDive(arena), [arena]);
  const arenaConfig = useMemo(() => getBookingArenaConfig(arena.id), [arena.id]);
  const supportedGames = useMemo(
    () => bookingGames.filter((game) => arena.supportedGameIds.includes(game.id)),
    [arena.supportedGameIds],
  );

  const [activeTab, setActiveTab] = useState("overview");
  const [selectedGalleryIndex, setSelectedGalleryIndex] = useState(0);
  const [photosOnly, setPhotosOnly] = useState(false);
  const [helpfulIds, setHelpfulIds] = useState<string[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const reviewPhotos = useMemo<LightboxPhoto[]>(
    () =>
      details.reviews.flatMap((review) =>
        (review.images ?? []).map((src) => ({
          src,
          title: `Review by ${review.author}`,
          subtitle: `${review.station} · ${review.date}`,
        })),
      ),
    [details.reviews],
  );

  const allLightboxPhotos = useMemo<LightboxPhoto[]>(
    () => [
      ...details.gallery.map((photo) => ({
        src: photo.src,
        title: photo.tag,
        subtitle: photo.caption,
      })),
      ...reviewPhotos,
    ],
    [details.gallery, reviewPhotos],
  );

  const activePhoto = details.gallery[selectedGalleryIndex] ?? details.gallery[0];
  const visibleReviews = photosOnly
    ? details.reviews.filter((review) => (review.images?.length ?? 0) > 0)
    : details.reviews;

  function openLightboxForSrc(src: string) {
    const matchIndex = allLightboxPhotos.findIndex((item) => item.src === src);
    setLightboxIndex(matchIndex >= 0 ? matchIndex : 0);
    triggerCustomerFeedback("select");
  }

  async function shareArena() {
    const shareUrl = `${window.location.origin}/bookings?arena=${encodeURIComponent(arena.id)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: arena.name, text: `${arena.name} — ${arena.neighborhood}`, url: shareUrl });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        notify("Arena booking link copied to clipboard.");
      }
    } catch {
      /* User aborted share sheet */
    }
  }

  function toggleHelpful(reviewId: string) {
    triggerCustomerFeedback("tap");
    setHelpfulIds((current) =>
      current.includes(reviewId)
        ? current.filter((id) => id !== reviewId)
        : [...current, reviewId],
    );
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setLightboxIndex(null);
    } else {
      setSelectedGalleryIndex(0);
      setActiveTab("overview");
    }
    onOpenChange(nextOpen);
  }

  const activeLightbox =
    lightboxIndex !== null ? allLightboxPhotos[lightboxIndex] ?? null : null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[calc(100dvh-20px)] w-[calc(100vw-20px)] max-w-[820px] flex-col gap-0 overflow-hidden rounded-[24px] border border-border bg-card p-0 shadow-[0_28px_100px_rgba(5,22,27,0.55)] sm:max-w-[820px]"
      >
        {/* Scrollable body */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {/* Hero Gallery */}
          <div className="relative bg-[#142026]">
            <div className="relative aspect-[16/9] w-full overflow-hidden sm:aspect-[2/1]">
              <div
                role="img"
                aria-label={activePhoto.caption}
                className="absolute inset-0 bg-cover bg-center transition-all duration-300"
                style={{ backgroundImage: `url('${activePhoto.src}')` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/35" />

              {/* Top controls */}
              <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3 sm:p-4">
                <div className="flex items-center gap-2">
                    <span className="rounded-md border border-white/15 bg-black/50 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                    {arena.category}
                  </span>
                  <span className="rounded-md border border-white/15 bg-black/50 px-2.5 py-1 font-mono text-xs font-medium tabular-nums text-white/90 backdrop-blur-sm">
                    {activePhoto.tag} · {selectedGalleryIndex + 1}/{details.gallery.length}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openLightboxForSrc(activePhoto.src)}
                    aria-label="Inspect full-screen photo"
                    className="grid size-11 place-items-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition hover:bg-black/80"
                  >
                    <Expand size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleFavorite(arena.id);
                      triggerCustomerFeedback(isFavorite ? "favorite-remove" : "favorite-add");
                    }}
                    aria-label={isFavorite ? "Remove from favourites" : "Save to favourites"}
                    aria-pressed={isFavorite}
                    className={cn(
                      "grid size-11 place-items-center rounded-full border border-white/15 backdrop-blur-md transition",
                      isFavorite
                        ? "bg-primary text-primary-foreground"
                        : "bg-black/55 text-white hover:bg-black/80",
                    )}
                  >
                    <Heart size={16} fill={isFavorite ? "currentColor" : "none"} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenChange(false)}
                    aria-label="Close arena details"
                    className="grid size-11 place-items-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition hover:bg-black/80"
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>

              {/* Prev / Next arrows */}
              <button
                type="button"
                aria-label="Previous arena photo"
                onClick={() =>
                  setSelectedGalleryIndex((current) =>
                    (current - 1 + details.gallery.length) % details.gallery.length,
                  )
                }
                className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-md transition hover:bg-black/80"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                aria-label="Next arena photo"
                onClick={() =>
                  setSelectedGalleryIndex((current) => (current + 1) % details.gallery.length)
                }
                className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-md transition hover:bg-black/80"
              >
                <ChevronRight size={18} />
              </button>

              {/* Bottom caption + rating */}
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3 text-white sm:p-5">
                <div className="min-w-0">
                  <p className="truncate text-xs text-white/80">{activePhoto.caption}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("reviews")}
                  className="flex shrink-0 items-center gap-1.5 rounded-md border border-white/15 bg-black/55 px-2.5 py-1 text-xs font-medium tabular-nums text-white backdrop-blur-sm transition-colors hover:border-primary/60"
                >
                  <Star size={13} className="fill-primary text-primary" />
                  <span>{arena.rating}</span>
                  <span className="text-white/75">({arena.reviews} reviews)</span>
                </button>
              </div>
            </div>

            {/* Thumbnail strip */}
            <div className="flex gap-2 overflow-x-auto border-t border-white/10 bg-black/35 px-3 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-5">
              {details.gallery.map((photo, index) => {
                const selected = index === selectedGalleryIndex;
                return (
                  <button
                    key={photo.src + photo.tag}
                    type="button"
                    onClick={() => setSelectedGalleryIndex(index)}
                    className={cn(
                      "group relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border transition-colors",
                      selected
                        ? "border-primary ring-2 ring-primary/40"
                        : "border-white/15 opacity-75 hover:opacity-100",
                    )}
                  >
                    <div
                      className="absolute inset-0 bg-cover bg-center"
                      style={{ backgroundImage: `url('${photo.src}')` }}
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-black/70 px-1.5 py-0.5 text-left text-xs font-medium text-white">
                      {photo.tag}
                    </span>
                  </button>
                );
              })}
              {reviewPhotos.length > 0 ? (
                <button
                  type="button"
                  onClick={() => openLightboxForSrc(reviewPhotos[0].src)}
                  className="flex h-14 shrink-0 items-center gap-2 rounded-lg border border-dashed border-white/25 bg-white/5 px-3 text-left text-xs font-medium text-white/90 transition-colors hover:border-primary/60 hover:bg-primary/15"
                >
                  <Camera size={15} className="text-primary" />
                  <span>
                    {reviewPhotos.length} player
                    <br />
                    review photos
                  </span>
                </button>
              ) : null}
            </div>
          </div>

          {/* Main details */}
          <div className="space-y-5 p-4 sm:p-6">
            <DialogHeader className="gap-1.5 text-left">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <DialogTitle className="font-heading text-2xl font-semibold tracking-[-0.02em]">
                    {arena.name}
                  </DialogTitle>
                  <DialogDescription className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm">
                    <a
                      href={arena.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-foreground underline-offset-4 hover:text-primary hover:underline"
                    >
                      <MapPin size={14} className="shrink-0 text-primary" /> {details.address} <ExternalLink size={12} className="text-muted-foreground" />
                    </a>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 size={14} className="text-primary" /> {details.hours}
                    </span>
                  </DialogDescription>
                </div>
                <a
                  href={arena.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-primary/35 bg-primary/10 px-3 text-xs font-medium text-primary transition-colors hover:bg-primary/15"
                >
                  <MapPin size={13} aria-hidden="true" /> {arena.distance} · Open in Maps
                </a>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <a
                  href={`tel:${arena.phone}`}
                  className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-border bg-background/70 px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <Phone size={13} aria-hidden="true" /> Call venue
                </a>
                <a
                  href={`https://wa.me/${arena.phone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-border bg-background/70 px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <MessageCircle size={13} aria-hidden="true" /> WhatsApp
                </a>
                <button
                  type="button"
                  onClick={shareArena}
                  className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-border bg-background/70 px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <Share2 size={13} aria-hidden="true" /> Share link
                </button>
              </div>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{details.tagline}</p>
            </DialogHeader>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid h-12 w-full grid-cols-3 rounded-lg bg-muted/80 p-1">
                <TabsTrigger
                  value="overview"
                  className={cn(
                    "rounded-md text-xs font-medium sm:text-sm",
                    activeTab === "overview" ? "!bg-background !text-foreground shadow-xs" : "!bg-transparent text-muted-foreground",
                  )}
                >
                  Overview
                </TabsTrigger>
                <TabsTrigger
                  value="specs"
                  className={cn(
                    "rounded-md text-xs font-medium sm:text-sm",
                    activeTab === "specs" ? "!bg-background !text-foreground shadow-xs" : "!bg-transparent text-muted-foreground",
                  )}
                >
                  Specs &amp; Games
                </TabsTrigger>
                <TabsTrigger
                  value="reviews"
                  className={cn(
                    "rounded-md text-xs font-medium sm:text-sm",
                    activeTab === "reviews" ? "!bg-background !text-foreground shadow-xs" : "!bg-transparent text-muted-foreground",
                  )}
                >
                  Reviews ({details.reviews.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-4 space-y-5">
                {/* Quick Hardware Highlights */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {details.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="rounded-lg border border-border bg-background/60 p-3"
                    >
                      <p className="text-xs font-medium text-muted-foreground">
                        {spec.label}
                      </p>
                      <p className="mt-1 text-xs font-semibold leading-snug text-foreground">
                        {spec.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Amenities */}
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    Arena amenities
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {details.amenities.map((amenity) => (
                      <span
                        key={amenity}
                        className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background/70 px-2.5 py-1 text-xs font-medium text-foreground"
                      >
                        <Sparkles size={12} className="text-primary" /> {amenity}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Review photos strip */}
                {reviewPhotos.length > 0 ? (
                  <div>
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <Camera size={13} className="text-primary" /> Photos from player reviews
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setPhotosOnly(true);
                          setActiveTab("reviews");
                        }}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        View all reviews
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {reviewPhotos.map((photo, index) => (
                        <button
                          key={photo.src + index}
                          type="button"
                          onClick={() => openLightboxForSrc(photo.src)}
                          className="group relative aspect-[1.35] overflow-hidden rounded-lg border border-border bg-muted text-left transition-colors hover:border-primary/60"
                        >
                          <div
                            className="absolute inset-0 bg-cover bg-center"
                            style={{ backgroundImage: `url('${photo.src}')` }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                          <div className="absolute inset-x-0 bottom-0 p-2.5 text-white">
                            <p className="truncate text-xs font-semibold">{photo.title}</p>
                            <p className="truncate text-xs text-white/75">{photo.subtitle}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Top Review Preview */}
                {details.reviews[0] ? (
                  <div className="rounded-lg border border-border bg-background/60 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-muted-foreground">
                        Top verified review
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab("reviews")}
                        className="inline-flex min-h-11 items-center text-xs font-medium text-primary hover:underline"
                      >
                        View {details.reviews.length} featured reviews
                      </button>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-foreground">
                      &ldquo;{details.reviews[0].comment}&rdquo;
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      — {details.reviews[0].author} · {details.reviews[0].station} · {details.reviews[0].date}
                    </p>
                  </div>
                ) : null}
              </TabsContent>

              <TabsContent value="specs" className="mt-4 space-y-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  {details.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-start gap-3 rounded-lg border border-border bg-background/60 p-3.5"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                        <Cpu size={16} strokeWidth={1.75} />
                      </span>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">
                          {spec.label}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-foreground">{spec.value}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {arenaConfig ? (
                  <div className="rounded-lg border border-border bg-background/60 p-4">
                    <p className="text-xs font-medium text-muted-foreground">
                      Station floor inventory
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {arenaConfig.stations.map((station) => (
                        <span
                          key={station.id}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs font-medium",
                            station.operational
                              ? "border-border bg-card text-foreground"
                              : "border-border/50 bg-muted/50 text-muted-foreground line-through",
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 rounded-full",
                              station.operational ? "bg-primary" : "bg-muted-foreground",
                            )}
                          />
                          {station.name}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div>
                  <p className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Gamepad2 size={14} className="text-primary" /> Pre-installed &amp; ready to play
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {supportedGames.map((game) => (
                      <div
                        key={game.id}
                        className="flex items-center gap-3 rounded-lg border border-border bg-background/60 p-2.5"
                      >
                        <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
                          <div
                            className="absolute inset-0 bg-cover bg-center"
                            style={{ backgroundImage: `url('${game.image}')` }}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-heading text-sm font-semibold">{game.title}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {game.genre} · {game.platform}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="reviews" className="mt-4 space-y-4">
                {/* Rating Summary + Breakdown */}
                <div className="grid gap-4 rounded-lg border border-border bg-background/60 p-4 sm:grid-cols-[170px_1fr] sm:items-center">
                  <div className="text-center sm:border-r sm:border-border sm:pr-4">
                    <p className="font-heading text-4xl font-semibold tabular-nums text-foreground">
                      {arena.rating}
                    </p>
                    <div className="mt-1 flex items-center justify-center gap-1 text-primary">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star key={idx} size={14} className="fill-primary text-primary" />
                      ))}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Based on {arena.reviews} sessions
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    {details.ratingBreakdown.map((row) => (
                      <div key={row.stars} className="flex items-center gap-2.5 text-xs">
                        <span className="w-8 shrink-0 font-mono font-medium tabular-nums text-muted-foreground">
                          {row.stars}★
                        </span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${row.percent}%` }}
                          />
                        </div>
                        <span className="w-9 shrink-0 text-right font-mono tabular-nums text-muted-foreground">
                          {row.percent}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Review Filters */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Showing {visibleReviews.length} featured player review{visibleReviews.length === 1 ? "" : "s"}
                  </p>
                  <button
                    type="button"
                    aria-pressed={photosOnly}
                    onClick={() => {
                      triggerCustomerFeedback("filter-select");
                      setPhotosOnly((current) => !current);
                    }}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                      photosOnly
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background/70 text-foreground hover:border-foreground/25",
                    )}
                  >
                    <Camera size={13} /> With photos only ({details.reviews.filter((r) => (r.images?.length ?? 0) > 0).length})
                  </button>
                </div>

                {/* Review Cards */}
                <div className="space-y-3">
                  {visibleReviews.map((review) => {
                    const markedHelpful = helpfulIds.includes(review.id);
                    const initials = review.author
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase();

                    return (
                      <article
                        key={review.id}
                        className="rounded-lg border border-border bg-background/60 p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted font-heading text-xs font-semibold text-foreground">
                              {initials}
                            </span>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <p className="text-sm font-semibold text-foreground">
                                  {review.author}
                                </p>
                                <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                                  <CheckCircle2 size={11} /> Verified
                                </span>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {review.station} · {review.date}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 font-mono text-xs font-medium tabular-nums">
                            <Star size={12} className="fill-primary text-primary" /> {review.rating}.0
                          </div>
                        </div>

                        <p className="mt-3 text-sm leading-6 text-foreground/90">
                          {review.comment}
                        </p>

                        {review.images && review.images.length > 0 ? (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {review.images.map((imgSrc, idx) => (
                              <button
                                key={imgSrc + idx}
                                type="button"
                                onClick={() => openLightboxForSrc(imgSrc)}
                                aria-label={`View review photo ${idx + 1} by ${review.author}`}
                                className="group relative h-20 w-28 overflow-hidden rounded-lg border border-border transition-colors hover:border-primary"
                              >
                                <div
                                  className="absolute inset-0 bg-cover bg-center"
                                  style={{ backgroundImage: `url('${imgSrc}')` }}
                                />
                                <span className="absolute right-1.5 bottom-1.5 grid size-5 place-items-center rounded bg-black/65 text-white">
                                  <Expand size={10} />
                                </span>
                              </button>
                            ))}
                          </div>
                        ) : null}

                        <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
                          <span className="font-mono text-xs text-muted-foreground">{review.handle}</span>
                          <button
                            type="button"
                            onClick={() => toggleHelpful(review.id)}
                            aria-pressed={markedHelpful}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors",
                              markedHelpful
                                ? "border-primary/40 bg-primary/10 text-primary"
                                : "border-border bg-card text-muted-foreground hover:text-foreground",
                            )}
                          >
                            <ThumbsUp size={12} /> Helpful (
                            {review.helpfulCount + (markedHelpful ? 1 : 0)})
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Sticky Footer Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card/95 px-4 py-3 backdrop-blur-md sm:px-6">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-xl font-semibold tabular-nums text-primary">
                {formatINR(arena.price)}
              </span>
              <span className="text-xs text-muted-foreground">/ hr per station</span>
            </div>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="size-1.5 rounded-full bg-[#4BB883]" />
              {arena.availability} · Instant confirmation
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              className="h-11 rounded-lg border-border px-4 text-xs font-medium sm:text-sm"
            >
              Close
            </Button>
            <Button
              type="button"
              onClick={() => {
                triggerCustomerFeedback("tap");
                handleOpenChange(false);
                onBook(arena);
              }}
              className="h-11 rounded-lg px-5 text-xs font-semibold sm:text-sm"
            >
              Book a station <ArrowRight size={15} strokeWidth={1.75} />
            </Button>
          </div>
        </div>

        {/* Full-size Photo Lightbox Overlay */}
        {activeLightbox ? (
          <div
            role="dialog"
            aria-label="Photo preview"
            className="absolute inset-0 z-30 flex flex-col justify-between bg-black/95 p-4 text-white backdrop-blur-md"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-heading text-sm font-bold">{activeLightbox.title}</p>
                <p className="truncate text-xs text-white/70">{activeLightbox.subtitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-medium">
                  {(lightboxIndex ?? 0) + 1} / {allLightboxPhotos.length}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close photo preview"
                  className="grid size-11 place-items-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="relative my-3 flex min-h-0 flex-1 items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeLightbox.src}
                alt={activeLightbox.title}
                className="max-h-full max-w-full rounded-2xl object-contain"
              />
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setLightboxIndex((current) =>
                    current === null
                      ? 0
                      : (current - 1 + allLightboxPhotos.length) % allLightboxPhotos.length,
                  )
                }
                className="absolute left-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/60 text-white hover:bg-black/85"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() =>
                  setLightboxIndex((current) =>
                    current === null ? 0 : (current + 1) % allLightboxPhotos.length,
                  )
                }
                className="absolute right-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/60 text-white hover:bg-black/85"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {allLightboxPhotos.map((item, idx) => (
                <button
                  key={item.src + idx}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className={cn(
                    "relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border transition",
                    idx === lightboxIndex
                      ? "border-primary ring-2 ring-primary/50"
                      : "border-white/20 opacity-60 hover:opacity-100",
                  )}
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url('${item.src}')` }}
                  />
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
