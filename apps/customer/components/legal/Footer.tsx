import Link from "next/link";
import { LEGAL_CONFIG } from "@/src/config/legal";

const legalLinks = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Refund & Cancellation", href: "/refund-policy" },
  { label: "Grievance Officer", href: "/grievance" },
  { label: "For Café Owners / Partner Terms", href: "/partner-terms" },
  { label: "Delete My Account", href: "/delete-account" },
] as const;

export function Footer() {
  return (
    <footer
      aria-label="Legal and compliance footer"
      className="nexus-app mt-auto border-t border-border bg-card/85 text-foreground"
    >
      <div className="mx-auto max-w-[1440px] px-4 pb-28 pt-8 sm:px-6 lg:px-10 lg:pb-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-md space-y-2">
            <p className="font-heading text-base font-semibold tracking-[-0.02em] text-foreground">
              {LEGAL_CONFIG.brandName}
              <span className="text-primary">.</span>{" "}
              <span className="text-[14px] font-normal text-muted-foreground">({LEGAL_CONFIG.productTagline})</span>
            </p>
            <p className="text-[13px] leading-6 text-muted-foreground lg:text-sm">
              India&apos;s open gaming-café discovery and station booking platform. Free to list for gaming cafés,{" "}
              <span className="font-mono text-foreground">₹0</span> walk-in fees,{" "}
              <span className="font-mono text-foreground">0%</span> platform commission. No real-money gaming or betting.
            </p>
          </div>

          <nav aria-label="Legal and policy links" className="flex flex-wrap gap-2">
            {legalLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 items-center rounded-lg border border-border bg-background/60 px-3.5 text-[13px] font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary lg:text-sm"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-border pt-5 text-[13px] leading-6 text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p>
            Operated by <strong className="font-semibold text-foreground">{LEGAL_CONFIG.legalEntityName}</strong> ·{" "}
            {LEGAL_CONFIG.registeredIndianAddress} · GSTIN:{" "}
            <span className="font-mono text-foreground">{LEGAL_CONFIG.platformGstin}</span>
          </p>
          <p>
            Grievance Officer: <strong className="font-semibold text-foreground">{LEGAL_CONFIG.grievanceOfficerName}</strong>{" "}
            (<span className="font-mono text-foreground">{LEGAL_CONFIG.grievanceEmail}</span>) ·{" "}
            <Link href="/grievance" className="inline-flex min-h-11 items-center text-primary underline underline-offset-4 hover:text-primary/80">
              24h ack / 15-day SLA
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
