"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Activity, Banknote, Check, CircleDollarSign, Clock3, Download, Eye, FileClock, FileSpreadsheet, MessageCircle, ShieldCheck, TrendingUp, UsersRound, Zap } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, Tooltip, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { Badge } from "@nexus/ui/components/ui/badge";
import { Button } from "@nexus/ui/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@nexus/ui/components/ui/dialog";
import { Input } from "@nexus/ui/components/ui/input";
import { Label } from "@nexus/ui/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@nexus/ui/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@nexus/ui/components/ui/tabs";
import { CurrencyText, DataTable, MetricCard, PageHeader, Panel, SectionTitle, StatusPill } from "@/components/studio/studio-ui";
import { DAILY_ANALYTICS, DEMO_NOW, formatClock, formatINR, methodLabel, transactionTypeLabel, type Transaction } from "@/lib/studio-data";
import { useStudioStore } from "@/lib/studio-store";
import { cn } from "@nexus/ui/lib/utils";

const revenueConfig = { revenue: { label: "Revenue", color: "var(--primary)" } };
const occupancyConfig = { occupancy: { label: "Occupancy", color: "var(--secondary)" } };
const payMixConfig = { cash: { label: "Cash", color: "var(--primary)" }, upi: { label: "Manual UPI", color: "var(--secondary)" }, online: { label: "Online", color: "var(--chart-2)" }, split: { label: "Split", color: "var(--chart-4)" } };

const outletCompare = [
  { outlet: "Bandra Arena", revenuePaise: 2_914_000, occupancy: 94, sessions: 164, growth: 12.8 },
  { outlet: "Andheri Station", revenuePaise: 2_487_000, occupancy: 82, sessions: 142, growth: 8.4 },
  { outlet: "Pune Central", revenuePaise: 1_846_000, occupancy: 71, sessions: 108, growth: 5.2 },
];

export function AnalyticsPage() {
  const idleHours = useStudioStore((state) => state.idleHours);
  const sendIdleOffer = useStudioStore((state) => state.sendIdleHourOffer);
  const powerCostPaise = useStudioStore((state) => state.powerCostPerHourPaise);
  const setPowerCost = useStudioStore((state) => state.setPowerCostPerHour);

  const [period, setPeriod] = useState("7d");
  const [metric, setMetric] = useState("revenue");
  const [outlet, setOutlet] = useState("all");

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
  const current = outlet === "all" ? outletCompare : outletCompare.filter((item) => item.outlet === outlet);

  const stationProfitRows = [
    { zone: "PC 240Hz Bay (9 rigs)", ratePaise: 15000, occupiedHrsMonth: 210, allocatedFixedPaise: 950000 },
    { zone: "PS5 Lounge (3 booths)", ratePaise: 22000, occupiedHrsMonth: 195, allocatedFixedPaise: 850000 },
    { zone: "VR Room (2 pods)", ratePaise: 28000, occupiedHrsMonth: 115, allocatedFixedPaise: 700000 },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Profit, idle hours & Month-1 proof"
        description="Fill empty afternoon windows with 1-tap WhatsApp offers, model true station profit after ₹2–5/hr power & AC, and prove Book My Game ROI."
        eyebrow="Performance & Empty-Hour Fill · Priority 01"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select value={outlet} onValueChange={(value) => value && setOutlet(value)}>
              <SelectTrigger aria-label="Analytics outlet" className="studio-select-trigger h-11 min-w-[155px] border-studio-border bg-studio-surface sm:h-9">
                <SelectValue>{outlet === "all" ? "All outlets" : outlet}</SelectValue>
              </SelectTrigger>
              <SelectContent className="studio-popover">
                <SelectItem value="all">All outlets</SelectItem>
                {outletCompare.map((item) => (
                  <SelectItem key={item.outlet} value={item.outlet}>
                    {item.outlet}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard label="Gross revenue" value={formatINR(current.reduce((sum, item) => sum + item.revenuePaise, 0))} detail="Current period · all active outlets" change="+9.7%" icon={CircleDollarSign} />
        <MetricCard label="Average occupancy" value={`${Math.round(current.reduce((sum, item) => sum + item.occupancy, 0) / Math.max(current.length, 1))}%`} detail="Peak hour average" change="+5.3%" accent="violet" icon={Activity} />
        <MetricCard label="Player sessions" value={String(current.reduce((sum, item) => sum + item.sessions, 0))} detail="Walk-in ₹0 + online UPI" change="+11.2%" accent="cyan" icon={UsersRound} />
        <MetricCard label="Month-1 extra gain" value={formatINR(4_650_000)} detail="Extra off-peak fills + saved commissions" change="112 idle hrs filled" accent="warning" icon={TrendingUp} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <SectionTitle title="Idle-hour alerts & one-tap WhatsApp offers" detail="Empty afternoon seats pay rent anyway — fill them at marginal power cost." />
            <Badge className="studio-badge studio-badge-lime">Priority 01</Badge>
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
                  <Badge className="studio-badge studio-badge-warning font-mono">{slot.suggestedDiscountPct}% off suggested</Badge>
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
                    {slot.offered ? "WhatsApp offer sent" : `Send ${slot.suggestedDiscountPct}% offer to ${slot.eligibleRegulars} regulars`}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <SectionTitle title="True profit per station (electricity & AC)" detail="Power & AC averages ₹2–₹5/hr — rent and staff stay fixed whether a rig sits empty or plays." />
            <Zap size={16} className="text-studio-lime" />
          </div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-studio-border bg-studio-bg/60 p-3">
            <div>
              <Label htmlFor="power-rate" className="text-xs font-medium text-studio-fg">Power + AC cost per rig-hour (₹)</Label>
              <p className="text-[11px] text-studio-muted">Typical Mumbai commercial rate: ₹2 – ₹5/hr per running seat</p>
            </div>
            <Input
              id="power-rate"
              type="number"
              min={2}
              max={15}
              step={1}
              value={Math.round(powerCostPaise / 100)}
              onChange={(e) => setPowerCost(Math.max(1, Math.min(20, Number(e.target.value) || 4)) * 100)}
              className="h-11 w-24 font-mono text-sm"
            />
          </div>
          <div className="space-y-2">
            {stationProfitRows.map((row) => {
              const gross = row.ratePaise * row.occupiedHrsMonth;
              const power = powerCostPaise * row.occupiedHrsMonth;
              const netContribution = gross - power - row.allocatedFixedPaise;
              return (
                <div key={row.zone} className="rounded-lg border border-studio-border bg-studio-bg/50 px-3.5 py-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-studio-fg">{row.zone}</span>
                    <CurrencyText amountPaise={netContribution} className="font-semibold text-studio-success" />
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-studio-muted">
                    Gross {formatINR(gross)} − Power/AC {formatINR(power)} ({formatINR(powerCostPaise)}/hr) − Rent/Staff share {formatINR(row.allocatedFixedPaise)}
                  </p>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-studio-border pb-3">
          <SectionTitle title="Month-one proof report" detail="Side-by-side ROI summary ready to show sceptical partners or co-founders." />
          <Badge className="studio-badge studio-badge-cyan">Bandra Arena · Day 1 to Day 30</Badge>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Off-peak seats filled", "+112 hours", "Via 2–5 PM WhatsApp blasts"],
            ["Extra gross from fills", formatINR(1_232_000), "At only ~₹4/hr power cost"],
            ["Commission saved vs 15% OTAs", formatINR(3_418_000), "₹0 walk-in · 0.59% / 0.35% online"],
            ["Recovered leaks & no-shows", formatINR(580_000), "Manual overrides & UTR tracking"],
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
            <SectionTitle title={metric === "revenue" ? "Revenue trend" : metric === "occupancy" ? "Occupancy trend" : "Session trend"} detail="Compare venue performance over time" />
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
          <SectionTitle title="Peak heatmap summary" detail="Average occupancy across key dayparts" />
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
  const setToast = useStudioStore((state) => state.setToast);

  const [reconciled, setReconciled] = useState(false);
  const [confirm, setConfirm] = useState(false);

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

  // Payout statement sample math for weekly/monthly online Zoho UPI volume
  const onlineGrossPaise = Math.max(totals.online, 8450000); // ₹84,500 sample weekly Zoho UPI volume
  const activePlatformBps = commercial.depositPaise > 0 ? commercial.discountedPlatformBps : commercial.standardPlatformBps;
  const platformFeePaise = Math.round((onlineGrossPaise * activePlatformBps) / 10000);
  const zohoUpiFeePaise = Math.round((onlineGrossPaise * commercial.zohoUpiBps) / 10000);
  const netOnlinePayoutPaise = onlineGrossPaise - platformFeePaise - zohoUpiFeePaise;

  const mixData = [
    { key: "cash", name: "Cash", value: totals.cash },
    { key: "upi", name: "Manual UPI", value: totals.upi },
    { key: "online", name: "Online UPI", value: totals.online },
    { key: "split", name: "Split", value: totals.split },
  ].filter((item) => item.value > 0);

  function triggerExport(format: "csv" | "json") {
    const header = "TransactionID,Customer,Source,Method,AmountINR,GST18INR,Reference,Status";
    const rows = transactions.map((tx) => {
      const gst = Math.round((tx.amountPaise * 18) / 118) / 100;
      return `${tx.id},"${tx.customer}",${tx.kind},${tx.method},${(tx.amountPaise / 100).toFixed(2)},${gst.toFixed(2)},${tx.reference},${tx.status}`;
    });
    const content =
      format === "csv"
        ? [header, ...rows].join("\n")
        : JSON.stringify(
            {
              sacCode: "9996",
              gstRatePercent: 18,
              payoutFrequency: commercial.payoutFrequency,
              walkInCommissionINR: 0,
              onlinePayoutSummary: {
                grossOnlineINR: onlineGrossPaise / 100,
                platformFeeINR: platformFeePaise / 100,
                zohoUpiFeeINR: zohoUpiFeePaise / 100,
                netPayoutINR: netOnlinePayoutPaise / 100,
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
    link.download = `bandra-arena-gst-export.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setToast(`Downloaded ${format.toUpperCase()} GST & accounting register.`);
  }

  const columns: ColumnDef<Transaction, unknown>[] = [
    { accessorKey: "id", header: "Transaction", cell: ({ row }) => <span className="font-mono text-xs font-semibold">{row.original.id}</span> },
    { accessorKey: "customer", header: "Customer", cell: ({ row }) => <span className="font-medium">{row.original.customer}</span> },
    { accessorKey: "kind", header: "Source", cell: ({ row }) => <span className="text-studio-muted">{transactionTypeLabel[row.original.kind]}</span> },
    { accessorKey: "method", header: "Tender", cell: ({ row }) => <span className="text-studio-muted">{methodLabel[row.original.method]}</span> },
    { accessorKey: "amountPaise", header: "Amount", cell: ({ row }) => <CurrencyText amountPaise={row.original.amountPaise} className="font-semibold" /> },
    { accessorKey: "reference", header: "Reference", cell: ({ row }) => <span className="font-mono text-xs text-studio-muted">{row.original.reference}</span> },
    { accessorKey: "status", header: "Settlement", cell: ({ row }) => <StatusPill status={row.original.status} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Clear payout statement & GST export"
        description="Line-by-line Zoho UPI payout math with ₹0 walk-in fees and 1-click GST / CA export."
        eyebrow="Priorities 06 & 07"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => triggerExport("json")} className="studio-secondary-button min-h-11 gap-1.5 text-xs sm:min-h-9">
              <Download size={13} /> Accounting JSON
            </Button>
            <Button onClick={() => triggerExport("csv")} className="studio-primary-button min-h-11 gap-1.5 text-xs sm:min-h-9">
              <FileSpreadsheet size={13} /> 1-click GST CSV export
            </Button>
          </div>
        }
      />

      <Panel>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <SectionTitle
            title="Clear venue payout statement (Zoho OneEscrow)"
            detail={`Payout cadence: ${commercial.payoutFrequency} · Security deposit: ${formatINR(commercial.depositPaise)} (100% refundable)`}
          />
          <Badge className="studio-badge studio-badge-lime font-mono">₹0 walk-in fee</Badge>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2.5 rounded-xl border border-studio-border bg-studio-bg/60 p-4 font-mono text-xs">
            <div className="flex justify-between gap-3">
              <span className="text-studio-muted">Gross online bookings (Zoho UPI)</span>
              <span className="font-semibold text-studio-fg">{formatINR(onlineGrossPaise)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-studio-muted">
                Book My Game share ({(activePlatformBps / 100).toFixed(2)}% {commercial.depositPaise > 0 ? "deposit tier" : "0.50% + 18% GST"})
              </span>
              <span className="text-studio-warning">− {formatINR(platformFeePaise)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-studio-muted">Zoho UPI gateway fee (~{(commercial.zohoUpiBps / 100).toFixed(2)}% at cost)</span>
              <span className="text-studio-warning">− {formatINR(zohoUpiFeePaise)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-studio-muted">Gamer convenience fee (₹5 paid by player)</span>
              <span className="text-studio-success">₹0.00 deducted</span>
            </div>
            <div className="flex justify-between gap-3 border-t border-studio-border pt-2.5 text-sm font-semibold text-studio-lime">
              <span>Net settled to café bank</span>
              <span>{formatINR(netOnlinePayoutPaise)}</span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-studio-border bg-studio-bg/60 p-4">
            <div>
              <p className="font-heading text-sm font-semibold text-studio-fg">GST &amp; Walk-in breakdown (SAC 9996)</p>
              <p className="mt-1 text-xs leading-5 text-studio-muted">
                Walk-in counter &amp; POS collections ({formatINR(totals.cash + totals.upi + totals.split)} this sample window) incur{" "}
                <strong className="text-studio-fg">₹0 platform fee</strong>. Export clean GST invoice &amp; SAC summaries for your CA in one click.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-studio-border pt-3 text-xs">
              <span className="font-mono text-studio-muted">Section 52 TCS / 194-O summary ready</span>
              <Button variant="outline" onClick={() => setConfirm(true)} disabled={reconciled} className="studio-secondary-button min-h-11 gap-1.5 text-xs sm:min-h-9">
                <Check size={13} /> {reconciled ? "Batch verified" : "Verify batch"}
              </Button>
            </div>
          </div>
        </div>
      </Panel>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard label="Settled sample volume" value={formatINR(totals.total)} detail={`${settled.length} settled items`} change="+8.6%" icon={CircleDollarSign} />
        <MetricCard label="Cash drawer" value={formatINR(register.expectedCashPaise)} detail="Expected register float" accent="violet" icon={Banknote} />
        <MetricCard label="Pending settlement" value={formatINR(transactions.filter((item) => item.status === "pending").reduce((sum, item) => sum + item.amountPaise, 0))} detail="Manual follow-up" accent="warning" icon={Clock3} />
        <MetricCard label="Reconciliation" value={reconciled ? "Balanced" : "Review"} detail={register.lastVariancePaise === null ? "Open shift" : `Variance ${formatINR(register.lastVariancePaise)}`} accent={reconciled ? "lime" : "cyan"} icon={ShieldCheck} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(280px,.62fr)]">
        <Panel padding={false}>
          <div className="p-4 pb-0 sm:px-5 sm:pt-5"><SectionTitle title="Weekly collections" detail="Combined outlets · settled sample revenue" /></div>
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
          <SectionTitle title="Tender mix" detail="Settled transaction values" />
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
        <div className="px-4 pt-4 sm:px-5"><SectionTitle title="Transaction ledger" detail="Typed demo records across POS, sessions, bookings and manual UPI." /></div>
        <DataTable data={transactions} columns={columns} searchPlaceholder="Search reference, guest or method…" />
      </Panel>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="studio-dialog max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="font-heading text-base">Verify payout batch?</DialogTitle>
            <DialogDescription className="text-xs leading-5 text-studio-muted">Marks this payout window reviewed in your local demo ledger.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="studio-dialog-footer flex-row justify-end gap-2">
            <Button variant="outline" onClick={() => setConfirm(false)} className="studio-secondary-button min-h-11 text-xs sm:min-h-9">Cancel</Button>
            <Button onClick={() => { setReconciled(true); setConfirm(false); setToast("Payout statement batch marked verified."); }} className="studio-primary-button min-h-11 gap-1.5 text-xs sm:min-h-9">
              <Check size={13} /> Verify batch
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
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
  const [selected, setSelected] = useState<AuditRecord | null>(null);
  const [severity, setSeverity] = useState("all");

  const combined: AuditRecord[] = [
    ...dynamicEntries.map((entry) => ({
      id: entry.id,
      time: new Date(DEMO_NOW).toISOString(),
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
        title="Audit logs"
        description="Tamper-evident trail of PC locks, manual price overrides, discounts and shift reconciliations."
        eyebrow="Governance"
        actions={
          <Button variant="outline" onClick={() => useStudioStore.getState().setToast("Audit trail snapshot copied in demo mode.")} className="studio-secondary-button min-h-11 gap-1.5 text-xs sm:min-h-9">
            <FileClock size={13} /> Export log
          </Button>
        }
      />
      <Panel padding={false}>
        <div className="flex flex-wrap items-start justify-between gap-3 px-4 pt-4 sm:px-5">
          <SectionTitle title="Recent activity" detail="Includes live actions performed in this demo session." />
          <Select value={severity} onValueChange={(value) => value && setSeverity(value)}>
            <SelectTrigger aria-label="Filter audit log level" className="studio-select-trigger h-11 min-w-[130px] border-studio-border bg-studio-bg sm:h-9">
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
        <DataTable data={data} columns={columns} searchPlaceholder="Search actor, action or reference…" />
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
