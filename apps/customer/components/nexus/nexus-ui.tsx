"use client";

import { useState } from "react";
import { motion } from "motion/react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  Gamepad2,
  Headset,
  Heart,
  MapPin,
  Monitor,
  Star,
  Trophy,
} from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Card } from "@nexus/ui/components/ui/card";
import { cn } from "@nexus/ui/lib/utils";
import { ArenaDetailDialog } from "@/components/nexus/arena-detail-dialog";
import { arenas, type Arena, type ArenaCategory, formatINR } from "@/lib/nexus-data";
import { useNexus } from "@/components/nexus/nexus-provider";
import { triggerCustomerFeedback } from "@nexus/experience/lib/customer-feedback";
import { customerMotionPresets, motionDuration } from "@nexus/experience/lib/customer-motion";
import { useExperienceStore } from "@nexus/experience/lib/experience-store";

export function PageIntro({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  const motionIntensity = useExperienceStore((state) => state.animationIntensity);
  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: motionDuration(0.22, motionIntensity), ease: [0.22, 1, 0.36, 1] }}
      className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between"
    >
      <div>
        <p className="mb-1.5 text-xs font-medium text-primary">{eyebrow}</p>
        <h1 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl">{title}</h1>
        {description ? <p className="mt-1.5 max-w-xl text-sm leading-6 text-muted-foreground">{description}</p> : null}
      </div>
      {action}
    </motion.div>
  );
}

export function SectionHeading({
  title,
  detail,
  href,
  onClick,
}: {
  title: string;
  detail?: string;
  href?: string;
  onClick?: () => void;
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-heading text-lg font-semibold tracking-[-0.015em] sm:text-xl">{title}</h2>
        {detail ? <p className="mt-1 text-sm text-muted-foreground">{detail}</p> : null}
      </div>
      {href ? (
        <Link href={href} className="inline-flex min-h-11 shrink-0 items-center gap-1 px-2 text-sm font-medium text-primary transition-colors hover:text-primary/80">
          See all <ChevronRight size={16} strokeWidth={1.75} />
        </Link>
      ) : onClick ? (
        <Button variant="ghost" onClick={onClick} className="h-11 rounded-lg px-3 text-sm font-medium text-primary hover:bg-primary/10 hover:text-primary">
          See all <ChevronRight size={16} strokeWidth={1.75} />
        </Button>
      ) : null}
    </div>
  );
}

export function ArenaImage({
  src,
  alt,
  className = "",
  overlay = false,
}: {
  src: string;
  alt: string;
  className?: string;
  overlay?: boolean;
}) {
  const decorative = alt.trim().length === 0;
  return (
    <div
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : alt}
      aria-hidden={decorative ? true : undefined}
      className={cn("relative overflow-hidden bg-muted", className)}
    >
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('" + src + "')" }}
      />
      <div className={overlay ? "absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" : "absolute inset-0 bg-black/5"} />
    </div>
  );
}

export function CategoryIcon({ name, size = 16 }: { name: ArenaCategory; size?: number }) {
  if (name === "PC Gaming") return <Monitor size={size} strokeWidth={1.75} />;
  if (name === "PS5") return <Gamepad2 size={size} strokeWidth={1.75} />;
  if (name === "VR") return <Headset size={size} strokeWidth={1.75} />;
  return <Trophy size={size} strokeWidth={1.75} />;
}

export function CategoryTile({
  name,
  description,
  onClick,
}: {
  name: ArenaCategory;
  description?: string;
  onClick: () => void;
}) {
  const motionIntensity = useExperienceStore((state) => state.animationIntensity);
  return (
    <motion.button
      type="button"
      whileTap={motionIntensity === "off" ? undefined : customerMotionPresets.press}
      onClick={() => { onClick(); triggerCustomerFeedback("select"); }}
      className="group flex h-14 items-center gap-3 rounded-xl border border-border bg-card px-3.5 text-left transition-colors duration-150 hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:text-primary">
        <CategoryIcon name={name} size={16} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium text-foreground">{name}</span>
        {description ? <span className="hidden truncate text-xs text-muted-foreground sm:block">{description}</span> : null}
      </span>
    </motion.button>
  );
}

export function ArenaCard({
  arena,
  compact = false,
  onBook,
}: {
  arena: Arena;
  compact?: boolean;
  onBook: (arena: Arena) => void;
}) {
  const { favorites, toggleFavorite } = useNexus();
  const motionIntensity = useExperienceStore((state) => state.animationIntensity);
  const isFavorite = favorites.includes(arena.id);
  const [detailsOpen, setDetailsOpen] = useState(false);

  function openDetails() {
    triggerCustomerFeedback("select");
    setDetailsOpen(true);
  }

  return (
    <>
      <Card
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("button, a")) return;
          openDetails();
        }}
        className="group relative cursor-pointer rounded-xl border border-border bg-card py-0 ring-0 transition-colors duration-150 hover:border-foreground/25"
      >
        <div className="relative">
          <button
            type="button"
            onClick={openDetails}
            aria-label={"Explore " + arena.name + " photos, specs and reviews"}
            className="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
          >
            <ArenaImage src={arena.image} alt={arena.name + " gaming arena"} overlay className={compact ? "aspect-[1.6]" : "aspect-[1.56]"} />
          </button>
          <span className="pointer-events-none absolute left-3 top-3 rounded-md border border-white/15 bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
            {arena.category}
          </span>
          <motion.button
            type="button"
            whileTap={motionIntensity === "off" ? undefined : customerMotionPresets.favorite}
            onClick={(event) => {
              event.stopPropagation();
              toggleFavorite(arena.id);
              triggerCustomerFeedback(isFavorite ? "favorite-remove" : "favorite-add");
            }}
            aria-label={isFavorite ? "Remove " + arena.name + " from favourites" : "Save " + arena.name + " to favourites"}
            aria-pressed={isFavorite}
            className={"absolute right-3 top-3 grid size-11 place-items-center rounded-lg border border-white/15 backdrop-blur-sm transition-colors " + (isFavorite ? "bg-primary text-primary-foreground" : "bg-black/60 text-white hover:bg-black/80")}
          >
            <Heart size={17} strokeWidth={1.75} fill={isFavorite ? "currentColor" : "none"} />
          </motion.button>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
            <a
              href={arena.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
              className="pointer-events-auto inline-flex min-h-9 items-center gap-1.5 rounded-md bg-black/70 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:text-primary"
            >
              <MapPin size={13} strokeWidth={1.75} className="text-primary" aria-hidden="true" />
              <span>{arena.distance} · Map</span>
            </a>
            <div className="flex items-center gap-1 rounded-md bg-black/65 px-2.5 py-1.5 text-xs font-medium tabular-nums text-white backdrop-blur-sm">
              <Star size={13} className="fill-primary text-primary" aria-hidden="true" /> {arena.rating}
              <span className="text-white/75">({arena.reviews})</span>
            </div>
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate font-heading text-base font-semibold transition-colors group-hover:text-primary">{arena.name}</h3>
              <p className="mt-1 truncate text-sm text-muted-foreground">
                {arena.neighborhood}
              </p>
              <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                {arena.platforms.join(" · ")} · {arena.supportedGameIds.length} featured titles
              </p>
            </div>
            <div className="shrink-0 text-right tabular-nums">
              <span className="font-heading text-lg font-semibold text-primary">{formatINR(arena.price)}</span>
              <span className="ml-1 text-xs text-muted-foreground">/ hr</span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
            <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-[#4BB883]" /> {arena.availability}
            </span>
            <Button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                triggerCustomerFeedback("tap");
                onBook(arena);
              }}
              className="h-11 rounded-lg px-4 text-xs font-semibold sm:text-sm"
            >
              Book now <ArrowRight size={15} strokeWidth={1.75} />
            </Button>
          </div>
        </div>
      </Card>
      <ArenaDetailDialog
        arena={arena}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        onBook={onBook}
      />
    </>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 px-5 text-center">
      <span className="mb-3 grid size-10 place-items-center rounded-lg bg-muted text-muted-foreground"><Heart size={18} strokeWidth={1.75} /></span>
      <h3 className="font-heading text-base font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>
      {action}
    </div>
  );
}

export { arenas, formatINR };
