"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Banknote, CalendarCheck2, ChartNoAxesCombined, Clock3, Gamepad2, Monitor, MoveUpRight, UsersRound } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ReferenceLine, Tooltip, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { Button } from "@nexus/ui/components/ui/button";
import { Panel, PageHeader, SectionTitle, MetricCard, DataTable, StatusPill, CurrencyText } from "@/components/studio/studio-ui";
import { DEMO_NOW, DAILY_ANALYTICS, formatINR, methodLabel, type Transaction } from "@/lib/studio-data";
import { useStudioStore } from "@/lib/studio-store";
import type { ColumnDef } from "@tanstack/react-table";

const chartConfig = { revenue: { label: "Revenue", color: "var(--primary)" } };
const peakHours = [
  { hour: "10a", value: 22 }, { hour: "12p", value: 44 }, { hour: "2p", value: 39 }, { hour: "4p", value: 66 },
  { hour: "6p", value: 79 }, { hour: "8p", value: 96 }, { hour: "10p", value: 72 }, { hour: "12a", value: 30 },
];

export function OverviewPage() {
  const stations = useStudioStore((state) => state.stations);
  const transactions = useStudioStore((state) => state.transactions);
  const bookings = useStudioStore((state) => state.bookings);
  const customers = useStudioStore((state) => state.customers);
  const [period, setPeriod] = useState<"7d" | "30d">("7d");
  const [chartType, setChartType] = useState<"revenue" | "sessions">("revenue");
  const occupancyCount = stations.filter((station) => ["active", "paused", "reserved"].includes(station.status)).length;
  const occupancy = Math.round(occupancyCount * 100 / Math.max(stations.length, 1));
  const revenueData = useMemo(() => {
    if (period === "7d") return DAILY_ANALYTICS.map((item) => ({ label: item.day, revenue: item.revenuePaise, sessions: item.sessions }));
    return Array.from({ length: 30 }, (_, index) => {
      const cycle = [1_294_000, 1_478_000, 1_325_000, 1_842_000, 2_236_000, 2_914_000, 2_488_000];
      return { label: String(index + 1).padStart(2, "0"), revenue: cycle[index % cycle.length], sessions: [78, 86, 74, 106, 128, 164, 143][index % 7] };
    });
  }, [period]);
  const todayBookings = bookings.filter((booking) => new Date(booking.startAt).toDateString() === new Date(DEMO_NOW).toDateString() && booking.status !== "cancelled").length;
  const newCustomerCount = customers.filter((customer) => new Date(customer.lastVisit).toDateString() === new Date(DEMO_NOW).toDateString()).length;
  const transactionColumns: ColumnDef<Transaction, unknown>[] = [
    { accessorKey: "id", header: "Reference", cell: ({ row }) => <span className="font-mono text-[10px] text-studio-muted">{row.original.id}</span> },
    { accessorKey: "customer", header: "Customer", cell: ({ row }) => <span className="font-medium">{row.original.customer}</span> },
    { accessorKey: "kind", header: "Type", cell: ({ row }) => <span className="text-studio-muted">{row.original.kind === "pos" ? "POS order" : row.original.kind === "session" ? "Gaming session" : row.original.kind === "booking" ? "Reservation" : "Manual collection"}</span> },
    { accessorKey: "method", header: "Method", cell: ({ row }) => <span className="text-studio-muted">{methodLabel[row.original.method]}</span> },
    { accessorKey: "amountPaise", header: "Amount", cell: ({ row }) => <CurrencyText amountPaise={row.original.amountPaise} className="font-semibold" /> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <StatusPill status={row.original.status} /> },
  ];

  return (
    <div>
      <PageHeader title="Business overview" description="A live pulse on the venues, sessions and revenue that keep your arena moving." eyebrow="mygamingslot Studio · Sunday, Mumbai" actions={<Button nativeButton={false} render={<Link href="/studio/command" />} className="studio-primary-button h-9 gap-2 text-xs"><Gamepad2 size={15} /> Open command centre <ArrowRight size={14} /></Button>} />
      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-lg border border-studio-lime/20 bg-studio-lime/[.045] px-3 py-2"><span className="studio-live-dot" /><span className="text-[10px] font-semibold text-studio-fg">Bandra Arena is live</span><span className="text-[10px] text-studio-muted">· Last synced just now</span><span className="ml-auto font-mono text-[9px] text-studio-muted">MUM-01</span></div>
      <section aria-label="Key business metrics" className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard label="Net revenue today" value={formatINR(2_914_000)} detail="Across sessions, bookings and POS" change="+12.8%" icon={Banknote} />
        <MetricCard label="Live occupancy" value={`${occupancy}%`} detail={`${occupancyCount} of ${stations.length} stations in use`} change="+6.2%" accent="violet" icon={Monitor} />
        <MetricCard label="Sessions today" value="164" detail="11 sessions active right now" change="+8.1%" accent="cyan" icon={Gamepad2} />
        <MetricCard label="Average session" value={formatINR(17_768)} detail={`${todayBookings} reservations expected today`} change="+3.4%" accent="warning" icon={Clock3} />
      </section>

      <div className="mb-6 grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,.85fr)]">
        <Panel padding={false}>
          <div className="flex flex-col gap-3 p-4 pb-0 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:pt-5">
            <div><SectionTitle title={chartType === "revenue" ? "Revenue performance" : "Session volume"} detail={period === "7d" ? "Daily totals for the current week" : "Daily totals for the selected month"} /></div>
            <div className="flex items-center gap-1 rounded-lg border border-studio-border bg-studio-bg p-1">
              <Button variant="ghost" size="sm" aria-pressed={chartType === "revenue"} onClick={() => setChartType("revenue")} className={`h-7 rounded-md px-2 text-[10px] ${chartType === "revenue" ? "bg-studio-raised text-studio-fg" : "text-studio-muted"}`}>Revenue</Button>
              <Button variant="ghost" size="sm" aria-pressed={chartType === "sessions"} onClick={() => setChartType("sessions")} className={`h-7 rounded-md px-2 text-[10px] ${chartType === "sessions" ? "bg-studio-raised text-studio-fg" : "text-studio-muted"}`}>Sessions</Button>
              <span className="mx-1 h-4 w-px bg-studio-border" />
              <Button variant="ghost" size="sm" aria-pressed={period === "7d"} onClick={() => setPeriod("7d")} className={`h-7 rounded-md px-2 text-[10px] ${period === "7d" ? "text-studio-lime" : "text-studio-muted"}`}>7D</Button>
              <Button variant="ghost" size="sm" aria-pressed={period === "30d"} onClick={() => setPeriod("30d")} className={`h-7 rounded-md px-2 text-[10px] ${period === "30d" ? "text-studio-lime" : "text-studio-muted"}`}>30D</Button>
            </div>
          </div>
          <div className="mt-2 px-2 pb-3 sm:px-4">
            <ChartContainer config={chartConfig} className="h-[245px] w-full aspect-auto [&_.recharts-cartesian-grid_line]:stroke-studio-border/70 [&_.recharts-cartesian-axis-tick_text]:fill-studio-muted">
              <AreaChart data={revenueData} margin={{ top: 12, right: 12, bottom: 0, left: 0 }} accessibilityLayer>
                <defs><linearGradient id="studioRevenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity={0.22} /><stop offset="95%" stopColor="var(--primary)" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid vertical={false} strokeDasharray="4 5" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tickMargin={10} interval={period === "30d" ? 4 : 0} />
                <YAxis axisLine={false} tickLine={false} tickMargin={8} width={54} tickFormatter={(value: number) => chartType === "revenue" ? formatINR(value, true) : String(value)} />
                <Tooltip content={<ChartTooltipContent className="studio-chart-tooltip" formatter={(value) => chartType === "revenue" ? formatINR(Number(value)) : `${value} sessions`} />} cursor={{ stroke: "var(--studio-border)", strokeDasharray: "3 3" }} />
                <ReferenceLine y={chartType === "revenue" ? 1_800_000 : 100} stroke="var(--studio-violet)" strokeDasharray="4 5" strokeOpacity={0.5} />
                <Area type="monotone" dataKey={chartType === "revenue" ? "revenue" : "sessions"} name={chartType === "revenue" ? "Revenue" : "Sessions"} stroke="var(--primary)" strokeWidth={2.5} fill="url(#studioRevenueFill)" activeDot={{ r: 4, strokeWidth: 0 }} />
              </AreaChart>
            </ChartContainer>
          </div>
        </Panel>

        <Panel>
          <SectionTitle title="Peak station use" detail="Today · by local time" action={<span className="studio-badge studio-badge-violet">Live pattern</span>} />
          <div className="mb-4 rounded-lg border border-studio-border bg-studio-bg/80 p-3"><div className="flex items-end justify-between gap-2"><span className="text-[10px] text-studio-muted">Busiest window</span><span className="font-heading text-lg font-bold text-studio-fg">8:00 PM <span className="text-xs font-medium text-studio-lime">94%</span></span></div><div className="mt-3 flex h-[98px] items-end gap-1.5">{peakHours.map((item, index) => <div key={item.hour} className="flex h-full flex-1 flex-col justify-end gap-1"><div className={`w-full rounded-t-[3px] ${index === 5 ? "bg-studio-violet" : index === 4 ? "bg-studio-lime" : "bg-studio-raised"}`} style={{ height: `${item.value}%` }} /><span className="text-center font-mono text-[8px] text-studio-muted">{item.hour}</span></div>)}</div></div>
          <div className="space-y-3">{[
            { label: "PC gaming", use: 78, color: "bg-studio-lime" }, { label: "PS5 lounge", use: 64, color: "bg-studio-violet" }, { label: "VR pods", use: 42, color: "bg-studio-cyan" },
          ].map((item) => <div key={item.label}><div className="mb-1.5 flex justify-between text-[10px]"><span className="text-studio-muted">{item.label}</span><span className="font-semibold text-studio-fg">{item.use}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-studio-raised"><div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.use}%` }} /></div></div>)}</div>
          <Link href="/studio/analytics" className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-semibold text-studio-lime hover:underline">View analytics <ArrowUpRight size={13} /></Link>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(260px,.8fr)]">
        <Panel padding={false}>
          <div className="flex items-start justify-between gap-3 px-4 pt-4 sm:px-5 sm:pt-5"><SectionTitle title="Recent transactions" detail="Collections across Bandra Arena today" /><Button nativeButton={false} variant="ghost" size="sm" render={<Link href="/studio/finance" />} className="h-8 gap-1 text-[10px] text-studio-lime">All activity <ArrowRight size={12} /></Button></div>
          <DataTable data={transactions.slice(0, 5)} columns={transactionColumns} pageSize={5} searchPlaceholder="Search transactions…" />
        </Panel>
        <div className="space-y-4">
          <Panel>
            <SectionTitle title="Today at a glance" detail="Bandra Arena operations" />
            <div className="divide-y divide-studio-border/70">
              <div className="flex items-center gap-3 py-3"><span className="grid size-8 place-items-center rounded-lg bg-studio-lime/10 text-studio-lime"><CalendarCheck2 size={15} /></span><span className="flex-1"><span className="block text-[11px] font-semibold">Reservations due</span><span className="text-[9px] text-studio-muted">Next check-in at 7:30 PM</span></span><span className="font-heading text-lg font-bold">{todayBookings}</span></div>
              <div className="flex items-center gap-3 py-3"><span className="grid size-8 place-items-center rounded-lg bg-studio-violet/10 text-studio-violet"><UsersRound size={15} /></span><span className="flex-1"><span className="block text-[11px] font-semibold">Members checked in</span><span className="text-[9px] text-studio-muted">Across all session types</span></span><span className="font-heading text-lg font-bold">42</span></div>
              <div className="flex items-center gap-3 py-3"><span className="grid size-8 place-items-center rounded-lg bg-studio-cyan/10 text-studio-cyan"><MoveUpRight size={15} /></span><span className="flex-1"><span className="block text-[11px] font-semibold">New faces today</span><span className="text-[9px] text-studio-muted">First-time players</span></span><span className="font-heading text-lg font-bold">{Math.max(newCustomerCount, 7)}</span></div>
            </div>
          </Panel>
          <Panel className="overflow-hidden border-studio-violet/20 bg-[radial-gradient(ellipse_at_top_right,rgba(82,115,122,.14),transparent_66%),var(--studio-surface)]">
            <span className="grid size-8 place-items-center rounded-lg bg-studio-violet/15 text-studio-violet"><ChartNoAxesCombined size={16} /></span><h3 className="mt-3 font-heading text-sm font-bold">One more layer of insight</h3><p className="mt-1.5 text-[10px] leading-4 text-studio-muted">Compare outlet trends, game preference and retention in Advanced Analytics.</p><Button nativeButton={false} render={<Link href="/studio/analytics" />} variant="ghost" size="sm" className="mt-3 h-8 gap-1 px-0 text-[10px] font-semibold text-studio-violet hover:bg-transparent">Explore analytics <ArrowRight size={12} /></Button>
          </Panel>
        </div>
      </div>
    </div>
  );
}
