import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@nexus/ui/components/ui/card";
import { LegalPageShell } from "@/components/legal/LegalPageShell";
import { LEGAL_CONFIG, getZohoFeeDisclosureText } from "@/src/config/legal";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description: `Clear 2-hour cancellation rules, 5–7 business day UPI refund timeline, Zoho fee disclosure, and venue cancellation remedies on ${LEGAL_CONFIG.brandName}.`,
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <LegalPageShell
      eyebrow="Transparent Cancellations · Consumer Protection Rules 2020"
      title="Refund & Cancellation Policy"
      summary="Plain-language rules for canceling a gaming slot, refund timelines back to your UPI/payment source, and protections if a venue cancels."
      activeHref="/refund-policy"
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="rounded-xl border-border bg-card p-4 ring-0">
          <p className="text-[13px] font-medium text-muted-foreground">Free cancellation window</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#34D399]">
            ≥ {LEGAL_CONFIG.cancellationCutoffHours} hours before
          </p>
          <p className="mt-1 text-[13px] text-muted-foreground">Before scheduled slot start</p>
        </Card>
        <Card className="rounded-xl border-border bg-card p-4 ring-0">
          <p className="text-[13px] font-medium text-muted-foreground">Refund settlement time</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-primary">
            {LEGAL_CONFIG.refundTimelineBusinessDays}
          </p>
          <p className="mt-1 text-[13px] text-muted-foreground">To original UPI / card source</p>
        </Card>
        <Card className="rounded-xl border-border bg-card p-4 ring-0">
          <p className="text-[13px] font-medium text-muted-foreground">Platform cancellation fee</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-foreground">₹0</p>
          <p className="mt-1 text-[13px] text-muted-foreground">No hidden platform penalties</p>
        </Card>
      </div>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">1. Player Cancellations &amp; No-Shows</h2>
        <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
          <li>
            <strong className="text-foreground">≥ {LEGAL_CONFIG.cancellationCutoffHours} hours before slot start:</strong>{" "}
            Eligible for cancellation directly from your digital booking ticket on{" "}
            <Link href="/bookings" className="text-primary underline underline-offset-4">
              /bookings
            </Link>
            .
          </li>
          <li>
            <strong className="text-foreground">Inside {LEGAL_CONFIG.cancellationCutoffHours} hours &amp; No-Shows:</strong>{" "}
            Once within {LEGAL_CONFIG.cancellationCutoffHours} hours of slot start (or if you miss check-in), stations
            have already been held off the venue&apos;s floor inventory; cancellations inside this window and no-shows are
            non-refundable unless the gaming café grants a discretionary goodwill reschedule.
          </li>
          <li>
            <strong className="text-foreground">Pay-at-Café Bookings:</strong> No online payment is collected up front,
            so no monetary refund applies upon cancellation.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">2. Zoho Payments Online UPI Gateway Fee Disclosure</h2>
        <Card className="rounded-xl border-border bg-card p-5 ring-0">
          <p className="text-[15px] leading-6 text-foreground">{getZohoFeeDisclosureText()}</p>
          <p className="mt-2 text-[13px] text-muted-foreground">
            Payment processor: {LEGAL_CONFIG.paymentAggregatorName}. Refunds are always credited back to the original
            payment instrument (UPI ID, bank account, or card)—never trapped in an unwithdrawable store credit.
          </p>
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">3. Refund Timeline</h2>
        <p className="text-muted-foreground">
          Approved refunds are initiated immediately via Zoho Payments upon cancellation and typically reflect in your
          original UPI bank account or card statement within <strong>{LEGAL_CONFIG.refundTimelineBusinessDays}</strong>,
          depending on your issuing bank/NPCI settlement cycle.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">4. If a Gaming Café Cancels, Closes, or Fails to Honour a Slot</h2>
        <p className="text-muted-foreground">
          Every partner gaming café is contractually required to honour confirmed stations. If a venue closes unexpectedly,
          suffers an outage, or fails to provide your booked PC/PS5/VR station within 15 minutes of slot start, you are
          entitled to a <strong>100% full refund</strong> (including any gateway fee) OR priority rebooking at a nearby
          verified gaming café at no extra cost.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">5. Refund Support &amp; Escalation</h2>
        <p className="text-muted-foreground">
          If your refund has not settled after {LEGAL_CONFIG.refundTimelineBusinessDays}, keep your booking ID (e.g.{" "}
          <span className="font-mono text-foreground">MGS-...</span>) ready and file a ticket with our Grievance Officer on{" "}
          <Link href="/grievance" className="text-primary underline underline-offset-4">
            /grievance
          </Link>{" "}
          or email <span className="font-mono text-foreground">{LEGAL_CONFIG.grievanceEmail}</span> (24h acknowledgment,
          15-day resolution SLA).
        </p>
      </section>
    </LegalPageShell>
  );
}
