"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, X } from "lucide-react";
import { LEGAL_CONFIG } from "@/src/config/legal";
import { updateConsentState, useAgeGate, useDpdpConsent } from "@/lib/privacy-consent";

export function CookieStorageNotice() {
  const pathname = usePathname();
  const consent = useDpdpConsent();
  const ageGate = useAgeGate();
  const [analyticsChecked, setAnalyticsChecked] = useState(false);
  const isMinor = ageGate.status === "minor-blocked" || ageGate.status === "minor-guardian-consented";

  // Keep /bookings & /arenas/[slug] thumb-zone CTAs completely unobstructed;
  // when only essential first-party localStorage is active, stay minimal and non-intrusive.
  if (consent.storageBannerDismissed) return null;
  if (!LEGAL_CONFIG.analyticsPixelsEnabled && (pathname === "/bookings" || pathname.startsWith("/arenas/"))) {
    return null;
  }

  return (
    <aside
      aria-label="Browser storage and DPDP privacy notice"
      className="fixed bottom-[78px] left-3 right-3 z-30 mx-auto max-w-2xl rounded-xl border border-border bg-card/95 p-3.5 text-foreground shadow-xl backdrop-blur-md lg:bottom-4 lg:left-auto lg:right-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          <div className="min-w-0 space-y-1">
            <p className="text-[13px] font-semibold text-foreground lg:text-sm">
              Essential browser storage only · DPDP Act compliant
            </p>
            <p className="text-[13px] leading-5 text-muted-foreground">
              We use essential first-party <code className="font-mono text-foreground">localStorage</code> for your bookings
              and UI settings. Zero ad trackers run.
            </p>

            {LEGAL_CONFIG.analyticsPixelsEnabled && !isMinor ? (
              <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-background/50 px-3 text-[13px]">
                <input
                  type="checkbox"
                  checked={analyticsChecked}
                  onChange={(e) => setAnalyticsChecked(e.target.checked)}
                  className="size-5 accent-[#D08762]"
                />
                <span>Allow optional product analytics (unticked by default; withdraw anytime)</span>
              </label>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          aria-label="Dismiss storage notice"
          onClick={() => updateConsentState({ storageBannerDismissed: true })}
          className="grid size-11 shrink-0 place-items-center rounded-lg border border-border bg-background/60 text-muted-foreground hover:text-foreground"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
        <Link
          href="/privacy#storage-keys"
          className="nexus-btn-secondary inline-flex min-h-11 items-center rounded-lg px-3.5 text-[13px] font-medium"
        >
          Privacy &amp; storage keys
        </Link>
        <button
          type="button"
          onClick={() =>
            updateConsentState({
              storageBannerDismissed: true,
              optionalAnalyticsAccepted: LEGAL_CONFIG.analyticsPixelsEnabled && !isMinor ? analyticsChecked : false,
            })
          }
          className="nexus-btn-secondary min-h-11 rounded-lg border-primary/50 px-4 text-[13px] font-semibold text-primary"
        >
          {LEGAL_CONFIG.analyticsPixelsEnabled && !isMinor && analyticsChecked ? "Save preferences" : "Got it"}
        </button>
      </div>
    </aside>
  );
}
