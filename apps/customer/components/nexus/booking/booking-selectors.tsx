"use client";

import { motion, useReducedMotion } from "motion/react";
import { Check, CircleDot, Gamepad2, MapPin, Monitor, Star, Waves } from "lucide-react";
import { Card } from "@nexus/ui/components/ui/card";
import { ArenaImage, StationStatusPill } from "@/components/nexus/nexus-ui";
import type { Arena, GamingGame } from "@/lib/nexus-data";
import type { ArenaAvailabilitySettings, BookableStation, StationAvailabilityState } from "@/lib/booking-availability";
import { formatDuration } from "@/lib/booking-availability";
import { formatINR } from "@/lib/nexus-data";

function SectionHeading({
  number,
  title,
  detail,
  action,
}: {
  number: string;
  title: string;
  detail: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary font-mono text-[13px] font-semibold tabular-nums text-primary-foreground">
          {number}
        </span>
        <div className="min-w-0">
          <h2 className="font-heading text-[16px] font-semibold lg:text-[18px]">{title}</h2>
          <p className="text-[13px] text-muted-foreground lg:text-sm">{detail}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

export function GameSelector({
  games,
  selectedGameId,
  onSelect,
}: {
  games: GamingGame[];
  selectedGameId: string;
  onSelect: (game: GamingGame) => void;
}) {
  const reducedMotion = useReducedMotion();
  return (
    <Card className="rounded-xl border-border bg-card p-4 ring-0 sm:p-5">
      <SectionHeading number="01" title="Choose your game" detail="Pick a title to see compatible gaming cafes" />
      <div
        aria-label="Choose a game"
        className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {games.map((game) => {
          const selected = game.id === selectedGameId;
          return (
            <motion.button
              key={game.id}
              layout={!reducedMotion}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(game)}
              whileTap={reducedMotion ? undefined : { scale: 0.98 }}
              className={`group relative min-w-[176px] overflow-hidden rounded-xl border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:min-w-[192px] ${
                selected ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-foreground/25"
              }`}
            >
              <ArenaImage src={game.image} alt={`${game.title} (${game.platform})`} sizes="200px" className="aspect-[1.55] w-full" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                <p className="truncate font-heading text-[14px] font-semibold lg:text-[15px]">{game.title}</p>
                <p className="mt-0.5 truncate text-[13px] text-white/80">
                  {game.genre} · {game.platform}
                </p>
              </div>
              <span className="absolute right-2 top-2 grid size-7 place-items-center rounded-md border border-white/20 bg-black/60 text-white">
                {selected ? <Check size={14} className="text-primary" aria-hidden="true" /> : <Gamepad2 size={14} aria-hidden="true" />}
              </span>
            </motion.button>
          );
        })}
      </div>
    </Card>
  );
}

export function ArenaSelector({
  arenas,
  selectedArenaId,
  onSelect,
}: {
  arenas: Arena[];
  selectedArenaId: string;
  onSelect: (arena: Arena) => void;
}) {
  const reducedMotion = useReducedMotion();
  return (
    <Card className="rounded-xl border-border bg-card p-4 ring-0 sm:p-5">
      <SectionHeading
        number="02"
        title="Choose your gaming cafe"
        detail={`${arenas.length} gaming cafe${arenas.length === 1 ? "" : "s"} support this game`}
      />
      {arenas.length ? (
        <div
          aria-label="Compatible arenas"
          className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {arenas.map((arena) => {
            const selected = arena.id === selectedArenaId;
            return (
              <motion.button
                key={arena.id}
                layout={!reducedMotion}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(arena)}
                whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                className={`group relative min-w-[232px] flex-1 overflow-hidden rounded-xl border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                  selected ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-foreground/25"
                }`}
              >
                <ArenaImage src={arena.image} alt={arena.name} sizes="260px" overlay className="aspect-[1.9]" />
                <div className="absolute right-2 top-2 flex items-center gap-1 rounded-md border border-white/20 bg-black/65 px-2.5 py-0.5 text-[13px] font-medium tabular-nums text-white">
                  <Star size={12} className="fill-primary text-primary" aria-hidden="true" /> {arena.rating.toFixed(1)}
                </div>
                {selected ? (
                  <span className="absolute left-2 top-2 grid size-7 place-items-center rounded-md bg-primary text-primary-foreground">
                    <Check size={14} aria-hidden="true" />
                  </span>
                ) : null}
                <div className="p-3">
                  <p className="truncate font-heading text-[15px] font-semibold">{arena.name}</p>
                  <p className="mt-1 flex items-center gap-1 truncate text-[13px] text-muted-foreground">
                    <MapPin size={13} aria-hidden="true" />
                    {arena.neighborhood}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2 text-[13px]">
                    <span className="truncate text-[#34D399]">{arena.availability}</span>
                    <span className="shrink-0 font-mono font-semibold tabular-nums text-primary">
                      {formatINR(arena.price)}/hr
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border bg-background/40 px-4 py-7 text-center">
          <Gamepad2 size={22} className="mx-auto text-muted-foreground" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold">No compatible gaming cafes yet</p>
          <p className="mt-1 text-[13px] text-muted-foreground">Try another game or date</p>
        </div>
      )}
    </Card>
  );
}

export type BookingDateOption = { key: string; day: string; number: number; label: string; available: boolean; isToday: boolean };

export function BookingDateSelector({
  dates,
  selectedDate,
  onSelect,
  onTonightShortcut,
}: {
  dates: BookingDateOption[];
  selectedDate: string;
  onSelect: (date: string) => void;
  onTonightShortcut?: () => void;
}) {
  const todayOption = dates.find((item) => item.isToday);
  return (
    <Card className="rounded-xl border-border bg-card p-4 ring-0 sm:p-5">
      <SectionHeading
        number="03"
        title="Pick your date"
        detail="Showtimes update live for your game and cafe"
        action={
          todayOption?.available && onTonightShortcut ? (
            <button
              type="button"
              onClick={onTonightShortcut}
              className="nexus-btn-secondary min-h-11 shrink-0 rounded-lg px-3.5 text-[13px] font-medium text-primary"
            >
              Tonight · 8 PM
            </button>
          ) : null
        }
      />
      <div
        aria-label="Choose a booking date"
        className="flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-7 sm:overflow-visible sm:pb-0"
      >
        {dates.map((date) => {
          const selected = date.key === selectedDate;
          return (
            <button
              key={date.key}
              type="button"
              disabled={!date.available}
              aria-pressed={selected}
              title={date.available ? date.label : "No uninterrupted session is available this day"}
              onClick={() => onSelect(date.key)}
              className={`flex min-h-[68px] min-w-[54px] shrink-0 snap-start flex-col items-center justify-center gap-1 rounded-lg border text-[13px] transition-colors disabled:cursor-not-allowed disabled:opacity-45 sm:min-w-0 sm:min-h-[72px] ${
                selected
                  ? "border-primary bg-primary/15 text-primary ring-1 ring-primary/40"
                  : "border-border bg-background/50 text-muted-foreground hover:border-foreground/25 hover:text-foreground"
              }`}
            >
              <span aria-hidden="true" className="truncate text-[13px] font-medium">
                {date.isToday ? "Today" : date.day}
              </span>
              <span aria-hidden="true" className="font-heading text-base font-semibold tabular-nums sm:text-lg">
                {date.number}
              </span>
              <span className="sr-only">
                {date.isToday ? "Today, " : ""}
                {date.label}
                {date.available ? "" : ", unavailable"}
              </span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

export function PlayDurationSelector({
  durationMinutes,
  settings,
  isCustom,
  onSelect,
  onCustomChange,
  onCustomMode,
}: {
  durationMinutes: number;
  settings: ArenaAvailabilitySettings;
  isCustom: boolean;
  onSelect: (duration: number) => void;
  onCustomChange: (duration: number) => void;
  onCustomMode: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const presets = [30, 60, 90, 120, 180, 240].filter(
    (duration) =>
      duration >= settings.minimumDurationMinutes &&
      duration <= settings.maximumDurationMinutes &&
      duration % settings.durationStepMinutes === 0,
  );
  return (
    <Card className="rounded-xl border-border bg-card p-4 ring-0 sm:p-5">
      <SectionHeading
        number="04"
        title="Play duration"
        detail={`Choose between ${formatDuration(settings.minimumDurationMinutes)} and ${formatDuration(
          settings.maximumDurationMinutes,
        )} · ${settings.durationStepMinutes}-min steps`}
      />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-7">
        {presets.map((duration) => {
          const selected = !isCustom && duration === durationMinutes;
          return (
            <motion.button
              key={duration}
              layout={!reducedMotion}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(duration)}
              whileTap={reducedMotion ? undefined : { scale: 0.98 }}
              className={`min-h-12 rounded-lg border px-2 font-mono text-[13px] font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:text-sm ${
                selected
                  ? "border-primary bg-primary/15 text-primary ring-1 ring-primary/40"
                  : "border-border bg-background/50 text-muted-foreground hover:border-foreground/25 hover:text-foreground"
              }`}
            >
              {duration === 30
                ? "30 min"
                : duration < 60
                ? `${duration} min`
                : duration % 60 === 0
                ? `${duration / 60} hr`
                : `${Math.floor(duration / 60)}.5 hr`}
            </motion.button>
          );
        })}
        <button
          type="button"
          aria-pressed={isCustom}
          onClick={onCustomMode}
          className={`min-h-12 rounded-lg border px-2 text-[13px] font-medium transition-colors lg:text-sm ${
            isCustom
              ? "border-primary bg-primary/15 text-primary ring-1 ring-primary/40"
              : "border-border bg-background/50 text-foreground hover:border-foreground/25"
          }`}
        >
          Custom
        </button>
      </div>
      {isCustom ? (
        <label className="mt-3 flex flex-wrap items-center gap-3 text-[13px] font-medium lg:text-sm">
          Custom minutes
          <input
            aria-label="Custom play duration in minutes"
            type="number"
            inputMode="numeric"
            min={settings.minimumDurationMinutes}
            max={settings.maximumDurationMinutes}
            step={settings.durationStepMinutes}
            value={durationMinutes}
            onChange={(event) => onCustomChange(Number(event.target.value))}
            className="h-11 w-28 rounded-lg border border-border bg-background px-3 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
          <span className="text-muted-foreground">min · step {settings.durationStepMinutes} min</span>
        </label>
      ) : null}
    </Card>
  );
}

const stateText: Record<StationAvailabilityState, string> = {
  available: "Available",
  booked: "Booked",
  held: "Held",
  maintenance: "Maintenance",
  closed: "Closed",
  elapsed: "Elapsed",
  incompatible: "Incompatible",
};

export function StationSelector({
  stations,
  selectedStationIds,
  requiredCount,
  onToggle,
}: {
  stations: Array<{ station: BookableStation; state: StationAvailabilityState }>;
  selectedStationIds: string[];
  requiredCount: number;
  onToggle: (stationId: string) => void;
}) {
  const availableCount = stations.filter((station) => station.state === "available").length;
  return (
    <Card className="rounded-xl border-border bg-card p-4 ring-0 sm:p-5">
      <SectionHeading
        number="06"
        title="Pick your stations"
        detail={`${requiredCount > 1 ? `Choose ${requiredCount} stations` : "Choose a station"} available for your full session`}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2.5 text-[13px]" aria-label="Station availability legend">
        <StationStatusPill state="available" label={`Available · ${availableCount}`} />
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/15 px-3 py-1 text-[13px] font-medium text-primary">
          <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
          Selected · {selectedStationIds.length}/{requiredCount}
        </span>
        <StationStatusPill state="held" label="Held" />
        <StationStatusPill state="booked" label="Booked" />
        <StationStatusPill state="maintenance" label="Maintenance" />
      </div>
      <div className="rounded-xl border border-border bg-background/45 p-4">
        <div className="mb-5 flex items-center justify-center gap-2 rounded-lg border border-border bg-muted/50 py-2 text-[13px] font-medium text-muted-foreground">
          <Waves size={14} strokeWidth={1.75} aria-hidden="true" /> Screen &amp; play area
        </div>
        <div className="mx-auto grid max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
          {stations.map(({ station, state }) => {
            const selected = selectedStationIds.includes(station.id);
            const unavailable = state !== "available";
            const StatusIcon = state === "available" ? Monitor : state === "held" ? CircleDot : Gamepad2;
            const visualState =
              state === "available" ? "available" : state === "held" ? "held" : state === "maintenance" ? "maintenance" : "booked";
            return (
              <button
                key={station.id}
                type="button"
                disabled={unavailable}
                aria-pressed={selected}
                onClick={() => onToggle(station.id)}
                className={`flex min-h-[76px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-60 ${
                  selected
                    ? "border-primary bg-primary/18 text-foreground ring-1 ring-primary/50"
                    : unavailable
                    ? "border-border/70 bg-muted/25 text-muted-foreground"
                    : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <StatusIcon size={15} strokeWidth={1.75} className={selected ? "text-primary" : undefined} aria-hidden="true" />
                  <span aria-hidden="true" className="truncate font-mono text-[14px] font-semibold">
                    {station.name}
                  </span>
                </div>
                <span aria-hidden="true" className="font-mono text-[13px] tabular-nums text-muted-foreground">
                  {formatINR(station.ratePerHourPaise / 100)}/hr
                </span>
                {selected ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/45 bg-primary/20 px-2.5 py-0.5 text-[13px] font-semibold text-primary">
                    <Check size={12} aria-hidden="true" /> Selected
                  </span>
                ) : (
                  <StationStatusPill state={visualState} label={stateText[state]} />
                )}
                <span className="sr-only">
                  {station.name}, {formatINR(station.ratePerHourPaise / 100)} per hour,{" "}
                  {selected ? "selected" : stateText[state]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      {selectedStationIds.length < requiredCount ? (
        <p className="mt-3 text-[13px] text-primary lg:text-sm" role="status">
          Select {requiredCount - selectedStationIds.length} more available station
          {requiredCount - selectedStationIds.length === 1 ? "" : "s"} for your squad.
        </p>
      ) : null}
    </Card>
  );
}
