"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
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
import { Card } from "@nexus/ui/components/ui/card";
import { cn } from "@nexus/ui/lib/utils";
import { arenas, getArenaAltText, type Arena, type ArenaCategory, formatINR } from "@/lib/nexus-data";
import { useNexus } from "@/components/nexus/nexus-provider";
import { triggerCustomerFeedback } from "@nexus/experience/lib/customer-feedback";
import { customerMotionPresets, motionDuration } from "@nexus/experience/lib/customer-motion";
import { useExperienceStore } from "@nexus/experience/lib/experience-store";

export type StationVisualState = "available" | "held" | "booked" | "maintenance";

export function StationStatusPill({
  state,
  label,
  className,
}: {
  state: StationVisualState;
  label: string;
  className?: string;
}) {
  const styles: Record<StationVisualState, { pill: string; dot: string }> = {
    available: {
      pill: "bg-[#34D399]/12 text-[#34D399] border-[#34D399]/25",
      dot: "bg-[#34D399]",
    },
    held: {
      pill: "bg-[#FBBF24]/12 text-[#FBBF24] border-[#FBBF24]/25",
      dot: "bg-[#FBBF24]",
    },
    booked: {
      pill: "bg-[#F87171]/12 text-[#F87171] border-[#F87171]/25",
      dot: "bg-[#F87171]",
    },
    maintenance: {
      pill: "bg-[#94A3B8]/12 text-[#94A3B8] border-[#94A3B8]/25",
      dot: "bg-[#94A3B8]",
    },
  };
  const current = styles[state];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[13px] font-medium leading-none lg:text-sm",
        current.pill,
        className,
      )}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", current.dot)} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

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
        <p className="mb-1.5 text-[13px] font-medium text-primary lg:text-sm">{eyebrow}</p>
        <h1 className="font-heading text-[30px] font-semibold leading-[1.12] tracking-[-0.02em] text-foreground lg:text-[48px] lg:leading-[1.06]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-[15px] leading-6 text-muted-foreground lg:text-base">{description}</p>
        ) : null}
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
        <h2 className="font-heading text-[20px] font-semibold leading-[1.25] tracking-[-0.015em] lg:text-[26px]">
          {title}
        </h2>
        {detail ? <p className="mt-1 text-[14px] text-muted-foreground lg:text-[15px]">{detail}</p> : null}
      </div>
      {href ? (
        <Link
          href={href}
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1 rounded-lg px-2.5 text-[14px] font-medium text-primary transition-colors hover:bg-primary/10"
        >
          See all <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      ) : onClick ? (
        <button
          type="button"
          onClick={onClick}
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1 rounded-lg px-3 text-[14px] font-medium text-primary transition-colors hover:bg-primary/10"
        >
          See all <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export function ArenaImage({
  src,
  alt,
  className = "",
  overlay = false,
  priority = false,
  sizes = "(max-width: 640px) 92vw, (max-width: 1024px) 48vw, 33vw",
}: {
  src: string;
  alt: string;
  className?: string;
  overlay?: boolean;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
      />
      <div
        className={
          overlay
            ? "pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/15"
            : "pointer-events-none absolute inset-0 bg-black/5"
        }
      />
    </div>
  );
}

export function CategoryIcon({ name, size = 16 }: { name: ArenaCategory; size?: number }) {
  if (name === "PC Gaming") return <Monitor size={size} strokeWidth={1.75} aria-hidden="true" />;
  if (name === "PS5") return <Gamepad2 size={size} strokeWidth={1.75} aria-hidden="true" />;
  if (name === "VR") return <Headset size={size} strokeWidth={1.75} aria-hidden="true" />;
  return <Trophy size={size} strokeWidth={1.75} aria-hidden="true" />;
}

export function CategoryTile({
  name,
  description,
  onClick,
  href,
}: {
  name: ArenaCategory;
  description?: string;
  onClick?: () => void;
  href?: string;
}) {
  const motionIntensity = useExperienceStore((state) => state.animationIntensity);
  const content = (
    <>
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:text-primary">
        <CategoryIcon name={name} size={17} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[14px] font-semibold text-foreground lg:text-[15px]">{name}</span>
        {description ? (
          <span className="hidden truncate text-[13px] text-muted-foreground sm:block">{description}</span>
        ) : null}
      </span>
    </>
  );

  const classes =
    "group flex min-h-14 items-center gap-3 rounded-xl border border-border bg-card px-3.5 py-2 text-left transition-colors duration-150 hover:border-primary/45 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  if (href) {
    return (
      <Link href={href} onClick={() => triggerCustomerFeedback("select")} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <motion.button
      type="button"
      whileTap={motionIntensity === "off" ? undefined : customerMotionPresets.press}
      onClick={() => {
        onClick?.();
        triggerCustomerFeedback("select");
      }}
      className={classes}
    >
      {content}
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
  onBook?: (arena: Arena) => void;
}) {
  const { favorites, toggleFavorite, selectArena } = useNexus();
  const motionIntensity = useExperienceStore((state) => state.animationIntensity);
  const isFavorite = favorites.includes(arena.id);
  const arenaHref = `/arenas/${arena.slug}`;

  return (
    <Card className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card py-0 ring-0 transition-colors duration-150 hover:border-foreground/25">
      <div className="relative">
        <Link
          href={arenaHref}
          aria-label={`View ${arena.name} details, specs and slot availability`}
          className="block w-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
        >
          <ArenaImage
            src={arena.image}
            alt={getArenaAltText(arena)}
            overlay
            className={compact ? "aspect-[1.6] w-full" : "aspect-[1.56] w-full"}
          />
        </Link>
        <span className="pointer-events-none absolute left-3 top-3 rounded-md border border-white/15 bg-black/65 px-2.5 py-1 text-[13px] font-medium text-white backdrop-blur-sm">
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
          aria-label={isFavorite ? `Remove ${arena.name} from favourites` : `Save ${arena.name} to favourites`}
          aria-pressed={isFavorite}
          className={cn(
            "absolute right-3 top-3 grid size-11 place-items-center rounded-lg border border-white/15 backdrop-blur-sm transition-colors",
            isFavorite ? "bg-primary text-primary-foreground" : "bg-black/65 text-white hover:bg-black/85",
          )}
        >
          <Heart size={18} strokeWidth={1.75} fill={isFavorite ? "currentColor" : "none"} aria-hidden="true" />
        </motion.button>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
          <a
            href={arena.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
            aria-label={`Get Google Maps directions to ${arena.name} (${arena.distance})`}
            className="pointer-events-auto inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-black/75 px-3 py-1.5 text-[13px] font-medium text-white backdrop-blur-sm transition-colors hover:text-primary"
          >
            <MapPin size={14} strokeWidth={1.75} className="text-primary" aria-hidden="true" />
            <span>{arena.distance} · Directions</span>
          </a>
          <div className="flex min-h-11 items-center gap-1.5 rounded-lg bg-black/75 px-3 py-1.5 text-[13px] font-medium tabular-nums text-white backdrop-blur-sm">
            <Star size={14} className="fill-primary text-primary" aria-hidden="true" />
            <span>{arena.rating.toFixed(1)}</span>
            <span className="text-white/80">({arena.reviews})</span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-heading text-[16px] font-semibold leading-snug lg:text-[18px]">
              <Link href={arenaHref} className="inline-flex min-h-11 max-w-full items-center transition-colors hover:text-primary">
                <span className="truncate">{arena.name}</span>
              </Link>
            </h3>
            <p className="mt-1 truncate text-[14px] text-muted-foreground">{arena.neighborhood}</p>
            <p className="mt-1.5 font-mono text-[13px] text-text-muted">
              {arena.platforms.join(" · ")} · {arena.bookedToday} booked today
            </p>
          </div>
          <div className="shrink-0 text-right tabular-nums">
            <span className="block text-[13px] text-muted-foreground">From</span>
            <span className="font-mono text-[16px] font-semibold text-primary lg:text-[18px]">
              {formatINR(arena.price)}
            </span>
            <span className="ml-0.5 text-[13px] text-muted-foreground">/hr</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3.5">
          <StationStatusPill state="available" label={arena.availability} />
          <Link
            href={`/bookings?arena=${encodeURIComponent(arena.id)}`}
            onClick={() => {
              triggerCustomerFeedback("tap");
              selectArena(arena.id);
              onBook?.(arena);
            }}
            className="nexus-btn-secondary inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 text-[13px] font-semibold transition-colors lg:text-sm"
          >
            Book now <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Card>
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
    <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 px-5 py-8 text-center">
      <span className="mb-3 grid size-10 place-items-center rounded-lg bg-muted text-muted-foreground">
        <Heart size={18} strokeWidth={1.75} aria-hidden="true" />
      </span>
      <h3 className="font-heading text-[16px] font-semibold lg:text-[18px]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-[15px] leading-6 text-muted-foreground">{description}</p>
      {action}
    </div>
  );
}

export { arenas, formatINR };
