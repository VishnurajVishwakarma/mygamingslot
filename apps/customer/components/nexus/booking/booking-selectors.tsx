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
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-primary text-xs font-bold text-primary-foreground">{number}</span>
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
    <Card className="rounded-[20px] border-border bg-card p-4 ring-0 sm:p-5">
      <SectionHeading number="01" title="Choose your game" detail="Pick your next match to see compatible arenas" />
      <div aria-label="Choose a game" className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
              className={`group relative min-w-[172px] overflow-hidden rounded-2xl border text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:min-w-[188px] ${selected ? "border-primary ring-2 ring-primary/25" : "border-border hover:border-primary/40"}`}
            >
              <ArenaImage src={game.image} alt="" className="aspect-[1.55] w-full" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                <p className="truncate font-heading text-sm font-bold">{game.title}</p>
                <p className="mt-1 truncate text-[10px] text-white/75">{game.genre} · {game.platform}</p>
              </div>
              <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full border border-white/25 bg-black/40 text-white">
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
    <Card className="rounded-[20px] border-border bg-card p-4 ring-0 sm:p-5">
      <SectionHeading number="02" title="Choose your arena" detail={`${arenas.length} arena${arenas.length === 1 ? "" : "s"} support this game`} />
      {arenas.length ? (
        <div aria-label="Compatible arenas" className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
                className={`group relative min-w-[222px] flex-1 overflow-hidden rounded-2xl border text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${selected ? "border-primary ring-2 ring-primary/25" : "border-border hover:border-primary/40"}`}
              >
                <ArenaImage src={arena.image} alt="" overlay className="aspect-[1.9]" />
                <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full border border-white/20 bg-black/45 px-2 py-1 text-[10px] font-semibold text-white">
                  <Star size={11} className="fill-[#D39B79] text-[#D39B79]" aria-hidden="true" /> {arena.rating}
                </div>
                {selected ? <span className="absolute left-2 top-2 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground"><Check size={14} aria-hidden="true" /></span> : null}
                <div className="p-3">
                  <p className="truncate font-heading text-sm font-semibold">{arena.name}</p>
                  <p className="mt-1 flex items-center gap-1 truncate text-[10px] text-muted-foreground"><MapPin size={11} aria-hidden="true" />{arena.neighborhood}</p>
                  <div className="mt-2 flex items-center justify-between gap-2 text-[10px]">
                    <span className="truncate text-muted-foreground">{arena.platforms.join(" · ")} · {arena.availability}</span>
                    <span className="shrink-0 font-semibold text-primary">From {formatINR(arena.price)}/hr</span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-background/40 px-4 py-7 text-center">
          <Gamepad2 size={22} className="mx-auto text-muted-foreground" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold">No compatible arenas yet</p>
          <p className="mt-1 text-xs text-muted-foreground">Try another game or date.</p>
        </div>
      )}
    </Card>
  );
}

export type BookingDateOption = { key: string; day: string; number: number; label: string; available: boolean; isToday: boolean };

export function BookingDateSelector({ dates, selectedDate, onSelect }: { dates: BookingDateOption[]; selectedDate: string; onSelect: (date: string) => void }) {
  return (
    <Card className="rounded-[20px] border-border bg-card p-4 ring-0 sm:p-5">
      <SectionHeading number="03" title="Choose your date" detail="Availability updates with your game and arena" />
      <div aria-label="Choose a booking date" className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {dates.map((date) => {
          const selected = date.key === selectedDate;
          return (
            <button
              key={date.key}
              type="button"
              disabled={!date.available}
              aria-label={`${date.isToday ? "Today, " : ""}${date.label}${date.available ? "" : ", unavailable"}`}
              aria-pressed={selected}
              title={date.available ? date.label : "No uninterrupted session is available this day"}
              onClick={() => onSelect(date.key)}
              className={`flex min-h-[65px] min-w-0 flex-col items-center justify-center gap-1 rounded-2xl border text-xs transition disabled:cursor-not-allowed disabled:opacity-35 sm:min-h-[74px] ${selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background/50 text-muted-foreground hover:border-primary/40 hover:text-foreground"}`}
            >
              <span className="truncate text-[9px] font-medium sm:text-[10px]">{date.isToday ? "Today" : date.day}</span>
              <span className="font-heading text-base font-bold sm:text-lg">{date.number}</span>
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
    <Card className="rounded-[20px] border-border bg-card p-4 ring-0 sm:p-5">
      <SectionHeading number="04" title="Play duration" detail={`Choose between ${formatDuration(settings.minimumDurationMinutes)} and ${formatDuration(settings.maximumDurationMinutes)} · ${settings.durationStepMinutes}-minute increments`} />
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
              whileTap={reducedMotion ? undefined : { scale: 0.97 }}
              className={`min-h-11 rounded-xl border px-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${selected ? "border-[#BD7955] bg-[#BD7955]/12 text-[#BD7955]" : "border-border bg-background/50 text-muted-foreground hover:border-primary/40 hover:text-foreground"}`}
            >
              {duration === 30 ? "30 min" : duration < 60 ? `${duration} min` : duration % 60 === 0 ? `${duration / 60} hr` : `${Math.floor(duration / 60)}.5 hr`}
            </motion.button>
          );
        })}
        <Button type="button" variant={isCustom ? "default" : "outline"} aria-pressed={isCustom} onClick={onCustomMode} className={`h-11 rounded-xl text-xs ${isCustom ? "bg-[#BD7955] text-[#14272F] hover:bg-[#D39B79]" : "border-border bg-background/50"}`}>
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
            className="h-10 w-28 rounded-xl border border-border bg-background px-3 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
  held: "Temporarily held",
  maintenance: "Maintenance",
  closed: "Outside operating hours",
  elapsed: "Time has passed",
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
    <Card className="rounded-[20px] border-border bg-card p-4 ring-0 sm:p-5">
      <SectionHeading number="06" title="Select your station" detail={`${requiredCount > 1 ? `Choose ${requiredCount} stations` : "Choose a station"} available for your full session`} />
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-muted-foreground" aria-label="Station availability legend">
        <span className="flex items-center gap-2"><span className="size-3 rounded border border-[#44656C] bg-[#24434A]" /> Available · {availableCount}</span>
        <span className="flex items-center gap-2"><span className="size-3 rounded bg-[#BD7955]" /> Selected · {selectedStationIds.length}/{requiredCount}</span>
        <span className="flex items-center gap-2"><span className="size-3 rounded border border-border bg-muted/40" /> Booked / held</span>
      </div>
      <div className="rounded-2xl border border-border/80 bg-background/45 p-3 sm:p-4">
        <div className="mb-5 flex items-center justify-center gap-2 rounded-xl border border-border bg-muted/40 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          <Waves size={13} aria-hidden="true" /> Screen & play area
        </div>
        <div className="mx-auto grid max-w-lg grid-cols-2 gap-2 sm:grid-cols-3">
          {stations.map(({ station, state }) => {
            const selected = selectedStationIds.includes(station.id);
            const unavailable = state !== "available";
            const StatusIcon = state === "available" ? Monitor : state === "held" ? CircleDot : Gamepad2;
            return (
              <button
                key={station.id}
                type="button"
                disabled={unavailable}
                aria-label={`${station.name}, ${formatINR(station.ratePerHourPaise / 100)} per hour, ${selected ? "selected" : stateText[state]}`}
                aria-pressed={selected}
                onClick={() => onToggle(station.id)}
                className={`flex min-h-[66px] min-w-0 flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 ${selected ? "border-[#BD7955] bg-[#BD7955] text-[#14272F]" : unavailable ? "border-border/50 bg-muted/30 text-muted-foreground" : "border-[#44656C] bg-[#24434A]/55 text-foreground hover:border-primary/55 hover:bg-[#24434A]"}`}
              >
                <StatusIcon size={15} aria-hidden="true" />
                <span className="truncate text-[10px] font-bold">{station.name}</span>
                <span className="truncate text-[9px] opacity-75">{formatINR(station.ratePerHourPaise / 100)}/hr · {selected ? "Selected" : stateText[state]}</span>
              </button>
            );
          })}
        </div>
      </div>
      {selectedStationIds.length < requiredCount ? (
        <p className="mt-3 text-xs text-[#BD7955]" role="status">Select {requiredCount - selectedStationIds.length} more available station{requiredCount - selectedStationIds.length === 1 ? "" : "s"} for your squad.</p>
      ) : null}
    </Card>
  );
}
