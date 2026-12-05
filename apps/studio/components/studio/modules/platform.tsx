"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, CheckCircle2, Globe, MessageCircle, ShieldCheck, SlidersHorizontal, Trophy } from "lucide-react";
import { Badge } from "@nexus/ui/components/ui/badge";
import { Button } from "@nexus/ui/components/ui/button";
import { Input } from "@nexus/ui/components/ui/input";
import { Label } from "@nexus/ui/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@nexus/ui/components/ui/select";
import { Switch } from "@nexus/ui/components/ui/switch";
import { CurrencyText, PageHeader, Panel, SectionTitle } from "@/components/studio/studio-ui";
import { formatINR } from "@/lib/studio-data";
import { COMMERCIAL_DEPOSIT_TIERS, type DepositTier } from "@/lib/studio-demo-data";
import { useStudioStore } from "@/lib/studio-store";

export function MarketplacePage() {
  const enabledAddons = useStudioStore((state) => state.enabledAddons);
  const addonPricesPaise = useStudioStore((state) => state.addonPricesPaise);
  const setAddonEnabled = useStudioStore((state) => state.setAddonEnabled);

  const modules = [
    {
      id: "whatsapp",
      title: "WhatsApp Pro",
      detail: "Booking confirmations, 2–5 PM empty-hour fill blasts, owner alerts & uniform Google review ask.",
      unit: `${formatINR(addonPricesPaise.whatsappRate ?? 48)} per message`,
      icon: MessageCircle,
    },
    {
      id: "dynamic-pricing",
      title: "Dynamic Demand & AI Pricing",
      detail: "Auto-adjust peak/off-peak PC & PS5 hourly slabs plus 1-tap AI suggestions.",
      unit: `${formatINR(addonPricesPaise["dynamic-pricing"] ?? 59900)} per month`,
      icon: SlidersHorizontal,
    },
    {
      id: "tournaments",
      title: "Tournament Brackets",
      detail: "5v5 / 1v1 brackets with online UPI entry collection (prizes paid offline at the café).",
      unit: `${formatINR(addonPricesPaise.tournaments ?? 39900)} per month`,
      icon: Trophy,
    },
    {
      id: "domain",
      title: "Custom Domain SSL",
      detail: "Point book.yourcafe.in cleanly to your free <slug>.mygamingslot.com site.",
      unit: `${formatINR(addonPricesPaise.domain ?? 29900)} per month`,
      icon: Globe,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Setup · Optional extras"
        title="Add-ons"
        description="Turn on only what helps your café grow. Walk-in billing stays free (₹0) forever, with zero monthly lock-in."
      />

      <div className="grid gap-4 md:grid-cols-2">
        {modules.map((item) => {
          const enabled = enabledAddons.includes(item.id);
          const Icon = item.icon;
          return (
            <Panel key={item.id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-9 place-items-center rounded-lg border border-studio-border bg-studio-bg text-studio-lime">
                      <Icon size={16} />
                    </span>
                    <div>
                      <h2 className="font-heading text-base font-semibold text-studio-fg">{item.title}</h2>
                      <p className="font-mono text-xs text-studio-cyan">{item.unit}</p>
                    </div>
                  </div>
                  <Switch
                    aria-label={`Toggle ${item.title}`}
                    checked={enabled}
                    onCheckedChange={(checked) => setAddonEnabled(item.id, checked)}
                  />
                </div>
                <p className="mt-3 text-xs leading-5 text-studio-muted">{item.detail}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-studio-border pt-3 text-xs">
                <Badge className={enabled ? "studio-badge studio-badge-lime" : "studio-badge studio-badge-warning"}>
                  {enabled ? "Active on café" : "Off · ₹0 billed"}
                </Badge>
                <span className="font-mono text-studio-muted">Turn off anytime</span>
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}

export function SubscriptionPage() {
  const commercial = useStudioStore((state) => state.commercialConfig);
  const setPayoutFrequency = useStudioStore((state) => state.setCommercialPayoutFrequency);
  const setDepositTier = useStudioStore((state) => state.setCommercialDepositTier);

  const sampleVolumePaise = 10_000_000; // ₹1,00,000 online bookings
  const selectedTier = COMMERCIAL_DEPOSIT_TIERS[commercial.depositTier];
  const standardFeePaise = Math.round((sampleVolumePaise * 59) / 10000);
  const currentFeePaise = Math.round((sampleVolumePaise * selectedTier.platformBps) / 10000);
  const zohoFeePaise = Math.round((sampleVolumePaise * commercial.zohoUpiBps) / 10000);
  const netOnlinePaise = sampleVolumePaise - currentFeePaise - zohoFeePaise;
  const monthlySavingsPaise = standardFeePaise - currentFeePaise;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Setup · Café commercial deal"
        title="Your charges"
        description="Deposit-linked per-booking fee tiers, payout schedule to your bank, and ₹1,00,000 online booking calculator for Bandra Arena."
        actions={<Badge className="studio-badge studio-badge-cyan">Set by Book My Game — shown here for your café</Badge>}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Panel>
          <p className="text-xs text-studio-muted">Listing &amp; walk-in fee</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-studio-success">₹0 (0%)</p>
          <p className="mt-1 text-xs text-studio-muted">Walk-in customers stay 100% yours.</p>
        </Panel>
        <Panel>
          <p className="text-xs text-studio-muted">Book My Game online share</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-studio-lime">{(selectedTier.platformBps / 100).toFixed(2)}%</p>
          <p className="mt-1 text-xs text-studio-muted">Plus ~0.59% gateway fee (Zoho UPI at cost) · ≤₹5 player fee not deducted.</p>
        </Panel>
        <Panel>
          <p className="text-xs text-studio-muted">Refundable security deposit</p>
          <CurrencyText amountPaise={commercial.depositPaise} className="mt-1 block text-2xl font-semibold text-studio-fg" />
          <p className="mt-1 text-xs text-studio-success">100% refundable on exit · lowers fee per booking.</p>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <SectionTitle title="Set by Book My Game — shown here for your café" detail="Payout frequency & deposit-linked tier configured per café in platform admin." />
            <Building2 size={16} className="text-studio-lime" />
          </div>

          <div className="space-y-2">
            <Label className="text-xs text-studio-muted">Payout frequency to your bank</Label>
            <Select
              value={commercial.payoutFrequency}
              onValueChange={(value) => value && setPayoutFrequency(value as "weekly" | "monthly")}
            >
              <SelectTrigger aria-label="Payout frequency" className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="studio-popover">
                <SelectItem value="weekly">Weekly automated bank payout</SelectItem>
                <SelectItem value="monthly">Monthly consolidated bank payout</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs text-studio-muted">Deposit-linked per-booking fee tiers (₹5,000–₹15,000 by café size)</Label>
            <div className="space-y-2">
              {(Object.entries(COMMERCIAL_DEPOSIT_TIERS) as Array<[DepositTier, (typeof COMMERCIAL_DEPOSIT_TIERS)[DepositTier]]>).map(
                ([key, tier]) => {
                  const active = commercial.depositTier === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDepositTier(key)}
                      className={`w-full rounded-xl border p-3.5 text-left transition ${
                        active ? "border-studio-lime bg-studio-lime/10" : "border-studio-border bg-studio-bg/60 hover:border-studio-lime/40"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-studio-fg">{tier.label}</span>
                        <span className="font-mono text-xs font-semibold text-studio-lime">{(tier.platformBps / 100).toFixed(2)}% fee</span>
                      </div>
                      <p className="mt-1 text-xs text-studio-muted">{tier.note}</p>
                    </button>
                  );
                },
              )}
            </div>
          </div>
        </Panel>

        <Panel className="space-y-4">
          <SectionTitle title="₹1,00,000 online bookings calculator" detail="You keep ₹99,060 of every ₹1,00,000 booked online on the 0.35% tier." />
          <div className="space-y-2.5 rounded-xl border border-studio-border bg-studio-bg/60 p-4 font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-studio-muted">Gross online bookings</span>
              <span className="font-semibold text-studio-fg">{formatINR(sampleVolumePaise)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-studio-muted">Book My Game share ({(selectedTier.platformBps / 100).toFixed(2)}%)</span>
              <span className="text-studio-warning">− {formatINR(currentFeePaise)}</span>
            </div>
            <div>
              <div className="flex justify-between">
                <span className="text-studio-muted">Gateway fee (~0.59%)</span>
                <span className="text-studio-warning">− {formatINR(zohoFeePaise)}</span>
              </div>
              <p className="mt-0.5 text-[11px] text-studio-dim">Payout to your bank · Zoho UPI, at cost</p>
            </div>
            <div className="flex justify-between">
              <span className="text-studio-muted">Walk-in counter bookings</span>
              <span className="text-studio-success">₹0.00 fee (100% yours)</span>
            </div>
            <div className="flex justify-between border-t border-studio-border pt-2.5 text-sm font-semibold text-studio-lime">
              <span>Net paid ({commercial.payoutFrequency})</span>
              <span>{formatINR(netOnlinePaise)}</span>
            </div>
            {monthlySavingsPaise > 0 ? (
              <p className="pt-1 text-[11px] text-studio-success">
                Saves {formatINR(monthlySavingsPaise)} per ₹1,00,000 online vs the 0.59% open tier.
              </p>
            ) : null}
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-studio-border bg-studio-bg/60 p-3.5 text-xs text-studio-muted">
            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-studio-success" />
            <p className="leading-5">
              <strong className="text-studio-fg">100% Exit Guarantee:</strong> Refundable deposit ({formatINR(commercial.depositPaise)}) is returned 100% on exit.{" "}
              <Link href="/studio/finance#payouts" className="text-studio-lime underline">View live payout lines on My statement →</Link>
            </p>
          </div>
        </Panel>
      </div>
    </div>
  );
}

export function SettingsPage() {
  const setToast = useStudioStore((state) => state.setToast);
  const [venueName, setVenueName] = useState("Bandra Gaming Arena");
  const [gstin, setGstin] = useState("27AABCM1234F1Z5");
  const [sacCode, setSacCode] = useState("999692");

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Setup"
        title="Café settings"
        description="Manage venue display name, GST service code (SAC 9996) invoice settings and receipt defaults."
      />
      <Panel className="max-w-2xl space-y-4">
        <div className="flex items-center gap-2 text-xs text-studio-success">
          <ShieldCheck size={15} /> Verified Indian Gaming Café Settings
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="org-venue" className="text-xs text-studio-muted">Café name</Label>
          <Input id="org-venue" value={venueName} onChange={(e) => setVenueName(e.target.value)} className="h-11" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="org-gstin" className="text-xs text-studio-muted">Venue GSTIN</Label>
            <Input id="org-gstin" value={gstin} onChange={(e) => setGstin(e.target.value)} className="h-11 font-mono text-xs" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="org-sac" className="text-xs text-studio-muted">GST service code (SAC 9996)</Label>
            <Input id="org-sac" value={sacCode} onChange={(e) => setSacCode(e.target.value)} className="h-11 font-mono text-xs" />
          </div>
        </div>
        <Button onClick={() => setToast(`Saved settings for ${venueName}.`)} className="studio-primary-button min-h-11 px-5 text-xs sm:min-h-9">
          Save café settings
        </Button>
      </Panel>
    </div>
  );
}
