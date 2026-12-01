"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock3, Gamepad2, Headset, Monitor, Pause, Play, Power, RotateCcw, Timer, Wrench } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@nexus/ui/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@nexus/ui/components/ui/select";
import { PageHeader, Panel, SectionTitle, StatusPill } from "@/components/studio/studio-ui";
import { formatINR, sessionChargePaise, statusLabel, type StationStatus } from "@/lib/studio-data";
import { useStudioStore } from "@/lib/studio-store";
import { cn } from "@nexus/ui/lib/utils";
import { playInteractionCue } from "@nexus/experience/lib/experience-effects";

type StationAction = "start" | "pause" | "resume" | "extend" | "end";
const filterOptions: Array<{ value: "all" | StationStatus; label: string }> = [
  { value: "all", label: "All stations" }, { value: "active", label: "Active" }, { value: "available", label: "Available" }, { value: "reserved", label: "Reserved" }, { value: "paused", label: "Paused" }, { value: "maintenance", label: "Maintenance" },
];
const games = ["Valorant", "Apex Legends", "EA SPORTS FC 26", "Counter-Strike 2", "Beat Saber", "Open play"];

function elapsedLabel(minutes: number, seconds: number) {
  const total = minutes * 60 + seconds;
  const hours = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function CommandPage() {
  const stations = useStudioStore((state) => state.stations);
  const sessions = useStudioStore((state) => state.sessions);
  const runAction = useStudioStore((state) => state.runStationAction);
  const [filter, setFilter] = useState<"all" | StationStatus>("all");
  const [selectedId, setSelectedId] = useState("PC-01");
  const [confirmAction, setConfirmAction] = useState<StationAction | null>(null);
  const [game, setGame] = useState("Valorant");
  const [ticker, setTicker] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setTicker((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const filteredStations = filter === "all" ? stations : stations.filter((station) => station.status === filter);
  const selected = stations.find((station) => station.id === selectedId) ?? filteredStations[0] ?? stations[0];
  const sessionById = useMemo(() => new Map(sessions.map((item) => [item.id, item])), [sessions]);
  const session = selected.sessionId ? sessionById.get(selected.sessionId) : undefined;
  const counts = useMemo(() => ({
    all: stations.length,
    active: stations.filter((item) => item.status === "active").length,
    paused: stations.filter((item) => item.status === "paused").length,
    available: stations.filter((item) => item.status === "available").length,
    reserved: stations.filter((item) => item.status === "reserved").length,
    maintenance: stations.filter((item) => item.status === "maintenance").length,
  }), [stations]);
  const chargePaise = session ? sessionChargePaise(session.ratePaise, session.durationMinutes) : 0;
  const activeSessionCount = stations.filter((item) => item.status === "active").length;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (confirmAction) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === "s" && (selected.status === "available" || selected.status === "reserved")) {
        event.preventDefault();
        setConfirmAction("start");
      } else if (key === "p" && (selected.status === "active" || selected.status === "paused")) {
        event.preventDefault();
        setConfirmAction(selected.status === "active" ? "pause" : "resume");
      } else if (key === "e" && (selected.status === "active" || selected.status === "paused")) {
        event.preventDefault();
        setConfirmAction("extend");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmAction, selected.status]);

  function handleTileKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex = -1;
    if (event.key === "ArrowRight") nextIndex = Math.min(filteredStations.length - 1, index + 1);
    else if (event.key === "ArrowLeft") nextIndex = Math.max(0, index - 1);
    else if (event.key === "ArrowDown") nextIndex = Math.min(filteredStations.length - 1, index + 4);
    else if (event.key === "ArrowUp") nextIndex = Math.max(0, index - 4);
    if (nextIndex >= 0 && nextIndex !== index && filteredStations[nextIndex]) {
      event.preventDefault();
      const nextStation = filteredStations[nextIndex];
      setSelectedId(nextStation.id);
      const container = event.currentTarget.parentElement;
      const buttons = container?.querySelectorAll<HTMLButtonElement>("button[data-station-tile]");
      buttons?.[nextIndex]?.focus();
    }
  }

  const confirmLabel: Record<StationAction, { title: string; description: string; action: string }> = {
    start: { title: `Start session on ${selected.id}?`, description: "Begins a simulated play session. You can pause, extend or end it at any time.", action: "Start session" },
    pause: { title: `Pause ${selected.id}?`, description: "The session timer stops while the station stays assigned to this player.", action: "Pause session" },
    resume: { title: `Resume ${selected.id}?`, description: "Continues the session timer from the saved elapsed time.", action: "Resume session" },
    extend: { title: "Add 30 minutes?", description: `Adds a 30-minute block to ${selected.id} using the hourly rate.`, action: "Add 30 minutes" },
    end: { title: `End session on ${selected.id}?`, description: "Frees the station and marks the session complete. Collect payment in POS or Cash Register.", action: "End session" },
  };

  function performAction() {
    if (!confirmAction) return;
    runAction(selected.id, confirmAction, game);
    setConfirmAction(null);
  }

  return (
    <div>
      <PageHeader
        title="Live command centre"
        description="Monitor every station on the floor and control active sessions"
        eyebrow="Bandra Arena · live"
        actions={
          <div className="flex items-center gap-2 rounded-lg border border-studio-border bg-studio-surface px-3 py-2">
            <span className="studio-live-dot" />
            <span className="font-mono text-xs font-medium tabular-nums">{activeSessionCount} live sessions</span>
          </div>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-studio-border bg-studio-surface px-3.5 py-2.5">
        {filterOptions.slice(1).map((item) => (
          <span key={item.value} className="inline-flex items-center gap-2 text-xs text-studio-muted">
            <span className={`size-2 rounded-full ${item.value === "active" ? "bg-studio-success" : item.value === "available" ? "bg-studio-cyan" : item.value === "reserved" ? "bg-studio-violet" : "bg-studio-warning"}`} />
            {item.label}
            <span className="font-mono font-medium tabular-nums text-studio-fg">{counts[item.value]}</span>
          </span>
        ))}
        <span className="ml-auto hidden items-center gap-1.5 text-xs text-studio-muted sm:flex">
          <Clock3 size={13} strokeWidth={1.75} /> Live timer
        </span>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {filterOptions.map((item) => (
            <Button
              key={item.value}
              variant="ghost"
              size="sm"
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
              className={cn("h-8 rounded-lg px-3 text-xs", filter === item.value ? "bg-studio-raised text-studio-fg" : "text-studio-muted hover:text-studio-fg")}
            >
              {item.label}
              <span className="ml-1 font-mono text-xs tabular-nums text-studio-muted">{counts[item.value]}</span>
            </Button>
          ))}
        </div>
        <Button variant="ghost" size="sm" onClick={() => { setFilter("all"); setSelectedId("PC-01"); }} className="h-8 gap-1.5 text-xs text-studio-muted">
          <RotateCcw size={13} strokeWidth={1.75} /> Reset view
        </Button>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,.75fr)]">
        <div className="min-w-0">
          <div className="mb-2 flex items-center justify-between">
            <SectionTitle title="Gaming floor" detail={`${filteredStations.length} stations`} />
            <span className="font-mono text-xs text-studio-muted">MUM-01</span>
          </div>
          <div className="studio-command-station-grid grid grid-cols-2 gap-2.5 min-[560px]:grid-cols-3 lg:grid-cols-4">
            {filteredStations.map((station, index) => {
              const active = station.status === "active";
              const paused = station.status === "paused";
              const selectedStation = station.id === selectedId;
              const stationSession = station.sessionId ? sessionById.get(station.sessionId) : undefined;
              const tileCharge = stationSession ? sessionChargePaise(stationSession.ratePaise, stationSession.durationMinutes) : 0;
              const Icon = station.type === "PC" ? Monitor : station.type === "PS5" ? Gamepad2 : Headset;
              const tone = station.status === "active" ? "text-studio-success" : station.status === "available" ? "text-studio-cyan" : station.status === "reserved" ? "text-studio-violet" : station.status === "paused" ? "text-studio-warning" : "text-studio-muted";
              return (
                <button
                  key={station.id}
                  type="button"
                  data-station-tile
                  onKeyDown={(event) => handleTileKeyDown(event, index)}
                  onClick={() => { setSelectedId(station.id); playInteractionCue("select", "studio"); }}
                  aria-pressed={selectedStation}
                  className={cn(
                    "group relative flex min-h-28 flex-col items-center justify-center rounded-xl border p-3 text-center transition-colors duration-150 sm:min-h-32",
                    selectedStation ? "border-studio-lime bg-studio-raised" : "border-studio-border bg-studio-surface hover:border-studio-muted/50",
                    station.status === "maintenance" && "opacity-75",
                  )}
                >
                  <span className={cn("absolute right-2.5 top-2.5 size-2 rounded-full", station.status === "active" ? "bg-studio-success" : station.status === "available" ? "bg-studio-cyan" : station.status === "reserved" ? "bg-studio-violet" : "bg-studio-warning")} />
                  <Icon size={17} className={cn("mb-1.5", tone)} strokeWidth={1.75} />
                  <span className="font-mono text-xs font-semibold text-studio-fg">{station.id}</span>
                  <span className="mt-0.5 truncate max-w-full text-xs text-studio-muted">
                    {(active || paused) && stationSession ? stationSession.game : statusLabel[station.status]}
                  </span>
                  {active || paused ? (
                    <span className={cn("mt-1 font-mono text-xs font-semibold tabular-nums", active ? "text-studio-lime" : "text-studio-warning")}>
                      {elapsedLabel(station.elapsedMinutes ?? 0, active ? ticker : 0)} · {formatINR(tileCharge)}
                    </span>
                  ) : station.status === "reserved" ? (
                    <span className="mt-1 text-xs text-studio-violet">Next up</span>
                  ) : station.status === "maintenance" ? (
                    <span className="mt-1 text-xs text-studio-muted">Service mode</span>
                  ) : (
                    <span className="mt-1 font-mono text-xs tabular-nums text-studio-dim">{formatINR(station.hourlyRatePaise)}/hr</span>
                  )}
                </button>
              );
            })}
          </div>
          {!filteredStations.length ? <div className="mt-3 rounded-xl border border-dashed border-studio-border p-8 text-center text-sm text-studio-muted">No stations match this filter</div> : null}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {[...new Set(stations.map((station) => station.zone))].map((zone) => (
                <span key={zone} className="rounded-md border border-studio-border bg-studio-surface px-2.5 py-1 text-xs text-studio-muted">
                  {zone} · {stations.filter((station) => station.zone === zone).length}
                </span>
              ))}
            </div>
            <p className="hidden text-xs text-studio-dim md:block">
              Shortcuts: <kbd className="rounded border border-studio-border px-1 py-0.5 font-mono">S</kbd> Start · <kbd className="rounded border border-studio-border px-1 py-0.5 font-mono">P</kbd> Pause/Resume · <kbd className="rounded border border-studio-border px-1 py-0.5 font-mono">E</kbd> +30m
            </p>
          </div>
        </div>

        <Panel className="h-fit min-w-0 p-0">
          <div className="flex items-center justify-between border-b border-studio-border px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-lg bg-studio-raised text-studio-lime"><Monitor size={16} strokeWidth={1.75} /></span>
              <div>
                <p className="font-heading text-sm font-semibold">{selected.id}</p>
                <p className="text-xs text-studio-muted">{selected.zone}</p>
              </div>
            </div>
            <StatusPill status={selected.status} />
          </div>
          <div className="space-y-4 p-4">
            {session ? (
              <div className="rounded-lg border border-studio-border bg-studio-bg p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-studio-muted">Current player</span>
                  <span className="font-mono text-xs text-studio-muted">{session.id}</span>
                </div>
                <p className="mt-1 text-sm font-semibold">{session.customer}</p>
                <p className="mt-0.5 font-mono text-xs tabular-nums text-studio-muted">{session.game} · {elapsedLabel(session.durationMinutes, selected.status === "active" ? ticker : 0)}</p>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-studio-border bg-studio-bg/60 p-3">
                <p className="text-xs font-semibold">{selected.status === "reserved" ? "Reservation on this station" : selected.status === "maintenance" ? "Station is in service mode" : "Ready for the next player"}</p>
                <p className="mt-1 text-xs leading-5 text-studio-muted">{selected.note ?? (selected.status === "available" ? "Start a walk-in session when ready" : selected.status === "maintenance" ? "Availability is paused until service check completes" : "Review the reservation in Bookings")}</p>
              </div>
            )}
            <div className="space-y-2 border-b border-studio-border pb-4 text-xs">
              <div className="flex justify-between gap-3"><span className="text-studio-muted">Hourly rate</span><span className="font-mono font-medium tabular-nums">{formatINR(selected.hourlyRatePaise)} <span className="font-sans text-studio-muted">/hr</span></span></div>
              <div className="flex justify-between gap-3"><span className="text-studio-muted">Session elapsed</span><span className="font-mono font-semibold tabular-nums">{session ? elapsedLabel(session.durationMinutes, selected.status === "active" ? ticker : 0) : "—"}</span></div>
              <div className="flex justify-between gap-3"><span className="text-studio-muted">Current charge</span><span className="font-mono text-sm font-semibold tabular-nums text-studio-lime">{session ? formatINR(chargePaise) : "—"}</span></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {selected.status === "available" || selected.status === "reserved" ? <Button onClick={() => setConfirmAction("start")} className="studio-primary-button col-span-2 h-9 gap-2 text-xs"><Play size={14} strokeWidth={1.75} /> Start session</Button> : null}
              {selected.status === "active" ? (
                <>
                  <Button onClick={() => setConfirmAction("pause")} variant="outline" className="studio-secondary-button h-9 gap-1.5 text-xs"><Pause size={14} strokeWidth={1.75} /> Pause</Button>
                  <Button onClick={() => setConfirmAction("extend")} variant="outline" className="studio-secondary-button h-9 gap-1.5 text-xs"><Timer size={14} strokeWidth={1.75} /> Extend 30m</Button>
                  <Button onClick={() => setConfirmAction("end")} variant="destructive" className="col-span-2 h-9 gap-1.5 rounded-lg text-xs"><Power size={14} strokeWidth={1.75} /> End demo session</Button>
                </>
              ) : null}
              {selected.status === "paused" ? (
                <>
                  <Button onClick={() => setConfirmAction("resume")} className="studio-primary-button h-9 gap-1.5 text-xs"><Play size={14} strokeWidth={1.75} /> Resume</Button>
                  <Button onClick={() => setConfirmAction("extend")} variant="outline" className="studio-secondary-button h-9 gap-1.5 text-xs"><Timer size={14} strokeWidth={1.75} /> Extend 30m</Button>
                  <Button onClick={() => setConfirmAction("end")} variant="destructive" className="col-span-2 h-9 gap-1.5 rounded-lg text-xs"><Power size={14} strokeWidth={1.75} /> End demo session</Button>
                </>
              ) : null}
              {selected.status === "maintenance" ? <Button disabled className="col-span-2 h-9 gap-1.5 rounded-lg text-xs"><Wrench size={14} strokeWidth={1.75} /> Unavailable during service</Button> : null}
            </div>
            {selected.status === "available" || selected.status === "reserved" ? (
              <div className="space-y-1.5">
                <label htmlFor="start-game" className="text-xs font-medium text-studio-muted">Start with game</label>
                <Select value={game} onValueChange={(value) => value && setGame(value)}>
                  <SelectTrigger id="start-game" className="studio-select-trigger h-9 w-full border-studio-border bg-studio-bg text-studio-fg"><SelectValue>{game}</SelectValue></SelectTrigger>
                  <SelectContent className="studio-popover">{games.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            ) : null}
            <p className="text-xs leading-5 text-studio-muted">Actions update local demo state. Collect payment in POS or Cash Register after ending a session</p>
          </div>
        </Panel>
      </div>

      <Dialog open={confirmAction !== null} onOpenChange={(open) => !open && setConfirmAction(null)}>
        <DialogContent className="studio-dialog max-w-[430px]">
          {confirmAction ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-heading text-base font-semibold">{confirmLabel[confirmAction].title}</DialogTitle>
                <DialogDescription className="text-xs leading-5 text-studio-muted">{confirmLabel[confirmAction].description}</DialogDescription>
              </DialogHeader>
              <DialogFooter className="studio-dialog-footer mt-2 flex-row justify-end gap-2 border-0 bg-transparent p-0">
                <Button variant="outline" onClick={() => setConfirmAction(null)} className="studio-secondary-button h-9 text-xs">Cancel</Button>
                <Button onClick={performAction} className={cn("h-9 rounded-lg text-xs font-semibold", confirmAction === "end" ? "bg-rose-600 text-white hover:bg-rose-500" : "studio-primary-button")}>{confirmLabel[confirmAction].action}</Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
