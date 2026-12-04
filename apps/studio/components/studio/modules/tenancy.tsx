"use client";

import { useState } from "react";
import { CheckCircle2, Copy, Globe, KeyRound, RefreshCw } from "lucide-react";
import { Badge } from "@nexus/ui/components/ui/badge";
import { Button } from "@nexus/ui/components/ui/button";
import { Input } from "@nexus/ui/components/ui/input";
import { Label } from "@nexus/ui/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@nexus/ui/components/ui/select";
import { Switch } from "@nexus/ui/components/ui/switch";
import { PageHeader, Panel, SectionTitle } from "@/components/studio/studio-ui";
import type { TenantWebsiteTemplate } from "@/lib/studio-demo-data";
import { useStudioStore } from "@/lib/studio-store";

export function TenancyPage() {
  const tenants = useStudioStore((state) => state.tenants);
  const updateTenant = useStudioStore((state) => state.updateTenantConfig);
  const rotateKey = useStudioStore((state) => state.rotateTenantApiKey);
  const setToast = useStudioStore((state) => state.setToast);

  const [selectedOutletId, setSelectedOutletId] = useState(tenants[0]?.outletId ?? "bandra");
  const activeTenant = tenants.find((tenant) => tenant.outletId === selectedOutletId) ?? tenants[0];

  if (!activeTenant) return null;

  const embedSnippet = `<script src="https://cdn.mygamingslot.com/embed.js" data-venue="${activeTenant.slug}" data-checkout="zoho-upi"></script>`;

  function copyValue(label: string, text: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setToast(`${label} copied for ${activeTenant.slug}.`);
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Multi-Tenant White-Label & API"
        title="Free subdomains, website templates & API"
        description="Every listed Indian gaming café receives a free <slug>.mygamingslot.com booking site, optional custom domain mapping, tenant API keys, and Zoho UPI routing through Book My Game."
        actions={
          <Button
            onClick={() => updateTenant(activeTenant.outletId, { dnsVerified: true })}
            className="studio-primary-button min-h-11 gap-2 px-4 text-xs sm:min-h-9"
          >
            <Globe size={14} /> Verify &amp; publish site
          </Button>
        }
      />

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SectionTitle title="Select café tenant" detail="Switch tenants to configure isolated subdomains, templates, WhatsApp and API keys." />
          <Select value={activeTenant.outletId} onValueChange={(value) => value && setSelectedOutletId(value)}>
            <SelectTrigger aria-label="Select tenant café" className="h-11 w-full sm:w-72">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="studio-popover">
              {tenants.map((tenant) => (
                <SelectItem key={tenant.outletId} value={tenant.outletId}>
                  {tenant.subdomain}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="space-y-4">
          <SectionTitle title="Website template & custom domain" detail="Zero setup cost. Bookings and Zoho UPI settlements route cleanly via Book My Game." />

          <div className="space-y-1.5">
            <Label htmlFor="tenant-subdomain" className="text-xs text-studio-muted">
              Free Book My Game subdomain
            </Label>
            <div className="flex gap-2">
              <Input
                id="tenant-subdomain"
                readOnly
                value={activeTenant.subdomain}
                className="h-11 font-mono text-xs text-studio-lime"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => copyValue("Subdomain URL", `https://${activeTenant.subdomain}`)}
                className="studio-secondary-button min-h-11 shrink-0 gap-1.5 text-xs"
              >
                <Copy size={13} /> Copy
              </Button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="tenant-custom-domain" className="text-xs text-studio-muted">
                Custom domain (optional)
              </Label>
              <Badge className={activeTenant.dnsVerified ? "studio-badge studio-badge-lime" : "studio-badge studio-badge-warning"}>
                {activeTenant.dnsVerified ? "SSL + CNAME live" : "DNS verification pending"}
              </Badge>
            </div>
            <Input
              id="tenant-custom-domain"
              value={activeTenant.customDomain}
              onChange={(event) => updateTenant(activeTenant.outletId, { customDomain: event.target.value, dnsVerified: false })}
              className="h-11 font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-studio-muted">Editable template theme</Label>
            <Select
              value={activeTenant.template}
              onValueChange={(value) => value && updateTenant(activeTenant.outletId, { template: value as TenantWebsiteTemplate })}
            >
              <SelectTrigger aria-label="Website template" className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="studio-popover">
                <SelectItem value="copper-lounge">Copper Lounge (Dark Teal + Copper)</SelectItem>
                <SelectItem value="dark-esports">Dark Esports (240Hz Arena Grid)</SelectItem>
                <SelectItem value="minimal-cafe">Minimal Café (Fast Single-Column)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tenant-headline" className="text-xs text-studio-muted">
              Hero headline
            </Label>
            <Input
              id="tenant-headline"
              value={activeTenant.headline}
              onChange={(event) => updateTenant(activeTenant.outletId, { headline: event.target.value })}
              className="h-11 text-sm"
            />
          </div>

          <div className="space-y-3 rounded-xl border border-studio-border bg-studio-bg/60 p-3.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-studio-fg">Route bookings &amp; Zoho UPI through Book My Game</p>
                <p className="text-[11px] text-studio-muted">Uses Zoho OneEscrow payout rules (0.59% or deposit-linked tier)</p>
              </div>
              <Switch
                aria-label="Route payments through Book My Game"
                checked={activeTenant.routePaymentsViaBookMyGame}
                onCheckedChange={(checked) => updateTenant(activeTenant.outletId, { routePaymentsViaBookMyGame: checked })}
              />
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-studio-border/80 pt-3">
              <div>
                <p className="text-xs font-semibold text-studio-fg">Per-café isolated WhatsApp templates</p>
                <p className="text-[11px] text-studio-muted">Branded with your café slug and Google review link</p>
              </div>
              <Switch
                aria-label="Per-cafe WhatsApp automations"
                checked={activeTenant.perCafeWhatsapp}
                onCheckedChange={(checked) => updateTenant(activeTenant.outletId, { perCafeWhatsapp: checked })}
              />
            </div>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel>
            <div className="mb-3 flex items-center justify-between gap-2">
              <SectionTitle title="Live storefront preview" detail={`Serving ${activeTenant.subdomain}`} />
              <Badge className="studio-badge studio-badge-violet">{activeTenant.template}</Badge>
            </div>
            <div
              className={
                activeTenant.template === "dark-esports"
                  ? "rounded-xl border border-[#38BDF8]/30 bg-[#080E14] p-4"
                  : activeTenant.template === "minimal-cafe"
                    ? "rounded-xl border border-studio-border bg-[#11191E] p-4"
                    : "rounded-xl border border-[#D08762]/35 bg-[#0D1418] p-4"
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5 text-xs">
                <span className="font-mono text-[#D08762]">https://{activeTenant.subdomain}</span>
                <span className="flex items-center gap-1 text-[#4BB883]">
                  <CheckCircle2 size={12} /> Live Zoho UPI slots
                </span>
              </div>
              <h3 className="mt-3 font-heading text-base font-bold text-[#F1F5F6]">{activeTenant.headline}</h3>
              <p className="mt-1 text-xs text-[#9FB0B8]">
                Direct tenant booking site · 0% walk-in commission · Instant station allocation synced to Studio desk.
              </p>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center font-mono text-xs">
                <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2">
                  <span className="block text-[#9FB0B8]">PC 240Hz</span>
                  <strong className="text-[#F1F5F6]">₹150/hr</strong>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2">
                  <span className="block text-[#9FB0B8]">PS5 Couch</span>
                  <strong className="text-[#F1F5F6]">₹220/hr</strong>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2">
                  <span className="block text-[#9FB0B8]">VR Room</span>
                  <strong className="text-[#F1F5F6]">₹280/hr</strong>
                </div>
              </div>
            </div>
          </Panel>

          <Panel className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <SectionTitle title="REST API keys & 1-line website embed" detail="Drop into WordPress, Webflow, Wix or custom React sites." />
              <KeyRound size={16} className="text-studio-lime" />
            </div>
            <div className="flex flex-wrap gap-2">
              <Input readOnly value={activeTenant.apiKey} aria-label="Tenant API key" className="h-11 flex-1 font-mono text-xs" />
              <Button
                type="button"
                variant="outline"
                onClick={() => copyValue("API Key", activeTenant.apiKey)}
                className="studio-secondary-button min-h-11 gap-1.5 text-xs"
              >
                <Copy size={13} /> Copy
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => rotateKey(activeTenant.outletId)}
                className="studio-secondary-button min-h-11 gap-1.5 text-xs"
              >
                <RefreshCw size={13} /> Rotate
              </Button>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-medium text-studio-muted">1-line booking embed widget</p>
              <pre className="overflow-x-auto rounded-lg border border-studio-border bg-studio-bg p-3 font-mono text-[11px] leading-5 text-studio-fg">
                {embedSnippet}
              </pre>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
