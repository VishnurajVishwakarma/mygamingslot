"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2, MessageCircle, PartyPopper, Phone, ShieldAlert, Sparkles, Trophy } from "lucide-react";
import { Badge } from "@nexus/ui/components/ui/badge";
import { Button } from "@nexus/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@nexus/ui/components/ui/dialog";
import { Input } from "@nexus/ui/components/ui/input";
import { Label } from "@nexus/ui/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@nexus/ui/components/ui/select";
import { Switch } from "@nexus/ui/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@nexus/ui/components/ui/tabs";
import { CurrencyText, PageHeader, Panel, SectionTitle } from "@/components/studio/studio-ui";
import { formatINR, type Station } from "@/lib/studio-data";
import { GOOGLE_REVIEW_LINK } from "@/lib/studio-demo-data";
import { useStudioStore } from "@/lib/studio-store";

export function PricingPage() {
  const rules = useStudioStore((state) => state.pricingRules);
  const suggestions = useStudioStore((state) => state.aiSuggestions);
  const updateRule = useStudioStore((state) => state.updatePricingRule);
  const resolveSuggestion = useStudioStore((state) => state.resolveAiSuggestion);
  const setToast = useStudioStore((state) => state.setToast);

  const [activeType, setActiveType] = useState<Station["type"]>("PC");
  const [overrideTarget, setOverrideTarget] = useState<string | null>(null);
  const [overrideRupees, setOverrideRupees] = useState("120");

  const activeRule = rules.find((rule) => rule.stationType === activeType) ?? rules[0];
  const pendingCount = suggestions.filter((item) => item.status === "pending").length;

  function applyAllPending() {
    suggestions
      .filter((item) => item.status === "pending")
      .forEach((item) => resolveSuggestion(item.id, "accepted"));
    setToast("Applied all pending AI pricing recommendations.");
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Grow · Empty-hour fill story"
        title="Pricing"
        description="Set station & time-slot pricing (peak/off-peak, happy hours, weekend, student & morning rates, per-controller PS5 rules) and accept or override AI suggestions."
        actions={
          <Button
            onClick={applyAllPending}
            disabled={pendingCount === 0}
            className="studio-primary-button min-h-11 gap-2 px-4 text-xs sm:min-h-9"
          >
            <Sparkles size={14} />
            {pendingCount > 0 ? `Accept ${pendingCount} AI suggestions` : "All AI suggestions synced"}
          </Button>
        }
      />

      <Panel>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <SectionTitle
            title="AI demand pricing suggestions"
            detail="Part of Grow empty-hour fill: drop slow 2–5 PM rates or lift peak weekend rates in 1 tap."
          />
          <Link href="/studio/whatsapp" className="text-xs text-studio-lime hover:underline">Next: WhatsApp alerts →</Link>
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          {suggestions.map((suggestion) => (
            <div
              key={suggestion.id}
              className="flex flex-col justify-between rounded-xl border border-studio-border bg-studio-bg/60 p-4"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge className="studio-badge studio-badge-violet">{suggestion.stationType}</Badge>
                  <Badge
                    className={
                      suggestion.status === "accepted"
                        ? "studio-badge studio-badge-lime"
                        : suggestion.status === "overridden"
                          ? "studio-badge studio-badge-cyan"
                          : "studio-badge studio-badge-warning"
                    }
                  >
                    {suggestion.status === "pending"
                      ? "Needs decision"
                      : suggestion.status === "accepted"
                        ? "Accepted"
                        : "Owner override"}
                  </Badge>
                </div>
                <p className="mt-2.5 text-sm font-semibold text-studio-fg">{suggestion.windowLabel}</p>
                <p className="mt-1 text-xs leading-5 text-studio-muted">{suggestion.reason}</p>
              </div>
              <div className="mt-4 space-y-3 border-t border-studio-border/80 pt-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-studio-muted">Hourly change</span>
                  <span className="font-mono tabular-nums text-studio-fg">
                    {formatINR(suggestion.currentRatePaise)} →{" "}
                    <strong className="text-studio-lime">
                      {formatINR(suggestion.overrideRatePaise ?? suggestion.suggestedRatePaise)}
                    </strong>
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-studio-muted">Est. monthly upside</span>
                  <CurrencyText amountPaise={suggestion.projectedExtraRevenuePaise} className="font-semibold text-studio-success" />
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => resolveSuggestion(suggestion.id, "accepted")}
                    className="studio-secondary-button min-h-11 flex-1 gap-1.5 text-xs sm:min-h-9"
                  >
                    <Check size={13} /> Accept AI rate
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setOverrideTarget(suggestion.id);
                      setOverrideRupees(String(Math.round((suggestion.overrideRatePaise ?? suggestion.suggestedRatePaise) / 100)));
                    }}
                    className="studio-secondary-button min-h-11 text-xs sm:min-h-9"
                  >
                    Override
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel>
        <Tabs value={activeType} onValueChange={(value) => setActiveType(value as Station["type"])}>
          <div className="mb-4 flex flex-col gap-3 border-b border-studio-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <SectionTitle
              title="Rules per station type"
              detail="Switch between PC, PS5 lounge & VR booths to tune rates, billing steps and student discounts."
            />
            <TabsList className="studio-tabs">
              <TabsTrigger value="PC">PC Rigs</TabsTrigger>
              <TabsTrigger value="PS5">PS5 Lounges</TabsTrigger>
              <TabsTrigger value="VR">VR Booths</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value={activeType} className="mt-0 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-studio-border bg-studio-bg/60 p-4">
              <div>
                <p className="text-sm font-semibold text-studio-fg">Peak &amp; off-peak auto-adjust</p>
                <p className="mt-0.5 text-xs text-studio-muted">
                  Automatically switch between {formatINR(activeRule.offPeakRatePaise)}/hr off-peak and{" "}
                  {formatINR(activeRule.peakRatePaise)}/hr during 6–10 PM peak demand.
                </p>
              </div>
              <Switch
                aria-label={`Auto-adjust peak and off-peak pricing for ${activeType}`}
                checked={activeRule.autoAdjustPeak}
                onCheckedChange={(checked) => updateRule(activeType, { autoAdjustPeak: checked })}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(
                [
                  ["Standard base (₹/hr)", "baseRatePaise"],
                  ["Off-peak / Happy hour (₹/hr)", "offPeakRatePaise"],
                  ["Peak evening (₹/hr)", "peakRatePaise"],
                  ["Weekend rate (₹/hr)", "weekendRatePaise"],
                ] as const
              ).map(([label, field]) => (
                <div key={field} className="space-y-2 rounded-xl border border-studio-border bg-studio-bg/50 p-3.5">
                  <Label htmlFor={`rate-${field}`} className="text-xs text-studio-muted">
                    {label}
                  </Label>
                  <Input
                    id={`rate-${field}`}
                    type="number"
                    min={40}
                    step={10}
                    value={Math.round(activeRule[field] / 100)}
                    onChange={(event) => {
                      const val = Number(event.target.value);
                      if (Number.isFinite(val) && val >= 0) {
                        updateRule(activeType, { [field]: Math.round(val) * 100 });
                      }
                    }}
                    className="h-11 border-studio-border bg-studio-surface font-mono text-sm"
                  />
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2 rounded-xl border border-studio-border bg-studio-bg/50 p-3.5">
                <Label htmlFor="pkg-3hr" className="text-xs text-studio-muted">3-hour package (₹)</Label>
                <Input
                  id="pkg-3hr"
                  type="number"
                  min={100}
                  step={10}
                  value={Math.round(activeRule.packageThreeHourPaise / 100)}
                  onChange={(event) =>
                    updateRule(activeType, { packageThreeHourPaise: Math.max(0, Math.round(Number(event.target.value) || 0)) * 100 })
                  }
                  className="h-11 border-studio-border bg-studio-surface font-mono text-sm"
                />
              </div>

              <div className="space-y-2 rounded-xl border border-studio-border bg-studio-bg/50 p-3.5">
                <Label htmlFor="extra-ctrl" className="text-xs text-studio-muted">Per-controller PS5 add-on (₹/hr)</Label>
                <Input
                  id="extra-ctrl"
                  type="number"
                  min={0}
                  step={10}
                  value={Math.round(activeRule.perExtraControllerPaise / 100)}
                  onChange={(event) =>
                    updateRule(activeType, {
                      perExtraControllerPaise: Math.max(0, Math.round(Number(event.target.value) || 0)) * 100,
                    })
                  }
                  className="h-11 border-studio-border bg-studio-surface font-mono text-sm"
                />
              </div>

              <div className="space-y-2 rounded-xl border border-studio-border bg-studio-bg/50 p-3.5">
                <Label htmlFor="student-disc" className="text-xs text-studio-muted">Student / morning discount (%)</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    id="student-disc"
                    aria-label="Student discount percentage"
                    type="number"
                    min={0}
                    max={50}
                    value={activeRule.studentDiscountPct}
                    onChange={(event) =>
                      updateRule(activeType, { studentDiscountPct: Math.min(50, Math.max(0, Number(event.target.value) || 0)) })
                    }
                    className="h-11 border-studio-border bg-studio-surface font-mono text-sm"
                  />
                  <Input
                    aria-label="Morning discount percentage"
                    type="number"
                    min={0}
                    max={50}
                    value={activeRule.morningDiscountPct}
                    onChange={(event) =>
                      updateRule(activeType, { morningDiscountPct: Math.min(50, Math.max(0, Number(event.target.value) || 0)) })
                    }
                    className="h-11 border-studio-border bg-studio-surface font-mono text-sm"
                  />
                </div>
                <p className="text-[11px] text-studio-muted">Student % · Morning %</p>
              </div>

              <div className="space-y-2 rounded-xl border border-studio-border bg-studio-bg/50 p-3.5">
                <Label className="text-xs text-studio-muted">Min session &amp; billing step</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Select
                    value={String(activeRule.minimumSessionMinutes)}
                    onValueChange={(value) =>
                      updateRule(activeType, { minimumSessionMinutes: Number(value) === 60 ? 60 : 30 })
                    }
                  >
                    <SelectTrigger aria-label="Minimum session" className="h-11 border-studio-border bg-studio-surface font-mono text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="studio-popover">
                      <SelectItem value="30">Min 30m</SelectItem>
                      <SelectItem value="60">Min 60m</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select
                    value={String(activeRule.billingStepMinutes)}
                    onValueChange={(value) => updateRule(activeType, { billingStepMinutes: Number(value) === 30 ? 30 : 15 })}
                  >
                    <SelectTrigger aria-label="Billing step" className="h-11 border-studio-border bg-studio-surface font-mono text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="studio-popover">
                      <SelectItem value="15">Step 15m</SelectItem>
                      <SelectItem value="30">Step 30m</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <p className="text-[11px] text-studio-muted">
                  Happy hours: <span className="font-mono text-studio-fg">{activeRule.happyHoursLabel}</span> · Rounding:{" "}
                  <span className="font-mono">{activeRule.roundingMode}</span>
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </Panel>

      <Dialog open={overrideTarget !== null} onOpenChange={(open) => !open && setOverrideTarget(null)}>
        <DialogContent className="studio-dialog sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Override AI rate suggestion</DialogTitle>
            <DialogDescription>Set the exact hourly rate you want to lock onto the station type.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="override-rate">Hourly rate (₹)</Label>
            <Input
              id="override-rate"
              type="number"
              min={50}
              step={10}
              value={overrideRupees}
              onChange={(event) => setOverrideRupees(event.target.value)}
              className="h-11 font-mono"
            />
          </div>
          <DialogFooter className="studio-dialog-footer gap-2">
            <Button variant="outline" onClick={() => setOverrideTarget(null)} className="studio-secondary-button min-h-11 sm:min-h-9">Cancel</Button>
            <Button
              onClick={() => {
                if (overrideTarget) {
                  resolveSuggestion(overrideTarget, "overridden", Math.max(50, Math.round(Number(overrideRupees) || 120)) * 100);
                  setOverrideTarget(null);
                }
              }}
              className="studio-primary-button min-h-11 sm:min-h-9"
            >
              Save custom rate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function WhatsappPage() {
  const workflows = useStudioStore((state) => state.whatsappWorkflows);
  const consentLedger = useStudioStore((state) => state.consentLedger);
  const ownerAlerts = useStudioStore((state) => state.ownerAlerts);
  const idleHours = useStudioStore((state) => state.idleHours);
  const whatsappNumber = useStudioStore((state) => state.whatsappNumber);
  const whatsappConnected = useStudioStore((state) => state.whatsappConnected);
  const setWhatsappNumber = useStudioStore((state) => state.setWhatsappNumber);
  const toggleWhatsappConnected = useStudioStore((state) => state.toggleWhatsappConnected);
  const toggleWorkflow = useStudioStore((state) => state.toggleWhatsappWorkflow);
  const toggleConsent = useStudioStore((state) => state.toggleConsentEntry);
  const toggleOwnerAlert = useStudioStore((state) => state.toggleOwnerAlert);
  const simulateOwnerAlert = useStudioStore((state) => state.simulateOwnerAlert);
  const sendIdleOffer = useStudioStore((state) => state.sendIdleHourOffer);

  const optedInCount = consentLedger.filter((entry) => entry.optedIn).length;
  const armedAlertsCount = ownerAlerts.filter((a) => a.enabled).length;
  const enabledWorkflowsCount = workflows.filter((w) => w.enabled).length;
  // Exact 4 of 5 * ₹0.48 = ₹1.92 off-peak blast cost preview
  const offPeakBlastPaise = optedInCount * 48;
  const primaryIdle = idleHours[0];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Grow · Guided 6-step setup path"
        title="WhatsApp alerts"
        description="Configure your café's WhatsApp setup in six sequential steps — finish any uncompleted step or trigger an off-peak blast right away."
        actions={
          <Badge className="studio-badge studio-badge-lime font-mono">
            {armedAlertsCount} owner alerts armed · {optedInCount} of {consentLedger.length} consent
          </Badge>
        }
      />

      {/* Step 1: Connect the number */}
      <Panel>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-studio-border pb-3">
          <div>
            <Badge className="studio-badge studio-badge-lime font-mono">Step 1 of 6</Badge>
            <h2 className="mt-2 font-heading text-base font-semibold text-studio-fg">Connect your café WhatsApp number</h2>
            <p className="mt-0.5 text-xs text-studio-muted">Per-café WhatsApp sender configured separately for this Bandra Arena tenant.</p>
          </div>
          <Badge className={whatsappConnected ? "studio-badge studio-badge-lime" : "studio-badge studio-badge-warning"}>
            {whatsappConnected ? "Connected" : "Needs number"}
          </Badge>
        </div>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="min-w-[220px] flex-1 space-y-1.5">
            <Label htmlFor="wa-phone" className="text-xs text-studio-muted">Verified WhatsApp Business number</Label>
            <div className="relative">
              <Phone size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-studio-muted" />
              <Input
                id="wa-phone"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                className="h-11 pl-9 font-mono text-xs"
              />
            </div>
          </div>
          <Button
            type="button"
            variant={whatsappConnected ? "outline" : "default"}
            onClick={toggleWhatsappConnected}
            className={whatsappConnected ? "studio-secondary-button min-h-11 text-xs" : "studio-primary-button min-h-11 text-xs"}
          >
            {whatsappConnected ? "Pause number" : "Connect number"}
          </Button>
        </div>
      </Panel>

      {/* Step 2: Confirm the consent ledger */}
      <Panel>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-studio-border pb-3">
          <div>
            <Badge className="studio-badge studio-badge-lime font-mono">Step 2 of 6</Badge>
            <h2 className="mt-2 font-heading text-base font-semibold text-studio-fg">Confirm the consent ledger</h2>
            <p className="mt-0.5 text-xs text-studio-muted">Only opted-in regulars receive off-peak or win-back offers. Send cost updates live in Step 5.</p>
          </div>
          <Badge className="studio-badge studio-badge-cyan font-mono">{optedInCount} of {consentLedger.length} opted in</Badge>
        </div>
        <div className="mt-3 space-y-2">
          {consentLedger.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-studio-border bg-studio-bg/50 px-3.5 py-2.5"
            >
              <div>
                <p className="text-sm font-semibold text-studio-fg">{entry.customer}</p>
                <p className="font-mono text-xs text-studio-muted">{entry.phone} · Captured via {entry.source}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge className={entry.optedIn ? "studio-badge studio-badge-lime" : "studio-badge studio-badge-warning"}>
                  {entry.optedIn ? "Opted in" : "Opted out"}
                </Badge>
                <Switch
                  aria-label={`Consent toggle for ${entry.customer}`}
                  checked={entry.optedIn}
                  onCheckedChange={() => toggleConsent(entry.id)}
                />
              </div>
            </div>
          ))}
        </div>
      </Panel>

      {/* Step 3: Arm owner alerts */}
      <Panel>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-studio-border pb-3">
          <div>
            <Badge className="studio-badge studio-badge-lime font-mono">Step 3 of 6</Badge>
            <h2 className="mt-2 font-heading text-base font-semibold text-studio-fg">Arm owner alerts (when you are off the floor)</h2>
            <p className="mt-0.5 text-xs text-studio-muted">Instant WhatsApp ping on idle peak stations, big discounts, drawer mismatches or no-shows.</p>
          </div>
          <Badge className="studio-badge studio-badge-lime font-mono">{armedAlertsCount} armed</Badge>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {ownerAlerts.map((alert) => (
            <div key={alert.id} className="flex flex-col justify-between gap-3 rounded-xl border border-studio-border bg-studio-bg/60 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-studio-fg">{alert.title}</p>
                  <p className="mt-1 text-xs text-studio-muted">{alert.threshold}</p>
                  <p className="mt-1.5 font-mono text-[11px] text-studio-cyan">Last fired: {alert.lastTriggered}</p>
                </div>
                <Switch
                  aria-label={`Toggle ${alert.title}`}
                  checked={alert.enabled}
                  onCheckedChange={() => toggleOwnerAlert(alert.id)}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => simulateOwnerAlert(alert.id)}
                className="studio-secondary-button min-h-11 w-full justify-center gap-1.5 text-xs sm:min-h-9"
              >
                <ShieldAlert size={13} /> Send test WhatsApp alert
              </Button>
            </div>
          ))}
        </div>
      </Panel>

      {/* Step 4: Set guest automations */}
      <Panel>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-studio-border pb-3">
          <div>
            <Badge className="studio-badge studio-badge-lime font-mono">Step 4 of 6</Badge>
            <h2 className="mt-2 font-heading text-base font-semibold text-studio-fg">Set guest automations &amp; equal review link</h2>
            <p className="mt-0.5 text-xs text-studio-muted">Confirmations, reminders, no-show recovery, win-back &amp; off-peak offers, plus honest Google review request.</p>
          </div>
          <Badge className="studio-badge studio-badge-violet font-mono">{enabledWorkflowsCount}/{workflows.length} active</Badge>
        </div>
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          {workflows.map((wf) => (
            <div key={wf.id} className="rounded-xl border border-studio-border bg-studio-bg/60 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-studio-fg">{wf.title}</p>
                    <Badge className="studio-badge studio-badge-cyan font-mono">{formatINR(wf.unitCostPaise)}/msg</Badge>
                  </div>
                  <p className="mt-1 text-xs text-studio-muted">{wf.description}</p>
                </div>
                <Switch
                  aria-label={`Toggle ${wf.title}`}
                  checked={wf.enabled}
                  onCheckedChange={(checked) => toggleWorkflow(wf.id, checked)}
                />
              </div>
              <p className="mt-3 rounded-lg border border-studio-border/80 bg-studio-surface p-2.5 font-mono text-xs leading-5 text-studio-fg">
                {wf.templatePreview}
              </p>
              {wf.category === "review" ? (
                <p className="mt-2 text-xs text-studio-success">
                  Same link for every player ({GOOGLE_REVIEW_LINK}) — zero score hiding and zero rewards for reviews.
                </p>
              ) : (
                <p className="mt-2 font-mono text-[11px] text-studio-muted">Sent this month: {wf.sentCount} messages</p>
              )}
            </div>
          ))}
        </div>
      </Panel>

      {/* Step 5 & Step 6 */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <Badge className="studio-badge studio-badge-lime font-mono">Step 5 of 6</Badge>
          <h2 className="mt-2 font-heading text-base font-semibold text-studio-fg">Show send-cost preview</h2>
          <p className="mt-1 text-xs text-studio-muted">Transparent WhatsApp Business messaging cost before any off-peak offer goes out.</p>
          <div className="mt-4 space-y-2 rounded-xl border border-studio-border bg-studio-bg/60 p-4 font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-studio-muted">Opted-in regulars in Step 2</span>
              <span className="text-studio-fg">{optedInCount} guests</span>
            </div>
            <div className="flex justify-between">
              <span className="text-studio-muted">Marketing template rate (India)</span>
              <span className="text-studio-fg">₹0.48 / message</span>
            </div>
            <div className="flex justify-between border-t border-studio-border pt-2 text-sm font-semibold text-studio-lime">
              <span>Estimated off-peak blast total</span>
              <span>{formatINR(offPeakBlastPaise)}</span>
            </div>
          </div>
        </Panel>

        <Panel className="flex flex-col justify-between">
          <div>
            <Badge className="studio-badge studio-badge-lime font-mono">Step 6 of 6</Badge>
            <h2 className="mt-2 font-heading text-base font-semibold text-studio-fg">Send your first off-peak blast</h2>
            <p className="mt-1 text-xs text-studio-muted">
              Fill empty 2–5 PM PC rigs today ({primaryIdle?.windowLabel ?? "Tue–Thu · 2–5 PM"}) at {formatINR(offPeakBlastPaise)} total send cost.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-studio-border pt-4">
            <Button
              type="button"
              onClick={() => primaryIdle && sendIdleOffer(primaryIdle.id)}
              className="studio-primary-button min-h-11 flex-1 gap-2 text-xs"
            >
              {primaryIdle?.offered ? <CheckCircle2 size={14} /> : <MessageCircle size={14} />}
              {primaryIdle?.offered ? "First off-peak blast sent" : `Send off-peak blast (${formatINR(offPeakBlastPaise)})`}
            </Button>
            <Button nativeButton={false} render={<Link href="/studio/analytics" />} variant="outline" className="studio-secondary-button min-h-11 text-xs">
              Track ROI →
            </Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}

export function PackagesPage() {
  const packages = useStudioStore((state) => state.partyPackages);
  const enquiries = useStudioStore((state) => state.partyEnquiries);
  const addEnquiry = useStudioStore((state) => state.addPartyEnquiry);
  const updateEnquiryStatus = useStudioStore((state) => state.updatePartyEnquiryStatus);
  const tournaments = useStudioStore((state) => state.tournaments);
  const advanceMatch = useStudioStore((state) => state.advanceTournamentMatch);
  const referrerCoins = useStudioStore((state) => state.referralBonusReferrerCoins);
  const friendCoins = useStudioStore((state) => state.referralBonusFriendCoins);
  const updateReferralCoins = useStudioStore((state) => state.updateReferralCoins);

  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("+91 ");
  const [packageName, setPackageName] = useState(packages[0]?.name ?? "Birthday Squad Lockout");
  const [eventDate, setEventDate] = useState("");
  const [guests, setGuests] = useState("10");

  function submitEnquiry() {
    if (!contactName.trim()) return;
    const matchedPkg = packages.find((pkg) => pkg.name === packageName) ?? packages[0];
    const depositPaise = matchedPkg ? Math.round((matchedPkg.pricePaise * matchedPkg.depositPct) / 100) : 150000;
    addEnquiry({
      contactName: contactName.trim(),
      phone: phone.trim() || "+91 98200 00000",
      packageName,
      eventDate: eventDate || "Next weekend",
      guests: Math.max(4, Math.round(Number(guests) || 10)),
      depositPaise,
    });
    setContactName("");
    setEnquiryOpen(false);
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Bookings & events"
        title="Parties & tournaments"
        description="Birthday & corporate packages with advance deposits, coin referrals for off-peak hours, and tournament brackets via Zoho UPI (prizes paid outside the platform)."
        actions={
          <Button onClick={() => setEnquiryOpen(true)} className="studio-primary-button min-h-11 gap-2 px-4 text-xs sm:min-h-9">
            <PartyPopper size={14} /> Log party enquiry
          </Button>
        }
      />

      <div className="grid gap-3 lg:grid-cols-3">
        {packages.map((pkg) => (
          <Panel key={pkg.id} className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge className="studio-badge studio-badge-violet">{pkg.category}</Badge>
                <span className="font-mono text-xs text-studio-muted">{pkg.playersIncluded} players · {pkg.durationHours}h</span>
              </div>
              <h2 className="mt-2.5 font-heading text-base font-semibold text-studio-fg">{pkg.name}</h2>
              <p className="mt-1 text-xs leading-5 text-studio-muted">{pkg.includes}</p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-studio-border pt-3">
              <div>
                <CurrencyText amountPaise={pkg.pricePaise} className="text-base font-semibold text-studio-fg" />
                <p className="font-mono text-[11px] text-studio-muted">{pkg.depositPct}% advance deposit</p>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setPackageName(pkg.name);
                  setEnquiryOpen(true);
                }}
                className="studio-secondary-button min-h-11 text-xs sm:min-h-9"
              >
                Create quote
              </Button>
            </div>
          </Panel>
        ))}
      </div>

      <Panel>
        <SectionTitle title="Party & corporate enquiries" detail="Update enquiry state as advance deposit lands via online booking." />
        <div className="mt-3 space-y-2">
          {enquiries.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-studio-border bg-studio-bg/50 px-3.5 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-studio-fg">
                  {item.contactName} · <span className="text-studio-muted">{item.packageName}</span>
                </p>
                <p className="font-mono text-xs text-studio-muted">
                  {item.eventDate} · {item.guests} guests · {item.phone} · Deposit {formatINR(item.depositPaise)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  className={
                    item.status === "deposit-paid"
                      ? "studio-badge studio-badge-lime"
                      : item.status === "quoted"
                        ? "studio-badge studio-badge-cyan"
                        : "studio-badge studio-badge-warning"
                  }
                >
                  {item.status}
                </Badge>
                {item.status !== "deposit-paid" ? (
                  <Button
                    variant="outline"
                    onClick={() => updateEnquiryStatus(item.id, "deposit-paid")}
                    className="studio-secondary-button min-h-11 text-xs sm:min-h-9"
                  >
                    Mark deposit paid
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel>
          <div className="flex items-center justify-between gap-2">
            <SectionTitle title="Referral rewards in coins" detail="Non-withdrawable off-peak coins. Zero gift cards." />
            <Link href="/studio/customers" className="text-xs text-studio-lime hover:underline">Players &amp; coins →</Link>
          </div>
          <div className="mt-3 space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="ref-referrer" className="text-xs text-studio-muted">Referrer bonus coins</Label>
              <Input
                id="ref-referrer"
                type="number"
                value={referrerCoins}
                onChange={(event) => updateReferralCoins(Math.max(0, Number(event.target.value) || 0), friendCoins)}
                className="h-11 font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ref-friend" className="text-xs text-studio-muted">Friend first-visit coins</Label>
              <Input
                id="ref-friend"
                type="number"
                value={friendCoins}
                onChange={(event) => updateReferralCoins(referrerCoins, Math.max(0, Number(event.target.value) || 0))}
                className="h-11 font-mono"
              />
            </div>
            <p className="rounded-lg border border-studio-border bg-studio-bg/60 p-3 text-xs leading-5 text-studio-muted">
              1 coin = ₹1 off-peak seat credit (Mon–Thu 12–5 PM). Non-withdrawable. Also editable on Players &amp; coins.
            </p>
          </div>
        </Panel>

        <Panel className="lg:col-span-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <SectionTitle
              title="Tournament brackets & UPI entries"
              detail="Entry fees collected on mygamingslot.com via Zoho UPI. Prizes settled directly at café."
            />
            <Badge className="studio-badge studio-badge-cyan gap-1"><Trophy size={12} /> Bracket</Badge>
          </div>
          <div className="space-y-4">
            {tournaments.map((trn) => (
              <div key={trn.id} className="rounded-xl border border-studio-border bg-studio-bg/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-studio-fg">{trn.title}</p>
                    <p className="font-mono text-xs text-studio-muted">
                      {trn.game} · Entry {formatINR(trn.entryFeePaise)} · {trn.registeredCount}/{trn.maxTeams} registered
                    </p>
                  </div>
                  <Badge className={trn.status === "live" ? "studio-badge studio-badge-lime" : "studio-badge studio-badge-violet"}>
                    {trn.status}
                  </Badge>
                </div>
                <p className="mt-2 text-xs text-studio-warning">{trn.payoutNote}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {trn.matches.map((match) => (
                    <div key={match.id} className="rounded-lg border border-studio-border bg-studio-surface p-3">
                      <p className="font-mono text-[11px] uppercase text-studio-muted">{match.round}</p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => advanceMatch(trn.id, match.id, match.playerA)}
                          className={
                            match.winner === match.playerA
                              ? "min-h-11 border-studio-lime bg-studio-lime/15 text-xs text-studio-lime sm:min-h-9"
                              : "studio-secondary-button min-h-11 text-xs sm:min-h-9"
                          }
                        >
                          {match.playerA}
                        </Button>
                        <span className="font-mono text-[11px] text-studio-muted">vs</span>
                        <Button
                          type="button"
                          variant="outline"
                          disabled={match.playerB === "TBD"}
                          onClick={() => advanceMatch(trn.id, match.id, match.playerB)}
                          className={
                            match.winner === match.playerB
                              ? "min-h-11 border-studio-lime bg-studio-lime/15 text-xs text-studio-lime sm:min-h-9"
                              : "studio-secondary-button min-h-11 text-xs sm:min-h-9"
                          }
                        >
                          {match.playerB}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Dialog open={enquiryOpen} onOpenChange={setEnquiryOpen}>
        <DialogContent className="studio-dialog sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">New party or corporate enquiry</DialogTitle>
            <DialogDescription>Logs a tracked group enquiry with advance deposit calculation.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5"><Label htmlFor="enq-name">Organiser / Company</Label><Input id="enq-name" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="e.g. Rohan / Razorpay team" className="h-11" /></div>
            <div className="space-y-1.5"><Label htmlFor="enq-phone">WhatsApp phone</Label><Input id="enq-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-11 font-mono" /></div>
            <div className="space-y-1.5">
              <Label>Package</Label>
              <Select value={packageName} onValueChange={(value) => value && setPackageName(value)}>
                <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                <SelectContent className="studio-popover">
                  {packages.map((pkg) => <SelectItem key={pkg.id} value={pkg.name}>{pkg.name} ({formatINR(pkg.pricePaise)})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label htmlFor="enq-date">Event date</Label><Input id="enq-date" type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="h-11 font-mono" /></div>
              <div className="space-y-1.5"><Label htmlFor="enq-guests">Guests</Label><Input id="enq-guests" type="number" min={4} value={guests} onChange={(e) => setGuests(e.target.value)} className="h-11 font-mono" /></div>
            </div>
          </div>
          <DialogFooter className="studio-dialog-footer gap-2">
            <Button variant="outline" onClick={() => setEnquiryOpen(false)} className="studio-secondary-button min-h-11 sm:min-h-9">Cancel</Button>
            <Button onClick={submitEnquiry} className="studio-primary-button min-h-11 sm:min-h-9">Save enquiry</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
