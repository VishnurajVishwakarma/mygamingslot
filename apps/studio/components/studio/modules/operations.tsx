"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { format, addDays, startOfWeek, isSameDay } from "date-fns";
import { ArrowLeft, ArrowRight, CalendarPlus, Check, Gamepad2, Monitor, Pause, Play, Plus, Timer } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Input } from "@nexus/ui/components/ui/input";
import { Label } from "@nexus/ui/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@nexus/ui/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@nexus/ui/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@nexus/ui/components/ui/tabs";
import { PageHeader, SectionTitle, Panel, DataTable, StatusPill, CurrencyText } from "@/components/studio/studio-ui";
import { DEMO_NOW, formatINR, sessionChargePaise, statusLabel, type Booking, type Session, type Station, type StationStatus } from "@/lib/studio-data";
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
  const setStatus = useStudioStore((state) => state.setStationStatus);
  const createStation = useStudioStore((state) => state.createStation);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const form = useForm<StationFormInput, unknown, StationForm>({ resolver: zodResolver(stationSchema), defaultValues: { type: "PC", number: "11", zone: "Neon PC bay", hourlyRateRupees: 150 } });
  const filtered = filter === "all" ? stations : stations.filter((station) => station.status === filter);
  const columns: ColumnDef<Station, unknown>[] = [
    { accessorKey: "id", header: "Station", cell: ({ row }) => <span className="font-mono text-[10px] font-bold">{row.original.id}</span> },
    { accessorKey: "type", header: "Platform", cell: ({ row }) => <span className="inline-flex items-center gap-2"><span className="grid size-6 place-items-center rounded-md bg-studio-raised text-studio-muted"><Monitor size={13} /></span>{row.original.type === "PC" ? "Gaming PC" : row.original.type === "PS5" ? "PlayStation 5" : "VR station"}</span> },
    { accessorKey: "zone", header: "Play zone", cell: ({ row }) => <span className="text-studio-muted">{row.original.zone}</span> },
    { accessorKey: "hourlyRatePaise", header: "Rate / hour", cell: ({ row }) => <CurrencyText amountPaise={row.original.hourlyRatePaise} className="font-semibold" /> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <StatusPill status={row.original.status} /> },
    { id: "action", header: "Change state", enableSorting: false, cell: ({ row }) => <Select value={row.original.status} onValueChange={(value) => value && setStatus(row.original.id, value as StationStatus)}><SelectTrigger aria-label={`Update ${row.original.id} status`} className="studio-select-trigger h-8 w-[145px] border-studio-border bg-studio-bg text-[10px]"><SelectValue>{statusLabel[row.original.status]}</SelectValue></SelectTrigger><SelectContent className="studio-popover">{(["available", "active", "reserved", "maintenance"] as StationStatus[]).map((status) => <SelectItem key={status} value={status}>{statusLabel[status]}</SelectItem>)}</SelectContent></Select> },
  ];

  function submit(values: StationForm) {
    createStation({ type: values.type, number: values.number, zone: values.zone, status: "available", hourlyRatePaise: values.hourlyRateRupees * 100 });
    setOpen(false);
    form.reset({ ...values, number: String(Number(values.number) + 1) });
  }

  return (
    <div>
      <PageHeader title="Gaming stations" description="Keep every device, play zone and service window up to date." eyebrow="Floor inventory" actions={<Button onClick={() => setOpen(true)} className="studio-primary-button h-9 gap-2 text-xs"><Plus size={15} /> Add station</Button>} />
      <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">{([
        ["Total stations", stations.length, "Across all play zones"], ["Available now", stations.filter((item) => item.status === "available").length, "Ready to start"], ["In session", stations.filter((item) => ["active", "paused"].includes(item.status)).length, "Active or paused"], ["Service mode", stations.filter((item) => item.status === "maintenance").length, "Maintenance checks"],
      ] as const).map(([label, value, detail], index) => <Panel key={label} className="min-h-[94px] p-3.5"><p className="text-[10px] text-studio-muted">{label}</p><p className={cn("mt-1.5 font-heading text-[22px] font-bold", index === 1 ? "text-studio-lime" : "text-studio-fg")}>{value}</p><p className="mt-1 text-[9px] text-studio-muted">{detail}</p></Panel>)}</div>
      <Panel padding={false}>
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between"><SectionTitle title="Station inventory" detail="Select a status in the last column to update the floor view." /><div className="flex items-center gap-2"><Label htmlFor="station-filter" className="sr-only">Filter station status</Label><Select value={filter} onValueChange={(value) => value && setFilter(value)}><SelectTrigger id="station-filter" className="studio-select-trigger h-9 min-w-[150px] border-studio-border bg-studio-bg"><SelectValue>{filter === "all" ? "All states" : statusLabel[filter as StationStatus]}</SelectValue></SelectTrigger><SelectContent className="studio-popover"><SelectItem value="all">All states</SelectItem>{(["available", "active", "paused", "reserved", "maintenance"] as StationStatus[]).map((item) => <SelectItem key={item} value={item}>{statusLabel[item]}</SelectItem>)}</SelectContent></Select></div></div>
        <DataTable data={filtered} columns={columns} searchPlaceholder="Search station, zone or platform…" emptyTitle="No stations in this state" emptyDescription="Choose another state or add a station to this outlet." pageSize={10} />
      </Panel>
      <Dialog open={open} onOpenChange={setOpen}><DialogContent className="studio-dialog max-w-[480px]"><DialogHeader><DialogTitle className="font-heading text-base">Add a gaming station</DialogTitle><DialogDescription className="text-xs text-studio-muted">Add a demo station to the selected outlet inventory.</DialogDescription></DialogHeader>
        <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3"><div className="space-y-1.5"><Label htmlFor="station-type" className="text-[10px] text-studio-muted">Platform</Label><select id="station-type" {...form.register("type")} className="studio-native-select"><option value="PC">Gaming PC</option><option value="PS5">PlayStation 5</option><option value="VR">VR station</option></select></div><div className="space-y-1.5"><Label htmlFor="station-number" className="text-[10px] text-studio-muted">Station number</Label><Input id="station-number" {...form.register("number")} className="studio-input h-9 text-xs" />{form.formState.errors.number ? <p className="text-[9px] text-studio-danger">{form.formState.errors.number.message}</p> : null}</div></div>
          <div className="space-y-1.5"><Label htmlFor="station-zone" className="text-[10px] text-studio-muted">Play zone</Label><Input id="station-zone" {...form.register("zone")} className="studio-input h-9 text-xs" />{form.formState.errors.zone ? <p className="text-[9px] text-studio-danger">{form.formState.errors.zone.message}</p> : null}</div>
          <div className="space-y-1.5"><Label htmlFor="station-rate" className="text-[10px] text-studio-muted">Rate per hour (₹)</Label><Input id="station-rate" type="number" min={50} step={1} {...form.register("hourlyRateRupees", { valueAsNumber: true })} className="studio-input h-9 text-xs" />{form.formState.errors.hourlyRateRupees ? <p className="text-[9px] text-studio-danger">{form.formState.errors.hourlyRateRupees.message}</p> : null}</div>
          <DialogFooter className="studio-dialog-footer flex-row justify-end gap-2 border-0 bg-transparent p-0"><Button type="button" variant="outline" onClick={() => setOpen(false)} className="studio-secondary-button h-9 text-xs">Cancel</Button><Button type="submit" className="studio-primary-button h-9 text-xs">Add to floor</Button></DialogFooter>
        </form>
      </DialogContent></Dialog>
    </div>
  );
}

export function SessionsPage() {
  const sessions = useStudioStore((state) => state.sessions);
  const runAction = useStudioStore((state) => state.runStationAction);
  const [scope, setScope] = useState("all");
  const filtered = sessions.filter((session) => scope === "all" || session.status === scope);
  const columns: ColumnDef<Session, unknown>[] = [
    { accessorKey: "id", header: "Session", cell: ({ row }) => <span className="font-mono text-[10px] font-bold">{row.original.id}</span> },
    { accessorKey: "customer", header: "Player", cell: ({ row }) => <span className="font-medium">{row.original.customer}</span> },
    { accessorKey: "stationId", header: "Station", cell: ({ row }) => <span className="rounded-md border border-studio-border bg-studio-bg px-2 py-1 font-mono text-[9px]">{row.original.stationId}</span> },
    { accessorKey: "game", header: "Game", cell: ({ row }) => <span className="text-studio-muted">{row.original.game}</span> },
    { accessorKey: "durationMinutes", header: "Duration", cell: ({ row }) => <span className="tabular-nums">{Math.floor(row.original.durationMinutes / 60)}h {row.original.durationMinutes % 60}m</span> },
    { id: "amount", header: "Current value", accessorFn: (session) => sessionChargePaise(session.ratePaise, session.durationMinutes), cell: ({ row }) => <CurrencyText amountPaise={sessionChargePaise(row.original.ratePaise, row.original.durationMinutes)} className="font-semibold text-studio-lime" /> },
    { accessorKey: "status", header: "State", cell: ({ row }) => <StatusPill status={row.original.status} /> },
    { id: "actions", header: "Actions", enableSorting: false, cell: ({ row }) => { if (row.original.status === "completed") return <span className="text-[10px] text-studio-muted">Closed</span>; return <div className="flex gap-1.5">{row.original.status === "active" ? <Button variant="outline" size="xs" onClick={() => runAction(row.original.stationId, "pause")} className="studio-secondary-button"><Pause size={11} /> Pause</Button> : <Button size="xs" onClick={() => runAction(row.original.stationId, "resume")} className="studio-primary-button"><Play size={11} /> Resume</Button>}<Button variant="ghost" size="xs" onClick={() => runAction(row.original.stationId, "extend")} className="text-studio-muted"><Timer size={11} /> +30m</Button></div>; } },
  ];
  const active = sessions.filter((item) => item.status === "active").length;
  const paused = sessions.filter((item) => item.status === "paused").length;
  const completed = sessions.filter((item) => item.status === "completed").length;

  return <div><PageHeader title="Sessions" description="Track live play, saved time and completed sessions across this outlet." eyebrow="Operations" actions={<Button nativeButton={false} render={<Link href="/studio/command" />} className="studio-primary-button h-9 gap-2 text-xs"><Gamepad2 size={14} /> Live command centre</Button>} />
    <div className="mb-5 grid grid-cols-3 gap-2 sm:gap-3">{[["Live", active, "text-studio-success"], ["Paused", paused, "text-studio-warning"], ["Completed", completed, "text-studio-muted"]].map(([label, value, color]) => <Panel key={String(label)} className="p-3.5"><p className="text-[9px] text-studio-muted">{label}</p><p className={`mt-1 font-heading text-xl font-bold ${color}`}>{value}</p></Panel>)}</div>
    <Panel padding={false}><Tabs value={scope} onValueChange={setScope}>
      <div className="flex flex-col gap-2 border-b border-studio-border px-4 pt-3 sm:flex-row sm:items-center sm:justify-between"><SectionTitle title="Session register" detail="Current outlet · demo operating data" /><TabsList className="studio-tabs"><TabsTrigger value="all">All</TabsTrigger><TabsTrigger value="active">Active</TabsTrigger><TabsTrigger value="paused">Paused</TabsTrigger><TabsTrigger value="completed">Past</TabsTrigger></TabsList></div>
      <TabsContent value={scope} className="mt-0"><DataTable data={filtered} columns={columns} searchPlaceholder="Search player, station or game…" emptyTitle="No sessions in this view" emptyDescription="Active sessions appear here as soon as a station is started." /></TabsContent>
    </Tabs></Panel>
  </div>;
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

function localDateValue(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function BookingDialog({ open, onOpenChange, slot }: { open: boolean; onOpenChange: (open: boolean) => void; slot: { date: string; time: string; stationId?: string } }) {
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

  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="studio-dialog max-w-[520px]"><DialogHeader><DialogTitle className="font-heading text-base font-bold">New reservation</DialogTitle><DialogDescription className="text-xs leading-5 text-studio-muted">Book a station for a guest or use this form to check in a walk-in.</DialogDescription></DialogHeader>
    <form onSubmit={form.handleSubmit(submit)} className="max-h-[68dvh] space-y-3 overflow-y-auto pr-1">
      <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-1.5"><Label htmlFor="booking-customer" className="text-[10px] text-studio-muted">Guest name</Label><Input id="booking-customer" autoFocus {...form.register("customer")} placeholder="e.g. Riya Kapoor" className="studio-input h-9 text-xs" />{form.formState.errors.customer ? <p className="text-[9px] text-studio-danger">{form.formState.errors.customer.message}</p> : null}</div><div className="space-y-1.5"><Label htmlFor="booking-phone" className="text-[10px] text-studio-muted">Phone number</Label><Input id="booking-phone" {...form.register("phone")} placeholder="+91 98…" className="studio-input h-9 text-xs" />{form.formState.errors.phone ? <p className="text-[9px] text-studio-danger">{form.formState.errors.phone.message}</p> : null}</div></div>
      <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-1.5"><Label htmlFor="booking-station" className="text-[10px] text-studio-muted">Station</Label><select id="booking-station" {...form.register("stationId")} className="studio-native-select">{stations.filter((item) => item.status === "available" || item.id === slot.stationId).map((item) => <option key={item.id} value={item.id}>{item.id} · {formatINR(item.hourlyRatePaise)}/hr</option>)}</select></div><div className="space-y-1.5"><Label htmlFor="booking-game" className="text-[10px] text-studio-muted">Game or activity</Label><select id="booking-game" {...form.register("game")} className="studio-native-select"><option>Valorant</option><option>EA SPORTS FC 26</option><option>Apex Legends</option><option>Counter-Strike 2</option><option>Beat Saber</option><option>Open play</option></select></div></div>
      <div className="grid grid-cols-2 gap-3"><div className="space-y-1.5"><Label htmlFor="booking-date" className="text-[10px] text-studio-muted">Date</Label><Input id="booking-date" type="date" min={localDateValue(new Date(DEMO_NOW))} {...form.register("date")} className="studio-input h-9 text-xs" />{form.formState.errors.date ? <p className="text-[9px] text-studio-danger">{form.formState.errors.date.message}</p> : null}</div><div className="space-y-1.5"><Label htmlFor="booking-time" className="text-[10px] text-studio-muted">Start time</Label><Input id="booking-time" type="time" {...form.register("time")} className="studio-input h-9 text-xs" /></div></div>
      <div className="grid grid-cols-2 gap-3"><div className="space-y-1.5"><Label htmlFor="booking-duration" className="text-[10px] text-studio-muted">Duration</Label><select id="booking-duration" {...form.register("durationMinutes", { valueAsNumber: true })} className="studio-native-select"><option value={30}>30 minutes</option><option value={60}>1 hour</option><option value={90}>1.5 hours</option><option value={120}>2 hours</option><option value={180}>3 hours</option><option value={240}>4 hours</option></select></div><div className="space-y-1.5"><Label htmlFor="booking-guests" className="text-[10px] text-studio-muted">Players</Label><Input id="booking-guests" type="number" min={1} max={12} {...form.register("guests", { valueAsNumber: true })} className="studio-input h-9 text-xs" /></div></div>
      <div className="flex items-center justify-between rounded-lg border border-studio-lime/20 bg-studio-lime/[.045] px-3 py-2.5"><span className="text-[10px] text-studio-muted">Estimated session value</span><span className="font-heading text-sm font-bold text-studio-lime">{formatINR(quote)}</span></div>
      <DialogFooter className="studio-dialog-footer flex-row justify-end gap-2 border-0 bg-transparent p-0"><Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="studio-secondary-button h-9 text-xs">Cancel</Button><Button type="submit" className="studio-primary-button h-9 gap-2 text-xs"><Check size={13} /> Confirm booking</Button></DialogFooter>
    </form>
  </DialogContent></Dialog>;
}

export function BookingsPage() {
  const bookings = useStudioStore((state) => state.bookings);
  const updateStatus = useStudioStore((state) => state.updateBookingStatus);
  const [week, setWeek] = useState(0);
  const [open, setOpen] = useState(false);
  const [slot, setSlot] = useState({ date: localDateValue(new Date(DEMO_NOW)), time: "18:00", stationId: "" });
  const monday = addDays(startOfWeek(new Date(DEMO_NOW), { weekStartsOn: 1 }), week * 7);
  const days = Array.from({ length: 7 }, (_, index) => addDays(monday, index));
  const [scope, setScope] = useState("all");
  const filtered = bookings.filter((booking) => scope === "all" || booking.status === scope);
  const columns: ColumnDef<Booking, unknown>[] = [
    { accessorKey: "id", header: "Booking", cell: ({ row }) => <span className="font-mono text-[10px] font-bold">{row.original.id}</span> },
    { accessorKey: "customer", header: "Guest", cell: ({ row }) => <span><span className="block font-medium">{row.original.customer}</span><span className="mt-0.5 block text-[9px] text-studio-muted">{row.original.phone}</span></span> },
    { accessorKey: "startAt", header: "Date & time", cell: ({ row }) => <span><span className="block">{format(new Date(row.original.startAt), "EEE, d MMM")}</span><span className="mt-0.5 block text-[9px] text-studio-muted">{format(new Date(row.original.startAt), "h:mm a")} · {row.original.durationMinutes} min</span></span> },
    { accessorKey: "stationId", header: "Station", cell: ({ row }) => <span className="font-mono text-[10px]">{row.original.stationId}</span> },
    { accessorKey: "game", header: "Activity", cell: ({ row }) => <span className="text-studio-muted">{row.original.game}</span> },
    { accessorKey: "amountPaise", header: "Estimate", cell: ({ row }) => <CurrencyText amountPaise={row.original.amountPaise} className="font-semibold" /> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <StatusPill status={row.original.status} /> },
    { id: "actions", header: "Check-in", enableSorting: false, cell: ({ row }) => row.original.status === "arrived" ? <span className="text-[10px] text-studio-success">Checked in</span> : row.original.status === "cancelled" ? <span className="text-[10px] text-studio-muted">Cancelled</span> : <Button size="xs" onClick={() => updateStatus(row.original.id, "arrived")} className="studio-primary-button gap-1"><Check size={11} /> Arrived</Button> },
  ];

  function launchBooking(date = new Date(DEMO_NOW), time = "18:00", stationId = "") {
    setSlot({ date: localDateValue(date), time, stationId });
    setOpen(true);
  }

  return <div><PageHeader title="Bookings & calendar" description="Keep reservations clear for the floor team and make walk-ins quick to capture." eyebrow="Guest planning" actions={<Button onClick={() => launchBooking()} className="studio-primary-button h-9 gap-2 text-xs"><CalendarPlus size={14} /> New booking</Button>} />
    <div className="mb-5 grid grid-cols-3 gap-2 sm:gap-3">{[["Today", bookings.filter((item) => isSameDay(new Date(item.startAt), new Date(DEMO_NOW)) && item.status !== "cancelled").length, "text-studio-lime"], ["Needs check-in", bookings.filter((item) => item.status === "confirmed").length, "text-studio-violet"], ["Pending", bookings.filter((item) => item.status === "pending").length, "text-studio-warning"]].map(([label, value, tone]) => <Panel key={String(label)} className="p-3.5"><p className="text-[9px] text-studio-muted">{label}</p><p className={`mt-1 font-heading text-xl font-bold ${tone}`}>{value}</p></Panel>)}</div>
    <Panel className="mb-5" padding={false}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-studio-border px-4 py-3.5 sm:px-5"><div><h2 className="font-heading text-sm font-bold">Reservation calendar</h2><p className="mt-1 text-[9px] text-studio-muted">Choose a time to prefill a new booking.</p></div><div className="flex items-center gap-2"><Button variant="outline" size="icon" aria-label="Previous week" onClick={() => setWeek((value) => value - 1)} className="studio-secondary-button size-8"><ArrowLeft size={14} /></Button><span className="min-w-[130px] text-center text-[10px] font-semibold">{format(days[0], "d MMM")} — {format(days[6], "d MMM yyyy")}</span><Button variant="outline" size="icon" aria-label="Next week" onClick={() => setWeek((value) => value + 1)} className="studio-secondary-button size-8"><ArrowRight size={14} /></Button><Button variant="ghost" size="sm" onClick={() => setWeek(0)} className="h-8 text-[10px] text-studio-lime">Today</Button></div></div>
      <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-7">
        {days.map((day) => {
          const items = bookings.filter((booking) => isSameDay(new Date(booking.startAt), day) && booking.status !== "cancelled");
          const isToday = isSameDay(day, new Date(DEMO_NOW));
          return <div key={day.toISOString()} className={cn("min-h-[155px] rounded-lg border p-3", isToday ? "border-studio-lime/35 bg-studio-lime/[.035]" : "border-studio-border bg-studio-bg/50")}>
            <div className="mb-2.5 flex items-center justify-between"><span className={cn("text-[9px] font-bold uppercase tracking-[.13em]", isToday ? "text-studio-lime" : "text-studio-muted")}>{format(day, "EEE")}</span><span className={cn("grid size-6 place-items-center rounded-md font-mono text-[10px]", isToday ? "bg-studio-lime text-[#111]" : "bg-studio-raised text-studio-fg")}>{format(day, "d")}</span></div>
            <div className="space-y-1.5">{items.length ? items.map((booking) => <button key={booking.id} type="button" onClick={() => launchBooking(day, format(new Date(booking.startAt), "HH:mm"), booking.stationId)} className="w-full rounded-md border border-studio-border bg-studio-surface px-2 py-1.5 text-left transition hover:border-studio-violet/50"><span className="flex items-center justify-between gap-2"><span className="font-mono text-[8px] text-studio-violet">{format(new Date(booking.startAt), "h:mm a")}</span><StatusPill status={booking.status} /></span><span className="mt-1 block truncate text-[9px] font-semibold">{booking.customer}</span><span className="mt-0.5 block truncate text-[8px] text-studio-muted">{booking.stationId} · {booking.durationMinutes} min</span></button>) : <p className="py-2 text-[9px] text-studio-dim">No reservations yet</p>}</div>
            <div className="mt-3 flex flex-wrap gap-1">{["14:00", "16:00", "18:00", "20:00"].map((time) => <button key={time} type="button" onClick={() => launchBooking(day, time)} aria-label={`Create reservation on ${format(day, "EEEE d MMMM")} at ${time}`} className="rounded border border-studio-border/70 px-1.5 py-1 font-mono text-[8px] text-studio-muted transition hover:border-studio-lime/50 hover:text-studio-lime">{time}</button>)}</div>
          </div>;
        })}
      </div>
    </Panel>
    <Panel padding={false}><Tabs value={scope} onValueChange={setScope}>
      <div className="flex flex-col gap-2 border-b border-studio-border px-4 pt-3 sm:flex-row sm:items-center sm:justify-between"><SectionTitle title="Reservation register" detail="Walk-ins, confirmed bookings and upcoming arrivals" /><TabsList className="studio-tabs"><TabsTrigger value="all">All</TabsTrigger><TabsTrigger value="confirmed">Confirmed</TabsTrigger><TabsTrigger value="pending">Pending</TabsTrigger><TabsTrigger value="arrived">Arrived</TabsTrigger></TabsList></div>
      <TabsContent value={scope} className="mt-0"><DataTable data={filtered} columns={columns} searchPlaceholder="Search guest or reservation…" emptyTitle="No reservations here" emptyDescription="Create a booking or switch to another reservation status." /></TabsContent>
    </Tabs></Panel>
    <BookingDialog open={open} onOpenChange={setOpen} slot={slot} />
  </div>;
}
