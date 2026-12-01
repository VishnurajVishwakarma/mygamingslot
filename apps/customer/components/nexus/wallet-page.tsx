"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowDownLeft, ArrowUpRight, BadgePercent, Check, ChevronRight, CircleHelp, Crown, Gamepad2, Gift, History, Plus, ShieldCheck, Ticket } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Card } from "@nexus/ui/components/ui/card";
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
          <p className="mb-1.5 text-xs font-medium text-primary">Play funds</p>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">mygamingslot Wallet</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Prepaid credits for station bookings and counter purchases</p>
        </div>
        <Button type="button" variant="outline" onClick={() => { triggerCustomerFeedback("notification"); notify("All wallet activity stays within your mygamingslot demo wallet."); }} className="h-9 w-fit rounded-lg border-border bg-card text-sm text-foreground hover:bg-muted">
          <CircleHelp size={16} strokeWidth={1.75} /> Wallet help
        </Button>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <div className="space-y-4">
          <div className="nexus-premium-surface relative min-h-[224px] overflow-hidden rounded-xl p-5 sm:p-6">
            <div className="absolute inset-x-0 top-0 h-0.5 bg-primary/80" />
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-lg border border-white/15 bg-white/5 text-white"><Gamepad2 size={18} strokeWidth={1.75} /></span>
                <div>
                  <p className="font-heading text-sm font-semibold text-white">mygamingslot<span className="text-primary">.</span></p>
                  <p className="text-xs text-white/60">Digital wallet</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-white">
                <span className="size-1.5 rounded-full bg-[#4BB883]" /> Active
              </span>
            </div>
            <p className="mt-7 text-xs font-medium text-white/65">Available balance</p>
            <motion.p
              key={balance}
              initial={{ opacity: 0.7, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: motionDuration(0.22, motionIntensity), ease: [0.22, 1, 0.36, 1] }}
              className="mt-1 font-heading text-3xl font-semibold tabular-nums tracking-[-0.02em] text-white sm:text-4xl"
            >
              {formatINR(balance)}
            </motion.p>
            <div className="mt-7 flex items-end justify-between gap-4 border-t border-white/10 pt-4">
              <div>
                <p className="text-xs text-white/55">Card holder</p>
                <p className="mt-0.5 text-sm font-medium text-white">Aarav Mehta</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-white/55">Member since</p>
                <p className="mt-0.5 font-mono text-sm font-medium tabular-nums text-white">2024</p>
              </div>
            </div>
          </div>

          <Card className="rounded-xl border-border bg-card p-5 ring-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-heading text-base font-semibold">Add money</h2>
                <p className="mt-1 text-xs text-muted-foreground">Instant demo top-up for your next session</p>
              </div>
              <span className="grid size-8 place-items-center rounded-lg bg-muted text-muted-foreground"><Plus size={16} strokeWidth={1.75} /></span>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-2">
              {topUps.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  aria-pressed={selectedAmount === amount}
                  onClick={() => { setSelectedAmount(amount); triggerCustomerFeedback("select"); }}
                  className={"h-10 rounded-lg border px-2 font-mono text-sm font-medium tabular-nums transition-colors " + (selectedAmount === amount ? "border-primary bg-primary/10 text-primary" : "border-border bg-background text-muted-foreground hover:border-foreground/25 hover:text-foreground")}
                >
                  ₹{amount >= 1000 ? amount / 1000 + "k" : amount}
                </button>
              ))}
            </div>
            <Button type="button" disabled={isAdding} onClick={addMoney} className="mt-3 h-10 w-full rounded-lg font-semibold">
              {isAdding ? <><span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" /> Adding funds…</> : <>Add {formatINR(selectedAmount)} <ArrowDownLeft size={16} strokeWidth={1.75} /></>}
            </Button>
            <p className="mt-2.5 flex items-center justify-center gap-1.5 text-xs text-muted-foreground"><ShieldCheck size={14} strokeWidth={1.75} className="text-primary" /> Simulated wallet checkout</p>
          </Card>
        </div>

        <section aria-labelledby="transaction-heading">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 id="transaction-heading" className="font-heading text-lg font-semibold">Recent activity</h2>
              <p className="mt-1 text-sm text-muted-foreground">Latest debits and credits</p>
            </div>
            <Button type="button" variant="ghost" onClick={() => { triggerCustomerFeedback("notification"); notify("You’re viewing your latest activity."); }} className="h-9 rounded-lg px-2.5 text-xs font-medium text-primary hover:bg-primary/10 hover:text-primary">
              View all <ChevronRight size={14} strokeWidth={1.75} />
            </Button>
          </div>
          <Card className="rounded-xl border-border bg-card p-1 ring-0">
            {transactions.length ? (
              <ul>
                {transactions.map((transaction, index) => (
                  <li key={transaction.id} className={"flex items-center gap-3 px-4 py-3.5 " + (index < transactions.length - 1 ? "border-b border-border" : "")}>
                    <span className={"grid size-9 shrink-0 place-items-center rounded-lg " + (transaction.kind === "credit" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>
                      {transaction.kind === "credit" ? <ArrowDownLeft size={16} strokeWidth={1.75} /> : <ArrowUpRight size={16} strokeWidth={1.75} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{transaction.title}</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">{transaction.detail} · {transaction.date}</p>
                    </div>
                    <span className={"shrink-0 font-mono text-sm font-semibold tabular-nums " + (transaction.amount > 0 ? "text-primary" : "text-foreground")}>
                      {transaction.amount > 0 ? "+" : "−"}{formatINR(Math.abs(transaction.amount))}
                    </span>
                  </li>
                ))}
              </ul>
            ) : <div className="p-8 text-center text-sm text-muted-foreground">No transactions yet</div>}
          </Card>
          <p className="mt-2.5 flex items-center gap-1.5 px-1 text-xs text-muted-foreground"><History size={13} strokeWidth={1.75} /> Stored locally in this demo browser session</p>
        </section>
      </div>

      <section>
        <SectionHeading title="Membership and rewards" detail="Included benefits on your player account" />
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="nexus-membership-surface rounded-xl p-5 ring-0">
            <div className="flex items-start justify-between">
              <span className="grid size-9 place-items-center rounded-lg bg-primary/15 text-primary"><Crown size={18} strokeWidth={1.75} /></span>
              <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-white">Level 02</span>
            </div>
            <h3 className="mt-5 font-heading text-base font-semibold text-white">mygamingslot Plus</h3>
            <p className="mt-1 text-xs leading-5 text-white/70">Active 10% discount on every station booking</p>
            <div className="mt-4 flex items-center gap-2 text-xs font-medium text-primary"><Check size={14} strokeWidth={1.75} /> Active until Dec 31, 2026</div>
          </Card>

          <Card className="rounded-xl border-border bg-card p-5 ring-0">
            <div className="flex items-start justify-between">
              <span className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground"><Gamepad2 size={18} strokeWidth={1.75} /></span>
              <span className="font-mono text-xs font-semibold tabular-nums text-primary">1,240 pts</span>
            </div>
            <h3 className="mt-5 font-heading text-base font-semibold">Session points</h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">760 points away from your next ₹500 credit</p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full w-[62%] rounded-full bg-primary" /></div>
            <p className="mt-2 font-mono text-xs tabular-nums text-muted-foreground">1,240 / 2,000 points</p>
          </Card>

          <Card className="rounded-xl border-border bg-card p-5 ring-0">
            <div className="flex items-start justify-between">
              <span className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground"><Gift size={18} strokeWidth={1.75} /></span>
              <span className="text-xs font-medium text-muted-foreground">1 ready to claim</span>
            </div>
            <h3 className="mt-5 font-heading text-base font-semibold">Weekly drop</h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">7-day play streak bonus credit</p>
            <Button type="button" variant="outline" disabled={claimed.includes("weekly")} onClick={() => redeemVoucher("weekly", 250)} className="mt-4 h-9 w-full rounded-lg border-border bg-background text-sm text-foreground hover:bg-muted disabled:text-muted-foreground">
              {claimed.includes("weekly") ? <><Check size={14} strokeWidth={1.75} /> Claimed</> : <><Ticket size={15} strokeWidth={1.75} /> Claim ₹250</>}
            </Button>
          </Card>
        </div>
      </section>

      <section>
        <SectionHeading title="Vouchers" detail="Apply credits to your demo wallet" />
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { id: "squad", title: "Squad goals", detail: "₹300 off your next group booking", code: "SQUADUP300", value: 300 },
            { id: "night", title: "Late night player", detail: "₹200 wallet credit after 9 PM", code: "AFTERHOURS", value: 200 },
          ].map((voucher) => (
            <Card key={voucher.id} className="flex flex-row items-center gap-4 rounded-xl border-border bg-card p-4 ring-0 sm:p-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"><BadgePercent size={18} strokeWidth={1.75} /></span>
              <div className="min-w-0 flex-1">
                <p className="font-heading text-sm font-semibold">{voucher.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{voucher.detail}</p>
                <p className="mt-1.5 font-mono text-xs text-primary">{voucher.code}</p>
              </div>
              <Button type="button" variant="outline" disabled={claimed.includes(voucher.id)} onClick={() => redeemVoucher(voucher.id, voucher.value)} className="h-9 shrink-0 rounded-lg border-border bg-background px-3.5 text-xs font-medium text-foreground hover:bg-muted disabled:text-muted-foreground">
                {claimed.includes(voucher.id) ? "Used" : "Use"}
              </Button>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
