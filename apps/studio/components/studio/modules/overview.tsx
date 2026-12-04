"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Banknote, BellRing, FileSpreadsheet, Gamepad2, MessageCircle, PartyPopper, ReceiptIndianRupee, ShieldAlert } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ReferenceLine, Tooltip, XAxis, YAxis } from "recharts";
import type { ColumnDef } from "@tanstack/react-table";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { Badge } from "@nexus/ui/components/ui/badge";
import { Button } from "@nexus/ui/components/ui/button";
import { CurrencyText, DataTable, MetricCard, PageHeader, Panel, SectionTitle, StatusPill } from "@/components/studio/studio-ui";
import { DAILY_ANALYTICS, DEMO_NOW, formatINR, methodLabel, type Transaction } from "@/lib/studio-data";
import { useStudioStore } from "@/lib/studio-store";

const chartConfig = { revenue: { label: "Revenue", color: "var(--primary)" } };
const peakHours = [
  { hour: "10a", value: 22 }, { hour: "12p", value: 44 }, { hour: "2p", value: 39 }, { hour: "4p", value: 66 },
  { hour: "6p", value: 79 }, { hour: "8p", value: 96 }, { hour: "10p", value: 72 }, { hour: "12a", value: 30 },
];

export function OverviewPage() {
  const stations = useStudioStore((state) => state.stations);
  const transactions = useStudioStore((state) => state.transactions);
  const bookings = useStudioStore((state) => state.bookings);
  const cashLeakFlags = useStudioStore((state) => state.cashLeakFlags);
  const idleHours = useStudioStore((state) => state.idleHours);
  const sendIdleOffer = useStudioStore((state) => state.sendIdleHourOffer);
  const ownerAlerts = useStudioStore((state) => state.ownerAlerts);
  const partyEnquiries = useStudioStore((state) => state.partyEnquiries);
  const commercial = useStudioStore((state) => state.commercialConfig);

  const [period, setPeriod] = useState<"7d" | "30d">("7d");
  const [chartType, setChartType] = useState<"revenue" | "sessions">("revenue");

  const occupancyCount = stations.filter((station) => ["active", "paused", "reserved"].includes(station.status)).length;
  const occupancy = Math.round((occupancyCount * 100) / Math.max(stations.length, 1));
  const flaggedLeaks = cashLeakFlags.filter((flag) => flag.status === "flagged").length;
  const armedAlerts = ownerAlerts.filter((alert) => alert.enabled).length;
  const primaryIdleSlot = idleHours[0];
  const activePlatformBps = commercial.depositPaise > 0 ? commercial.discountedPlatformBps : commercial.standardPlatformBps;
  const ownerKeepPct = ((10000 - activePlatformBps - commercial.zohoUpiBps) / 100).toFixed(2);

  const revenueData = useMemo(() => {
    if (period === "7d") return DAILY_ANALYTICS.map((item) => ({ label: item.day, revenue: item.revenuePaise, sessions: item.sessions }));
    return Array.from({ length: 30 }, (_, index) => {
      const cycle = [1_294_000, 1_478_000, 1_325_000, 1_842_000, 2_236_000, 2_914_000, 2_488_000];
      return { label: String(index + 1).padStart(2, "0"), revenue: cycle[index % cycle.length], sessions: [78, 86, 74, 106, 128, 164, 143][index % 7] };
    });
  }, [period]);

  const todayBookings = bookings.filter(
    (booking) => new Date(booking.startAt).toDateString() === new Date(DEMO_NOW).toDateString() && booking.status !== "cancelled",
  ).length;

  const transactionColumns: ColumnDef<Transaction, unknown>[] = [
    { accessorKey: "id", header: "Reference", cell: ({ row }) => <span className="font-mono text-xs text-studio-muted">{row.original.id}</span> },
    { accessorKey: "customer", header: "Customer", cell: ({ row }) => <span className="font-medium">{row.original.customer}</span> },
    {
      accessorKey: "kind",
      header: "Type",
      cell: ({ row }) => (
        <span className="text-studio-muted">
          {row.original.kind === "pos"
            ? "POS order"
            : row.original.kind === "session"
              ? "Gaming session"
              : row.original.kind === "booking"
                ? "Reservation"
                : "Manual collection"}
        </span>
      ),
    },
    { accessorKey: "method", header: "Method", cell: ({ row }) => <span className="text-studio-muted">{methodLabel[row.original.method]}</span> },
    { accessorKey: "amountPaise", header: "Amount", cell: ({ row }) => <CurrencyText amountPaise={row.original.amountPaise} className="font-semibold" /> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <StatusPill status={row.original.status} /> },
  ];

  const demoPriorities = [
    {
      num: "01",
      title: "Filling empty hours",
      metric: primaryIdleSlot ? `${primaryIdleSlot.emptyStations} rigs idle 2–5 PM` : "Mon–Thu off-peak",
      detail: primaryIdleSlot?.offered ? "25% WhatsApp offer dispatched" : "1-tap WhatsApp blast to 38 regulars",
      href: "/studio/analytics",
      cta: primaryIdleSlot?.offered ? "View results" : "Send 1-tap offer",
      icon: MessageCircle,
      action: primaryIdleSlot && !primaryIdleSlot.offered ? () => sendIdleOffer(primaryIdleSlot.id) : undefined,
    },
    {
      num: "02",
      title: "Fast counter & PC lock",
      metric: `${occupancyCount}/${stations.length} stations live`,
      detail: "3-tap walk-in check-in + bill-linked PC locks",
      href: "/studio/command",
      cta: "Open counter",
      icon: Gamepad2,
    },
    {
      num: "03",
      title: "Cash control & leaks",
      metric: `${flaggedLeaks} staff flag(s)`,
      detail: "Track voids, >20% discounts & drawer variance",
      href: "/studio/cash",
      cta: "Inspect cash",
      icon: ShieldAlert,
    },
    {
      num: "04",
      title: "WhatsApp owner alerts",
      metric: `${armedAlerts} alerts armed`,
      detail: "Remote alerts when off floor + equal review link",
      href: "/studio/whatsapp",
      cta: "Alert rules",
      icon: BellRing,
    },
    {
      num: "05",
      title: "Party enquiries",
      metric: `${partyEnquiries.length} group leads`,
      detail: "Birthday & corporate packages with advance deposit",
      href: "/studio/packages",
      cta: "Open leads",
      icon: PartyPopper,
    },
    {
      num: "06",
      title: "GST export ready",
      metric: "SAC 9996 · 18% GST",
      detail: "1-click CSV & JSON accounting pack for CA",
      href: "/studio/finance",
      cta: "Export GST",
      icon: FileSpreadsheet,
    },
    {
      num: "07",
      title: "Clear payout statement",
      metric: `Keep ${ownerKeepPct}% online`,
      detail: `₹0 walk-ins · Zoho UPI (${commercial.payoutFrequency})`,
      href: "/studio/finance",
      cta: "View statement",
      icon: ReceiptIndianRupee,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Business overview"
        description="Interactive pitch workspace for Bandra Arena — lead with empty-hour fill, fast counter control, cash leaks and transparent Zoho UPI payouts."
        eyebrow="Book My Game Studio Demo · Bandra Arena"
        actions={
          <Button nativeButton={false} render={<Link href="/studio/command" />} className="studio-primary-button min-h-11 gap-2 text-xs sm:min-h-9">
            <Gamepad2 size={15} strokeWidth={1.75} /> Open live counter <ArrowRight size={14} strokeWidth={1.75} />
          </Button>
        }
      />

      <Panel className="mb-6">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <SectionTitle
            title="7 café owner demo priorities"
            detail="Presented in exact walkthrough order. Click any step to test live state or trigger an immediate demo action."
          />
          <Badge className="studio-badge studio-badge-lime">Zero fixed lock-in · ₹0 walk-in fee</Badge>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {demoPriorities.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.num}
                className="flex flex-col justify-between rounded-xl border border-studio-border bg-studio-bg/60 p-3.5 transition hover:border-studio-lime/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-studio-lime">{item.num}</span>
                    <Icon size={15} className="text-studio-muted" />
                  </div>
                  <h2 className="mt-2 font-heading text-sm font-semibold text-studio-fg">{item.title}</h2>
                  <p className="mt-1 font-mono text-xs font-semibold text-studio-cyan">{item.metric}</p>
                  <p className="mt-1 text-xs leading-4 text-studio-muted">{item.detail}</p>
                </div>
                <div className="mt-3 pt-2">
                  {item.action ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={item.action}
                      className="studio-secondary-button min-h-11 w-full justify-between text-xs sm:min-h-9"
                    >
                      <span>{item.cta}</span>
                      <ArrowUpRight size={13} />
                    </Button>
                  ) : (
                    <Button
                      nativeButton={false}
                      render={<Link href={item.href} />}
                      variant="outline"
                      className="studio-secondary-button min-h-11 w-full justify-between text-xs sm:min-h-9"
                    >
                      <span>{item.cta}</span>
                      <ArrowRight size={13} />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <section aria-label="Key business metrics" className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard label="Net revenue today" value={formatINR(2_914_000)} detail="Sessions, bookings and food court" change="+12.8% vs Sun" />
        <MetricCard label="Live occupancy" value={`${occupancy}%`} detail={`${occupancyCount} of ${stations.length} stations in use`} change="+6.2% vs Fri" accent="violet" />
        <MetricCard label="Cash leaks flagged" value={String(flaggedLeaks)} detail="Manual discounts & time edits" change="Owner alert active" accent="warning" icon={Banknote} />
        <MetricCard label="Reservations today" value={String(todayBookings)} detail="Zoho UPI + counter holds" change={`Keep ${ownerKeepPct}% online`} accent="cyan" />
      </section>

      <div className="mb-6 grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,.85fr)]">
        <Panel padding={false}>
          <div className="flex flex-col gap-3 p-4 pb-0 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:pt-5">
            <SectionTitle title={chartType === "revenue" ? "Revenue performance" : "Session volume"} detail={period === "7d" ? "Daily totals for the current week" : "Daily totals for the last 30 days"} />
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
          <SectionTitle title="Hourly utilization" detail="Spot idle gaps to trigger WhatsApp fills" action={<Link href="/studio/pricing" className="text-xs text-studio-lime hover:underline">Dynamic rules</Link>} />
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
        <div className="px-4 pt-4 sm:px-5">
          <SectionTitle title="Recent collections" detail="Live mix across gaming sessions, food court and online Zoho UPI" />
        </div>
        <DataTable data={transactions} columns={transactionColumns} searchPlaceholder="Search guest or payment ID…" />
      </Panel>
    </div>
  );
}
