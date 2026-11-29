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
  const session = sessions.find((item) => item.id === selected.sessionId);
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

  const confirmLabel: Record<StationAction, { title: string; description: string; action: string }> = {
    start: { title: `Start session on ${selected.id}?`, description: "This begins a simulated play session. You can pause, extend or end it at any time.", action: "Start session" },
    pause: { title: `Pause ${selected.id}?`, description: "The session timer will stop while the station remains assigned to this player.", action: "Pause session" },
    resume: { title: `Resume ${selected.id}?`, description: "The session timer will continue from the saved elapsed time.", action: "Resume session" },
    extend: { title: `Add 30 minutes?`, description: `This adds a 30 minute block to ${selected.id}. The demo session value will update using the hourly rate.`, action: "Add 30 minutes" },
    end: { title: `End the session on ${selected.id}?`, description: "This frees the station and records the session as complete. Payment collection happens separately in POS or Cash Register.", action: "End session" },
  };

  function performAction() {
    if (!confirmAction) return;
    runAction(selected.id, confirmAction, game);
    setConfirmAction(null);
  }

  return (
    <div>
      <PageHeader title="Live command centre" description="See what is happening at every station and respond without leaving the floor." eyebrow="Bandra Arena · live" actions={<div className="flex items-center gap-2 rounded-lg border border-studio-border bg-studio-surface px-3 py-2"><span className="studio-live-dot" /><span className="text-[10px] font-semibold">{activeSessionCount} live sessions</span></div>} />
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-studio-border bg-studio-surface/70 px-3 py-2.5">
        {filterOptions.slice(1).map((item) => <span key={item.value} className="inline-flex items-center gap-1.5 text-[9px] font-medium text-studio-muted"><span className={`size-1.5 rounded-full ${item.value === "active" ? "bg-studio-success" : item.value === "available" ? "bg-studio-cyan" : item.value === "reserved" ? "bg-studio-violet" : "bg-studio-warning"}`} />{item.label}<span className="font-mono text-studio-fg">{counts[item.value]}</span></span>)}
        <span className="ml-auto hidden items-center gap-1.5 text-[9px] text-studio-muted sm:flex"><Clock3 size={12} /> Auto-updating</span>
      </div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">{filterOptions.map((item) => <Button key={item.value} variant="ghost" size="sm" aria-pressed={filter === item.value} onClick={() => setFilter(item.value)} className={cn("h-8 rounded-lg px-2.5 text-[10px]", filter === item.value ? "bg-studio-raised text-studio-fg" : "text-studio-muted hover:text-studio-fg")}>{item.label}<span className="ml-1 rounded bg-studio-bg/70 px-1 py-0.5 font-mono text-[9px] text-studio-muted">{counts[item.value]}</span></Button>)}</div>
        <Button variant="ghost" size="sm" onClick={() => { setFilter("all"); setSelectedId("PC-01"); }} className="h-8 gap-1.5 text-[10px] text-studio-muted"><RotateCcw size={12} /> Reset view</Button>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,.75fr)]">
        <div className="min-w-0">
          <div className="mb-2 flex items-center justify-between"><SectionTitle title="Gaming floor" detail={`${filteredStations.length} stations · grouped by play zone`} /><span className="font-mono text-[9px] text-studio-muted">MUM-01</span></div>
          <div className="studio-command-station-grid grid grid-cols-2 gap-2 min-[560px]:grid-cols-3 lg:grid-cols-4">
            {filteredStations.map((station) => {
              const active = station.status === "active";
              const paused = station.status === "paused";
              const selectedStation = station.id === selectedId;
              const Icon = station.type === "PC" ? Monitor : station.type === "PS5" ? Gamepad2 : Headset;
              const tone = station.status === "active" ? "text-studio-success" : station.status === "available" ? "text-studio-cyan" : station.status === "reserved" ? "text-studio-violet" : station.status === "paused" ? "text-studio-warning" : "text-studio-muted";
              return (
                <button key={station.id} type="button" onClick={() => { setSelectedId(station.id); playInteractionCue("select", "studio"); }} onPointerMove={(event) => { if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; const rect = event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`); event.currentTarget.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`); }} onPointerLeave={(event) => { event.currentTarget.style.removeProperty("--pointer-x"); event.currentTarget.style.removeProperty("--pointer-y"); }} aria-pressed={selectedStation} className={cn("studio-cursor-glow group relative flex min-h-[111px] flex-col items-center justify-center overflow-hidden rounded-xl border p-3 text-center transition duration-150 hover:-translate-y-0.5 hover:border-studio-border sm:min-h-[120px]", selectedStation ? "border-studio-lime bg-studio-lime/[.055] shadow-[0_0_18px_rgba(189,121,85,.12)]" : "border-studio-border bg-studio-surface", station.status === "maintenance" && "opacity-75")}>
                  <span className={cn("absolute right-2 top-2 size-1.5 rounded-full", station.status === "active" ? "bg-studio-success" : station.status === "available" ? "bg-studio-cyan" : station.status === "reserved" ? "bg-studio-violet" : station.status === "paused" ? "bg-studio-warning" : "bg-studio-warning")} />
                  <Icon size={16} className={cn("mb-1.5", tone)} strokeWidth={1.9} />
                  <span className="font-mono text-[10px] font-semibold text-studio-fg">{station.id}</span>
                  <span className="mt-1 text-[9px] text-studio-muted">{statusLabel[station.status]}</span>
                  {active || paused ? <span className={cn("mt-0.5 font-mono text-[10px] font-bold tabular-nums", active ? "text-studio-lime" : "text-studio-warning")}>{elapsedLabel(station.elapsedMinutes ?? 0, active ? ticker : 0)}</span> : station.status === "reserved" ? <span className="mt-0.5 text-[8px] text-studio-violet">Next up</span> : station.status === "maintenance" ? <span className="mt-0.5 text-[8px] text-studio-muted">Service mode</span> : null}
                </button>
              );
            })}
          </div>
          {!filteredStations.length ? <div className="mt-3 rounded-xl border border-dashed border-studio-border p-8 text-center text-xs text-studio-muted">No stations match this filter.</div> : null}
          <div className="mt-3 flex flex-wrap gap-2">{[...new Set(stations.map((station) => station.zone))].map((zone) => <span key={zone} className="rounded-md border border-studio-border bg-studio-surface px-2 py-1 text-[9px] text-studio-muted">{zone} · {stations.filter((station) => station.zone === zone).length}</span>)}</div>
        </div>

        <Panel className="h-fit min-w-0 p-0">
          <div className="flex items-center justify-between border-b border-studio-border px-4 py-3.5"><div className="flex items-center gap-2.5"><span className="grid size-8 place-items-center rounded-lg bg-studio-lime/10 text-studio-lime"><Monitor size={15} /></span><div><p className="font-heading text-sm font-bold">{selected.id}</p><p className="text-[9px] text-studio-muted">{selected.zone}</p></div></div><StatusPill status={selected.status} /></div>
          <div className="space-y-3.5 p-4">
            {session ? <div className="rounded-lg border border-studio-border bg-studio-bg/80 p-3"><div className="flex items-center justify-between gap-3"><span className="text-[9px] text-studio-muted">Current player</span><span className="text-[9px] font-mono text-studio-muted">{session.id}</span></div><p className="mt-1 text-xs font-semibold">{session.customer}</p><p className="mt-0.5 text-[10px] text-studio-muted">{session.game} · {elapsedLabel(session.durationMinutes, selected.status === "active" ? ticker : 0)}</p></div> : <div className="rounded-lg border border-dashed border-studio-border bg-studio-bg/60 p-3"><p className="text-[10px] font-semibold">{selected.status === "reserved" ? "Reservation on this station" : selected.status === "maintenance" ? "Station is in service mode" : "Ready for the next player"}</p><p className="mt-1 text-[9px] leading-4 text-studio-muted">{selected.note ?? (selected.status === "available" ? "Start a walk-in session when your player is ready." : selected.status === "maintenance" ? "Availability is paused until the service check is complete." : "Review the reservation details in Bookings.")}</p></div>}
            <div className="space-y-2 border-b border-studio-border pb-3.5"><div className="flex justify-between gap-3 text-[10px]"><span className="text-studio-muted">Hourly rate</span><span className="font-semibold">{formatINR(selected.hourlyRatePaise)} <span className="font-normal text-studio-muted">/hr</span></span></div><div className="flex justify-between gap-3 text-[10px]"><span className="text-studio-muted">Session elapsed</span><span className="font-mono font-semibold tabular-nums">{session ? elapsedLabel(session.durationMinutes, selected.status === "active" ? ticker : 0) : "—"}</span></div><div className="flex justify-between gap-3 text-[10px]"><span className="text-studio-muted">Current charge · estimate</span><span className="font-heading text-sm font-bold text-studio-lime">{session ? formatINR(chargePaise) : "—"}</span></div></div>
            <div className="grid grid-cols-2 gap-2">
              {selected.status === "available" || selected.status === "reserved" ? <Button onClick={() => setConfirmAction("start")} className="studio-primary-button col-span-2 h-9 gap-2 text-[10px]"><Play size={13} /> Start session</Button> : null}
              {selected.status === "active" ? <><Button onClick={() => setConfirmAction("pause")} variant="outline" className="studio-secondary-button h-9 gap-1.5 text-[10px]"><Pause size={13} /> Pause</Button><Button onClick={() => setConfirmAction("extend")} variant="outline" className="studio-secondary-button h-9 gap-1.5 text-[10px]"><Timer size={13} /> Extend 30m</Button><Button onClick={() => setConfirmAction("end")} variant="destructive" className="col-span-2 h-9 gap-1.5 rounded-lg text-[10px]"><Power size={13} /> End demo session</Button></> : null}
              {selected.status === "paused" ? <><Button onClick={() => setConfirmAction("resume")} className="studio-primary-button h-9 gap-1.5 text-[10px]"><Play size={13} /> Resume</Button><Button onClick={() => setConfirmAction("extend")} variant="outline" className="studio-secondary-button h-9 gap-1.5 text-[10px]"><Timer size={13} /> Extend 30m</Button><Button onClick={() => setConfirmAction("end")} variant="destructive" className="col-span-2 h-9 gap-1.5 rounded-lg text-[10px]"><Power size={13} /> End demo session</Button></> : null}
              {selected.status === "maintenance" ? <Button disabled className="col-span-2 h-9 gap-1.5 rounded-lg text-[10px]"><Wrench size={13} /> Actions unavailable during service</Button> : null}
            </div>
            {selected.status === "available" || selected.status === "reserved" ? <div className="space-y-1.5"><label htmlFor="start-game" className="text-[9px] font-semibold text-studio-muted">Start with game</label><Select value={game} onValueChange={(value) => value && setGame(value)}><SelectTrigger id="start-game" className="studio-select-trigger h-9 w-full border-studio-border bg-studio-bg text-studio-fg"><SelectValue>{game}</SelectValue></SelectTrigger><SelectContent className="studio-popover">{games.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></div> : null}
            <p className="text-[9px] leading-4 text-studio-muted">All actions here affect typed demo state only. End a session before collecting payment in POS or Cash Register.</p>
          </div>
        </Panel>
      </div>

      <Dialog open={confirmAction !== null} onOpenChange={(open) => !open && setConfirmAction(null)}>
        <DialogContent className="studio-dialog max-w-[430px]">
          {confirmAction ? <><DialogHeader><DialogTitle className="font-heading text-base font-bold">{confirmLabel[confirmAction].title}</DialogTitle><DialogDescription className="text-xs leading-5 text-studio-muted">{confirmLabel[confirmAction].description}</DialogDescription></DialogHeader><DialogFooter className="studio-dialog-footer mt-2 flex-row justify-end gap-2 border-0 bg-transparent p-0"><Button variant="outline" onClick={() => setConfirmAction(null)} className="studio-secondary-button h-9 text-xs">Cancel</Button><Button onClick={performAction} className={cn("h-9 rounded-lg text-xs font-semibold", confirmAction === "end" ? "bg-rose-500 text-white hover:bg-rose-400" : "studio-primary-button")}>{confirmLabel[confirmAction].action}</Button></DialogFooter></> : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
