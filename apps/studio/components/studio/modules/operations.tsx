"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { addDays, format, isSameDay, startOfWeek } from "date-fns";
import { ArrowLeft, ArrowRight, CalendarPlus, Check, Gamepad2, Monitor, Pause, Play, Plus, Timer } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@nexus/ui/components/ui/dialog";
import { Input } from "@nexus/ui/components/ui/input";
import { Label } from "@nexus/ui/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@nexus/ui/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@nexus/ui/components/ui/tabs";
import { CurrencyText, DataTable, PageHeader, Panel, SectionTitle, StatusPill } from "@/components/studio/studio-ui";
import { formatINR, formatLocalDateKey, sessionChargePaise, statusLabel, type Booking, type Session, type Station, type StationStatus } from "@/lib/studio-data";
import { useStudioStore } from "@/lib/studio-store";
import { cn } from "@nexus/ui/lib/utils";

const stationSchema = z.object({
  type: z.enum(["PC", "PS5", "VR"]),
  number: z.string().trim().min(1, "Enter a station number."),
  zone: z.string().trim().min(2, "Choose a play zone."),
  hourlyRateRupees: z.coerce.number().int().min(50, "Rate must be at least ₹50.").max(2500, "Rate must be below ₹2,500."),
});
type StationFormInput = z.input<typeof stationSchema>;
type StationForm = z.output<typeof stationSchema>;

export function StationsPage() {
  const stations = useStudioStore((state) => state.stations);
  const lockedStationIds = useStudioStore((state) => state.lockedStationIds);
  const setStatus = useStudioStore((state) => state.setStationStatus);
  const createStation = useStudioStore((state) => state.createStation);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const form = useForm<StationFormInput, unknown, StationForm>({ resolver: zodResolver(stationSchema), defaultValues: { type: "PC", number: "11", zone: "Neon PC bay", hourlyRateRupees: 150 } });
  const filtered = filter === "all" ? stations : stations.filter((station) => station.status === filter);

  const columns: ColumnDef<Station, unknown>[] = [
    { accessorKey: "id", header: "Station", cell: ({ row }) => <span className="font-mono text-xs font-semibold">{row.original.id}</span> },
    { accessorKey: "type", header: "Platform", cell: ({ row }) => <span className="inline-flex items-center gap-2"><span className="grid size-6 place-items-center rounded-md bg-studio-raised text-studio-muted"><Monitor size={13} /></span>{row.original.type === "PC" ? "Gaming PC" : row.original.type === "PS5" ? "PlayStation 5" : "VR station"}</span> },
    { accessorKey: "zone", header: "Play zone", cell: ({ row }) => <span className="text-studio-muted">{row.original.zone}</span> },
    { accessorKey: "hourlyRatePaise", header: "Rate / hour", cell: ({ row }) => <CurrencyText amountPaise={row.original.hourlyRatePaise} className="font-semibold" /> },
    {
      id: "lock",
      header: "Lock agent",
      cell: ({ row }) => (
        <span className="font-mono text-xs text-studio-muted">
          {lockedStationIds.includes(row.original.id) ? "Locked" : "Unlocked"}
        </span>
      ),
    },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <StatusPill status={row.original.status} /> },
    {
      id: "action",
      header: "Change state",
      enableSorting: false,
      cell: ({ row }) => (
        <Select value={row.original.status} onValueChange={(value) => value && setStatus(row.original.id, value as StationStatus)}>
          <SelectTrigger aria-label={`Update ${row.original.id} status`} className="studio-select-trigger h-9 w-[145px] border-studio-border bg-studio-bg text-xs">
            <SelectValue>{statusLabel[row.original.status]}</SelectValue>
          </SelectTrigger>
          <SelectContent className="studio-popover">
            {(["available", "active", "reserved", "maintenance"] as StationStatus[]).map((status) => (
              <SelectItem key={status} value={status}>{statusLabel[status]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
  ];

  function submit(values: StationForm) {
    createStation({ type: values.type, number: values.number, zone: values.zone, status: "available", hourlyRatePaise: values.hourlyRateRupees * 100 });
    setOpen(false);
    form.reset({ ...values, number: String(Number(values.number) + 1) });
  }

  return (
    <div>
      <PageHeader
        title="Stations"
        description="Inventory, specs, hourly rates and lock-agent settings for all 15 stations. Visit Live floor to operate play."
        eyebrow="Setup · Inventory & rates"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button nativeButton={false} render={<Link href="/studio/command" />} variant="outline" className="studio-secondary-button min-h-11 gap-1.5 text-xs sm:min-h-9">
              <Gamepad2 size={14} /> Open Live floor
            </Button>
            <Button onClick={() => setOpen(true)} className="studio-primary-button min-h-11 gap-2 text-xs sm:min-h-9">
              <Plus size={15} /> Add station
            </Button>
          </div>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {([
          ["Total stations", stations.length, "Consistent across Today & Live floor"],
          ["Available now", stations.filter((item) => item.status === "available").length, "Ready for walk-ins"],
          ["In session", stations.filter((item) => ["active", "paused"].includes(item.status)).length, "Active or paused"],
          ["Locked on floor", stations.filter((item) => lockedStationIds.includes(item.id)).length, "Tied to unpaid/idle lock"],
        ] as const).map(([label, value, detail], index) => (
          <Panel key={label} className="min-h-[94px] p-3.5">
            <p className="text-xs text-studio-muted">{label}</p>
            <p className={cn("mt-1.5 font-heading text-[22px] font-semibold", index === 1 ? "text-studio-lime" : "text-studio-fg")}>{value}</p>
            <p className="mt-1 text-xs text-studio-muted">{detail}</p>
          </Panel>
        ))}
      </div>

      <Panel padding={false}>
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
          <SectionTitle title="Station inventory" detail="All changes sync immediately with Live floor and Bookings." />
          <div className="flex items-center gap-2">
            <Label htmlFor="station-filter" className="sr-only">Filter station status</Label>
            <Select value={filter} onValueChange={(value) => value && setFilter(value)}>
              <SelectTrigger id="station-filter" className="studio-select-trigger h-11 min-w-[150px] border-studio-border bg-studio-bg sm:h-9">
                <SelectValue>{filter === "all" ? "All states" : statusLabel[filter as StationStatus]}</SelectValue>
              </SelectTrigger>
              <SelectContent className="studio-popover">
                <SelectItem value="all">All states</SelectItem>
                {(["available", "active", "paused", "reserved", "maintenance"] as StationStatus[]).map((item) => (
                  <SelectItem key={item} value={item}>{statusLabel[item]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DataTable
          data={filtered}
          columns={columns}
          searchPlaceholder="Search station, zone or platform…"
          emptyTitle="No stations in this state"
          emptyDescription="Choose another state or add a station to this outlet."
          pageSize={10}
          mobileCard={(row) => (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-sm font-semibold text-studio-fg">{row.id} · {row.type}</p>
                  <p className="text-xs text-studio-muted">{row.zone} · {lockedStationIds.includes(row.id) ? "Locked" : "Unlocked"}</p>
                </div>
                <StatusPill status={row.status} />
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-studio-border/80 pt-2.5">
                <CurrencyText amountPaise={row.hourlyRatePaise} className="text-sm font-semibold" />
                <Select value={row.status} onValueChange={(value) => value && setStatus(row.id, value as StationStatus)}>
                  <SelectTrigger aria-label={`Update ${row.id} status`} className="studio-select-trigger min-h-11 w-[150px] border-studio-border bg-studio-bg text-xs">
                    <SelectValue>{statusLabel[row.status]}</SelectValue>
                  </SelectTrigger>
                  <SelectContent className="studio-popover">
                    {(["available", "active", "reserved", "maintenance"] as StationStatus[]).map((status) => (
                      <SelectItem key={status} value={status}>{statusLabel[status]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        />
      </Panel>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="studio-dialog max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="font-heading text-base">Add a gaming station</DialogTitle>
            <DialogDescription className="text-xs text-studio-muted">Add a station to Bandra Arena inventory.</DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="station-type" className="text-xs text-studio-muted">Platform</Label>
                <select id="station-type" {...form.register("type")} className="studio-native-select h-11">
                  <option value="PC">Gaming PC</option>
                  <option value="PS5">PlayStation 5</option>
                  <option value="VR">VR station</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="station-number" className="text-xs text-studio-muted">Station number</Label>
                <Input id="station-number" {...form.register("number")} className="studio-input h-11 text-xs" />
                {form.formState.errors.number ? <p className="text-xs text-studio-danger">{form.formState.errors.number.message}</p> : null}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="station-zone" className="text-xs text-studio-muted">Play zone</Label>
              <Input id="station-zone" {...form.register("zone")} className="studio-input h-11 text-xs" />
              {form.formState.errors.zone ? <p className="text-xs text-studio-danger">{form.formState.errors.zone.message}</p> : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="station-rate" className="text-xs text-studio-muted">Rate per hour (₹)</Label>
              <Input id="station-rate" type="number" min={50} step={1} {...form.register("hourlyRateRupees", { valueAsNumber: true })} className="studio-input h-11 text-xs" />
              {form.formState.errors.hourlyRateRupees ? <p className="text-xs text-studio-danger">{form.formState.errors.hourlyRateRupees.message}</p> : null}
            </div>
            <DialogFooter className="studio-dialog-footer flex-row justify-end gap-2 border-0 bg-transparent p-0">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} className="studio-secondary-button min-h-11 text-xs sm:min-h-9">Cancel</Button>
              <Button type="submit" className="studio-primary-button min-h-11 text-xs sm:min-h-9">Add station</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function SessionsPage() {
  const router = useRouter();
  const sessions = useStudioStore((state) => state.sessions);
  const sessionSnacks = useStudioStore((state) => state.sessionSnacks);
  const runAction = useStudioStore((state) => state.runStationAction);
  const setFocusedStation = useStudioStore((state) => state.setFocusedStation);
  const [scope, setScope] = useState("all");

  const filtered = sessions.filter((session) => scope === "all" || session.status === scope);

  function sessionCombinedTotal(session: Session) {
    const timePaise = sessionChargePaise(session.ratePaise, session.durationMinutes);
    const snacksPaise = sessionSnacks.filter((s) => s.sessionId === session.id).reduce((sum, s) => sum + s.totalPaise, 0);
    return { timePaise, snacksPaise, totalPaise: timePaise + snacksPaise };
  }

  function jumpToSettle(stationId: string) {
    setFocusedStation(stationId);
    router.push("/studio/command");
  }

  const columns: ColumnDef<Session, unknown>[] = [
    {
      accessorKey: "id",
      header: "Session",
      cell: ({ row }) => (
        <div>
          <span className="font-mono text-xs font-semibold">{row.original.id}</span>
          {row.original.bookingId ? (
            <Link href="/studio/bookings" className="mt-0.5 block font-mono text-[11px] text-studio-cyan hover:underline">
              From {row.original.bookingId}
            </Link>
          ) : null}
        </div>
      ),
    },
    { accessorKey: "customer", header: "Player", cell: ({ row }) => <span className="font-medium">{row.original.customer}</span> },
    { accessorKey: "stationId", header: "Station", cell: ({ row }) => <span className="rounded-md border border-studio-border bg-studio-bg px-2 py-1 font-mono text-xs">{row.original.stationId}</span> },
    { accessorKey: "game", header: "Game", cell: ({ row }) => <span className="text-studio-muted">{row.original.game}</span> },
    { accessorKey: "durationMinutes", header: "Duration", cell: ({ row }) => <span className="font-mono tabular-nums">{Math.floor(row.original.durationMinutes / 60)}h {row.original.durationMinutes % 60}m</span> },
    {
      id: "amount",
      header: "Current value",
      accessorFn: (session) => sessionCombinedTotal(session).totalPaise,
      cell: ({ row }) => {
        const totals = sessionCombinedTotal(row.original);
        return (
          <div>
            <CurrencyText amountPaise={totals.totalPaise} className="font-semibold text-studio-lime" />
            {totals.snacksPaise > 0 ? (
              <span className="mt-0.5 block font-mono text-[11px] text-studio-muted">incl. {formatINR(totals.snacksPaise)} food</span>
            ) : null}
          </div>
        );
      },
    },
    { accessorKey: "status", header: "State", cell: ({ row }) => <StatusPill status={row.original.status} /> },
    {
      id: "actions",
      header: "Actions",
      enableSorting: false,
      cell: ({ row }) => {
        if (row.original.status === "completed") {
          return (
            <Link href="/studio/finance" className="font-mono text-xs text-studio-lime hover:underline">
              My statement →
            </Link>
          );
        }
        return (
          <div className="flex flex-wrap gap-1.5">
            {row.original.status === "active" ? (
              <Button variant="outline" size="xs" onClick={() => runAction(row.original.stationId, "pause")} className="studio-secondary-button min-h-8 gap-1 px-2.5 text-xs">
                <Pause size={11} /> Pause
              </Button>
            ) : (
              <Button size="xs" onClick={() => runAction(row.original.stationId, "resume")} className="studio-primary-button min-h-8 gap-1 px-2.5 text-xs">
                <Play size={11} /> Resume
              </Button>
            )}
            <Button variant="outline" size="xs" onClick={() => runAction(row.original.stationId, "extend")} className="studio-secondary-button min-h-8 gap-1 px-2.5 text-xs">
              <Timer size={11} /> +30m
            </Button>
            <Button size="xs" onClick={() => jumpToSettle(row.original.stationId)} className="studio-primary-button min-h-8 px-2.5 text-xs">
              End &amp; settle
            </Button>
          </div>
        );
      },
    },
  ];

  const active = sessions.filter((item) => item.status === "active").length;
  const paused = sessions.filter((item) => item.status === "paused").length;
  const completed = sessions.filter((item) => item.status === "completed").length;

  return (
    <div>
      <PageHeader
        title="Sessions"
        description="Session register linked to Live floor, Food & running tabs, and My statement. Pause, extend or End & settle any session."
        eyebrow="Counter · Session register"
        actions={
          <Button nativeButton={false} render={<Link href="/studio/command" />} className="studio-primary-button min-h-11 gap-2 text-xs sm:min-h-9">
            <Gamepad2 size={14} /> Open Live floor
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-3 gap-2 sm:gap-3">
        {[
          ["Live", active, "text-studio-success"],
          ["Paused", paused, "text-studio-warning"],
          ["Completed", completed, "text-studio-muted"],
        ].map(([label, value, color]) => (
          <Panel key={String(label)} className="p-3.5">
            <p className="text-xs text-studio-muted">{label}</p>
            <p className={`mt-1 font-heading text-xl font-semibold ${color}`}>{value}</p>
          </Panel>
        ))}
      </div>

      <Panel padding={false}>
        <Tabs value={scope} onValueChange={setScope}>
          <div className="flex flex-col gap-2 border-b border-studio-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <SectionTitle title="Session register" detail={`${sessions.length} total rows (${active} live · ${paused} paused · ${completed} completed)`} />
            <TabsList className="studio-tabs">
              <TabsTrigger value="all">All ({sessions.length})</TabsTrigger>
              <TabsTrigger value="active">Active ({active})</TabsTrigger>
              <TabsTrigger value="paused">Paused ({paused})</TabsTrigger>
              <TabsTrigger value="completed">Completed ({completed})</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value={scope} className="mt-0">
            <DataTable
              data={filtered}
              columns={columns}
              searchPlaceholder="Search player, station or game…"
              emptyTitle="No sessions in this view"
              emptyDescription="Start play on Live floor to open a session."
              mobileCard={(row) => {
                const totals = sessionCombinedTotal(row);
                return (
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-studio-fg">{row.customer}</p>
                        <p className="font-mono text-xs text-studio-muted">
                          {row.id} · {row.stationId} · {row.game}
                        </p>
                      </div>
                      <StatusPill status={row.status} />
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-studio-border bg-studio-surface px-3 py-2 text-xs">
                      <span className="font-mono text-studio-muted">
                        {Math.floor(row.durationMinutes / 60)}h {row.durationMinutes % 60}m played
                        {totals.snacksPaise > 0 ? ` · +${formatINR(totals.snacksPaise)} food` : ""}
                      </span>
                      <div className="text-right">
                        <span className="block text-[11px] text-studio-muted">Current value</span>
                        <CurrencyText amountPaise={totals.totalPaise} className="text-sm font-semibold text-studio-lime" />
                      </div>
                    </div>
                    {row.status === "completed" ? (
                      <Button nativeButton={false} render={<Link href="/studio/finance" />} variant="outline" className="studio-secondary-button min-h-11 w-full text-xs">
                        View settled bill on My statement
                      </Button>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        {row.status === "active" ? (
                          <Button variant="outline" onClick={() => runAction(row.stationId, "pause")} className="studio-secondary-button min-h-11 gap-1 px-2 text-xs">
                            <Pause size={13} /> Pause
                          </Button>
                        ) : (
                          <Button variant="outline" onClick={() => runAction(row.stationId, "resume")} className="studio-secondary-button min-h-11 gap-1 px-2 text-xs">
                            <Play size={13} /> Resume
                          </Button>
                        )}
                        <Button variant="outline" onClick={() => runAction(row.stationId, "extend")} className="studio-secondary-button min-h-11 gap-1 px-2 text-xs">
                          <Timer size={13} /> +30m
                        </Button>
                        <Button onClick={() => jumpToSettle(row.stationId)} className="studio-primary-button min-h-11 px-2 text-xs">
                          End &amp; settle
                        </Button>
                      </div>
                    )}
                  </div>
                );
              }}
            />
          </TabsContent>
        </Tabs>
      </Panel>
    </div>
  );
}

const bookingSchema = z.object({
  customer: z.string().trim().min(2, "Enter the guest name."),
  phone: z.string().trim().min(8, "Enter a contact number."),
  stationId: z.string().min(1, "Choose a station."),
  game: z.string().min(1, "Choose a game."),
  date: z.string().min(1, "Choose a date."),
  time: z.string().min(1, "Choose a time."),
  durationMinutes: z.coerce.number().int().min(30).max(480),
  guests: z.coerce.number().int().min(1).max(12),
});
type BookingFormInput = z.input<typeof bookingSchema>;
type BookingForm = z.output<typeof bookingSchema>;

function BookingDialog({ open, onOpenChange, slot, minDate }: { open: boolean; onOpenChange: (open: boolean) => void; slot: { date: string; time: string; stationId?: string }; minDate: string }) {
  const stations = useStudioStore((state) => state.stations);
  const createBooking = useStudioStore((state) => state.createBooking);
  const form = useForm<BookingFormInput, unknown, BookingForm>({ resolver: zodResolver(bookingSchema), defaultValues: { customer: "", phone: "", stationId: slot.stationId ?? "PC-02", game: "Valorant", date: slot.date, time: slot.time, durationMinutes: 60, guests: 1 } });
  const stationId = useWatch({ control: form.control, name: "stationId" });
  const duration = useWatch({ control: form.control, name: "durationMinutes" });
  const station = stations.find((item) => item.id === stationId) ?? stations[0];
  const durationValue = Number(duration);
  const quote = sessionChargePaise(station.hourlyRatePaise, Number.isFinite(durationValue) ? durationValue : 60);

  function submit(values: BookingForm) {
    const startAt = new Date(`${values.date}T${values.time}:00`).toISOString();
    createBooking({ customer: values.customer.trim(), phone: values.phone.trim(), stationId: values.stationId, game: values.game, startAt, durationMinutes: values.durationMinutes, guests: values.guests, amountPaise: quote, status: "confirmed" });
    onOpenChange(false);
    form.reset({ ...values, customer: "", phone: "", date: slot.date, time: slot.time, stationId: slot.stationId ?? "PC-02" });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="studio-dialog max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="font-heading text-base font-semibold">New reservation</DialogTitle>
          <DialogDescription className="text-xs leading-5 text-studio-muted">Reserve a station slot, then Check in on Live floor when the guest arrives.</DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(submit)} className="max-h-[68dvh] space-y-3 overflow-y-auto pr-1">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="booking-customer" className="text-xs text-studio-muted">Guest name</Label><Input id="booking-customer" autoFocus {...form.register("customer")} placeholder="e.g. Riya Kapoor" className="studio-input h-11 text-xs" />{form.formState.errors.customer ? <p className="text-xs text-studio-danger">{form.formState.errors.customer.message}</p> : null}</div>
            <div className="space-y-1.5"><Label htmlFor="booking-phone" className="text-xs text-studio-muted">Phone number</Label><Input id="booking-phone" {...form.register("phone")} placeholder="+91 98…" className="studio-input h-11 text-xs" />{form.formState.errors.phone ? <p className="text-xs text-studio-danger">{form.formState.errors.phone.message}</p> : null}</div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="booking-station" className="text-xs text-studio-muted">Station</Label><select id="booking-station" {...form.register("stationId")} className="studio-native-select h-11">{stations.filter((item) => item.status === "available" || item.id === slot.stationId).map((item) => <option key={item.id} value={item.id}>{item.id} · {formatINR(item.hourlyRatePaise)}/hr</option>)}</select></div>
            <div className="space-y-1.5"><Label htmlFor="booking-game" className="text-xs text-studio-muted">Game or activity</Label><select id="booking-game" {...form.register("game")} className="studio-native-select h-11"><option>Valorant</option><option>EA SPORTS FC 26</option><option>Apex Legends</option><option>Counter-Strike 2</option><option>Beat Saber</option><option>Open play</option></select></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label htmlFor="booking-date" className="text-xs text-studio-muted">Date</Label><Input id="booking-date" type="date" min={minDate} {...form.register("date")} className="studio-input h-11 text-xs" />{form.formState.errors.date ? <p className="text-xs text-studio-danger">{form.formState.errors.date.message}</p> : null}</div>
            <div className="space-y-1.5"><Label htmlFor="booking-time" className="text-xs text-studio-muted">Start time</Label><Input id="booking-time" type="time" {...form.register("time")} className="studio-input h-11 text-xs" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label htmlFor="booking-duration" className="text-xs text-studio-muted">Duration</Label><select id="booking-duration" {...form.register("durationMinutes", { valueAsNumber: true })} className="studio-native-select h-11"><option value={30}>30 minutes</option><option value={60}>1 hour</option><option value={90}>1.5 hours</option><option value={120}>2 hours</option><option value={180}>3 hours</option><option value={240}>4 hours</option></select></div>
            <div className="space-y-1.5"><Label htmlFor="booking-guests" className="text-xs text-studio-muted">Players</Label><Input id="booking-guests" type="number" min={1} max={12} {...form.register("guests", { valueAsNumber: true })} className="studio-input h-11 text-xs" /></div>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-studio-lime/20 bg-studio-lime/[.045] px-3 py-2.5"><span className="text-xs text-studio-muted">Estimated session value</span><span className="font-heading text-sm font-semibold text-studio-lime">{formatINR(quote)}</span></div>
          <DialogFooter className="studio-dialog-footer flex-row justify-end gap-2 border-0 bg-transparent p-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="studio-secondary-button min-h-11 text-xs sm:min-h-9">Cancel</Button>
            <Button type="submit" className="studio-primary-button min-h-11 gap-2 text-xs sm:min-h-9"><Check size={13} /> Confirm booking</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function BookingsPage() {
  const router = useRouter();
  const bookings = useStudioStore((state) => state.bookings);
  const currentDateIso = useStudioStore((state) => state.currentDateIso);
  const updateStatus = useStudioStore((state) => state.updateBookingStatus);

  const liveToday = new Date(currentDateIso);
  const todayStr = formatLocalDateKey(liveToday);

  const [week, setWeek] = useState(0);
  const [open, setOpen] = useState(false);
  const [slot, setSlot] = useState({ date: todayStr, time: "18:00", stationId: "" });
  const monday = addDays(startOfWeek(liveToday, { weekStartsOn: 1 }), week * 7);
  const days = Array.from({ length: 7 }, (_, index) => addDays(monday, index));
  const [scope, setScope] = useState("all");

  const filtered = bookings.filter((booking) => scope === "all" || booking.status === scope);
  const todayCount = bookings.filter((item) => isSameDay(new Date(item.startAt), liveToday) && item.status !== "cancelled").length;
  const confirmedCount = bookings.filter((item) => item.status === "confirmed").length;
  const pendingCount = bookings.filter((item) => item.status === "pending").length;
  const arrivedCount = bookings.filter((item) => item.status === "arrived").length;

  function checkInAndOpenFloor(booking: Booking) {
    updateStatus(booking.id, "arrived");
    router.push("/studio/command");
  }

  const columns: ColumnDef<Booking, unknown>[] = [
    { accessorKey: "id", header: "Booking", cell: ({ row }) => <span className="font-mono text-xs font-semibold">{row.original.id}</span> },
    { accessorKey: "customer", header: "Guest", cell: ({ row }) => <span><span className="block font-medium">{row.original.customer}</span><span className="mt-0.5 block text-xs text-studio-muted">{row.original.phone}</span></span> },
    { accessorKey: "startAt", header: "Date & time", cell: ({ row }) => <span><span className="block">{format(new Date(row.original.startAt), "EEE, d MMM")}</span><span className="mt-0.5 block text-xs text-studio-muted">{format(new Date(row.original.startAt), "h:mm a")} · {row.original.durationMinutes} min</span></span> },
    { accessorKey: "stationId", header: "Station", cell: ({ row }) => <span className="font-mono text-xs">{row.original.stationId}</span> },
    { accessorKey: "game", header: "Activity", cell: ({ row }) => <span className="text-studio-muted">{row.original.game}</span> },
    { accessorKey: "amountPaise", header: "Estimate", cell: ({ row }) => <CurrencyText amountPaise={row.original.amountPaise} className="font-semibold" /> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <StatusPill status={row.original.status} /> },
    {
      id: "actions",
      header: "Check in",
      enableSorting: false,
      cell: ({ row }) =>
        row.original.status === "arrived" ? (
          <Link href="/studio/command" className="text-xs font-medium text-studio-success hover:underline">On Live floor →</Link>
        ) : row.original.status === "cancelled" ? (
          <span className="text-xs text-studio-muted">Cancelled</span>
        ) : (
          <Button size="xs" onClick={() => checkInAndOpenFloor(row.original)} className="studio-primary-button min-h-8 gap-1 px-2.5 text-xs">
            <Check size={11} /> Check in
          </Button>
        ),
    },
  ];

  function launchBooking(date = liveToday, time = "18:00", stationId = "") {
    setSlot({ date: formatLocalDateKey(date), time, stationId });
    setOpen(true);
  }

  return (
    <div>
      <PageHeader
        title="Bookings"
        description="Reservation slots synced to today's date — click Check in to unlock the guest's station directly on Live floor."
        eyebrow="Bookings & events"
        actions={
          <Button onClick={() => launchBooking()} className="studio-primary-button min-h-11 gap-2 text-xs sm:min-h-9">
            <CalendarPlus size={14} /> New reservation
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {[
          ["Due today", todayCount, "text-studio-lime"],
          ["Confirmed (table)", confirmedCount, "text-studio-violet"],
          ["Pending hold", pendingCount, "text-studio-warning"],
          ["Checked in", arrivedCount, "text-studio-success"],
        ].map(([label, value, tone]) => (
          <Panel key={String(label)} className="p-3.5">
            <p className="text-xs text-studio-muted">{label}</p>
            <p className={`mt-1 font-heading text-xl font-semibold ${tone}`}>{value}</p>
          </Panel>
        ))}
      </div>

      <Panel className="mb-5" padding={false}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-studio-border px-4 py-3.5 sm:px-5">
          <div>
            <h2 className="font-heading text-sm font-semibold">Reservation calendar (this week)</h2>
            <p className="mt-1 text-xs text-studio-muted">Starts on current week · tap any booking or time slot.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" aria-label="Previous week" onClick={() => setWeek((value) => value - 1)} className="studio-secondary-button size-11 sm:size-8"><ArrowLeft size={14} /></Button>
            <span className="min-w-[130px] text-center text-xs font-semibold">{format(days[0], "d MMM")} — {format(days[6], "d MMM yyyy")}</span>
            <Button variant="outline" size="icon" aria-label="Next week" onClick={() => setWeek((value) => value + 1)} className="studio-secondary-button size-11 sm:size-8"><ArrowRight size={14} /></Button>
            <Button variant="ghost" size="sm" onClick={() => setWeek(0)} className="min-h-11 text-xs text-studio-lime sm:min-h-8">Today</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-7">
          {days.map((day) => {
            const items = bookings.filter((booking) => isSameDay(new Date(booking.startAt), day) && booking.status !== "cancelled");
            const isToday = isSameDay(day, liveToday);
            return (
              <div key={day.toISOString()} className={cn("min-h-[155px] rounded-lg border p-3", isToday ? "border-studio-lime/35 bg-studio-lime/[.035]" : "border-studio-border bg-studio-bg/50")}>
                <div className="mb-2.5 flex items-center justify-between">
                  <span className={cn("text-xs font-semibold", isToday ? "text-studio-lime" : "text-studio-muted")}>{format(day, "EEE")}</span>
                  <span className={cn("grid size-6 place-items-center rounded-md font-mono text-xs", isToday ? "bg-studio-lime text-[#111]" : "bg-studio-raised text-studio-fg")}>{format(day, "d")}</span>
                </div>
                <div className="space-y-1.5">
                  {items.length ? items.map((booking) => (
                    <button key={booking.id} type="button" onClick={() => checkInAndOpenFloor(booking)} className="w-full rounded-md border border-studio-border bg-studio-surface px-2 py-2 text-left transition hover:border-studio-violet/50">
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-studio-violet">{format(new Date(booking.startAt), "h:mm a")}</span>
                        <StatusPill status={booking.status} />
                      </span>
                      <span className="mt-1 block truncate text-xs font-semibold">{booking.customer}</span>
                      <span className="mt-0.5 block truncate text-xs text-studio-muted">{booking.stationId} · {booking.durationMinutes} min</span>
                    </button>
                  )) : <p className="py-2 text-xs text-studio-dim">No reservations yet</p>}
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {["14:00", "16:00", "18:00", "20:00"].map((time) => (
                    <button key={time} type="button" onClick={() => launchBooking(day, time)} aria-label={`Create reservation on ${format(day, "EEEE d MMMM")} at ${time}`} className="min-h-9 rounded border border-studio-border/70 px-2 py-1 font-mono text-xs text-studio-muted transition hover:border-studio-lime/50 hover:text-studio-lime">
                      {time}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel padding={false}>
        <Tabs value={scope} onValueChange={setScope}>
          <div className="flex flex-col gap-2 border-b border-studio-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <SectionTitle title="Reservation register" detail={`${bookings.length} total rows (${confirmedCount} confirmed · ${pendingCount} pending · ${arrivedCount} checked in)`} />
            <TabsList className="studio-tabs">
              <TabsTrigger value="all">All ({bookings.length})</TabsTrigger>
              <TabsTrigger value="confirmed">Confirmed ({confirmedCount})</TabsTrigger>
              <TabsTrigger value="pending">Pending ({pendingCount})</TabsTrigger>
              <TabsTrigger value="arrived">Checked in ({arrivedCount})</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value={scope} className="mt-0">
            <DataTable
              data={filtered}
              columns={columns}
              searchPlaceholder="Search guest or reservation…"
              emptyTitle="No reservations here"
              emptyDescription="Create a booking or switch filter."
              mobileCard={(row) => (
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-studio-fg">{row.customer}</p>
                      <p className="font-mono text-xs text-studio-muted">
                        {row.id} · {row.stationId} · {format(new Date(row.startAt), "EEE d MMM, h:mm a")}
                      </p>
                    </div>
                    <StatusPill status={row.status} />
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-studio-border/80 pt-2.5">
                    <CurrencyText amountPaise={row.amountPaise} className="text-sm font-semibold" />
                    {row.status === "arrived" ? (
                      <Button nativeButton={false} render={<Link href="/studio/command" />} variant="outline" className="studio-secondary-button min-h-11 text-xs">
                        Open Live floor
                      </Button>
                    ) : row.status !== "cancelled" ? (
                      <Button onClick={() => checkInAndOpenFloor(row)} className="studio-primary-button min-h-11 gap-1.5 text-xs">
                        <Check size={13} /> Check in on Live floor
                      </Button>
                    ) : null}
                  </div>
                </div>
              )}
            />
          </TabsContent>
        </Tabs>
      </Panel>

      <BookingDialog open={open} onOpenChange={setOpen} slot={slot} minDate={todayStr} />
    </div>
  );
}
