"use client";

import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { ArenaCard, EmptyState, PageIntro } from "@/components/nexus/nexus-ui";
import { mumbaiSegmentConfigs } from "@/lib/seo-data";
import type { Arena } from "@/lib/nexus-data";

export function CityLandingView({
  cityName,
  eyebrow,
  title,
  intro,
  matchedArenas,
  activeSegmentSlug,
  active = true,
}: {
  cityName: string;
  eyebrow: string;
  title: string;
  intro: string;
  matchedArenas: Arena[];
  activeSegmentSlug?: string;
  active?: boolean;
}) {
  const segments = Object.values(mumbaiSegmentConfigs);

  return (
    <div className="space-y-8">
      <PageIntro
        eyebrow={eyebrow}
        title={title}
        description={intro}
        action={
          <Link
            href="/bookings"
            className="nexus-btn-primary inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-lg px-5 text-[15px] font-bold transition-colors sm:w-auto"
          >
            Book a slot <ArrowRight size={16} aria-hidden="true" />
          </Link>
        }
      />

      {active ? (
        <nav aria-label="Mumbai gaming cafe categories and areas" className="flex flex-wrap gap-2">
          <Link
            href="/mumbai"
            className={
              "inline-flex min-h-11 items-center rounded-lg border px-4 text-[14px] font-medium transition-colors " +
              (!activeSegmentSlug
                ? "border-primary bg-primary/15 text-primary"
                : "border-border bg-card text-foreground hover:border-primary/45")
            }
          >
            All Mumbai cafes
          </Link>
          {segments.map((segment) => {
            const isCurrent = activeSegmentSlug === segment.slug;
            return (
              <Link
                key={segment.slug}
                href={`/${segment.citySlug}/${segment.slug}`}
                className={
                  "inline-flex min-h-11 items-center rounded-lg border px-4 text-[14px] font-medium transition-colors " +
                  (isCurrent
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-card text-foreground hover:border-primary/45")
                }
              >
                {segment.label}
              </Link>
            );
          })}
        </nav>
      ) : null}

      {matchedArenas.length ? (
        <section aria-label={`${title} list`}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {matchedArenas.map((arena) => (
              <ArenaCard key={arena.id} arena={arena} />
            ))}
          </div>
        </section>
      ) : (
        <EmptyState
          title={`Launching soon in ${cityName}`}
          description={`We are onboarding verified PC, PS5, and VR gaming cafes in ${cityName}. Explore active gaming cafes open for instant booking in Mumbai right now.`}
          action={
            <Link
              href="/mumbai"
              className="nexus-btn-secondary mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg px-5 text-[14px] font-semibold"
            >
              <MapPin size={15} className="text-primary" aria-hidden="true" /> Explore Mumbai gaming cafes
            </Link>
          }
        />
      )}

      <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[26px]">
          Compare verified gaming cafes in {cityName}
        </h2>
        <p className="mt-2 text-[15px] leading-6 text-muted-foreground lg:text-base">
          Every gaming cafe listed on mygamingslot includes verified GPU and console specs, transparent hourly pricing
          starting from ₹150/hr, live station status (Available, Held, Booked, Maintenance), clickable Google Maps
          directions, instant UPI confirmation, and free cancellation up to 2 hours before your slot.
        </p>
      </section>
    </div>
  );
}
