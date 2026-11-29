"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowDownLeft, ArrowUpRight, BadgePercent, Check, ChevronRight, CircleHelp, Crown, Gamepad2, Gift, History, Plus, ShieldCheck, Sparkles, Ticket } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Card } from "@nexus/ui/components/ui/card";
import { Badge } from "@nexus/ui/components/ui/badge";
import { SectionHeading } from "@/components/nexus/nexus-ui";
import { useNexus } from "@/components/nexus/nexus-provider";
import { formatINR } from "@/lib/nexus-data";
import { triggerCustomerFeedback } from "@nexus/experience/lib/customer-feedback";
import { motionDuration } from "@nexus/experience/lib/customer-motion";
import { useExperienceStore } from "@nexus/experience/lib/experience-store";

const topUps = [500, 1000, 2000, 5000];

export function WalletPage() {
  const { balance, transactions, topUp, notify } = useNexus();
  const [selectedAmount, setSelectedAmount] = useState(1000);
  const [isAdding, setIsAdding] = useState(false);
  const [claimed, setClaimed] = useState<string[]>([]);
  const motionIntensity = useExperienceStore((state) => state.animationIntensity);

  useEffect(() => { triggerCustomerFeedback("wallet-open"); }, []);

  function addMoney() {
    if (isAdding) return;
    triggerCustomerFeedback("tap");
    setIsAdding(true);
    window.setTimeout(() => {
      topUp(selectedAmount);
      triggerCustomerFeedback("wallet-topup-success");
      setIsAdding(false);
    }, 450);
  }

  function redeemVoucher(id: string, value: number) {
    if (claimed.includes(id)) return;
    setClaimed((current) => [...current, id]);
    topUp(value);
    triggerCustomerFeedback("coupon-success");
    notify("Voucher redeemed. ₹" + value + " added to your wallet.");
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Your play funds</p>
          <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">mygamingslot Wallet</h1>
          <p className="mt-2 text-sm text-muted-foreground">Good games start with a little balance.</p>
        </div>
        <Button type="button" variant="outline" onClick={() => { triggerCustomerFeedback("notification"); notify("All wallet activity stays within your mygamingslot demo wallet."); }} className="h-10 w-fit rounded-xl border-border bg-card text-foreground hover:bg-muted">
          <CircleHelp size={16} /> Wallet help
        </Button>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
        <div className="space-y-4">
          <div className="nexus-premium-surface relative isolate min-h-[228px] overflow-hidden rounded-[24px] border border-white/15 p-5 shadow-[0_25px_80px_-35px_rgba(24,59,69,0.55)] sm:min-h-[260px] sm:p-7">
            <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 -z-10 size-[350px] rounded-full bg-primary/25 blur-[85px]" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-16 -z-10 size-64 rounded-full bg-secondary/25 blur-[80px]" />
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl bg-white/15 text-white ring-1 ring-white/20"><Gamepad2 size={19} /></span>
                <div><p className="font-heading text-sm font-bold tracking-[-0.04em] text-white">mygamingslot<span className="text-[#D39B79]">.</span></p><p className="text-[10px] font-medium uppercase tracking-[0.13em] text-white/55">Digital wallet</p></div>
              </div>
              <Badge variant="outline" className="h-7 border-white/20 bg-[#14272F]/55 px-2.5 text-[10px] font-semibold text-white"><span className="mr-1.5 size-1.5 rounded-full bg-primary" /> Active</Badge>
            </div>
            <p className="mt-7 text-xs font-medium text-white/65">Available balance</p>
            <motion.p key={balance} initial={{ opacity: 0.65, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: motionDuration(0.3, motionIntensity), ease: "easeOut" }} className="mt-1 font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl">{formatINR(balance)}</motion.p>
            <div className="mt-7 flex items-end justify-between gap-4">
              <div><p className="text-[10px] uppercase tracking-[0.14em] text-white/50">Card holder</p><p className="mt-1 text-sm font-semibold text-white">Aarav Mehta</p></div>
              <div className="text-right"><p className="text-[10px] uppercase tracking-[0.14em] text-white/50">Member since</p><p className="mt-1 text-sm font-semibold text-white">2024</p></div>
              <div aria-hidden="true" className="flex -space-x-2"><span className="size-7 rounded-full border border-white/30 bg-primary/80" /><span className="size-7 rounded-full border border-white/30 bg-secondary/80" /></div>
            </div>
            <div className="absolute bottom-0 right-0 h-px w-[46%] bg-gradient-to-r from-transparent via-white/35 to-transparent" />
          </div>

          <Card className="rounded-[22px] border-border bg-card p-4 ring-0 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div><h2 className="font-heading text-lg font-semibold">Add money</h2><p className="mt-1 text-xs text-muted-foreground">Instant top-up for your next session</p></div>
              <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary"><Plus size={17} /></span>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-2">
              {topUps.map((amount) => (
                <button key={amount} type="button" aria-pressed={selectedAmount === amount} onClick={() => { setSelectedAmount(amount); triggerCustomerFeedback("select"); }} className={"min-h-11 rounded-xl border px-1 text-xs font-semibold transition active:scale-[.98] sm:text-sm " + (selectedAmount === amount ? "border-primary bg-primary/10 text-primary" : "border-border bg-background/50 text-muted-foreground hover:border-primary/40 hover:text-foreground")}>
                  ₹{amount >= 1000 ? amount / 1000 + "k" : amount}
                </button>
              ))}
            </div>
            <Button type="button" disabled={isAdding} onClick={addMoney} className="mt-3 h-11 w-full rounded-xl font-bold">
              {isAdding ? <><span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" /> Adding funds…</> : <>Add {formatINR(selectedAmount)} <ArrowDownLeft size={16} /></>}
            </Button>
            <p className="mt-2 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground"><ShieldCheck size={12} className="text-primary" /> Secure, simulated checkout</p>
          </Card>
        </div>

        <section aria-labelledby="transaction-heading">
          <div className="mb-4 flex items-end justify-between">
            <div><h2 id="transaction-heading" className="font-heading text-xl font-semibold">Recent activity</h2><p className="mt-1 text-xs text-muted-foreground">Your wallet, at a glance</p></div>
            <Button type="button" variant="ghost" onClick={() => { triggerCustomerFeedback("notification"); notify("You’re viewing your latest activity."); }} className="h-9 rounded-xl px-2.5 text-xs font-semibold text-primary hover:bg-primary/10 hover:text-primary">View all <ChevronRight size={14} /></Button>
          </div>
          <Card className="rounded-[22px] border-border bg-card p-1 ring-0 sm:p-2">
            {transactions.length ? (
              <ul>
                {transactions.map((transaction, index) => (
                  <li key={transaction.id} className={"flex items-center gap-3 px-3 py-4 sm:px-4 " + (index < transactions.length - 1 ? "border-b border-border/70" : "")}>
                    <span className={"grid size-10 shrink-0 place-items-center rounded-xl " + (transaction.kind === "credit" ? "bg-primary/10 text-primary" : "bg-secondary/15 text-secondary")}>
                      {transaction.kind === "credit" ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{transaction.title}</p>
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{transaction.detail}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground/80">{transaction.date}</p>
                    </div>
                    <span className={"shrink-0 font-heading text-sm font-bold tabular-nums " + (transaction.amount > 0 ? "text-primary" : "text-foreground")}>
                      {transaction.amount > 0 ? "+" : "−"}{formatINR(Math.abs(transaction.amount))}
                    </span>
                  </li>
                ))}
              </ul>
            ) : <div className="p-8 text-center text-sm text-muted-foreground">No transactions yet.</div>}
          </Card>
          <p className="mt-2 flex items-center gap-1.5 px-1 text-[10px] text-muted-foreground"><History size={12} /> Transactions from your recent mygamingslot sessions</p>
        </section>
      </div>

      <section>
        <SectionHeading title="Membership & rewards" detail="A little extra for showing up to play" />
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="nexus-membership-surface relative overflow-hidden rounded-[20px] border-primary/20 p-5 ring-0">
            <div aria-hidden="true" className="absolute -right-8 -top-12 size-40 rounded-full bg-primary/20 blur-3xl" />
            <div className="relative flex items-start justify-between"><span className="grid size-10 place-items-center rounded-xl bg-primary/15 text-primary"><Crown size={20} /></span><Badge variant="outline" className="border-white/20 bg-white/10 text-white">LEVEL 02</Badge></div>
            <h3 className="relative mt-5 font-heading text-lg font-bold">mygamingslot Plus</h3>
            <p className="relative mt-1 text-xs leading-5 text-white/60">Your membership unlocks 10% off every booking.</p>
            <div className="relative mt-4 flex items-center gap-2 text-xs font-semibold text-primary"><Check size={14} /> Active until Dec 31, 2026</div>
          </Card>

          <Card className="rounded-[20px] border-border bg-card p-5 ring-0">
            <div className="flex items-start justify-between"><span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><Sparkles size={19} /></span><span className="text-xs font-semibold text-primary">1,240 pts</span></div>
            <h3 className="mt-5 font-heading text-lg font-bold">Play. Earn. Repeat.</h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">You’re 760 points away from your next ₹500 reward.</p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full w-[62%] rounded-full bg-gradient-to-r from-primary to-secondary" /></div>
            <p className="mt-2 text-[10px] text-muted-foreground">1,240 / 2,000 points</p>
          </Card>

          <Card className="rounded-[20px] border-border bg-card p-5 ring-0">
            <div className="flex items-start justify-between"><span className="grid size-10 place-items-center rounded-xl bg-chart-4/10 text-chart-4"><Gift size={19} /></span><span className="text-xs font-semibold text-muted-foreground">1 ready to claim</span></div>
            <h3 className="mt-5 font-heading text-lg font-bold">Weekly drop</h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Your 7-day streak earned you a little something.</p>
            <Button type="button" variant="outline" disabled={claimed.includes("weekly")} onClick={() => redeemVoucher("weekly", 250)} className="mt-4 h-10 w-full rounded-xl border-border bg-background/50 text-foreground hover:bg-muted disabled:text-muted-foreground">
              {claimed.includes("weekly") ? <><Check size={14} /> Claimed</> : <><Ticket size={15} /> Claim ₹250</>}
            </Button>
          </Card>
        </div>
      </section>

      <section>
        <SectionHeading title="Your vouchers" detail="Offers waiting in your pocket" />
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { id: "squad", title: "Squad goals", detail: "₹300 off your next group booking", code: "SQUADUP300", value: 300, color: "violet" },
            { id: "night", title: "Late night player", detail: "₹200 wallet credit after 9 PM", code: "AFTERHOURS", value: 200, color: "lime" },
          ].map((voucher) => (
            <Card key={voucher.id} className="flex flex-row items-center gap-3 rounded-[18px] border-border bg-card p-4 ring-0 sm:gap-4 sm:p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary/15 text-secondary"><BadgePercent size={20} /></span>
              <div className="min-w-0 flex-1">
                <p className="font-heading text-sm font-semibold">{voucher.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{voucher.detail}</p>
                <p className="mt-2 font-mono text-[10px] tracking-[0.12em] text-primary">{voucher.code}</p>
              </div>
              <Button type="button" variant="outline" disabled={claimed.includes(voucher.id)} onClick={() => redeemVoucher(voucher.id, voucher.value)} className="h-9 shrink-0 rounded-xl border-border bg-background/50 px-3 text-xs text-foreground hover:bg-muted disabled:text-muted-foreground">
                {claimed.includes(voucher.id) ? "Used" : "Use"}
              </Button>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
