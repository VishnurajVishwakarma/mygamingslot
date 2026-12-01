"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Gamepad2 } from "lucide-react";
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
    { accessorKey: "id", header: "Reference", cell: ({ row }) => <span className="font-mono text-xs text-studio-muted">{row.original.id}</span> },
    { accessorKey: "customer", header: "Customer", cell: ({ row }) => <span className="font-medium">{row.original.customer}</span> },
    { accessorKey: "kind", header: "Type", cell: ({ row }) => <span className="text-studio-muted">{row.original.kind === "pos" ? "POS order" : row.original.kind === "session" ? "Gaming session" : row.original.kind === "booking" ? "Reservation" : "Manual collection"}</span> },
    { accessorKey: "method", header: "Method", cell: ({ row }) => <span className="text-studio-muted">{methodLabel[row.original.method]}</span> },
    { accessorKey: "amountPaise", header: "Amount", cell: ({ row }) => <CurrencyText amountPaise={row.original.amountPaise} className="font-semibold" /> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <StatusPill status={row.original.status} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Business overview"
        description="Venues, live floor occupancy and revenue across Bandra Arena"
        eyebrow="Sunday, Mumbai"
        actions={
          <Button nativeButton={false} render={<Link href="/studio/command" />} className="studio-primary-button h-9 gap-2 text-xs">
            <Gamepad2 size={15} strokeWidth={1.75} /> Open command centre <ArrowRight size={14} strokeWidth={1.75} />
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-lg border border-studio-border bg-studio-surface px-3.5 py-2.5">
        <span className="studio-live-dot" />
        <span className="text-xs font-medium text-studio-fg">Bandra Arena live</span>
        <span className="text-xs text-studio-muted">· Synced just now</span>
        <span className="ml-auto font-mono text-xs text-studio-muted">MUM-01</span>
      </div>

      <section aria-label="Key business metrics" className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard label="Net revenue today" value={formatINR(2_914_000)} detail="Sessions, bookings and POS" change="+12.8% vs Sun" />
        <MetricCard label="Live occupancy" value={`${occupancy}%`} detail={`${occupancyCount} of ${stations.length} stations in use`} change="+6.2% vs Fri" accent="violet" />
        <MetricCard label="Sessions today" value="164" detail="11 sessions active right now" change="+8.1% vs Sun" accent="cyan" />
        <MetricCard label="Average session" value={formatINR(17_768)} detail={`${todayBookings} reservations due today`} change="+3.4% vs Sun" accent="warning" />
      </section>

      <div className="mb-6 grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,.85fr)]">
        <Panel padding={false}>
          <div className="flex flex-col gap-3 p-4 pb-0 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:pt-5">
            <SectionTitle title={chartType === "revenue" ? "Revenue performance" : "Session volume"} detail={period === "7d" ? "Daily totals for the current week" : "Daily totals for the last 30 days"} />
            <div className="flex items-center gap-1 rounded-lg border border-studio-border bg-studio-bg p-1">
              <Button variant="ghost" size="sm" aria-pressed={chartType === "revenue"} onClick={() => setChartType("revenue")} className={`h-7 rounded-md px-2.5 text-xs ${chartType === "revenue" ? "bg-studio-raised text-studio-fg" : "text-studio-muted"}`}>Revenue</Button>
              <Button variant="ghost" size="sm" aria-pressed={chartType === "sessions"} onClick={() => setChartType("sessions")} className={`h-7 rounded-md px-2.5 text-xs ${chartType === "sessions" ? "bg-studio-raised text-studio-fg" : "text-studio-muted"}`}>Sessions</Button>
              <span className="mx-1 h-4 w-px bg-studio-border" />
              <Button variant="ghost" size="sm" aria-pressed={period === "7d"} onClick={() => setPeriod("7d")} className={`h-7 rounded-md px-2.5 text-xs ${period === "7d" ? "bg-studio-raised text-studio-lime" : "text-studio-muted"}`}>7D</Button>
              <Button variant="ghost" size="sm" aria-pressed={period === "30d"} onClick={() => setPeriod("30d")} className={`h-7 rounded-md px-2.5 text-xs ${period === "30d" ? "bg-studio-raised text-studio-lime" : "text-studio-muted"}`}>30D</Button>
            </div>
          </div>
          <div className="mt-2 px-2 pb-4 sm:px-4">
            <ChartContainer config={chartConfig} className="h-[280px] w-full aspect-auto [&_.recharts-cartesian-grid_line]:stroke-studio-border [&_.recharts-cartesian-axis-tick_text]:fill-studio-muted [&_.recharts-cartesian-axis-tick_text]:text-xs">
              <AreaChart data={revenueData} margin={{ top: 12, right: 12, bottom: 0, left: 4 }} accessibilityLayer>
                <defs>
                  <linearGradient id="studioRevenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="4 4" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tickMargin={10} interval={period === "30d" ? 4 : 0} />
                <YAxis axisLine={false} tickLine={false} tickMargin={8} width={58} tickFormatter={(value: number) => chartType === "revenue" ? formatINR(value, true) : String(value)} />
                <Tooltip content={<ChartTooltipContent className="studio-chart-tooltip" formatter={(value) => chartType === "revenue" ? formatINR(Number(value)) : `${value} sessions`} />} cursor={{ stroke: "var(--studio-border)", strokeDasharray: "3 3" }} />
                <ReferenceLine y={chartType === "revenue" ? 1_800_000 : 100} stroke="var(--studio-violet)" strokeDasharray="4 4" strokeOpacity={0.45} />
                <Area type="monotone" isAnimationActive={false} dataKey={chartType === "revenue" ? "revenue" : "sessions"} name={chartType === "revenue" ? "Revenue" : "Sessions"} stroke="var(--primary)" strokeWidth={2} fill="url(#studioRevenueFill)" activeDot={{ r: 4, strokeWidth: 0 }} />
              </AreaChart>
            </ChartContainer>
          </div>
        </Panel>

        <Panel>
          <SectionTitle title="Peak station use" detail="Today by hour" />
          <div className="mb-4 rounded-lg bg-studio-bg/70 p-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs text-studio-muted">Busiest window</span>
              <span className="font-heading text-base font-semibold tabular-nums text-studio-fg">
                8:00 PM <span className="ml-1 font-mono text-xs text-studio-lime">96%</span>
              </span>
            </div>
            <div className="mt-3 flex h-[108px] items-end gap-1.5">
              {peakHours.map((item, index) => (
                <div key={item.hour} className="flex h-full flex-1 flex-col justify-end gap-1.5">
                  <div className={`w-full rounded-t-sm ${index === 5 ? "bg-studio-lime" : "bg-studio-raised"}`} style={{ height: `${item.value}%` }} />
                  <span className="text-center font-mono text-xs text-studio-muted">{item.hour}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            {[
              { label: "PC gaming", use: 78 },
              { label: "PS5 lounge", use: 64 },
              { label: "VR pods", use: 42 },
            ].map((item, idx) => (
              <div key={item.label}>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="text-studio-muted">{item.label}</span>
                  <span className="font-mono font-medium tabular-nums text-studio-fg">{item.use}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-studio-raised">
                  <div className={`h-full rounded-full ${idx === 0 ? "bg-studio-lime" : "bg-studio-muted/60"}`} style={{ width: `${item.use}%` }} />
                </div>
              </div>
            ))}
          </div>
          <Link href="/studio/analytics" className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-studio-lime hover:underline">
            View analytics <ArrowUpRight size={14} strokeWidth={1.75} />
          </Link>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(260px,.8fr)]">
        <Panel padding={false}>
          <div className="flex items-start justify-between gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
            <SectionTitle title="Recent transactions" detail="Collections across Bandra Arena today" />
            <Button nativeButton={false} variant="ghost" size="sm" render={<Link href="/studio/finance" />} className="h-8 gap-1 text-xs text-studio-lime">
              All activity <ArrowRight size={13} strokeWidth={1.75} />
            </Button>
          </div>
          <DataTable data={transactions.slice(0, 5)} columns={transactionColumns} pageSize={5} searchPlaceholder="Search" />
        </Panel>
        <Panel className="h-fit">
          <SectionTitle title="Today at a glance" detail="Bandra Arena operations" />
          <div className="divide-y divide-studio-border">
            <div className="flex items-center justify-between gap-3 py-3.5">
              <div>
                <p className="text-sm font-medium text-studio-fg">Reservations due</p>
                <p className="mt-0.5 text-xs text-studio-muted">Next check-in at 7:30 PM</p>
              </div>
              <span className="font-heading text-xl font-semibold tabular-nums">{todayBookings}</span>
            </div>
            <div className="flex items-center justify-between gap-3 py-3.5">
              <div>
                <p className="text-sm font-medium text-studio-fg">Members checked in</p>
                <p className="mt-0.5 text-xs text-studio-muted">Across all session types</p>
              </div>
              <span className="font-heading text-xl font-semibold tabular-nums">42</span>
            </div>
            <div className="flex items-center justify-between gap-3 py-3.5">
              <div>
                <p className="text-sm font-medium text-studio-fg">New players today</p>
                <p className="mt-0.5 text-xs text-studio-muted">First-time guests</p>
              </div>
              <span className="font-heading text-xl font-semibold tabular-nums">{Math.max(newCustomerCount, 7)}</span>
            </div>
          </div>
          <Link href="/studio/analytics" className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-studio-lime hover:underline">
            Explore outlet analytics <ArrowRight size={13} strokeWidth={1.75} />
          </Link>
        </Panel>
      </div>
    </div>
  );
}
