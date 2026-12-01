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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: motionDuration(0.3, motionIntensity), ease: "easeOut" }}
      className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between"
    >
      <div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{title}</h1>
        {description ? <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">{description}</p> : null}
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
        <h2 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
        {detail ? <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{detail}</p> : null}
      </div>
      {href ? (
        <Link href={href} className="flex h-10 shrink-0 items-center gap-1 text-sm font-semibold text-primary transition hover:text-primary/80">
          See all <ChevronRight size={16} />
        </Link>
      ) : onClick ? (
        <Button variant="ghost" onClick={onClick} className="h-10 rounded-xl px-3 text-sm font-semibold text-primary hover:bg-primary/10 hover:text-primary">
          See all <ChevronRight size={16} />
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
  return (
    <div
      role="img"
      aria-label={alt}
      className={cn("relative overflow-hidden bg-[#20202a]", className)}
    >
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-[1.035]"
        style={{ backgroundImage: "url('" + src + "')" }}
      />
      <div className={overlay ? "absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/15" : "absolute inset-0 bg-black/5"} />
    </div>
  );
}

export function CategoryIcon({ name, size = 20 }: { name: ArenaCategory; size?: number }) {
  if (name === "PC Gaming") return <Monitor size={size} strokeWidth={1.8} />;
  if (name === "PS5") return <Gamepad2 size={size} strokeWidth={1.8} />;
  if (name === "VR") return <Headset size={size} strokeWidth={1.8} />;
  return <Trophy size={size} strokeWidth={1.8} />;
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
      className="nexus-motion-reducible group flex min-h-[58px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-transparent bg-card px-1.5 py-1 text-center transition active:scale-[.98] hover:border-primary/35 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-[92px] sm:gap-2.5 sm:py-3"
      aria-label={"Explore " + name + " arenas"}
    >
      <span className="grid size-7 place-items-center rounded-lg bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground sm:size-9 sm:rounded-xl">
        <CategoryIcon name={name} size={16} />
      </span>
      <span className="text-[10px] font-semibold leading-3 text-foreground sm:text-sm sm:leading-normal">{description || name}</span>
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
        onPointerEnter={(event) => { if (event.pointerType === "mouse") triggerCustomerFeedback("hover"); }}
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
          const rect = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
          event.currentTarget.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
        }}
        onPointerLeave={(event) => {
          event.currentTarget.style.removeProperty("--pointer-x");
          event.currentTarget.style.removeProperty("--pointer-y");
        }}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("button, a")) return;
          openDetails();
        }}
        className="nexus-motion-reducible nexus-cursor-glow group relative cursor-pointer rounded-[20px] border border-border/70 bg-card py-0 ring-0 transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_18px_50px_-28px_rgba(189,121,85,0.24)]"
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
          <span className="pointer-events-none absolute left-3 top-3 rounded-full border border-white/10 bg-black/45 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md sm:text-xs">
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
            className={"absolute right-3 top-3 grid size-10 place-items-center rounded-full border border-white/10 backdrop-blur-md transition " + (isFavorite ? "bg-primary text-primary-foreground" : "bg-black/45 text-white hover:bg-black/70")}
          >
            <Heart size={17} fill={isFavorite ? "currentColor" : "none"} />
          </motion.button>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 sm:p-4">
            <div className="flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-md">
              <MapPin size={13} className="text-primary" /> {arena.distance}
            </div>
            <div className="flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
              <Star size={13} className="fill-primary text-primary" /> {arena.rating}
              <span className="text-[10px] font-normal text-white/75">({arena.reviews})</span>
            </div>
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate font-heading text-lg font-semibold group-hover:text-primary transition-colors">{arena.name}</h3>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
                <MapPin size={13} /> {arena.neighborhood}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <span className="font-heading text-lg font-bold text-primary">{formatINR(arena.price)}</span>
              <span className="ml-1 text-[11px] text-muted-foreground">/ hr</span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/70 pt-3">
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-primary shadow-[0_0_10px_#b8ff32]" /> {arena.availability}
            </span>
            <Button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                triggerCustomerFeedback("tap");
                onBook(arena);
              }}
              className="h-9 rounded-xl px-3.5 text-xs font-bold sm:text-sm"
            >
              Book now <ArrowRight size={15} />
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
    <div className="flex min-h-48 flex-col items-center justify-center rounded-[20px] border border-dashed border-border bg-card/50 px-5 text-center">
      <span className="mb-3 grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary"><Heart size={20} /></span>
      <h3 className="font-heading text-lg font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>
      {action}
    </div>
  );
}

export { arenas, formatINR };
