"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  CalendarDays,
  FileSpreadsheet,
  Gamepad2,
  ListChecks,
  ReceiptIndianRupee,
  ShieldAlert,
} from "lucide-react";
import { Area, AreaChart, CartesianGrid, ReferenceLine, Tooltip, XAxis, YAxis } from "recharts";
import type { ColumnDef } from "@tanstack/react-table";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { Badge } from "@nexus/ui/components/ui/badge";
import { Button } from "@nexus/ui/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@nexus/ui/components/ui/dialog";
import { CurrencyText, DataTable, MetricCard, PageHeader, Panel, SectionTitle, StatusPill } from "@/components/studio/studio-ui";
import { DAILY_ANALYTICS, formatINR, formatLocalDateKey, methodLabel, transactionTypeLabel, type Transaction } from "@/lib/studio-data";
import { useStudioStore } from "@/lib/studio-store";

const chartConfig = { revenue: { label: "Revenue", color: "var(--primary)" } };
const peakHours = [
  { hour: "10a", value: 22 }, { hour: "12p", value: 44 }, { hour: "2p", value: 39 }, { hour: "4p", value: 66 },
  { hour: "6p", value: 79 }, { hour: "8p", value: 96 }, { hour: "10p", value: 72 }, { hour: "12a", value: 30 },
];

const DEMO_SCRIPT_STEPS = [
  { num: "01", title: "Filling empty hours", detail: "Send 1-tap off-peak WhatsApp offers for slow afternoon slots.", href: "/studio/analytics", cta: "Open Idle hours & profit proof" },
  { num: "02", title: "The fast counter", detail: "Start play, lock PCs to pending bills, add food & End & settle in 3 taps.", href: "/studio/command", cta: "Open Live floor" },
  { num: "03", title: "Cash control", detail: "Spot counter discounts, manual time edits, voids and drawer variance.", href: "/studio/cash#staff-leak-flags", cta: "Open Staff leak flags" },
  { num: "04", title: "WhatsApp alerts", detail: "Follow the 6-step guided path + remote alerts when off the floor.", href: "/studio/whatsapp", cta: "Open WhatsApp alerts" },
  { num: "05", title: "Party enquiries", detail: "Capture birthday & corporate packages with advance deposits.", href: "/studio/packages", cta: "Open Parties & tournaments" },
  { num: "06", title: "GST export", detail: "1-click CSV & JSON GST service code (SAC 9996) export on My statement.", href: "/studio/finance#gst-export", cta: "Open Export GST" },
  { num: "07", title: "A clear payout statement", detail: "See gross online bookings, platform share, gateway fee & net owed.", href: "/studio/finance#payouts", cta: "View statement" },
];

export function OverviewPage() {
  const stations = useStudioStore((state) => state.stations);
  const transactions = useStudioStore((state) => state.transactions);
  const bookings = useStudioStore((state) => state.bookings);
  const cashLeakFlags = useStudioStore((state) => state.cashLeakFlags);
  const currentDateIso = useStudioStore((state) => state.currentDateIso);

  const [period, setPeriod] = useState<"7d" | "30d">("7d");
  const [chartType, setChartType] = useState<"revenue" | "sessions">("revenue");
  const [scriptOpen, setScriptOpen] = useState(false);

  const activeCount = stations.filter((s) => s.status === "active").length;
  const pausedCount = stations.filter((s) => s.status === "paused").length;
  const inUseCount = activeCount + pausedCount;
  const occupancyPct = Math.round((inUseCount * 100) / Math.max(stations.length, 1));

  const todayKey = formatLocalDateKey(new Date(currentDateIso));
  const todayBookings = bookings.filter(
    (booking) => formatLocalDateKey(new Date(booking.startAt)) === todayKey && booking.status !== "cancelled",
  );
  const unreviewedLeaks = cashLeakFlags.filter((flag) => flag.status === "flagged");
  const unreviewedLeakTotalPaise = unreviewedLeaks.reduce((sum, flag) => sum + flag.impactPaise, 0);

  const settledBills = transactions.filter((item) => item.status === "settled");
  const settledTotalPaise = settledBills.reduce((sum, item) => sum + item.amountPaise, 0);

  const revenueData = useMemo(() => {
    if (period === "7d") return DAILY_ANALYTICS.map((item) => ({ label: item.day, revenue: item.revenuePaise, sessions: item.sessions }));
    return Array.from({ length: 30 }, (_, index) => {
      const cycle = [1_294_000, 1_478_000, 1_325_000, 1_842_000, 2_236_000, 2_914_000, 2_488_000];
      return { label: String(index + 1).padStart(2, "0"), revenue: cycle[index % cycle.length], sessions: [78, 86, 74, 106, 128, 164, 143][index % 7] };
    });
  }, [period]);

  const transactionColumns: ColumnDef<Transaction, unknown>[] = [
    { accessorKey: "id", header: "Bill", cell: ({ row }) => <span className="font-mono text-xs text-studio-muted">{row.original.id}</span> },
    { accessorKey: "customer", header: "Customer", cell: ({ row }) => <span className="font-medium">{row.original.customer}</span> },
    { accessorKey: "kind", header: "Source", cell: ({ row }) => <span className="text-studio-muted">{transactionTypeLabel[row.original.kind]}</span> },
    { accessorKey: "method", header: "Payment method", cell: ({ row }) => <span className="text-studio-muted">{methodLabel[row.original.method]}</span> },
    { accessorKey: "amountPaise", header: "Amount", cell: ({ row }) => <CurrencyText amountPaise={row.original.amountPaise} className="font-semibold" /> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <StatusPill status={row.original.status} /> },
    {
      id: "link",
      header: "Trace",
      enableSorting: false,
      cell: ({ row }) => (
        <Button nativeButton={false} render={<Link href={`/studio/finance?tx=${row.original.id}`} />} variant="outline" className="studio-secondary-button min-h-8 px-2.5 text-xs">
          Statement
        </Button>
      ),
    },
  ];

  const todayFormatted = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "short" }).format(new Date(currentDateIso));

  return (
    <div>
      <PageHeader
        title="Today"
        description={`Working day at Bandra Arena (${todayFormatted}) — stations in use, reservations due and urgent cash actions.`}
        eyebrow={`Bandra Arena · ${todayFormatted}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => setScriptOpen(true)} className="studio-secondary-button min-h-11 gap-1.5 text-xs sm:min-h-9">
              <ListChecks size={14} /> Demo script
            </Button>
            <Button nativeButton={false} render={<Link href="/studio/finance#gst-export" />} variant="outline" className="studio-secondary-button min-h-11 gap-1.5 text-xs sm:min-h-9">
              <FileSpreadsheet size={14} /> Export GST
            </Button>
            <Button nativeButton={false} render={<Link href="/studio/finance" />} className="studio-primary-button min-h-11 gap-1.5 text-xs sm:min-h-9">
              <ReceiptIndianRupee size={14} /> View statement
            </Button>
          </div>
        }
      />

      <section aria-label="Working day metrics" className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Stations in use"
          value={`${inUseCount} of ${stations.length}`}
          detail={`${activeCount} active · ${pausedCount} paused (${occupancyPct}% occupied)`}
          change="Live floor"
          accent="violet"
        />
        <MetricCard
          label="Today's reservations"
          value={String(todayBookings.length)}
          detail={todayBookings.map((b) => `${b.stationId} ${new Date(b.startAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}`).join(" · ") || "No reservations left today"}
          change="Ready to Check in"
          accent="cyan"
        />
        <MetricCard
          label="Cash-leak flags"
          value={String(unreviewedLeaks.length)}
          detail={`Unreviewed flags totalling ${formatINR(unreviewedLeakTotalPaise)}`}
          change="Needs review"
          accent="warning"
          icon={Banknote}
        />
        <MetricCard
          label="Net revenue today"
          value={formatINR(2_914_000)}
          detail={`Today · ${settledBills.length} sample bills (${formatINR(settledTotalPaise)}) on My statement`}
          change="Agrees with My statement"
        />
      </section>

      <div className="mb-6 grid gap-3 md:grid-cols-3">
        <Panel className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-studio-muted">Working board</span>
              <Gamepad2 size={15} className="text-studio-lime" />
            </div>
            <h2 className="mt-1.5 font-heading text-base font-semibold text-studio-fg">Check in or start walk-ins</h2>
            <p className="mt-1 text-xs leading-5 text-studio-muted">
              Manage all {stations.length} stations, lock rigs tied to unpaid bills, or End &amp; settle tabs.
            </p>
          </div>
          <Button nativeButton={false} render={<Link href="/studio/command" />} variant="outline" className="studio-secondary-button mt-4 min-h-11 w-full justify-between text-xs sm:min-h-9">
            <span>Open Live floor</span>
            <ArrowRight size={13} />
          </Button>
        </Panel>

        <Panel className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-studio-muted">Next arrivals today</span>
              <CalendarDays size={15} className="text-studio-cyan" />
            </div>
            <h2 className="mt-1.5 font-heading text-base font-semibold text-studio-fg">{todayBookings.length} booked players due</h2>
            <p className="mt-1 text-xs leading-5 text-studio-muted">
              Use Check in from Bookings to unlock PC-04 or PS5-2 directly on Live floor.
            </p>
          </div>
          <Button nativeButton={false} render={<Link href="/studio/bookings" />} variant="outline" className="studio-secondary-button mt-4 min-h-11 w-full justify-between text-xs sm:min-h-9">
            <span>Open Bookings</span>
            <ArrowRight size={13} />
          </Button>
        </Panel>

        <Panel className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-studio-muted">Counter exceptions</span>
              <ShieldAlert size={15} className="text-studio-warning" />
            </div>
            <h2 className="mt-1.5 font-heading text-base font-semibold text-studio-fg">{unreviewedLeaks.length} staff leak flags open</h2>
            <p className="mt-1 text-xs leading-5 text-studio-muted">
              Review counter discounts, manual time edits &amp; drawer close before evening handover.
            </p>
          </div>
          <Button nativeButton={false} render={<Link href="/studio/cash#staff-leak-flags" />} variant="outline" className="studio-secondary-button mt-4 min-h-11 w-full justify-between text-xs sm:min-h-9">
            <span>Review Staff leak flags</span>
            <ArrowRight size={13} />
          </Button>
        </Panel>
      </div>

      <div className="mb-6 grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,.85fr)]">
        <Panel padding={false}>
          <div className="flex flex-col gap-3 p-4 pb-0 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:pt-5">
            <SectionTitle title={chartType === "revenue" ? "Revenue (last 7 days vs 30 days)" : "Sessions volume"} detail="Window labelled clearly per view" />
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-studio-border bg-studio-bg p-1">
              <Button variant="ghost" size="sm" aria-pressed={chartType === "revenue"} onClick={() => setChartType("revenue")} className={`min-h-11 rounded-md px-3 text-xs sm:min-h-8 ${chartType === "revenue" ? "bg-studio-raised text-studio-fg" : "text-studio-muted"}`}>Revenue</Button>
              <Button variant="ghost" size="sm" aria-pressed={chartType === "sessions"} onClick={() => setChartType("sessions")} className={`min-h-11 rounded-md px-3 text-xs sm:min-h-8 ${chartType === "sessions" ? "bg-studio-raised text-studio-fg" : "text-studio-muted"}`}>Sessions</Button>
              <span className="mx-1 h-4 w-px bg-studio-border" />
              <Button variant="ghost" size="sm" aria-pressed={period === "7d"} onClick={() => setPeriod("7d")} className={`min-h-11 rounded-md px-3 text-xs sm:min-h-8 ${period === "7d" ? "bg-studio-raised text-studio-lime" : "text-studio-muted"}`}>7D</Button>
              <Button variant="ghost" size="sm" aria-pressed={period === "30d"} onClick={() => setPeriod("30d")} className={`min-h-11 rounded-md px-3 text-xs sm:min-h-8 ${period === "30d" ? "bg-studio-raised text-studio-lime" : "text-studio-muted"}`}>30D</Button>
            </div>
          </div>
          <div className="mt-2 px-2 pb-4 sm:px-4">
            <ChartContainer config={chartConfig} className="h-[260px] w-full aspect-auto [&_.recharts-cartesian-grid_line]:stroke-studio-border [&_.recharts-cartesian-axis-tick_text]:fill-studio-muted [&_.recharts-cartesian-axis-tick_text]:text-xs">
              <AreaChart data={revenueData} margin={{ top: 12, right: 12, bottom: 0, left: 4 }} accessibilityLayer>
                <defs>
                  <linearGradient id="studioRevenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="4 5" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tickMargin={8} interval={period === "30d" ? 4 : 0} />
                <YAxis axisLine={false} tickLine={false} width={52} tickFormatter={(value: number) => chartType === "revenue" ? formatINR(value, true) : String(value)} />
                <ReferenceLine y={chartType === "revenue" ? 2_000_000 : 120} stroke="var(--studio-border)" strokeDasharray="3 4" />
                <Tooltip content={<ChartTooltipContent className="studio-chart-tooltip" formatter={(value) => chartType === "revenue" ? formatINR(Number(value)) : `${value} sessions`} />} />
                <Area type="monotone" isAnimationActive={false} dataKey={chartType === "revenue" ? "revenue" : "sessions"} name={chartType === "revenue" ? "Revenue" : "Sessions"} stroke="var(--primary)" strokeWidth={2.2} fill="url(#studioRevenueFill)" activeDot={{ r: 4, strokeWidth: 0 }} />
              </AreaChart>
            </ChartContainer>
          </div>
        </Panel>

        <Panel>
          <SectionTitle title="Hourly floor occupancy" detail="Empty 2–5 PM hours can be filled via Grow → Idle hours" action={<Link href="/studio/analytics" className="text-xs text-studio-lime hover:underline">Fill gaps</Link>} />
          <div className="mt-4 space-y-2.5">
            {peakHours.map((slot) => (
              <div key={slot.hour} className="flex items-center gap-3 text-xs">
                <span className="w-8 font-mono text-studio-muted">{slot.hour}</span>
                <div className="h-2 flex-1 rounded-full bg-studio-raised">
                  <div
                    className={`h-full rounded-full ${slot.value < 45 ? "bg-studio-warning" : slot.value >= 80 ? "bg-studio-lime" : "bg-studio-cyan"}`}
                    style={{ width: `${slot.value}%` }}
                  />
                </div>
                <span className="w-9 text-right font-mono text-studio-fg">{slot.value}%</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel padding={false}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4 sm:px-5">
          <SectionTitle title="Collected payments today (sample ledger)" detail={`${settledBills.length} settled bills totalling ${formatINR(settledTotalPaise)} — mirrored on My statement`} />
          <Button nativeButton={false} render={<Link href="/studio/finance" />} variant="outline" className="studio-secondary-button min-h-11 text-xs sm:min-h-9">
            Open My statement
          </Button>
        </div>
        <DataTable
          data={transactions}
          columns={transactionColumns}
          searchPlaceholder="Search customer or bill ID…"
          mobileCard={(row) => (
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-studio-fg">{row.customer}</p>
                  <p className="font-mono text-xs text-studio-muted">{row.id} · {methodLabel[row.method]}</p>
                </div>
                <StatusPill status={row.status} />
              </div>
              <div className="flex items-center justify-between border-t border-studio-border/70 pt-2">
                <CurrencyText amountPaise={row.amountPaise} className="text-sm font-semibold text-studio-fg" />
                <Button nativeButton={false} render={<Link href={`/studio/finance?tx=${row.id}`} />} variant="outline" className="studio-secondary-button min-h-11 px-3 text-xs">
                  View on My statement
                </Button>
              </div>
            </div>
          )}
        />
      </Panel>

      <Dialog open={scriptOpen} onOpenChange={setScriptOpen}>
        <DialogContent className="studio-dialog max-h-[85dvh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">Demo script · pitch-visit walkthrough</DialogTitle>
            <DialogDescription>
              Follow these seven priorities in order during an owner pitch visit for Bandra Arena (Book My Game).
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2.5 py-2">
            {DEMO_SCRIPT_STEPS.map((item) => (
              <div key={item.num} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-studio-border bg-studio-bg/60 p-3.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge className="studio-badge studio-badge-lime font-mono">{item.num}</Badge>
                    <p className="text-sm font-semibold text-studio-fg">{item.title}</p>
                  </div>
                  <p className="mt-1 text-xs text-studio-muted">{item.detail}</p>
                </div>
                <Button
                  nativeButton={false}
                  render={<Link href={item.href} onClick={() => setScriptOpen(false)} />}
                  variant="outline"
                  className="studio-secondary-button min-h-11 gap-1.5 text-xs sm:min-h-9"
                >
                  {item.cta} <ArrowRight size={13} />
                </Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
