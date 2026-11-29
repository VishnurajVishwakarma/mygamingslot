"use client";

import { useMemo, useRef, useState, type PointerEvent, type KeyboardEvent, type MouseEvent } from "react";
import { motion } from "motion/react";
import { Clock3, GripHorizontal, Minus, Plus, RotateCcw } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Card } from "@nexus/ui/components/ui/card";
import type { StationAvailabilityState } from "@/lib/booking-availability";
import { formatDuration, formatInputTime, formatTime, parseInputTime, roundToIncrement } from "@/lib/booking-availability";

export type TimelineSegment = {
  startMinute: number;
  state: StationAvailabilityState;
};

type Props = {
  openMinute: number;
  closeMinute: number;
  incrementMinutes: number;
  durationMinutes: number;
  selectedStartMinute: number;
  stationCount: number;
  maxStationCount: number;
  segments: TimelineSegment[];
  availableStartTimes: number[];
  alternativeDurations: number[];
  invalidMessage?: string;
  onStartAttempt: (startMinute: number) => boolean;
  onStationCountChange: (count: number) => void;
  onDurationSuggestion: (durationMinutes: number) => void;
};

const stateClass: Record<StationAvailabilityState, string> = {
  available: "bg-[#31565D]",
  booked: "bg-[#111920] bg-[repeating-linear-gradient(135deg,rgba(166,177,179,.14)_0,rgba(166,177,179,.14)_2px,transparent_2px,transparent_5px)]",
  held: "bg-[#95753C]/80",
  maintenance: "bg-[#35393B]",
  closed: "bg-[#151B1F]",
  elapsed: "bg-[#101518]",
  incompatible: "bg-[#151B1F]",
};

const stateLabel: Record<StationAvailabilityState, string> = {
  available: "Available",
  booked: "Booked",
  held: "Temporarily held",
  maintenance: "Maintenance",
  closed: "Closed or elapsed",
  elapsed: "Closed or elapsed",
  incompatible: "Unavailable",
};

function TimelineHeading() {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="grid size-8 place-items-center rounded-xl bg-primary text-xs font-bold text-primary-foreground">05</span>
        <div>
          <h2 className="font-heading text-base font-semibold">Available time slots</h2>
          <p className="text-xs text-muted-foreground">Slide your fixed-length session across arena hours</p>
        </div>
      </div>
      <span className="flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground"><span className="size-1.5 animate-pulse rounded-full bg-emerald-400" /> Mock availability</span>
    </div>
  );
}

export function AvailabilityTimeline({
  openMinute,
  closeMinute,
  incrementMinutes,
  durationMinutes,
  selectedStartMinute,
  stationCount,
  maxStationCount,
  segments,
  availableStartTimes,
  alternativeDurations,
  invalidMessage,
  onStartAttempt,
  onStationCountChange,
  onDurationSuggestion,
}: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerId: number; startX: number; originMinute: number; width: number } | null>(null);
  const [invalid, setInvalid] = useState(false);
  const span = closeMinute - openMinute;
  const endMinute = selectedStartMinute + durationMinutes;
  const blockLeft = ((selectedStartMinute - openMinute) / span) * 100;
  const blockWidth = (durationMinutes / span) * 100;
  const dragTargetWidth = Math.max(blockWidth, 7);
  const dragTargetLeft = Math.max(0, Math.min(100 - dragTargetWidth, blockLeft - (dragTargetWidth - blockWidth) / 2));
  const marks = useMemo(() => Array.from({ length: 5 }, (_, index) => ({ left: `${index * 25}%`, time: formatTime(openMinute + span * index / 4) })), [openMinute, span]);
  const validStarts = useMemo(() => new Set(availableStartTimes), [availableStartTimes]);

  function attempt(startMinute: number) {
    const snapped = roundToIncrement(startMinute, incrementMinutes);
    const accepted = validStarts.has(snapped) && onStartAttempt(snapped);
    setInvalid(!accepted);
    return accepted;
  }

  function getStartFromPointer(clientX: number, width: number, originX: number, originMinute: number) {
    return roundToIncrement(originMinute + ((clientX - originX) / width) * span, incrementMinutes);
  }

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, originMinute: selectedStartMinute, width: rect.width };
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const nextMinute = getStartFromPointer(event.clientX, drag.width, drag.startX, drag.originMinute);
    attempt(Math.max(openMinute, Math.min(closeMinute - durationMinutes, nextMinute)));
  }

  function endPointer(event: PointerEvent<HTMLButtonElement>) {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  function handleTimelineClick(event: MouseEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("[data-booking-block]")) return;
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const minute = openMinute + ratio * span;
    attempt(Math.max(openMinute, Math.min(closeMinute - durationMinutes, minute)));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const first = availableStartTimes[0];
    const last = availableStartTimes[availableStartTimes.length - 1];
    let nextMinute: number | undefined;
    if (event.key === "ArrowLeft") nextMinute = selectedStartMinute - incrementMinutes;
    if (event.key === "ArrowRight") nextMinute = selectedStartMinute + incrementMinutes;
    if (event.key === "PageDown") nextMinute = selectedStartMinute - 30;
    if (event.key === "PageUp") nextMinute = selectedStartMinute + 30;
    if (event.key === "Home") nextMinute = first;
    if (event.key === "End") nextMinute = last;
    if (nextMinute === undefined) return;
    event.preventDefault();
    if (nextMinute !== undefined) attempt(Math.max(openMinute, Math.min(closeMinute - durationMinutes, nextMinute)));
  }

  function commitManualTime(input: HTMLInputElement) {
    const minute = parseInputTime(input.value);
    if (minute === undefined || !attempt(minute)) {
      input.value = formatInputTime(selectedStartMinute);
    }
  }

  return (
    <Card className="rounded-[20px] border-border bg-card p-4 ring-0 sm:p-5">
      <TimelineHeading />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/45 p-3">
        <div>
          <p className="text-xs font-semibold">Stations for your squad</p>
          <p className="mt-0.5 text-[10px] text-muted-foreground">Must be free together for the entire period</p>
        </div>
        <div className="flex items-center gap-1.5 rounded-xl border border-border bg-background p-1">
          <Button type="button" size="icon" variant="ghost" aria-label="Remove one station" disabled={stationCount <= 1} onClick={() => onStationCountChange(Math.max(1, stationCount - 1))} className="size-8 rounded-lg"><Minus size={14} /></Button>
          <span aria-live="polite" className="w-14 text-center text-xs font-semibold tabular-nums">{stationCount} station{stationCount === 1 ? "" : "s"}</span>
          <Button type="button" size="icon" variant="ghost" aria-label="Add one station" disabled={stationCount >= Math.min(4, maxStationCount)} onClick={() => onStationCountChange(Math.min(4, maxStationCount, stationCount + 1))} className="size-8 rounded-lg"><Plus size={14} /></Button>
        </div>
      </div>

      <div className="overflow-x-auto overscroll-x-contain rounded-2xl border border-border bg-[#11181D] p-3 [scrollbar-width:thin]">
        <div className="min-w-[640px]">
          <div className="mb-2 flex items-center justify-between gap-3 text-[10px] text-muted-foreground">
            <span>Arena operating hours</span>
            <span>{formatTime(openMinute)} — {formatTime(closeMinute)}</span>
          </div>
          <div
            ref={trackRef}
            role="group"
            aria-label={`Availability timeline from ${formatTime(openMinute)} to ${formatTime(closeMinute)}`}
            onClick={handleTimelineClick}
            className="relative h-[58px] touch-pan-y cursor-crosshair overflow-hidden rounded-xl border border-[#40545A] bg-[#11181D]"
          >
            <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${segments.length}, minmax(0, 1fr))` }} aria-hidden="true">
              {segments.map((segment) => (
                <span key={segment.startMinute} title={`${formatTime(segment.startMinute)} · ${stateLabel[segment.state]}`} className={`${stateClass[segment.state]} border-r border-[#0C1216]/40`} />
              ))}
            </div>
            <motion.div
              aria-hidden="true"
              animate={{ left: `${blockLeft}%`, width: `${blockWidth}%` }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className={`pointer-events-none absolute inset-y-0 z-10 flex items-center overflow-hidden rounded-lg border px-1.5 text-[9px] font-bold text-[#14272F] shadow-[0_0_0_2px_rgba(189,121,85,.18)] sm:px-2 sm:text-[10px] ${invalid ? "border-red-200 bg-red-400/90" : "border-[#D9A181] bg-[#BD7955]"}`}
            >
              <span className="truncate">{formatTime(selectedStartMinute)} — {formatTime(endMinute)}</span>
            </motion.div>
            <button
              type="button"
              role="slider"
              data-booking-block
              aria-label="Drag or use arrow keys to move your fixed-duration booking period"
              aria-valuemin={openMinute}
              aria-valuemax={closeMinute - durationMinutes}
              aria-valuenow={selectedStartMinute}
              aria-valuetext={`${formatTime(selectedStartMinute)} to ${formatTime(endMinute)}, ${formatDuration(durationMinutes)}`}
              tabIndex={availableStartTimes.length ? 0 : -1}
              disabled={!availableStartTimes.length}
              onKeyDown={handleKeyDown}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endPointer}
              onPointerCancel={endPointer}
              onClick={(event) => event.stopPropagation()}
              style={{ left: `${dragTargetLeft}%`, width: `${dragTargetWidth}%` }}
              className="absolute -top-1 -bottom-1 z-20 touch-none cursor-grab rounded-lg bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#11181D] active:cursor-grabbing disabled:cursor-not-allowed"
            >
              <span className="sr-only">{formatTime(selectedStartMinute)} to {formatTime(endMinute)}</span>
              <GripHorizontal className="sr-only" aria-hidden="true" />
            </button>
            {marks.map((mark, index) => <span key={mark.left} aria-hidden="true" className={`pointer-events-none absolute bottom-0 top-0 z-[5] w-px bg-white/15 ${index === 0 || index === marks.length - 1 ? "opacity-70" : "opacity-45"}`} style={{ left: mark.left }} />)}
          </div>
          <div className="relative mt-2 h-4 text-[9px] text-muted-foreground" aria-hidden="true">
            {marks.map((mark, index) => <span key={mark.left} className={`absolute whitespace-nowrap ${index === 0 ? "-translate-x-0" : index === marks.length - 1 ? "-translate-x-full" : "-translate-x-1/2"}`} style={{ left: mark.left }}>{mark.time}</span>)}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-border bg-background/50 p-3 sm:gap-3 sm:p-4">
        <div><p className="text-[9px] font-bold uppercase tracking-[.13em] text-muted-foreground">Start time</p><p className="mt-1 font-heading text-sm font-bold tabular-nums sm:text-base">{formatTime(selectedStartMinute)}</p></div>
        <div><p className="text-[9px] font-bold uppercase tracking-[.13em] text-muted-foreground">End time</p><p className="mt-1 font-heading text-sm font-bold tabular-nums sm:text-base">{formatTime(endMinute)}</p></div>
        <div><p className="text-[9px] font-bold uppercase tracking-[.13em] text-muted-foreground">Duration</p><p className="mt-1 font-heading text-sm font-bold sm:text-base">{formatDuration(durationMinutes)}</p></div>
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <label className="grid gap-1.5 text-xs font-semibold" htmlFor="manual-start-time">
          <span className="flex items-center gap-1.5"><Clock3 size={13} aria-hidden="true" /> Or enter a start time</span>
          <input
            id="manual-start-time"
            key={selectedStartMinute}
            type="time"
            step={incrementMinutes * 60}
            defaultValue={formatInputTime(selectedStartMinute)}
            onBlur={(event) => commitManualTime(event.currentTarget)}
            onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); commitManualTime(event.currentTarget); } }}
            className="h-10 w-36 rounded-xl border border-border bg-background px-3 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground" aria-label="Timeline status legend">
          <span className="flex items-center gap-1"><span className="size-2.5 rounded-sm bg-[#31565D]" />Available</span>
          <span className="flex items-center gap-1"><span className="size-2.5 rounded-sm bg-[repeating-linear-gradient(135deg,rgba(166,177,179,.45)_0,rgba(166,177,179,.45)_2px,#111920_2px,#111920_5px)]" />Booked</span>
          <span className="flex items-center gap-1"><span className="size-2.5 rounded-sm bg-[#95753C]" />Held</span>
          <span className="flex items-center gap-1"><span className="size-2.5 rounded-sm bg-[#BD7955]" />Selected</span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2" role="status" aria-live="polite">
        {availableStartTimes.length ? (
          <p className="flex items-center gap-2 text-xs font-medium text-emerald-300"><span className="grid size-5 place-items-center rounded-full bg-emerald-400/15">✓</span> This continuous period is available on {stationCount} station{stationCount === 1 ? "" : "s"}. Drag, tap or use the arrow keys to move it.</p>
        ) : (
          <div className="w-full rounded-xl border border-[#95753C]/35 bg-[#95753C]/10 p-3">
            <p className="text-xs font-semibold text-[#D5B879]">No {formatDuration(durationMinutes)} continuous window is open for {stationCount} station{stationCount === 1 ? "" : "s"}.</p>
            <p className="mt-1 text-[11px] text-muted-foreground">The same compatible station must stay free for your whole session. Try a shorter play duration or another date.</p>
            {alternativeDurations.length ? <div className="mt-2 flex flex-wrap gap-2">{alternativeDurations.map((duration) => <Button key={duration} type="button" size="sm" variant="outline" onClick={() => onDurationSuggestion(duration)} className="h-8 rounded-lg border-[#95753C]/50 text-[10px]">Try {formatDuration(duration)} <RotateCcw size={12} /></Button>)}</div> : null}
          </div>
        )}
        {invalid || invalidMessage ? <p className="w-full text-[11px] text-[#D8A88F]">{invalidMessage ?? "That period isn't available. The booking block remains at its last valid time."}</p> : null}
      </div>
    </Card>
  );
}
