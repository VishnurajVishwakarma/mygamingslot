"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Activity,
  ArrowRight,
  Building2,
  CalendarClock,
  Check,
  CircleDollarSign,
  Download,
  Eye,
  FileClock,
  FileSpreadsheet,
  MessageCircle,
  ShieldAlert,
  TrendingUp,
  UsersRound,
  Zap,
} from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, Tooltip, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { Badge } from "@nexus/ui/components/ui/badge";
import { Button } from "@nexus/ui/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@nexus/ui/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@nexus/ui/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@nexus/ui/components/ui/tabs";
import { CurrencyText, DataTable, MetricCard, PageHeader, Panel, SectionTitle, StatusPill } from "@/components/studio/studio-ui";
import { DAILY_ANALYTICS, DEMO_NOW, formatClock, formatINR, methodLabel, transactionTypeLabel, type Transaction } from "@/lib/studio-data";
import { COMMERCIAL_DEPOSIT_TIERS, computeNextPayoutLabel, type PayoutStatementLine } from "@/lib/studio-demo-data";
import { useStudioStore } from "@/lib/studio-store";
import { cn } from "@nexus/ui/lib/utils";

const revenueConfig = { revenue: { label: "Revenue", color: "var(--primary)" } };
const occupancyConfig = { occupancy: { label: "Occupancy", color: "var(--secondary)" } };
const payMixConfig = { cash: { label: "Cash", color: "var(--primary)" }, upi: { label: "Manual UPI", color: "var(--secondary)" }, online: { label: "Online Zoho UPI", color: "var(--chart-2)" }, split: { label: "Split", color: "var(--chart-4)" } };

export function AnalyticsPage() {
  const idleHours = useStudioStore((state) => state.idleHours);
  const sendIdleOffer = useStudioStore((state) => state.sendIdleHourOffer);

  const [period, setPeriod] = useState("7d");
  const [metric, setMetric] = useState("revenue");

  const data = useMemo(
    () =>
      period === "7d"
        ? DAILY_ANALYTICS
        : Array.from({ length: 30 }, (_, index) => ({
            day: `${index + 1}`,
            revenuePaise: DAILY_ANALYTICS[index % 7].revenuePaise,
            occupancy: DAILY_ANALYTICS[index % 7].occupancy,
            sessions: DAILY_ANALYTICS[index % 7].sessions,
          })),
    [period],
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Idle hours & profit proof"
        description="Turn empty weekday hours into paid seats via 1-tap WhatsApp offers and verify Month-1 ROI."
        eyebrow="Grow · Priority 01"
        actions={
          <Button nativeButton={false} render={<Link href="/studio/whatsapp" />} className="studio-primary-button min-h-11 gap-2 text-xs sm:min-h-9">
            <MessageCircle size={14} /> WhatsApp setup path
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard label="Month-1 extra gain" value={formatINR(4_650_000)} detail="Extra off-peak fills + saved fees" change="112 idle hrs filled" icon={TrendingUp} />
        <MetricCard label="Idle-hours sample gross" value={formatINR(7_247_000)} detail="7-day network benchmark window" change="+9.7%" accent="violet" icon={CircleDollarSign} />
        <MetricCard label="Average occupancy" value="82%" detail="Across slow & peak hours" change="+5.3%" accent="cyan" icon={Activity} />
        <MetricCard label="Repeat players" value="414" detail="Completed & live this week" change="+11.2%" accent="warning" icon={UsersRound} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <SectionTitle title="Idle-hour alerts & 1-tap WhatsApp offers" detail="Empty afternoon seats pay rent anyway — fill them with local regulars." />
            <Badge className="studio-badge studio-badge-lime">Step 6 of Grow</Badge>
          </div>
          <div className="space-y-3">
            {idleHours.map((slot) => (
              <div key={slot.id} className="rounded-xl border border-studio-border bg-studio-bg/60 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-studio-fg">{slot.windowLabel}</p>
                    <p className="mt-0.5 font-mono text-xs text-studio-muted">
                      {slot.emptyStations} empty rigs · {slot.utilizationPct}% utilized · {slot.eligibleRegulars} opted-in regulars
                    </p>
                  </div>
                  <Badge className="studio-badge studio-badge-warning font-mono">{slot.suggestedDiscountPct}% off</Badge>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-studio-border/80 pt-3">
                  <span className="font-mono text-xs text-studio-muted">
                    Send cost: <strong className="text-studio-fg">{formatINR(slot.estimatedBlastCostPaise)}</strong>
                  </span>
                  <Button
                    type="button"
                    variant={slot.offered ? "outline" : "default"}
                    onClick={() => sendIdleOffer(slot.id)}
                    className={slot.offered ? "studio-secondary-button min-h-11 gap-1.5 text-xs sm:min-h-9" : "studio-primary-button min-h-11 gap-1.5 text-xs sm:min-h-9"}
                  >
                    <MessageCircle size={13} />
                    {slot.offered ? "WhatsApp offer sent" : `Send ${slot.suggestedDiscountPct}% offer`}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="flex flex-col justify-between">
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <SectionTitle title="True profit per station (electricity & AC)" detail="Power & AC is only ~₹2–5/hr; rent & staff dominate." />
              <Badge className="studio-badge studio-badge-cyan">Later phase</Badge>
            </div>
            <div className="rounded-xl border border-studio-border bg-studio-bg/60 p-4 text-xs leading-6 text-studio-muted">
              <div className="flex items-start gap-2.5">
                <Zap size={16} className="mt-0.5 shrink-0 text-studio-lime" />
                <p>
                  <strong className="text-studio-fg">Why it sits in a later phase:</strong> running a gaming PC + AC consumes roughly{" "}
                  <strong className="font-mono text-studio-fg">₹2–₹5 per hour</strong>, while monthly shop rent and desk staff remain fixed whether a seat is empty or full. Filling empty afternoon seats drops straight to your bottom line.
                </p>
              </div>
              <p className="mt-3 border-t border-studio-border/80 pt-3">
                For today&apos;s cash drawer close, open khata, GST export and Zoho payouts, open{" "}
                <Link href="/studio/finance" className="font-semibold text-studio-lime underline-offset-4 hover:underline">
                  My statement →
                </Link>
                .
              </p>
            </div>
          </div>
        </Panel>
      </div>

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-studio-border pb-3">
          <SectionTitle title="Month-one proof report" detail="Measured lift across the first 30 days at Bandra Arena." />
          <Badge className="studio-badge studio-badge-lime">Month-one proof</Badge>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Off-peak hours filled", "+112 hrs", "Via 2–5 PM WhatsApp blasts"],
            ["Month-1 extra gain", formatINR(4_650_000), "Net incremental proof target"],
            ["Walk-in platform fee", "₹0.00", "100% of walk-ins belong to café"],
            ["Recovered exceptions", formatINR(580_000), "Caught via Staff leak flags"],
          ].map(([label, metricVal, sub]) => (
            <div key={String(label)} className="rounded-xl border border-studio-border bg-studio-bg/60 p-3.5">
              <p className="text-xs text-studio-muted">{label}</p>
              <p className="mt-1 font-mono text-lg font-semibold text-studio-fg">{metricVal}</p>
              <p className="mt-0.5 text-[11px] text-studio-lime">{sub}</p>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(290px,.75fr)]">
        <Panel padding={false}>
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 pb-1 sm:px-5 sm:pt-5">
            <SectionTitle title={metric === "revenue" ? "Revenue trend" : metric === "occupancy" ? "Occupancy trend" : "Sessions trend"} detail="Window: current 7 vs 30 days" />
            <div className="flex flex-wrap items-center gap-2">
              <Tabs value={metric} onValueChange={setMetric}>
                <TabsList className="studio-tabs">
                  <TabsTrigger value="revenue">Revenue</TabsTrigger>
                  <TabsTrigger value="occupancy">Occupancy</TabsTrigger>
                  <TabsTrigger value="sessions">Sessions</TabsTrigger>
                </TabsList>
              </Tabs>
              <Select value={period} onValueChange={(value) => value && setPeriod(value)}>
                <SelectTrigger aria-label="Analytics range" className="studio-select-trigger h-11 w-[95px] border-studio-border bg-studio-bg sm:h-9">
                  <SelectValue>{period === "7d" ? "7 days" : "30 days"}</SelectValue>
                </SelectTrigger>
                <SelectContent className="studio-popover">
                  <SelectItem value="7d">7 days</SelectItem>
                  <SelectItem value="30d">30 days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="px-2 pb-4 sm:px-4">
            <ChartContainer config={metric === "occupancy" ? occupancyConfig : revenueConfig} className="h-[260px] w-full aspect-auto [&_.recharts-cartesian-grid_line]:stroke-studio-border/70 [&_.recharts-cartesian-axis-tick_text]:fill-studio-muted">
              {metric === "occupancy" ? (
                <BarChart data={data} margin={{ top: 16, right: 12, bottom: 0, left: 0 }} accessibilityLayer>
                  <CartesianGrid vertical={false} strokeDasharray="4 5" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tickMargin={8} interval={period === "30d" ? 4 : 0} />
                  <YAxis axisLine={false} tickLine={false} width={40} tickFormatter={(value: number) => `${value}%`} />
                  <Tooltip content={<ChartTooltipContent className="studio-chart-tooltip" formatter={(value) => `${value}% occupancy`} />} />
                  <Bar dataKey="occupancy" name="Occupancy" isAnimationActive={false} fill="var(--secondary)" radius={[4, 4, 0, 0]} maxBarSize={30} />
                </BarChart>
              ) : (
                <AreaChart data={data} margin={{ top: 16, right: 12, bottom: 0, left: 0 }} accessibilityLayer>
                  <defs>
                    <linearGradient id="analyticsRevenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="4 5" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tickMargin={8} interval={period === "30d" ? 4 : 0} />
                  <YAxis axisLine={false} tickLine={false} width={54} tickFormatter={(value: number) => (metric === "revenue" ? formatINR(value, true) : String(value))} />
                  <Tooltip content={<ChartTooltipContent className="studio-chart-tooltip" formatter={(value) => (metric === "revenue" ? formatINR(Number(value)) : `${value} sessions`)} />} />
                  <Area type="monotone" isAnimationActive={false} dataKey={metric === "revenue" ? "revenuePaise" : "sessions"} name={metric === "revenue" ? "Revenue" : "Sessions"} stroke="var(--primary)" strokeWidth={2.3} fill="url(#analyticsRevenueFill)" activeDot={{ r: 4, strokeWidth: 0 }} />
                </AreaChart>
              )}
            </ChartContainer>
          </div>
        </Panel>

        <Panel>
          <SectionTitle title="Peak heatmap summary" detail="Average occupancy across hours" />
          <div className="space-y-4 pt-3">
            {[
              ["10 AM", 24],
              ["12 PM", 38],
              ["2 PM", 28],
              ["4 PM", 62],
              ["6 PM", 82],
              ["8 PM", 96],
              ["10 PM", 76],
            ].map(([hour, value]) => (
              <div key={String(hour)}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-studio-muted">{hour}</span>
                  <span className="font-mono font-semibold">{value}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-studio-raised">
                  <div className={cn("h-full rounded-full", Number(value) >= 85 ? "bg-studio-lime" : Number(value) < 35 ? "bg-studio-warning" : "bg-studio-violet")} style={{ width: `${value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}

export function FinancePage() {
  const transactions = useStudioStore((state) => state.transactions);
  const register = useStudioStore((state) => state.register);
  const commercial = useStudioStore((state) => state.commercialConfig);
  const khataAccounts = useStudioStore((state) => state.khataAccounts);
  const cashLeakFlags = useStudioStore((state) => state.cashLeakFlags);
  const enabledAddons = useStudioStore((state) => state.enabledAddons);
  const addonPricesPaise = useStudioStore((state) => state.addonPricesPaise);
  const payoutStatements = useStudioStore((state) => state.payoutStatements);
  const currentDateIso = useStudioStore((state) => state.currentDateIso);
  const markTransactionSettled = useStudioStore((state) => state.markTransactionSettled);
  const setToast = useStudioStore((state) => state.setToast);

  const liveToday = new Date(currentDateIso);
  const todayLabel = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(liveToday);
  const nextPayoutDate = computeNextPayoutLabel(liveToday, commercial.payoutFrequency);

  const openKhata = khataAccounts.filter((acct) => acct.balancePaise > 0);
  const openKhataTotalPaise = openKhata.reduce((sum, acct) => sum + acct.balancePaise, 0);

  const pendingItems = transactions.filter((item) => item.status === "pending");
  const pendingTotalPaise = pendingItems.reduce((sum, item) => sum + item.amountPaise, 0);

  const unreviewedLeaks = cashLeakFlags.filter((flag) => flag.status === "flagged");
  const unreviewedLeaksTotalPaise = unreviewedLeaks.reduce((sum, flag) => sum + flag.impactPaise, 0);

  const settled = transactions.filter((item) => item.status === "settled");
  const totals = settled.reduce(
    (acc, transaction) => {
      if (transaction.method === "cash") acc.cash += transaction.amountPaise;
      else if (transaction.method === "upi-manual") acc.upi += transaction.amountPaise;
      else if (transaction.method === "online") acc.online += transaction.amountPaise;
      else acc.split += transaction.amountPaise;
      acc.total += transaction.amountPaise;
      return acc;
    },
    { cash: 0, upi: 0, online: 0, split: 0, total: 0 },
  );

  // Selected statement: reflects live deposit tier rates if owner changed them, defaulting to ₹84,500 gross / 0.35% / ₹295.75 / ₹498.55 / ₹83,705.70
  const selectedTier = COMMERCIAL_DEPOSIT_TIERS[commercial.depositTier];
  const basePayout: PayoutStatementLine = payoutStatements[0] ?? {
    id: "PO-2026-W49",
    windowLabel: "Current payout cycle (owed to café)",
    settledDate: nextPayoutDate,
    grossOnlinePaise: 8_450_000,
    platformSharePaise: 29_575,
    platformShareRateLabel: "0.35%",
    gatewayFeePaise: 49_855,
    gatewayDetailLabel: "Payout to your bank · Zoho, at cost",
    netPayoutPaise: 8_370_570,
    status: "owed",
  };
  const livePlatformSharePaise = Math.round((basePayout.grossOnlinePaise * selectedTier.platformBps) / 10000);
  const liveNetPayoutPaise = basePayout.grossOnlinePaise - livePlatformSharePaise - basePayout.gatewayFeePaise;
  const activeStatement: PayoutStatementLine = {
    ...basePayout,
    settledDate: nextPayoutDate,
    platformSharePaise: livePlatformSharePaise,
    platformShareRateLabel: `${(selectedTier.platformBps / 100).toFixed(2)}%`,
    netPayoutPaise: liveNetPayoutPaise,
  };

  const addonMonthlyPaise = enabledAddons.reduce((sum, id) => sum + (id === "whatsapp" ? 0 : (addonPricesPaise[id] ?? 0)), 0);
  const totalPlatformChargesPaise = livePlatformSharePaise + addonMonthlyPaise;

  const mixData = [
    { key: "cash", name: "Cash", value: totals.cash },
    { key: "upi", name: "Manual UPI", value: totals.upi },
    { key: "online", name: "Online Zoho UPI", value: totals.online },
    { key: "split", name: "Split", value: totals.split },
  ].filter((item) => item.value > 0);

  function triggerExport(format: "csv" | "json") {
    const header = "BillID,Customer,Source,PaymentMethod,AmountINR,GST18INR,Reference,Status";
    const rows = transactions.map((tx) => {
      const gst = Math.round((tx.amountPaise * 18) / 118) / 100;
      return `${tx.id},"${tx.customer}",${tx.kind},${tx.method},${(tx.amountPaise / 100).toFixed(2)},${gst.toFixed(2)},${tx.reference},${tx.status}`;
    });
    const content =
      format === "csv"
        ? [header, ...rows].join("\n")
        : JSON.stringify(
            {
              sacLabel: "GST service code (SAC 9996)",
              taxNote: "Tax deducted on online payouts (194-O / TCS)",
              statementDate: todayLabel,
              todayRevenueINR: 29140,
              settledSampleBillsINR: totals.total / 100,
              payoutFrequency: commercial.payoutFrequency,
              walkInFeeINR: 0,
              payoutOwedSummary: {
                grossOnlineINR: activeStatement.grossOnlinePaise / 100,
                bookMyGameShareINR: activeStatement.platformSharePaise / 100,
                gatewayFeeINR: activeStatement.gatewayFeePaise / 100,
                netPayoutINR: activeStatement.netPayoutPaise / 100,
                nextPayoutDate,
              },
              transactions,
            },
            null,
            2,
          );
    const blob = new Blob([content], { type: format === "csv" ? "text/csv;charset=utf-8" : "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bandra-arena-my-statement-${todayLabel.replace(/\s+/g, "-")}.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setToast(`Downloaded ${format.toUpperCase()} GST & accounting register.`);
  }

  const columns: ColumnDef<Transaction, unknown>[] = [
    {
      accessorKey: "id",
      header: "Bill",
      cell: ({ row }) => (
        <div>
          <span className="font-mono text-xs font-semibold">{row.original.id}</span>
          {row.original.sessionId ? (
            <Link href="/studio/sessions" className="mt-0.5 block font-mono text-[11px] text-studio-cyan hover:underline">
              Session {row.original.sessionId}
            </Link>
          ) : null}
        </div>
      ),
    },
    { accessorKey: "customer", header: "Customer", cell: ({ row }) => <span className="font-medium">{row.original.customer}</span> },
    { accessorKey: "kind", header: "Source", cell: ({ row }) => <span className="text-studio-muted">{transactionTypeLabel[row.original.kind]}</span> },
    { accessorKey: "method", header: "Payment method", cell: ({ row }) => <span className="text-studio-muted">{methodLabel[row.original.method]}</span> },
    { accessorKey: "amountPaise", header: "Amount", cell: ({ row }) => <CurrencyText amountPaise={row.original.amountPaise} className="font-semibold" /> },
    { accessorKey: "reference", header: "UPI reference / Ref", cell: ({ row }) => <span className="font-mono text-xs text-studio-muted">{row.original.reference}</span> },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <StatusPill status={row.original.status} /> },
    {
      id: "action",
      header: "Trace",
      enableSorting: false,
      cell: ({ row }) =>
        row.original.status === "pending" ? (
          <Button size="xs" onClick={() => markTransactionSettled(row.original.id)} className="studio-primary-button min-h-8 px-2.5 text-xs">
            Collect payment
          </Button>
        ) : row.original.bookingId ? (
          <Link href="/studio/bookings" className="font-mono text-xs text-studio-lime hover:underline">
            Booking {row.original.bookingId}
          </Link>
        ) : (
          <Link href="/studio/command" className="font-mono text-xs text-studio-muted hover:text-studio-fg">
            Live floor
          </Link>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My statement"
        description={`Single account screen for Bandra Arena (${todayLabel}) — today's action, platform charges totalled, payouts Book My Game owes you, khata, day close & GST export.`}
        eyebrow={`My money · ${todayLabel}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => triggerExport("json")} className="studio-secondary-button min-h-11 gap-1.5 text-xs sm:min-h-9">
              <Download size={13} /> Accounting JSON
            </Button>
            <Button onClick={() => triggerExport("csv")} className="studio-primary-button min-h-11 gap-1.5 text-xs sm:min-h-9">
              <FileSpreadsheet size={13} /> Export GST (CSV)
            </Button>
          </div>
        }
      />

      {/* 1. Today's action FIRST */}
      <Panel className="border-studio-lime/25">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <SectionTitle
            title="Today's action (what to collect or settle today)"
            detail="Finish open khata, pending collections, staff leak flags and close shift from here."
          />
          <Badge className="studio-badge studio-badge-warning font-mono">{todayLabel}</Badge>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="flex flex-col justify-between rounded-xl border border-studio-border bg-studio-bg/60 p-3.5">
            <div>
              <p className="text-xs text-studio-muted">Open khata receivables</p>
              <CurrencyText amountPaise={openKhataTotalPaise} className="mt-1 block font-heading text-xl font-semibold text-studio-fg" />
              <p className="mt-1 text-xs text-studio-muted">
                {openKhata.map((k) => `${k.customer} (${formatINR(k.balancePaise)})`).join(" · ") || "All tabs clear"}
              </p>
            </div>
            <Button nativeButton={false} render={<Link href="/studio/pos#running-tabs" />} variant="outline" className="studio-secondary-button mt-3 min-h-11 justify-between text-xs sm:min-h-9">
              <span>Collect khata tabs</span>
              <ArrowRight size={13} />
            </Button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-studio-border bg-studio-bg/60 p-3.5">
            <div>
              <p className="text-xs text-studio-muted">Pending bill settlement</p>
              <CurrencyText amountPaise={pendingTotalPaise} className="mt-1 block font-heading text-xl font-semibold text-studio-warning" />
              <p className="mt-1 text-xs text-studio-muted">
                {pendingItems.length} item(s) awaiting collection
              </p>
            </div>
            {pendingItems[0] ? (
              <Button type="button" variant="outline" onClick={() => markTransactionSettled(pendingItems[0].id)} className="studio-secondary-button mt-3 min-h-11 justify-between text-xs sm:min-h-9">
                <span>Collect {formatINR(pendingItems[0].amountPaise)} now</span>
                <Check size={13} />
              </Button>
            ) : (
              <span className="mt-3 text-xs text-studio-success">All counter bills settled</span>
            )}
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-studio-border bg-studio-bg/60 p-3.5">
            <div>
              <p className="text-xs text-studio-muted">Unreviewed staff leak flags</p>
              <CurrencyText amountPaise={unreviewedLeaksTotalPaise} className="mt-1 block font-heading text-xl font-semibold text-studio-warning" />
              <p className="mt-1 text-xs text-studio-muted">{unreviewedLeaks.length} unreviewed flags across {cashLeakFlags.length} rows</p>
            </div>
            <Button nativeButton={false} render={<Link href="/studio/cash#staff-leak-flags" />} variant="outline" className="studio-secondary-button mt-3 min-h-11 justify-between text-xs sm:min-h-9">
              <span>Inspect Staff leak flags</span>
              <ShieldAlert size={13} />
            </Button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-studio-border bg-studio-bg/60 p-3.5">
            <div>
              <p className="text-xs text-studio-muted">Day close &amp; cash drawer</p>
              <CurrencyText amountPaise={register.expectedCashPaise} className="mt-1 block font-heading text-xl font-semibold text-studio-lime" />
              <p className="mt-1 font-mono text-xs text-studio-muted">Opening float {formatINR(register.openingCashPaise)} · Expected {formatINR(register.expectedCashPaise)}</p>
            </div>
            <Button nativeButton={false} render={<Link href="/studio/cash" />} variant="outline" className="studio-secondary-button mt-3 min-h-11 justify-between text-xs sm:min-h-9">
              <span>Close shift</span>
              <ArrowRight size={13} />
            </Button>
          </div>
        </div>
      </Panel>

      {/* 2. Dated Earnings Total + All Platform Charges Totalled in One Place */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <SectionTitle title={`Dated earnings (${todayLabel})`} detail="Agrees with Today screen; every window labelled plainly." />
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-studio-border bg-studio-bg/60 p-3.5">
              <p className="text-xs text-studio-muted">Today&apos;s earnings (window: Today)</p>
              <CurrencyText amountPaise={2_914_000} className="mt-1 block font-heading text-2xl font-semibold text-studio-lime" />
              <p className="mt-1 text-[11px] text-studio-muted">Matches net revenue today on Today</p>
            </div>
            <div className="rounded-xl border border-studio-border bg-studio-bg/60 p-3.5">
              <p className="text-xs text-studio-muted">These {settled.length} settled bills</p>
              <CurrencyText amountPaise={totals.total} className="mt-1 block font-heading text-2xl font-semibold text-studio-fg" />
              <p className="mt-1 text-[11px] text-studio-muted">Sample drawer &amp; UPI bills below</p>
            </div>
          </div>
        </Panel>

        <Panel>
          <SectionTitle title="All Book My Game charges totalled (this cycle)" detail="Set by Book My Game — shown here for your café" />
          <div className="mt-3 space-y-2 rounded-xl border border-studio-border bg-studio-bg/60 p-3.5 font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-studio-muted">Walk-in bookings via Studio counter</span>
              <span className="text-studio-success">₹0.00 (0%)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-studio-muted">Online platform share ({activeStatement.platformShareRateLabel})</span>
              <span className="text-studio-warning">{formatINR(livePlatformSharePaise)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-studio-muted">Active monthly add-ons ({enabledAddons.length} enabled)</span>
              <span className="text-studio-fg">{formatINR(addonMonthlyPaise)}</span>
            </div>
            <div className="flex justify-between border-t border-studio-border pt-2 text-sm font-semibold text-studio-fg">
              <span>Total platform charges</span>
              <span>{formatINR(totalPlatformChargesPaise)}</span>
            </div>
          </div>
        </Panel>
      </div>

      {/* 3. Payments the cafe collects from Book My Game */}
      <Panel id="payouts">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-studio-border pb-3.5">
          <div>
            <Badge className="studio-badge studio-badge-cyan">Payments the café collects from Book My Game</Badge>
            <h2 className="mt-2 font-heading text-lg font-semibold text-studio-fg">Online bookings owed &amp; payout statement</h2>
            <p className="mt-0.5 text-xs text-studio-muted">
              Set by Book My Game — shown here for your café ({commercial.payoutFrequency} payout cadence · {formatINR(commercial.depositPaise)} deposit tier).{" "}
              <strong className="text-studio-lime">You keep ₹99,060 of every ₹1,00,000 booked online.</strong>
            </p>
          </div>
          <Button nativeButton={false} render={<Link href="/studio/subscription" />} variant="outline" className="studio-secondary-button min-h-11 text-xs sm:min-h-9">
            Your charges &amp; ₹1L calculator
          </Button>
        </div>

        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-studio-border bg-studio-bg/60 p-3.5">
            <p className="text-xs text-studio-muted">Payouts owed (running balance)</p>
            <CurrencyText amountPaise={activeStatement.netPayoutPaise} className="mt-1 block font-heading text-2xl font-semibold text-studio-lime" />
            <p className="mt-1 text-[11px] text-studio-muted">Online bookings collected by mygamingslot.com</p>
          </div>
          <div className="rounded-xl border border-studio-border bg-studio-bg/60 p-3.5">
            <p className="text-xs text-studio-muted">Next payout date</p>
            <p className="mt-1 flex items-center gap-1.5 font-heading text-base font-semibold text-studio-fg">
              <CalendarClock size={16} className="text-studio-cyan" /> {nextPayoutDate}
            </p>
            <p className="mt-1 text-[11px] text-studio-muted">Cadence: {commercial.payoutFrequency} (Set by Book My Game)</p>
          </div>
          <div className="rounded-xl border border-studio-border bg-studio-bg/60 p-3.5">
            <p className="text-xs text-studio-muted">Player convenience fee (≤₹5)</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-studio-success">Not deducted</p>
            <p className="mt-1 text-[11px] text-studio-muted">Paid by gamer at checkout; never taken from café net</p>
          </div>
        </div>

        <div className="mb-5 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-studio-border bg-studio-bg/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-studio-muted">Current payout breakdown ({activeStatement.id})</p>
            <div className="mt-3 space-y-2.5 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-studio-muted">1. Gross online bookings</span>
                <span className="font-semibold text-studio-fg">{formatINR(activeStatement.grossOnlinePaise)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-studio-muted">2. Book My Game share ({activeStatement.platformShareRateLabel})</span>
                <span className="text-studio-warning">− {formatINR(activeStatement.platformSharePaise)}</span>
              </div>
              <div>
                <div className="flex justify-between">
                  <span className="text-studio-muted">3. Gateway fee (~0.59%)</span>
                  <span className="text-studio-warning">− {formatINR(activeStatement.gatewayFeePaise)}</span>
                </div>
                <p className="mt-0.5 text-[11px] text-studio-dim">{activeStatement.gatewayDetailLabel}</p>
              </div>
              <div className="flex justify-between border-t border-studio-border pt-2.5 text-sm font-semibold text-studio-lime">
                <span>4. Net owed to café bank</span>
                <span>{formatINR(activeStatement.netPayoutPaise)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-studio-border bg-studio-bg/60 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-studio-muted">Deposit-linked per-booking fee tiers</p>
              <Building2 size={14} className="text-studio-lime" />
            </div>
            <div className="mt-3 space-y-2 text-xs">
              {Object.entries(COMMERCIAL_DEPOSIT_TIERS).map(([key, tier]) => {
                const isCurrent = commercial.depositTier === key;
                return (
                  <div key={key} className={cn("flex items-center justify-between rounded-lg border px-3 py-2", isCurrent ? "border-studio-lime/50 bg-studio-lime/10" : "border-studio-border/80 bg-studio-surface/60")}>
                    <span className={isCurrent ? "font-semibold text-studio-fg" : "text-studio-muted"}>{tier.label}</span>
                    <span className="font-mono font-semibold text-studio-lime">{(tier.platformBps / 100).toFixed(2)}%</span>
                  </div>
                );
              })}
              <p className="pt-1 text-[11px] text-studio-muted">
                All deposits refunded 100% on exit. Gateway passes through ~0.59% Zoho UPI at cost; walk-ins stay ₹0.
              </p>
            </div>
          </div>
        </div>

        <SectionTitle title="Payout history" detail="Every cycle lists gross, platform share, gateway fee & net separately." />
        <div className="mt-2 space-y-2.5">
          {payoutStatements.map((po, idx) => {
            const row = idx === 0 ? activeStatement : po;
            return (
              <div key={row.id} className="rounded-xl border border-studio-border bg-studio-bg/50 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-studio-border/70 pb-2">
                  <div>
                    <span className="font-mono text-xs font-semibold text-studio-fg">{row.id}</span>
                    <span className="ml-2 text-xs text-studio-muted">{row.windowLabel} · {row.settledDate}</span>
                  </div>
                  <Badge className={row.status === "owed" ? "studio-badge studio-badge-warning" : "studio-badge studio-badge-lime"}>
                    {row.status === "owed" ? "Scheduled payout" : "Paid to bank"}
                  </Badge>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2 font-mono text-xs sm:grid-cols-4">
                  <div><span className="block text-studio-muted">Gross</span><strong className="text-studio-fg">{formatINR(row.grossOnlinePaise)}</strong></div>
                  <div><span className="block text-studio-muted">Book My Game</span><strong className="text-studio-warning">− {formatINR(row.platformSharePaise)}</strong></div>
                  <div><span className="block text-studio-muted">Gateway fee</span><strong className="text-studio-warning">− {formatINR(row.gatewayFeePaise)}</strong></div>
                  <div><span className="block text-studio-muted">Net</span><strong className="text-studio-lime">{formatINR(row.netPayoutPaise)}</strong></div>
                </div>
                <p className="mt-1.5 text-[11px] text-studio-muted">{row.gatewayDetailLabel}</p>
              </div>
            );
          })}
        </div>
      </Panel>

      {/* 4. GST Export */}
      <Panel id="gst-export" className="border-studio-border">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <SectionTitle
              title="GST export & tax compliance"
              detail="Download formatted CSV or JSON invoices with GST service code (SAC 9996) and tax deducted on online payouts (194-O / TCS)."
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => triggerExport("json")} className="studio-secondary-button min-h-11 gap-1.5 text-xs sm:min-h-9">
              <Download size={13} /> Accounting JSON
            </Button>
            <Button onClick={() => triggerExport("csv")} className="studio-primary-button min-h-11 gap-1.5 text-xs sm:min-h-9">
              <FileSpreadsheet size={13} /> Export GST (CSV)
            </Button>
          </div>
        </div>
      </Panel>

      {/* 5. Payment Method Breakdown & Collected Bills Chain */}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(280px,.62fr)]">
        <Panel padding={false}>
          <div className="p-4 pb-0 sm:px-5 sm:pt-5"><SectionTitle title="Weekly revenue curve" detail="Combined outlets · settled sample ledger" /></div>
          <div className="px-2 pb-3">
            <ChartContainer config={revenueConfig} className="h-[248px] w-full aspect-auto [&_.recharts-cartesian-grid_line]:stroke-studio-border/70 [&_.recharts-cartesian-axis-tick_text]:fill-studio-muted">
              <AreaChart data={DAILY_ANALYTICS} margin={{ top: 12, right: 14, bottom: 0, left: 0 }} accessibilityLayer>
                <defs>
                  <linearGradient id="financeRevenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="4 5" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tickMargin={8} />
                <YAxis axisLine={false} tickLine={false} width={58} tickFormatter={(value: number) => formatINR(value, true)} />
                <Tooltip content={<ChartTooltipContent className="studio-chart-tooltip" formatter={(value) => formatINR(Number(value))} />} />
                <Area type="monotone" isAnimationActive={false} dataKey="revenuePaise" name="Revenue" stroke="var(--primary)" strokeWidth={2.3} fill="url(#financeRevenueFill)" activeDot={{ r: 4, strokeWidth: 0 }} />
              </AreaChart>
            </ChartContainer>
          </div>
        </Panel>
        <Panel>
          <SectionTitle title="Payment method breakdown" detail="Across settled sample bills" />
          <ChartContainer config={payMixConfig} className="mx-auto h-[220px] w-full max-w-[300px] aspect-auto">
            <PieChart>
              <Tooltip content={<ChartTooltipContent className="studio-chart-tooltip" formatter={(value) => formatINR(Number(value))} />} />
              <Pie data={mixData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={86} paddingAngle={3} stroke="none">
                {mixData.map((item) => <Cell key={item.key} fill={`var(--color-${item.key})`} />)}
              </Pie>
            </PieChart>
          </ChartContainer>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            {mixData.map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-studio-muted">
                  <span className={`size-1.5 rounded-full ${item.key === "cash" ? "bg-studio-lime" : item.key === "upi" ? "bg-studio-violet" : item.key === "online" ? "bg-studio-cyan" : "bg-studio-warning"}`} />
                  {item.name}
                </span>
                <span className="font-mono font-semibold">{formatINR(item.value)}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel padding={false}>
        <div className="px-4 pt-4 sm:px-5">
          <SectionTitle
            title="Collected payments ledger (linked to sessions & bookings)"
            detail="Every settled cash, UPI or khata bill traces back to its Live floor session and booking."
          />
        </div>
        <DataTable
          data={transactions}
          columns={columns}
          searchPlaceholder="Search bill ID, customer or UPI reference number…"
          mobileCard={(row) => (
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-studio-fg">{row.customer}</p>
                  <p className="font-mono text-xs text-studio-muted">{row.id} · {methodLabel[row.method]} · {row.reference}</p>
                </div>
                <StatusPill status={row.status} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-studio-border/80 pt-2">
                <CurrencyText amountPaise={row.amountPaise} className="text-sm font-semibold text-studio-fg" />
                <div className="flex flex-wrap gap-2">
                  {row.sessionId ? (
                    <Button nativeButton={false} render={<Link href="/studio/sessions" />} variant="outline" className="studio-secondary-button min-h-11 text-xs">
                      Session {row.sessionId}
                    </Button>
                  ) : null}
                  {row.status === "pending" ? (
                    <Button onClick={() => markTransactionSettled(row.id)} className="studio-primary-button min-h-11 text-xs">
                      Collect payment
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          )}
        />
      </Panel>
    </div>
  );
}

type AuditRecord = { id: string; time: string; actor: string; role: string; action: string; target: string; outlet: string; severity: "normal" | "sensitive" | "system" };
const AUDIT_SEED: AuditRecord[] = [
  { id: "AUD-8402", time: new Date(DEMO_NOW.getTime() - 5 * 60_000).toISOString(), actor: "Priya Nair", role: "Administrator", action: "Updated hourly station rate", target: "PC-10 · ₹150 → ₹180", outlet: "Bandra Arena", severity: "sensitive" },
  { id: "AUD-8401", time: new Date(DEMO_NOW.getTime() - 14 * 60_000).toISOString(), actor: "Kunal Desai", role: "Outlet manager", action: "Checked in reservation", target: "BK-6181 · Rohan Mehta", outlet: "Bandra Arena", severity: "normal" },
  { id: "AUD-8400", time: new Date(DEMO_NOW.getTime() - 22 * 60_000).toISOString(), actor: "Aisha Khan", role: "Receptionist", action: "Started play session", target: "PS5-1 · EA SPORTS FC 26", outlet: "Bandra Arena", severity: "normal" },
  { id: "AUD-8399", time: new Date(DEMO_NOW.getTime() - 39 * 60_000).toISOString(), actor: "Rohit Shah", role: "Cashier", action: "Recorded manual UPI", target: "TX-98120 · UPI-3F9P", outlet: "Andheri Station", severity: "sensitive" },
  { id: "AUD-8398", time: new Date(DEMO_NOW.getTime() - 63 * 60_000).toISOString(), actor: "System", role: "Automation", action: "PC lock synced on bill close", target: "PC-02 & PC-07", outlet: "Bandra Arena", severity: "system" },
];

export function AuditPage() {
  const dynamicEntries = useStudioStore((state) => state.auditEntries);
  const currentDateIso = useStudioStore((state) => state.currentDateIso);
  const [selected, setSelected] = useState<AuditRecord | null>(null);
  const [severity, setSeverity] = useState("all");

  const combined: AuditRecord[] = [
    ...dynamicEntries.map((entry) => ({
      id: entry.id,
      time: currentDateIso,
      actor: entry.actor,
      role: entry.module,
      action: entry.action,
      target: entry.timestamp,
      outlet: "Bandra Arena",
      severity: "sensitive" as const,
    })),
    ...AUDIT_SEED,
  ];
  const data = combined.filter((record) => severity === "all" || record.severity === severity);

  const columns: ColumnDef<AuditRecord, unknown>[] = [
    { accessorKey: "time", header: "Time", cell: ({ row }) => <span className="font-mono text-xs text-studio-muted">{formatClock(row.original.time)}</span> },
    { accessorKey: "actor", header: "Actor", cell: ({ row }) => <span><span className="block font-semibold">{row.original.actor}</span><span className="mt-0.5 block text-xs text-studio-muted">{row.original.role}</span></span> },
    { accessorKey: "action", header: "Activity", cell: ({ row }) => <span className="font-medium">{row.original.action}</span> },
    { accessorKey: "target", header: "Target", cell: ({ row }) => <span className="font-mono text-xs text-studio-muted">{row.original.target}</span> },
    { accessorKey: "severity", header: "Level", cell: ({ row }) => <StatusPill status={row.original.severity === "sensitive" ? "warning" : row.original.severity === "system" ? "paused" : "active"} label={row.original.severity} /> },
    { id: "details", header: "Details", enableSorting: false, cell: ({ row }) => <Button variant="ghost" size="icon" aria-label={`View details for ${row.original.id}`} onClick={() => setSelected(row.original)} className="studio-icon-button size-9"><Eye size={13} /></Button> },
  ];

  return (
    <div>
      <PageHeader
        title="Activity log"
        description="Tamper-evident trail of PC locks, manual price overrides, discounts and shift closes."
        eyebrow="Team & security"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button nativeButton={false} render={<Link href="/studio/cash#staff-leak-flags" />} variant="outline" className="studio-secondary-button min-h-11 gap-1.5 text-xs sm:min-h-9">
              Staff leak flags
            </Button>
            <Button variant="outline" onClick={() => useStudioStore.getState().setToast("Activity log snapshot copied.")} className="studio-secondary-button min-h-11 gap-1.5 text-xs sm:min-h-9">
              <FileClock size={13} /> Export log
            </Button>
          </div>
        }
      />
      <Panel padding={false}>
        <div className="flex flex-wrap items-start justify-between gap-3 px-4 pt-4 sm:px-5">
          <SectionTitle title="Recent activity" detail="Includes live actions performed in this session." />
          <Select value={severity} onValueChange={(value) => value && setSeverity(value)}>
            <SelectTrigger aria-label="Filter activity log level" className="studio-select-trigger h-11 min-w-[130px] border-studio-border bg-studio-bg sm:h-9">
              <SelectValue>{severity === "all" ? "All levels" : severity}</SelectValue>
            </SelectTrigger>
            <SelectContent className="studio-popover">
              <SelectItem value="all">All levels</SelectItem>
              <SelectItem value="normal">Normal</SelectItem>
              <SelectItem value="sensitive">Sensitive</SelectItem>
              <SelectItem value="system">System</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <DataTable
          data={data}
          columns={columns}
          searchPlaceholder="Search actor, action or reference…"
          mobileCard={(row) => (
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-studio-fg">{row.action}</p>
                  <p className="text-xs text-studio-muted">{row.actor} · {row.role}</p>
                </div>
                <StatusPill status={row.severity === "sensitive" ? "warning" : row.severity === "system" ? "paused" : "active"} label={row.severity} />
              </div>
              <div className="flex items-center justify-between border-t border-studio-border/80 pt-2">
                <span className="font-mono text-xs text-studio-muted">{row.target}</span>
                <Button variant="outline" onClick={() => setSelected(row)} className="studio-secondary-button min-h-11 gap-1.5 text-xs">
                  <Eye size={13} /> Inspect
                </Button>
              </div>
            </div>
          )}
        />
      </Panel>
      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="studio-dialog max-w-[440px]">
          <DialogHeader>
            <DialogTitle className="font-heading text-base">Event details</DialogTitle>
            <DialogDescription className="font-mono text-xs text-studio-muted">{selected?.id}</DialogDescription>
          </DialogHeader>
          {selected ? (
            <div className="space-y-2 rounded-lg border border-studio-border bg-studio-bg p-3 text-xs">
              {[
                ["Actor", selected.actor],
                ["Role / Module", selected.role],
                ["Action", selected.action],
                ["Target", selected.target],
                ["Outlet", selected.outlet],
                ["Level", selected.severity],
              ].map(([key, value]) => (
                <div key={key} className="grid grid-cols-[100px_1fr] gap-3 border-b border-studio-border/70 pb-2 last:border-0 last:pb-0">
                  <span className="text-studio-muted">{key}</span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
