"use client";

import { useMemo, useRef, useState, type PointerEvent, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { Clock3, GripHorizontal, Minus, Plus, RotateCcw } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Card } from "@nexus/ui/components/ui/card";
import { StationStatusPill } from "@/components/nexus/nexus-ui";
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
  available: "bg-[#34D399]/35",
  booked: "bg-[#F87171]/35 bg-[repeating-linear-gradient(135deg,rgba(248,113,113,.22)_0,rgba(248,113,113,.22)_2px,transparent_2px,transparent_5px)]",
  held: "bg-[#FBBF24]/45",
  maintenance: "bg-[#94A3B8]/35",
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
        <span className="grid size-8 place-items-center rounded-lg bg-primary font-mono text-[13px] font-semibold tabular-nums text-primary-foreground">
          05
        </span>
        <div>
          <h2 className="font-heading text-[16px] font-semibold lg:text-[18px]">Pick your showtime</h2>
          <p className="text-[13px] text-muted-foreground lg:text-sm">
            Tap a start time on mobile or slide across arena hours on desktop
          </p>
        </div>
      </div>
      <StationStatusPill state="available" label="Live slots" />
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
  const marks = useMemo(
    () => Array.from({ length: 5 }, (_, index) => ({ left: `${index * 25}%`, time: formatTime(openMinute + (span * index) / 4) })),
    [openMinute, span],
  );
  const validStarts = useMemo(() => new Set(availableStartTimes), [availableStartTimes]);
  const mobileSlotOptions = useMemo(() => {
    const hourly = availableStartTimes.filter((m) => m % 60 === 0);
    const list = hourly.length >= 3 ? hourly : availableStartTimes.filter((_, idx) => idx % 2 === 0);
    const combined = new Set(list);
    if (validStarts.has(selectedStartMinute)) combined.add(selectedStartMinute);
    return [...combined].sort((a, b) => a - b);
  }, [availableStartTimes, selectedStartMinute, validStarts]);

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
    <Card className="rounded-xl border-border bg-card p-4 ring-0 sm:p-5">
      <TimelineHeading />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background/45 p-3">
        <div>
          <p className="text-[14px] font-semibold">Stations for your squad</p>
          <p className="mt-0.5 text-[13px] text-muted-foreground lg:text-sm">Must be free together for the entire period</p>
        </div>
        <div className="ml-auto flex items-center gap-2 rounded-lg border border-border bg-background p-1">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Remove one station"
            disabled={stationCount <= 1}
            onClick={() => onStationCountChange(Math.max(1, stationCount - 1))}
            className="size-11 rounded-md"
          >
            <Minus size={16} strokeWidth={1.75} />
          </Button>
          <span aria-live="polite" className="min-w-[82px] text-center text-[13px] font-semibold tabular-nums lg:text-sm">
            {stationCount} station{stationCount === 1 ? "" : "s"}
          </span>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Add one station"
            disabled={stationCount >= Math.min(4, maxStationCount)}
            onClick={() => onStationCountChange(Math.min(4, maxStationCount, stationCount + 1))}
            className="size-11 rounded-md"
          >
            <Plus size={16} strokeWidth={1.75} />
          </Button>
        </div>
      </div>

      {/* Mobile: 3-column tappable >=48px showtime chips */}
      <div className="md:hidden">
        <div className="mb-2.5 flex items-center justify-between text-[13px] text-muted-foreground">
          <span>Choose a showtime</span>
          <span className="font-mono tabular-nums">
            {formatTime(openMinute)} — {formatTime(closeMinute)}
          </span>
        </div>
        {mobileSlotOptions.length ? (
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Available start time slots">
            {mobileSlotOptions.map((minute) => {
              const selected = minute === selectedStartMinute;
              return (
                <button
                  key={minute}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => attempt(minute)}
                  className={
                    "min-h-12 rounded-lg border px-2 font-mono text-[13px] font-semibold tabular-nums transition-colors " +
                    (selected
                      ? "border-primary bg-primary/15 text-primary ring-1 ring-primary/40"
                      : "border-border bg-background/60 text-foreground hover:border-primary/50")
                  }
                >
                  {formatTime(minute)}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Desktop: interactive timeline with time readout positioned ABOVE the handle & zero tap-to-teleport */}
      <div className="hidden overflow-x-auto overscroll-x-contain rounded-xl border border-border bg-[#0D1418] p-3.5 md:block [scrollbar-width:thin]">
        <div className="min-w-[640px]">
          <div className="mb-1 flex items-center justify-between gap-3 text-[13px] text-[#9BAAB3]">
            <span>Arena operating hours</span>
            <span className="font-mono tabular-nums">
              {formatTime(openMinute)} — {formatTime(closeMinute)}
            </span>
          </div>
          <div className="relative mb-2 h-7" aria-hidden="true">
            <motion.div
              initial={false}
              animate={{ left: `${Math.max(4, Math.min(96, blockLeft + blockWidth / 2))}%` }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-md border border-[#D08762]/60 bg-[#1B2830] px-2.5 py-0.5 font-mono text-[13px] font-semibold tabular-nums text-[#EFF2F4]"
            >
              {formatTime(selectedStartMinute)} — {formatTime(endMinute)}
            </motion.div>
          </div>
          <div
            ref={trackRef}
            role="group"
            aria-label={`Availability timeline from ${formatTime(openMinute)} to ${formatTime(closeMinute)}`}
            className="relative h-12 touch-pan-y overflow-hidden rounded-lg border border-white/15 bg-[#0D1418]"
          >
            <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${segments.length}, minmax(0, 1fr))` }} aria-hidden="true">
              {segments.map((segment) => (
                <span
                  key={segment.startMinute}
                  title={`${formatTime(segment.startMinute)} · ${stateLabel[segment.state]}`}
                  className={`${stateClass[segment.state]} border-r border-[#0C1216]/40`}
                />
              ))}
            </div>
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{ left: `${blockLeft}%`, width: `${blockWidth}%` }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className={`pointer-events-none absolute inset-y-0 z-10 flex items-center justify-center overflow-hidden rounded-md border px-2 text-[13px] font-semibold text-[#0D1418] ${
                invalid ? "border-red-200 bg-[#F87171]/90" : "border-[#DF9A76] bg-[#D08762]"
              }`}
            >
              <GripHorizontal size={15} className="shrink-0 opacity-75" />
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
              style={{ left: `${dragTargetLeft}%`, width: `${dragTargetWidth}%` }}
              className="absolute -top-1 -bottom-1 z-20 touch-none cursor-grab rounded-lg bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1418] active:cursor-grabbing disabled:cursor-not-allowed"
            >
              <span className="sr-only">
                {formatTime(selectedStartMinute)} to {formatTime(endMinute)}
              </span>
              <GripHorizontal className="sr-only" aria-hidden="true" />
            </button>
            {marks.map((mark, index) => (
              <span
                key={mark.left}
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-0 top-0 z-[5] w-px bg-white/15 ${
                  index === 0 || index === marks.length - 1 ? "opacity-70" : "opacity-45"
                }`}
                style={{ left: mark.left }}
              />
            ))}
          </div>
          <div className="relative mt-2 h-5 font-mono text-[13px] text-[#9BAAB3]" aria-hidden="true">
            {marks.map((mark, index) => (
              <span
                key={mark.left}
                className={`absolute whitespace-nowrap ${
                  index === 0 ? "-translate-x-0" : index === marks.length - 1 ? "-translate-x-full" : "-translate-x-1/2"
                }`}
                style={{ left: mark.left }}
              >
                {mark.time}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 rounded-lg border border-border bg-background/50 p-3 sm:p-4">
        <div>
          <p className="text-[13px] font-medium text-muted-foreground lg:text-sm">Start time</p>
          <p className="mt-1 font-mono text-[15px] font-semibold tabular-nums sm:text-base">{formatTime(selectedStartMinute)}</p>
        </div>
        <div>
          <p className="text-[13px] font-medium text-muted-foreground lg:text-sm">End time</p>
          <p className="mt-1 font-mono text-[15px] font-semibold tabular-nums sm:text-base">{formatTime(endMinute)}</p>
        </div>
        <div>
          <p className="text-[13px] font-medium text-muted-foreground lg:text-sm">Duration</p>
          <p className="mt-1 font-heading text-[15px] font-semibold sm:text-base">{formatDuration(durationMinutes)}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <label className="grid gap-1.5 text-[13px] font-medium lg:text-sm" htmlFor="manual-start-time">
          <span className="flex items-center gap-1.5">
            <Clock3 size={14} strokeWidth={1.75} aria-hidden="true" /> Or enter a start time
          </span>
          <input
            id="manual-start-time"
            suppressHydrationWarning
            key={selectedStartMinute}
            type="time"
            step={incrementMinutes * 60}
            defaultValue={formatInputTime(selectedStartMinute)}
            onBlur={(event) => commitManualTime(event.currentTarget)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                commitManualTime(event.currentTarget);
              }
            }}
            className="h-11 w-40 rounded-lg border border-border bg-background px-3 font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2.5 text-[13px]" aria-label="Timeline status legend">
          <StationStatusPill state="available" label="Available" />
          <StationStatusPill state="booked" label="Booked" />
          <StationStatusPill state="held" label="Held" />
          <StationStatusPill state="maintenance" label="Maintenance" />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2" role="status" aria-live="polite">
        {availableStartTimes.length ? (
          <p className="flex items-center gap-2 text-[13px] font-medium text-[#34D399] lg:text-sm">
            <span className="grid size-5 place-items-center rounded-md bg-[#34D399]/15">✓</span>
            This window is available on {stationCount} station{stationCount === 1 ? "" : "s"}.
          </p>
        ) : (
          <div className="w-full rounded-lg border border-[#FBBF24]/40 bg-[#FBBF24]/10 p-3.5">
            <p className="text-[13px] font-semibold text-[#FBBF24] lg:text-sm">
              No {formatDuration(durationMinutes)} continuous window is open for {stationCount} station{stationCount === 1 ? "" : "s"}
            </p>
            <p className="mt-1 text-[13px] text-muted-foreground lg:text-sm">Try a shorter duration or another date</p>
            {alternativeDurations.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {alternativeDurations.map((duration) => (
                  <button
                    key={duration}
                    type="button"
                    onClick={() => onDurationSuggestion(duration)}
                    className="nexus-btn-secondary inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-medium"
                  >
                    Try {formatDuration(duration)} <RotateCcw size={13} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        )}
        {invalid || invalidMessage ? (
          <p className="w-full text-[13px] text-primary lg:text-sm">
            {invalidMessage ?? "That period isn't available. The booking block remains at its last valid time."}
          </p>
        ) : null}
      </div>
    </Card>
  );
}
