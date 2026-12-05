"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Coffee, Lock, Monitor, Pause, Play, Plus, ReceiptIndianRupee, Square, Unlock } from "lucide-react";
import { Badge } from "@nexus/ui/components/ui/badge";
import { Button } from "@nexus/ui/components/ui/button";
import { Input } from "@nexus/ui/components/ui/input";
import { Label } from "@nexus/ui/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@nexus/ui/components/ui/select";
import { CurrencyText, EmptyState, PageHeader, Panel, StatusPill } from "@/components/studio/studio-ui";
import { formatINR, methodLabel, sessionChargePaise, statusLabel, type PaymentMethod, type StationStatus } from "@/lib/studio-data";
import { useStudioStore } from "@/lib/studio-store";
import { cn } from "@nexus/ui/lib/utils";

const games = ["Valorant", "Counter-Strike 2", "EA SPORTS FC 26", "Apex Legends", "Beat Saber"];
const filterTabs: Array<{ value: "all" | StationStatus; label: string }> = [
  { value: "all", label: "All stations" },
  { value: "active", label: "Active" },
  { value: "available", label: "Available" },
  { value: "paused", label: "Paused" },
  { value: "reserved", label: "Reserved" },
  { value: "maintenance", label: "Maintenance" },
];

export function CommandPage() {
  const stations = useStudioStore((state) => state.stations);
  const lockedStationIds = useStudioStore((state) => state.lockedStationIds);
  const bookings = useStudioStore((state) => state.bookings);
  const sessions = useStudioStore((state) => state.sessions);
  const sessionSnacks = useStudioStore((state) => state.sessionSnacks);
  const products = useStudioStore((state) => state.products);
  const khataAccounts = useStudioStore((state) => state.khataAccounts);
  const focusedStationId = useStudioStore((state) => state.focusedStationId);
  const setFocusedStation = useStudioStore((state) => state.setFocusedStation);
  const lastSettledTxId = useStudioStore((state) => state.lastSettledTxId);

  const runAction = useStudioStore((state) => state.runStationAction);
  const toggleLock = useStudioStore((state) => state.toggleStationLock);
  const addCartProduct = useStudioStore((state) => state.addCartProduct);
  const attachCartToSession = useStudioStore((state) => state.attachCartToSession);
  const clearCart = useStudioStore((state) => state.clearCart);
  const settleSessionBill = useStudioStore((state) => state.settleSessionBill);
  const setToast = useStudioStore((state) => state.setToast);

  const [filter, setFilter] = useState<"all" | StationStatus>("all");
  const [game, setGame] = useState(games[0]);
  const [quickSnackId, setQuickSnackId] = useState("PR-02");
  const [settleMethod, setSettleMethod] = useState<PaymentMethod>("upi-manual");
  const [upiRef, setUpiRef] = useState("");
  const [selectedKhataId, setSelectedKhataId] = useState(khataAccounts[0]?.id ?? "");

  const visible = stations.filter((station) => filter === "all" || station.status === filter);
  const selected = stations.find((station) => station.id === focusedStationId) ?? visible[0] ?? stations[0];
  const isLocked = selected ? lockedStationIds.includes(selected.id) : false;

  const activeSession = selected?.sessionId ? sessions.find((s) => s.id === selected.sessionId) : undefined;
  const linkedBooking = activeSession?.bookingId ? bookings.find((b) => b.id === activeSession.bookingId) : undefined;
  const conflictBooking = selected
    ? bookings.find((booking) => booking.stationId === selected.id && booking.status !== "cancelled" && booking.status !== "arrived")
    : undefined;

  const activeSnacks = selected?.sessionId
    ? sessionSnacks.filter((line) => line.sessionId === selected.sessionId)
    : [];
  const snackTotalPaise = activeSnacks.reduce((sum, line) => sum + line.totalPaise, 0);
  const sessionFeePaise = selected ? sessionChargePaise(selected.hourlyRatePaise, selected.elapsedMinutes ?? 0) : 0;
  const totalBillPaise = sessionFeePaise + snackTotalPaise;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || !selected) return;
      const key = event.key.toLowerCase();
      if (key === "s" && selected.status === "available") runAction(selected.id, "start", game);
      if (key === "p" && selected.status === "active") runAction(selected.id, "pause");
      if (key === "r" && selected.status === "paused") runAction(selected.id, "resume");
      if (key === "l") toggleLock(selected.id);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [game, runAction, selected, toggleLock]);

  function addQuickSnackToBill() {
    if (!selected?.sessionId) {
      setToast("Start play on a station before adding food to its bill.");
      return;
    }
    clearCart();
    addCartProduct(quickSnackId);
    attachCartToSession(selected.sessionId);
  }

  function handleEndAndSettle(useKhata = false) {
    if (!selected) return;
    settleSessionBill({
      stationId: selected.id,
      totalPaise: totalBillPaise,
      method: settleMethod,
      reference: upiRef,
      khataId: useKhata ? selectedKhataId : undefined,
    });
    setUpiRef("");
  }

  const activeCount = stations.filter((station) => station.status === "active").length;
  const availableCount = stations.filter((station) => station.status === "available").length;
  const actualLockedCount = stations.filter((station) => lockedStationIds.includes(station.id)).length;

  return (
    <div>
      <PageHeader
        title="Live floor"
        description="Working counter board across all 15 stations: Check in bookings, Start play, Lock PC to pending bill, Add food & End & settle."
        eyebrow="Today · Working board"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="studio-badge studio-badge-lime font-mono">{activeCount} active</span>
            <span className="studio-badge studio-badge-cyan font-mono">{availableCount} free</span>
            <span className="studio-badge studio-badge-warning font-mono">{actualLockedCount} locked</span>
          </div>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-studio-border bg-studio-surface px-3.5 py-2.5 text-xs">
        <span className="text-studio-muted">
          Story flow: <Link href="/studio/bookings" className="text-studio-fg underline-offset-4 hover:underline">Bookings</Link> →{" "}
          <strong className="text-studio-lime">Live floor</strong> →{" "}
          <Link href="/studio/sessions" className="text-studio-fg underline-offset-4 hover:underline">Sessions</Link> →{" "}
          <Link href="/studio/pos" className="text-studio-fg underline-offset-4 hover:underline">Food, drinks &amp; running tabs</Link> →{" "}
          <Link href="/studio/finance" className="text-studio-fg underline-offset-4 hover:underline">My statement</Link>
        </span>
        {lastSettledTxId ? (
          <Link href={`/studio/finance?tx=${lastSettledTxId}`} className="inline-flex items-center gap-1 font-mono font-semibold text-studio-lime hover:underline">
            Last bill {lastSettledTxId} on My statement <ArrowRight size={12} />
          </Link>
        ) : null}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {filterTabs.map((tab) => {
          const count = tab.value === "all" ? stations.length : stations.filter((station) => station.status === tab.value).length;
          return (
            <Button
              key={tab.value}
              type="button"
              variant="outline"
              onClick={() => setFilter(tab.value)}
              className={cn(
                "min-h-11 rounded-lg border px-3 text-xs font-medium transition sm:min-h-9",
                filter === tab.value
                  ? "border-studio-lime/40 bg-studio-lime/10 text-studio-lime"
                  : "border-studio-border bg-studio-surface text-studio-muted hover:text-studio-fg",
              )}
            >
              {tab.label}
              <span className="ml-1.5 font-mono opacity-80">{count}</span>
            </Button>
          );
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_390px]">
        {visible.length === 0 ? (
          <EmptyState
            title="No stations match"
            detail="Clear the status filter to inspect all 15 stations."
            icon={Monitor}
            action={<Button onClick={() => setFilter("all")} className="studio-primary-button min-h-11 text-xs">Show all stations</Button>}
          />
        ) : (
          <div className="studio-command-station-grid grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {visible.map((station) => {
              const selectedCard = selected?.id === station.id;
              const stationLocked = lockedStationIds.includes(station.id);
              const bill = station.elapsedMinutes ? sessionChargePaise(station.hourlyRatePaise, station.elapsedMinutes) : 0;
              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => setFocusedStation(station.id)}
                  className={cn(
                    "studio-station-card min-h-[126px] text-left",
                    selectedCard && "is-selected",
                    station.status === "maintenance" && "opacity-75",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-heading text-base font-semibold tracking-tight text-studio-fg">{station.id}</span>
                      <span className="mt-0.5 block text-xs text-studio-muted">{station.type} · {station.zone}</span>
                    </div>
                    <StatusPill status={station.status} label={statusLabel[station.status]} />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-studio-fg">
                      {station.customer ?? station.note ?? "Ready for walk-in"}
                    </span>
                    <span className={cn("inline-flex shrink-0 items-center gap-1 font-mono text-[11px]", stationLocked ? "text-studio-warning" : "text-studio-success")}>
                      {stationLocked ? <Lock size={11} /> : <Unlock size={11} />}
                      {stationLocked ? "Locked" : "Unlocked"}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between border-t border-studio-border/80 pt-2 text-xs">
                    <span className="truncate text-studio-muted">{station.game ?? `${formatINR(station.hourlyRatePaise)}/hr`}</span>
                    <span className="font-mono font-semibold text-studio-fg">
                      {station.elapsedMinutes ? `${station.elapsedMinutes}m · ${formatINR(bill)}` : `${formatINR(station.hourlyRatePaise)}/hr`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {selected ? (
          <Panel className="h-fit xl:sticky xl:top-20">
            <div className="flex items-start justify-between gap-3 border-b border-studio-border pb-3.5">
              <div>
                <p className="font-mono text-xs text-studio-muted">{selected.zone}</p>
                <h2 className="mt-0.5 font-heading text-xl font-semibold text-studio-fg">{selected.id}</h2>
                {linkedBooking ? (
                  <Link href="/studio/bookings" className="mt-0.5 inline-block font-mono text-[11px] text-studio-cyan hover:underline">
                    From booking {linkedBooking.id}
                  </Link>
                ) : null}
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <StatusPill status={selected.status} />
                <Badge className={isLocked ? "studio-badge studio-badge-warning font-mono" : "studio-badge studio-badge-lime font-mono"}>
                  {isLocked ? "Locked (pending bill)" : "Unlocked"}
                </Badge>
              </div>
            </div>

            {conflictBooking ? (
              <div className="mt-3.5 flex items-start gap-2.5 rounded-lg border border-studio-warning/40 bg-studio-warning/10 p-3 text-xs text-studio-fg">
                <AlertTriangle size={15} className="mt-0.5 shrink-0 text-studio-warning" />
                <div>
                  <p className="font-semibold">Upcoming online booking conflict guard</p>
                  <p className="mt-0.5 text-studio-muted">
                    {conflictBooking.customer} holds {conflictBooking.id}. Keep walk-in time clear before arrival or Check in.
                  </p>
                </div>
              </div>
            ) : null}

            <div className="mt-4 space-y-2 rounded-lg border border-studio-border bg-studio-bg p-3 text-xs">
              <div className="flex justify-between gap-3">
                <span className="text-studio-muted">Customer</span>
                <span className="font-semibold text-studio-fg">{selected.customer ?? "Walk-in available"}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-studio-muted">Hourly rate</span>
                <CurrencyText amountPaise={selected.hourlyRatePaise} className="font-semibold" />
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-studio-muted">Play elapsed</span>
                <span className="font-mono font-semibold">{selected.elapsedMinutes ? `${selected.elapsedMinutes} min` : "0 min"}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-studio-muted">Session time charge</span>
                <CurrencyText amountPaise={sessionFeePaise} className="font-semibold" />
              </div>
              <div className="flex justify-between gap-3 border-t border-studio-border/80 pt-2">
                <span className="text-studio-muted">Food added ({activeSnacks.length})</span>
                <CurrencyText amountPaise={snackTotalPaise} className="font-semibold text-studio-cyan" />
              </div>
              <div className="flex justify-between gap-3 border-t border-studio-border pt-2">
                <span className="font-medium text-studio-fg">Bill total (time + food)</span>
                <CurrencyText amountPaise={totalBillPaise} className="font-semibold text-studio-lime" />
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <label className="block text-xs font-medium text-studio-muted">Game for Start play</label>
              <Select value={game} onValueChange={(value) => value && setGame(value)}>
                <SelectTrigger className="h-11 border-studio-border bg-studio-bg text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="studio-popover">
                  {games.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-studio-muted">Add food onto this session bill</label>
                {selected.sessionId ? (
                  <Link href={`/studio/pos?session=${selected.sessionId}`} className="text-[11px] text-studio-lime hover:underline">
                    Full counter →
                  </Link>
                ) : null}
              </div>
              <div className="flex gap-2">
                <Select value={quickSnackId} onValueChange={(value) => value && setQuickSnackId(value)}>
                  <SelectTrigger aria-label="Select snack to add to bill" className="h-11 flex-1 border-studio-border bg-studio-bg text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="studio-popover">
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name} ({formatINR(product.pricePaise)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  onClick={addQuickSnackToBill}
                  className="studio-secondary-button min-h-11 shrink-0 gap-1 px-3 text-xs"
                >
                  <Coffee size={13} /> Add food
                </Button>
              </div>
            </div>

            {(selected.status === "active" || selected.status === "paused") ? (
              <div className="mt-4 space-y-2.5 rounded-xl border border-studio-border bg-studio-bg/60 p-3">
                <p className="text-xs font-semibold text-studio-fg">Collect payment for End &amp; settle</p>
                <Select value={settleMethod} onValueChange={(v) => v && setSettleMethod(v as PaymentMethod)}>
                  <SelectTrigger aria-label="Payment method" className="h-11 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="studio-popover">
                    {(["upi-manual", "cash", "online"] as const).map((m) => (
                      <SelectItem key={m} value={m}>{methodLabel[m]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {settleMethod === "upi-manual" ? (
                  <div className="space-y-1">
                    <Label htmlFor="live-upi-ref" className="text-[11px] text-studio-muted">UPI reference number (optional)</Label>
                    <Input id="live-upi-ref" value={upiRef} onChange={(e) => setUpiRef(e.target.value)} placeholder="Type UPI reference number" className="h-11 font-mono text-xs" />
                  </div>
                ) : null}
                <div className="flex gap-2">
                  <Button onClick={() => handleEndAndSettle(false)} className="studio-primary-button min-h-11 flex-1 gap-1.5 text-xs">
                    <Square size={13} /> End &amp; settle ({formatINR(totalBillPaise)})
                  </Button>
                </div>
                {khataAccounts.length > 0 ? (
                  <div className="flex gap-2 pt-1">
                    <Select value={selectedKhataId} onValueChange={(v) => v && setSelectedKhataId(v)}>
                      <SelectTrigger aria-label="Khata regular account" className="h-11 flex-1 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="studio-popover">
                        {khataAccounts.map((k) => <SelectItem key={k.id} value={k.id}>{k.customer}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Button type="button" variant="outline" onClick={() => handleEndAndSettle(true)} className="studio-secondary-button min-h-11 shrink-0 text-xs">
                      Put on khata
                    </Button>
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="mt-4 grid grid-cols-2 gap-2">
              {selected.status === "available" || selected.status === "reserved" ? (
                <Button onClick={() => runAction(selected.id, "start", game)} className="studio-primary-button col-span-2 min-h-11 gap-2 text-xs">
                  <Play size={14} /> Start play &amp; unlock
                </Button>
              ) : null}
              {selected.status === "active" ? (
                <>
                  <Button variant="outline" onClick={() => runAction(selected.id, "pause")} className="studio-secondary-button min-h-11 gap-1.5 text-xs">
                    <Pause size={13} /> Pause
                  </Button>
                  <Button variant="outline" onClick={() => runAction(selected.id, "extend")} className="studio-secondary-button min-h-11 gap-1.5 text-xs">
                    <Plus size={13} /> +30m
                  </Button>
                </>
              ) : null}
              {selected.status === "paused" ? (
                <Button variant="outline" onClick={() => runAction(selected.id, "resume")} className="studio-secondary-button col-span-2 min-h-11 gap-1.5 text-xs">
                  <Play size={13} /> Resume
                </Button>
              ) : null}
              <Button
                type="button"
                variant="outline"
                onClick={() => toggleLock(selected.id)}
                className="studio-secondary-button col-span-2 min-h-11 gap-2 text-xs"
              >
                {isLocked ? <Unlock size={13} /> : <Lock size={13} />}
                {isLocked ? "Unlock PC" : "Lock PC to bill"}
              </Button>
              <Button nativeButton={false} render={<Link href="/studio/finance" />} variant="ghost" className="col-span-2 min-h-11 justify-center gap-1.5 text-xs text-studio-lime">
                <ReceiptIndianRupee size={13} /> View settled bills on My statement
              </Button>
            </div>
          </Panel>
        ) : null}
      </div>
    </div>
  );
}
