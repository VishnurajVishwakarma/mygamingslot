"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Cpu,
  ExternalLink,
  Gamepad2,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  ThumbsUp,
  Users,
} from "lucide-react";
import { Card } from "@nexus/ui/components/ui/card";
import { cn } from "@nexus/ui/lib/utils";
import { StationStatusPill, type StationVisualState } from "@/components/nexus/nexus-ui";
import { useNexus } from "@/components/nexus/nexus-provider";
import { getBookingArenaConfig } from "@/lib/booking-catalog";
import {
  bookingGames,
  formatINR,
  getArenaAltText,
  getArenaDeepDive,
  type Arena,
} from "@/lib/nexus-data";
import { triggerCustomerFeedback } from "@nexus/experience/lib/customer-feedback";

export function ArenaDetailView({ arena }: { arena: Arena }) {
  const { favorites, toggleFavorite, selectArena, notify } = useNexus();
  const isFavorite = favorites.includes(arena.id);
  const details = useMemo(() => getArenaDeepDive(arena), [arena]);
  const arenaConfig = useMemo(() => getBookingArenaConfig(arena.id), [arena.id]);
  const supportedGames = useMemo(
    () => bookingGames.filter((game) => arena.supportedGameIds.includes(game.id)),
    [arena.supportedGameIds],
  );

  const [selectedGalleryIndex, setSelectedGalleryIndex] = useState(0);
  const [reviewsExpanded, setReviewsExpanded] = useState(false);
  const [helpfulIds, setHelpfulIds] = useState<string[]>([]);

  const activePhoto = details.gallery[selectedGalleryIndex] ?? details.gallery[0];
  const visibleReviews = reviewsExpanded ? details.reviews : details.reviews.slice(0, 3);

  const stationInventory = useMemo(() => {
    if (!arenaConfig) return [];
    return arenaConfig.stations.map((station) => {
      let visualState: StationVisualState = "available";
      let statusLabel = "Available";
      if (!station.operational) {
        visualState = "maintenance";
        statusLabel = "Maintenance";
      } else if (station.blocks.some((b) => b.kind === "maintenance")) {
        visualState = "maintenance";
        statusLabel = "Maintenance";
      } else if (station.blocks.some((b) => b.kind === "hold")) {
        visualState = "held";
        statusLabel = "Held";
      } else if (station.blocks.some((b) => b.kind === "booking" || b.kind === "session")) {
        visualState = "booked";
        statusLabel = "Booked";
      }
      return { station, visualState, statusLabel };
    });
  }, [arenaConfig]);

  async function shareArena() {
    const shareUrl = `${window.location.origin}/arenas/${arena.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${arena.name} — Gaming Cafe in ${arena.neighborhood}`,
          text: `${arena.name} from ${formatINR(arena.price)}/hr on mygamingslot`,
          url: shareUrl,
        });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        notify("Gaming cafe link copied to clipboard.");
      }
    } catch {
      /* User dismissed share sheet */
    }
  }

  return (
    <div className="space-y-8 pb-28 lg:pb-16">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground lg:text-sm">
        <Link href="/" className="inline-flex min-h-11 items-center rounded-md px-1.5 hover:text-foreground">
          Home
        </Link>
        <ChevronRight size={14} aria-hidden="true" />
        <Link
          href={`/${arena.city.toLowerCase()}`}
          className="inline-flex min-h-11 items-center rounded-md px-1.5 hover:text-foreground"
        >
          {arena.city} gaming cafes
        </Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span className="font-medium text-foreground">{arena.name}</span>
      </nav>

      {/* Hero Photo & Gallery */}
      <section aria-label={`${arena.name} photos`} className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="relative aspect-[16/9] w-full bg-muted sm:aspect-[2.15/1]">
          <Image
            src={activePhoto.src}
            alt={selectedGalleryIndex === 0 ? getArenaAltText(arena) : `${arena.name} — ${activePhoto.caption}`}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 1360px"
            className="object-cover object-center"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30" />

          <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-white/15 bg-black/65 px-3 py-1 text-[13px] font-medium text-white backdrop-blur-sm">
                {arena.category}
              </span>
              <span className="rounded-md border border-white/15 bg-black/65 px-3 py-1 font-mono text-[13px] tabular-nums text-white backdrop-blur-sm">
                {arena.bookedToday} players booked today
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                toggleFavorite(arena.id);
                triggerCustomerFeedback(isFavorite ? "favorite-remove" : "favorite-add");
              }}
              aria-label={isFavorite ? `Remove ${arena.name} from favourites` : `Save ${arena.name} to favourites`}
              aria-pressed={isFavorite}
              className={cn(
                "grid size-11 place-items-center rounded-lg border border-white/15 backdrop-blur-md transition-colors",
                isFavorite ? "bg-primary text-primary-foreground" : "bg-black/65 text-white hover:bg-black/85",
              )}
            >
              <Heart size={18} fill={isFavorite ? "currentColor" : "none"} aria-hidden="true" />
            </button>
          </div>

          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-4 text-white sm:p-6">
            <div className="min-w-0">
              <p className="text-[13px] text-white/80 lg:text-sm">{activePhoto.caption}</p>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-black/70 px-3 py-2 text-[13px] font-medium tabular-nums backdrop-blur-sm lg:text-sm">
              <Star size={14} className="fill-primary text-primary" aria-hidden="true" />
              <span>{arena.rating.toFixed(1)}</span>
              <span className="text-white/80">({details.reviews.length} verified reviews)</span>
            </div>
          </div>
        </div>

        <div className="flex gap-2.5 overflow-x-auto overscroll-x-contain border-t border-border bg-background/50 p-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-5">
          {details.gallery.map((photo, index) => {
            const selected = index === selectedGalleryIndex;
            return (
              <button
                key={photo.tag}
                type="button"
                onClick={() => setSelectedGalleryIndex(index)}
                aria-pressed={selected}
                className={cn(
                  "relative h-14 w-28 shrink-0 overflow-hidden rounded-lg border transition-colors",
                  selected ? "border-primary ring-2 ring-primary/35" : "border-border opacity-80 hover:opacity-100",
                )}
              >
                <Image src={photo.src} alt={`${arena.name} ${photo.tag}`} fill sizes="120px" className="object-cover" />
                <span className="absolute inset-x-0 bottom-0 bg-black/75 px-2 py-0.5 text-left text-[13px] font-medium text-white">
                  {photo.tag}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Venue Header & Key Info */}
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.85fr)] lg:items-start">
        <div className="space-y-6">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2.5">
              <StationStatusPill state="available" label={arena.availability} />
              <span className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground lg:text-sm">
                <Clock3 size={15} className="text-primary" aria-hidden="true" /> {details.hours}
              </span>
            </div>
            <h1 className="font-heading text-[30px] font-semibold leading-[1.12] tracking-[-0.02em] text-foreground lg:text-[48px] lg:leading-[1.06]">
              {arena.name}
            </h1>
            <p className="mt-2.5 text-[15px] leading-6 text-muted-foreground lg:text-base">{details.tagline}</p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <a
                href={arena.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nexus-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-medium lg:text-sm"
              >
                <MapPin size={15} className="text-primary" aria-hidden="true" />
                <span>{details.address}</span>
                <span className="font-mono text-primary">({arena.distance})</span>
                <ExternalLink size={14} className="text-muted-foreground" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <a
                href={`tel:${arena.phone}`}
                className="nexus-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-[13px] font-medium lg:text-sm"
              >
                <Phone size={15} aria-hidden="true" /> Call cafe
              </a>
              <a
                href={`https://wa.me/${arena.phone.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="nexus-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-[13px] font-medium lg:text-sm"
              >
                <MessageCircle size={15} aria-hidden="true" /> WhatsApp
              </a>
              <button
                type="button"
                onClick={shareArena}
                className="nexus-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-[13px] font-medium lg:text-sm"
              >
                <Share2 size={15} aria-hidden="true" /> Share
              </button>
            </div>
          </div>

          {/* Amenities */}
          <div>
            <h2 className="mb-3 font-heading text-[20px] font-semibold lg:text-[26px]">Amenities &amp; floor features</h2>
            <div className="flex flex-wrap gap-2">
              {details.amenities.map((amenity) => (
                <span
                  key={amenity}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-[13px] font-medium text-foreground lg:text-sm"
                >
                  <Sparkles size={14} className="text-primary" aria-hidden="true" /> {amenity}
                </span>
              ))}
            </div>
          </div>

          {/* Hardware Specs */}
          <div>
            <h2 className="mb-3 font-heading text-[20px] font-semibold lg:text-[26px]">Hardware specifications</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {details.specs.map((spec) => (
                <Card key={spec.label} className="flex flex-row items-start gap-3 rounded-xl border-border bg-card p-4 ring-0">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-primary">
                    <Cpu size={17} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-muted-foreground lg:text-sm">{spec.label}</p>
                    <p className="mt-1 text-[15px] font-semibold text-foreground">{spec.value}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Live Station Inventory */}
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-[20px] font-semibold lg:text-[26px]">Live station inventory</h2>
              <div className="flex flex-wrap gap-2">
                <StationStatusPill state="available" label="Available" />
                <StationStatusPill state="held" label="Held" />
                <StationStatusPill state="booked" label="Booked" />
                <StationStatusPill state="maintenance" label="Maintenance" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
              {stationInventory.map(({ station, visualState, statusLabel }) => (
                <div
                  key={station.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3.5"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-[14px] font-semibold text-foreground">{station.name}</p>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">{station.type}</p>
                  </div>
                  <StationStatusPill state={visualState} label={statusLabel} />
                </div>
              ))}
            </div>
          </div>

          {/* Pre-installed Games */}
          <div>
            <h2 className="mb-3 font-heading text-[20px] font-semibold lg:text-[26px]">Pre-installed games</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {supportedGames.map((game) => (
                <Link
                  key={game.id}
                  href={`/bookings?arena=${encodeURIComponent(arena.id)}&game=${encodeURIComponent(game.id)}`}
                  className="group flex items-center gap-3.5 rounded-xl border border-border bg-card p-3 transition-colors hover:border-primary/50"
                >
                  <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image src={game.image} alt={`${game.title} on ${game.platform}`} fill sizes="96px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-heading text-[16px] font-semibold text-foreground group-hover:text-primary">
                      {game.title}
                    </p>
                    <p className="mt-0.5 text-[13px] text-muted-foreground lg:text-sm">
                      {game.genre} · {game.platform}
                    </p>
                  </div>
                  <Gamepad2 size={16} className="shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Pricing Tiers + Trust */}
        <aside aria-label="Hourly pricing and booking summary" className="space-y-4 lg:sticky lg:top-24">
          <Card className="rounded-2xl border-border bg-card p-5 ring-0">
            <h2 className="font-heading text-[20px] font-semibold">Hourly pricing tiers</h2>
            <p className="mt-1 text-[13px] text-muted-foreground lg:text-sm">Transparent per-station rates · No hidden fees</p>

            <div className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-3.5 py-3">
                <div>
                  <p className="text-[14px] font-semibold text-foreground">Off-peak (12 PM – 4 PM)</p>
                  <p className="text-[13px] text-muted-foreground">Mon–Thu afternoon sessions</p>
                </div>
                <span className="font-mono text-[16px] font-semibold tabular-nums text-foreground">
                  {formatINR(arena.offPeakPrice)}/hr
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-primary/40 bg-primary/10 px-3.5 py-3">
                <div>
                  <p className="text-[14px] font-semibold text-foreground">Standard evening</p>
                  <p className="text-[13px] text-muted-foreground">4 PM – 9 PM daily</p>
                </div>
                <span className="font-mono text-[16px] font-semibold tabular-nums text-primary">
                  {formatINR(arena.price)}/hr
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-3.5 py-3">
                <div>
                  <p className="text-[14px] font-semibold text-foreground">Peak &amp; weekend prime</p>
                  <p className="text-[13px] text-muted-foreground">Fri–Sun 7 PM – 12 AM</p>
                </div>
                <span className="font-mono text-[16px] font-semibold tabular-nums text-foreground">
                  {formatINR(arena.peakPrice)}/hr
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-3.5 py-3">
                <div className="flex items-center gap-2">
                  <Users size={15} className="text-primary" aria-hidden="true" />
                  <div>
                    <p className="text-[14px] font-semibold text-foreground">Squad &amp; Plus savings</p>
                    <p className="text-[13px] text-muted-foreground">Up to 4 adjacent stations</p>
                  </div>
                </div>
                <span className="font-mono text-[14px] font-semibold tabular-nums text-[#34D399]">
                  −{arena.squadDiscountPercent}%
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-border pt-4 text-[13px] text-muted-foreground lg:text-sm">
              <p className="flex items-center gap-2 text-foreground">
                <ShieldCheck size={15} className="shrink-0 text-primary" aria-hidden="true" />
                Instant UPI via Zoho Payments · 0% platform commission
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-6">
                <Link href="/refund-policy" className="inline-flex min-h-11 items-center text-primary underline underline-offset-4 hover:text-primary/80">
                  Free cancellation up to 2h before
                </Link>
                <span aria-hidden="true">·</span>
                <Link href="/terms#venue-rules" className="inline-flex min-h-11 items-center text-muted-foreground underline underline-offset-4 hover:text-foreground">
                  Venue rules &amp; age policy
                </Link>
              </div>
            </div>
          </Card>
        </aside>
      </section>

      {/* Verified Player Reviews */}
      <section aria-labelledby="venue-reviews-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="venue-reviews-heading" className="font-heading text-[20px] font-semibold lg:text-[26px]">
              Verified player reviews ({details.reviews.length})
            </h2>
            <p className="mt-1 text-[14px] text-muted-foreground">
              Showing {visibleReviews.length} of {details.reviews.length} verified reviews · Average {arena.rating.toFixed(1)}★
            </p>
          </div>
          {details.reviews.length > 3 ? (
            <button
              type="button"
              onClick={() => setReviewsExpanded((current) => !current)}
              className="nexus-btn-secondary min-h-11 rounded-lg px-4 text-[13px] font-medium lg:text-sm"
            >
              {reviewsExpanded ? "Show fewer reviews" : `Show all ${details.reviews.length} reviews`}
            </button>
          ) : null}
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleReviews.map((review) => {
            const markedHelpful = helpfulIds.includes(review.id);
            return (
              <Card key={review.id} className="flex flex-col justify-between rounded-xl border-border bg-card p-4 ring-0 sm:p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="text-[15px] font-semibold text-foreground">{review.author}</p>
                        <span className="inline-flex items-center gap-1 rounded-md bg-primary/12 px-2 py-0.5 text-[13px] font-medium text-primary">
                          <CheckCircle2 size={12} aria-hidden="true" /> Verified
                        </span>
                      </div>
                      <p className="mt-0.5 text-[13px] text-muted-foreground">
                        {review.station} · {review.date}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 font-mono text-[13px] font-semibold tabular-nums">
                      <Star size={12} className="fill-primary text-primary" aria-hidden="true" /> {review.rating}.0
                    </span>
                  </div>
                  <p className="mt-3 text-[15px] leading-6 text-foreground/90">{review.comment}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                  <span className="font-mono text-[13px] text-muted-foreground">{review.handle}</span>
                  <button
                    type="button"
                    aria-pressed={markedHelpful}
                    onClick={() => {
                      triggerCustomerFeedback("tap");
                      setHelpfulIds((prev) =>
                        prev.includes(review.id) ? prev.filter((id) => id !== review.id) : [...prev, review.id],
                      );
                    }}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium tabular-nums transition-colors",
                      markedHelpful
                        ? "border-primary/45 bg-primary/12 text-primary"
                        : "border-border bg-background text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <ThumbsUp size={13} aria-hidden="true" /> Helpful ({review.helpfulCount + (markedHelpful ? 1 : 0)})
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Venue FAQs */}
      <section aria-labelledby="venue-faq-heading" className="space-y-4">
        <h2 id="venue-faq-heading" className="font-heading text-[20px] font-semibold lg:text-[26px]">
          Frequently asked questions
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {details.faqs.map((faq) => (
            <Card key={faq.question} className="rounded-xl border-border bg-card p-4 ring-0 sm:p-5">
              <h3 className="font-heading text-[16px] font-semibold text-foreground">{faq.question}</h3>
              <p className="mt-2 text-[15px] leading-6 text-muted-foreground">{faq.answer}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Sticky Bottom Book a Slot Bar (above mobile bottom nav) */}
      <div className="sticky bottom-[84px] z-30 lg:bottom-4">
        <div className="flex flex-col gap-3 rounded-xl border border-primary/40 bg-card/95 p-3.5 shadow-2xl backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="min-w-0">
            <p className="truncate font-heading text-[16px] font-semibold text-foreground">{arena.name}</p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px] text-muted-foreground lg:text-sm">
              <span className="font-mono font-semibold text-primary">From {formatINR(arena.price)}/hr</span>
              <span>·</span>
              <span>{arena.availability}</span>
              <span>·</span>
              <Link href="/refund-policy" className="text-primary underline underline-offset-4 hover:text-primary/80">
                Free cancellation up to 2h before
              </Link>
            </p>
          </div>
          <Link
            href={`/bookings?arena=${encodeURIComponent(arena.id)}`}
            onClick={() => {
              triggerCustomerFeedback("tap");
              selectArena(arena.id);
            }}
            className="nexus-btn-primary inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-lg px-6 text-[15px] font-bold transition-colors sm:w-auto sm:min-w-48"
          >
            Book a slot <ArrowRight size={17} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
