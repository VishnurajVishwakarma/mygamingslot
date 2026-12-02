import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { LEGAL_CONFIG } from "@/src/config/legal";

const siblingRoutes = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Refunds", href: "/refund-policy" },
  { label: "Grievance", href: "/grievance" },
  { label: "Partner Terms", href: "/partner-terms" },
  { label: "Delete Account", href: "/delete-account" },
] as const;

export function LegalPageShell({
  eyebrow,
  title,
  summary,
  activeHref,
  children,
}: {
  eyebrow: string;
  title: string;
  summary: string;
  activeHref: string;
  children: React.ReactNode;
}) {
  return (
    <article className="mx-auto max-w-4xl space-y-8 pb-8">
      <div className="space-y-4 border-b border-border pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="nexus-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-lg px-3.5 text-[14px] font-medium"
          >
            <ArrowLeft size={16} aria-hidden="true" /> Back to home
          </Link>
          <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 font-mono text-[13px] text-muted-foreground">
            <ShieldCheck size={15} className="text-primary" aria-hidden="true" />
            Updated {LEGAL_CONFIG.lastUpdated} · {LEGAL_CONFIG.policyVersion}
          </span>
        </div>

        <div>
          <p className="text-[13px] font-medium text-primary lg:text-sm">{eyebrow}</p>
          <h1 className="mt-1.5 font-heading text-[30px] font-semibold leading-[1.12] tracking-[-0.02em] text-foreground lg:text-[42px]">
            {title}
          </h1>
          <p className="mt-2.5 max-w-2xl text-[15px] leading-6 text-muted-foreground lg:text-base">{summary}</p>
        </div>

        <nav aria-label="Legal sections" className="flex flex-wrap gap-2 pt-1">
          {siblingRoutes.map((route) => {
            const active = route.href === activeHref;
            return (
              <Link
                key={route.href}
                href={route.href}
                aria-current={active ? "page" : undefined}
                className={
                  "inline-flex min-h-11 items-center rounded-lg border px-3.5 text-[13px] font-medium transition-colors lg:text-sm " +
                  (active
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-card text-foreground hover:border-primary/45")
                }
              >
                {route.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-6 text-[15px] leading-7 text-foreground/95 lg:text-base">{children}</div>
    </article>
  );
}
