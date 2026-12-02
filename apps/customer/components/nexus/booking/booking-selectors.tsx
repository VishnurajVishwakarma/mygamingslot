"use client";

import { motion, useReducedMotion } from "motion/react";
import { Check, CircleDot, Gamepad2, MapPin, Monitor, Star, Waves } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Card } from "@nexus/ui/components/ui/card";
import { ArenaImage } from "@/components/nexus/nexus-ui";
import type { Arena, GamingGame } from "@/lib/nexus-data";
import type { ArenaAvailabilitySettings, BookableStation, StationAvailabilityState } from "@/lib/booking-availability";
import { formatDuration } from "@/lib/booking-availability";
import { formatINR } from "@/lib/nexus-data";

function SectionHeading({ number, title, detail, action }: { number: string; title: string; detail: string; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary font-mono text-xs font-semibold tabular-nums text-primary-foreground">{number}</span>
        <div className="min-w-0">
          <h2 className="font-heading text-base font-semibold">{title}</h2>
          <p className="text-xs text-muted-foreground">{detail}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

export function GameSelector({ games, selectedGameId, onSelect }: { games: GamingGame[]; selectedGameId: string; onSelect: (game: GamingGame) => void }) {
  const reducedMotion = useReducedMotion();
  return (
    <Card className="rounded-xl border-border bg-card p-4 ring-0 sm:p-5">
      <SectionHeading number="01" title="Choose your game" detail="Pick your next match to see compatible arenas" />
      <div aria-label="Choose a game" className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
              className={`group relative min-w-[176px] overflow-hidden rounded-xl border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:min-w-[192px] ${selected ? "border-primary ring-2 ring-primary/25" : "border-border hover:border-foreground/25"}`}
            >
              <ArenaImage src={game.image} alt="" className="aspect-[1.55] w-full" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                <p className="truncate font-heading text-sm font-semibold">{game.title}</p>
                <p className="mt-0.5 truncate text-xs text-white/75">{game.genre} · {game.platform}</p>
              </div>
              <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-md border border-white/20 bg-black/50 text-white">
                {selected ? <Check size={14} className="text-primary" aria-hidden="true" /> : <Gamepad2 size={13} aria-hidden="true" />}
              </span>
            </motion.button>
          );
        })}
      </div>
    </Card>
  );
}

export function ArenaSelector({ arenas, selectedArenaId, onSelect }: { arenas: Arena[]; selectedArenaId: string; onSelect: (arena: Arena) => void }) {
  const reducedMotion = useReducedMotion();
  return (
    <Card className="rounded-xl border-border bg-card p-4 ring-0 sm:p-5">
      <SectionHeading number="02" title="Choose your arena" detail={`${arenas.length} arena${arenas.length === 1 ? "" : "s"} support this game`} />
      {arenas.length ? (
        <div aria-label="Compatible arenas" className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
                className={`group relative min-w-[228px] flex-1 overflow-hidden rounded-xl border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${selected ? "border-primary ring-2 ring-primary/25" : "border-border hover:border-foreground/25"}`}
              >
                <ArenaImage src={arena.image} alt="" overlay className="aspect-[1.9]" />
                <div className="absolute right-2 top-2 flex items-center gap-1 rounded-md border border-white/20 bg-black/55 px-2 py-0.5 text-xs font-medium tabular-nums text-white">
                  <Star size={11} className="fill-primary text-primary" aria-hidden="true" /> {arena.rating}
                </div>
                {selected ? <span className="absolute left-2 top-2 grid size-6 place-items-center rounded-md bg-primary text-primary-foreground"><Check size={14} aria-hidden="true" /></span> : null}
                <div className="p-3">
                  <p className="truncate font-heading text-sm font-semibold">{arena.name}</p>
                  <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground"><MapPin size={12} aria-hidden="true" />{arena.neighborhood}</p>
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-muted-foreground">{arena.platforms.join(" · ")} · {arena.availability}</span>
                    <span className="shrink-0 font-mono font-semibold tabular-nums text-primary">{formatINR(arena.price)}/hr</span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border bg-background/40 px-4 py-7 text-center">
          <Gamepad2 size={22} className="mx-auto text-muted-foreground" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold">No compatible arenas yet</p>
          <p className="mt-1 text-xs text-muted-foreground">Try another game or date</p>
        </div>
      )}
    </Card>
  );
}

export type BookingDateOption = { key: string; day: string; number: number; label: string; available: boolean; isToday: boolean };

export function BookingDateSelector({ dates, selectedDate, onSelect, onTonightShortcut }: {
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
        title="Choose your date"
        detail="Availability updates with your game and arena"
        action={
          todayOption?.available && onTonightShortcut ? (
            <Button
              type="button"
              variant="outline"
              onClick={onTonightShortcut}
              className="h-11 shrink-0 rounded-lg border-primary/35 bg-primary/10 px-3 text-xs font-medium text-primary hover:bg-primary/15"
            >
              Today · Tonight
            </Button>
          ) : null
        }
      />
      <div aria-label="Choose a booking date" className="flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-7 sm:overflow-visible sm:pb-0">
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
              className={`flex h-[68px] min-w-[54px] shrink-0 snap-start flex-col items-center justify-center gap-1 rounded-lg border text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-45 sm:min-w-0 sm:h-[72px] ${selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background/50 text-muted-foreground hover:border-foreground/25 hover:text-foreground"}`}
            >
              <span aria-hidden="true" className="truncate text-xs font-medium">{date.isToday ? "Today" : date.day}</span>
              <span aria-hidden="true" className="font-heading text-base font-semibold tabular-nums sm:text-lg">{date.number}</span>
              <span className="sr-only">{date.isToday ? "Today, " : ""}{date.label}{date.available ? "" : ", unavailable"}</span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

export function PlayDurationSelector({ durationMinutes, settings, isCustom, onSelect, onCustomChange, onCustomMode }: {
  durationMinutes: number;
  settings: ArenaAvailabilitySettings;
  isCustom: boolean;
  onSelect: (duration: number) => void;
  onCustomChange: (duration: number) => void;
  onCustomMode: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const presets = [30, 60, 90, 120, 180, 240].filter((duration) =>
    duration >= settings.minimumDurationMinutes && duration <= settings.maximumDurationMinutes && duration % settings.durationStepMinutes === 0,
  );
  return (
    <Card className="rounded-xl border-border bg-card p-4 ring-0 sm:p-5">
      <SectionHeading number="04" title="Play duration" detail={`Choose between ${formatDuration(settings.minimumDurationMinutes)} and ${formatDuration(settings.maximumDurationMinutes)} · ${settings.durationStepMinutes}-minute steps`} />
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
              className={`h-12 rounded-lg border px-2 text-xs font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${selected ? "border-primary bg-primary/12 text-primary" : "border-border bg-background/50 text-muted-foreground hover:border-foreground/25 hover:text-foreground"}`}
            >
              {duration === 30 ? "30 min" : duration < 60 ? `${duration} min` : duration % 60 === 0 ? `${duration / 60} hr` : `${Math.floor(duration / 60)}.5 hr`}
            </motion.button>
          );
        })}
        <Button type="button" variant={isCustom ? "default" : "outline"} aria-pressed={isCustom} onClick={onCustomMode} className="h-12 rounded-lg text-xs">
          Custom
        </Button>
      </div>
      {isCustom ? (
        <label className="mt-3 flex flex-wrap items-center gap-3 text-xs font-medium">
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
            className="h-10 w-28 rounded-lg border border-border bg-background px-3 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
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

export function StationSelector({ stations, selectedStationIds, requiredCount, onToggle }: {
  stations: Array<{ station: BookableStation; state: StationAvailabilityState }>;
  selectedStationIds: string[];
  requiredCount: number;
  onToggle: (stationId: string) => void;
}) {
  const availableCount = stations.filter((station) => station.state === "available").length;
  return (
    <Card className="rounded-xl border-border bg-card p-4 ring-0 sm:p-5">
      <SectionHeading number="06" title="Select your station" detail={`${requiredCount > 1 ? `Choose ${requiredCount} stations` : "Choose a station"} available for your full session`} />
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground" aria-label="Station availability legend">
        <span className="flex items-center gap-2"><span className="size-3 rounded border border-border bg-muted" /> Available · {availableCount}</span>
        <span className="flex items-center gap-2"><span className="size-3 rounded bg-primary" /> Selected · {selectedStationIds.length}/{requiredCount}</span>
        <span className="flex items-center gap-2"><span className="size-3 rounded border border-border bg-muted/40" /> Booked or held</span>
      </div>
      <div className="rounded-xl border border-border bg-background/45 p-4">
        <div className="mb-5 flex items-center justify-center gap-2 rounded-lg border border-border bg-muted/50 py-2 text-xs font-medium text-muted-foreground">
          <Waves size={14} strokeWidth={1.75} aria-hidden="true" /> Screen &amp; play area
        </div>
        <div className="mx-auto grid max-w-lg grid-cols-2 gap-2.5 sm:grid-cols-3">
          {stations.map(({ station, state }) => {
            const selected = selectedStationIds.includes(station.id);
            const unavailable = state !== "available";
            const StatusIcon = state === "available" ? Monitor : state === "held" ? CircleDot : Gamepad2;
            return (
              <button
                key={station.id}
                type="button"
                disabled={unavailable}
                aria-pressed={selected}
                onClick={() => onToggle(station.id)}
                className={`flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 rounded-lg border px-2.5 py-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-45 ${selected ? "border-primary bg-primary text-primary-foreground" : unavailable ? "border-border/60 bg-muted/30 text-muted-foreground" : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-muted/50"}`}
              >
                <StatusIcon size={15} strokeWidth={1.75} aria-hidden="true" />
                <span aria-hidden="true" className="truncate font-mono text-xs font-semibold">{station.name}</span>
                <span aria-hidden="true" className="truncate text-xs tabular-nums opacity-80">{formatINR(station.ratePerHourPaise / 100)}/hr · {selected ? "Selected" : stateText[state]}</span>
                <span className="sr-only">{station.name}, {formatINR(station.ratePerHourPaise / 100)} per hour, {selected ? "selected" : stateText[state]}</span>
              </button>
            );
          })}
        </div>
      </div>
      {selectedStationIds.length < requiredCount ? (
        <p className="mt-3 text-xs text-primary" role="status">Select {requiredCount - selectedStationIds.length} more available station{requiredCount - selectedStationIds.length === 1 ? "" : "s"} for your squad.</p>
      ) : null}
    </Card>
  );
}
