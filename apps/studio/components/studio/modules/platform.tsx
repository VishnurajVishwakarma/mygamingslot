"use client";

import { useState } from "react";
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
      title: "WhatsApp Pro & Owner Alerts",
      detail: "Booking confirmations, 2–5 PM fill blasts, idle alerts & big-discount owner pings.",
      unit: `${formatINR(addonPricesPaise.whatsappRate ?? 48)}/msg`,
      icon: MessageCircle,
    },
    {
      id: "dynamic-pricing",
      title: "Dynamic Demand & AI Pricing",
      detail: "Auto-adjust peak/off-peak PC & PS5 hourly slabs plus 1-tap AI recommendations.",
      unit: `${formatINR(addonPricesPaise["dynamic-pricing"] ?? 59900)}/mo`,
      icon: SlidersHorizontal,
    },
    {
      id: "tournaments",
      title: "Tournament Brackets & UPI Entry",
      detail: "5v5 / 1v1 brackets with Zoho UPI entry collection (prizes settled at venue).",
      unit: `${formatINR(addonPricesPaise.tournaments ?? 39900)}/mo`,
      icon: Trophy,
    },
    {
      id: "domain",
      title: "Custom Domain SSL Mapping",
      detail: "Point book.yourcafe.in to your free <slug>.mygamingslot.com tenant site.",
      unit: `${formatINR(addonPricesPaise.domain ?? 29900)}/mo`,
      icon: Globe,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Zero Monthly Lock-In · Open Platform"
        title="Pay only for what you turn on"
        description="Core floor POS, walk-ins (₹0 fee), station locking and free <slug>.mygamingslot.com listing stay free forever. Toggle optional growth add-ons below."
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
                  {enabled ? "Active on café" : "Paused · ₹0 billed"}
                </Badge>
                <span className="font-mono text-studio-muted">Cancel any month</span>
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
  const monthlySavingsPaise = standardFeePaise - currentFeePaise;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Commercial Model & Planned Admin Controls"
        title="Partner pricing, deposit tiers & Admin controls"
        description="The dedicated Admin Console is marked as Planned — this screen demonstrates how Book My Game configures payout frequency and refundable deposit tiers per café."
        actions={<Badge className="studio-badge studio-badge-cyan">Admin app: Planned · configured here for demo</Badge>}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Panel>
          <p className="text-xs text-studio-muted">Listing &amp; walk-in fee</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-studio-success">₹0 (0%)</p>
          <p className="mt-1 text-xs text-studio-muted">100% of walk-in revenue belongs to the café.</p>
        </Panel>
        <Panel>
          <p className="text-xs text-studio-muted">Online booking share</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-studio-lime">{(selectedTier.platformBps / 100).toFixed(2)}%</p>
          <p className="mt-1 text-xs text-studio-muted">Plus ~0.59% Zoho UPI at cost · ₹5 gamer convenience fee.</p>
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
            <SectionTitle title="Admin Console (Planned) · Per-café rules" detail="Switch payout schedule and refundable deposit tier live." />
            <Building2 size={16} className="text-studio-lime" />
          </div>

          <div className="space-y-2">
            <Label className="text-xs text-studio-muted">Zoho OneEscrow payout frequency (per café)</Label>
            <Select
              value={commercial.payoutFrequency}
              onValueChange={(value) => value && setPayoutFrequency(value as "weekly" | "monthly")}
            >
              <SelectTrigger aria-label="Payout frequency" className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="studio-popover">
                <SelectItem value="weekly">Weekly automated bank settlement (every Monday)</SelectItem>
                <SelectItem value="monthly">Monthly consolidated bank settlement</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs text-studio-muted">Deposit-linked per-booking fee tier (₹5,000–₹15,000 by size)</Label>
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
          <SectionTitle title="Live commercial calculator (on ₹1,00,000 online bookings)" detail="Shows exact money landed in café bank under selected Admin rules." />
          <div className="space-y-2.5 rounded-xl border border-studio-border bg-studio-bg/60 p-4 font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-studio-muted">Online bookings handled</span>
              <span className="font-semibold text-studio-fg">{formatINR(sampleVolumePaise)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-studio-muted">Book My Game fee ({(selectedTier.platformBps / 100).toFixed(2)}%)</span>
              <span className="text-studio-warning">− {formatINR(currentFeePaise)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-studio-muted">Zoho UPI pass-through (~0.59%)</span>
              <span className="text-studio-warning">− {formatINR(zohoFeePaise)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-studio-muted">Walk-in bookings (e.g. ₹2,50,000 counter)</span>
              <span className="text-studio-success">₹0.00 fee (100% yours)</span>
            </div>
            <div className="flex justify-between border-t border-studio-border pt-2.5 text-sm font-semibold text-studio-lime">
              <span>Net online payout ({commercial.payoutFrequency})</span>
              <span>{formatINR(sampleVolumePaise - currentFeePaise - zohoFeePaise)}</span>
            </div>
            {monthlySavingsPaise > 0 ? (
              <p className="pt-1 text-[11px] text-studio-success">
                Saving {formatINR(monthlySavingsPaise)} every ₹1L online via refundable deposit tier!
              </p>
            ) : null}
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-studio-border bg-studio-bg/60 p-3.5 text-xs text-studio-muted">
            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-studio-success" />
            <p className="leading-5">
              <strong className="text-studio-fg">100% Exit Guarantee:</strong> If your café ever leaves mygamingslot, the{" "}
              {formatINR(commercial.depositPaise)} deposit refunds in full after clearing pending chargebacks.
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
        eyebrow="Venue Profile & GST Receipt Config"
        title="Organization settings"
        description="Configure venue branding, GST invoicing fields and Zoho Payments beneficiary metadata."
      />
      <Panel className="max-w-2xl space-y-4">
        <div className="flex items-center gap-2 text-xs text-studio-success">
          <ShieldCheck size={15} /> Verified Indian Gaming Venue Demo Configuration
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="org-venue" className="text-xs text-studio-muted">Café legal / display name</Label>
          <Input id="org-venue" value={venueName} onChange={(e) => setVenueName(e.target.value)} className="h-11" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="org-gstin" className="text-xs text-studio-muted">Venue GSTIN</Label>
            <Input id="org-gstin" value={gstin} onChange={(e) => setGstin(e.target.value)} className="h-11 font-mono text-xs" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="org-sac" className="text-xs text-studio-muted">SAC code</Label>
            <Input id="org-sac" value={sacCode} onChange={(e) => setSacCode(e.target.value)} className="h-11 font-mono text-xs" />
          </div>
        </div>
        <Button onClick={() => setToast(`Saved receipt settings for ${venueName}.`)} className="studio-primary-button min-h-11 px-5 text-xs sm:min-h-9">
          Save workspace settings
        </Button>
      </Panel>
    </div>
  );
}
