import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@nexus/ui/components/ui/card";
import { LegalPageShell } from "@/components/legal/LegalPageShell";
import { LEGAL_CONFIG } from "@/src/config/legal";

export const metadata: Metadata = {
  title: "Terms of Service & Venue Rules",
  description: `Terms of Service, intermediary disclosures, responsible gaming rules, and Indian governing law for ${LEGAL_CONFIG.brandName}.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPageShell
      eyebrow="Terms of Service · Consumer Protection & IT Rules"
      title="Terms of Service"
      summary={`Governs your access to ${LEGAL_CONFIG.brandName} (${LEGAL_CONFIG.productTagline}), operated by ${LEGAL_CONFIG.legalEntityName}.`}
      activeHref="/terms"
    >
      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">1. Platform Role as Booking Intermediary</h2>
        <p>
          {LEGAL_CONFIG.legalEntityName} operates {LEGAL_CONFIG.brandName} as an online discovery and station-booking{" "}
          <strong>intermediary / marketplace facilitator</strong> under the Information Technology Act, 2000 and the
          Consumer Protection (E-Commerce) Rules, 2020. Each listed gaming café is an independent venue partner and the
          actual service provider responsible for PC/PS5/VR hardware quality, hygiene, internet stability, physical
          safety, and local premise rules.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">2. Eligibility &amp; Age Gate (18+ / Guardian Consent)</h2>
        <p>
          You must be at least <strong>18 years of age</strong> to create an account or independently pay for a slot.
          Players under 18 may participate only through <strong>Verifiable Parental Consent</strong> (parent/guardian
          verification or a guardian-booked session) in compliance with Section 9 of the DPDP Act, 2023.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">3. Bookings, Holds, Check-In &amp; No-Shows</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
          <li>
            <strong className="text-foreground">5-Minute Checkout Hold:</strong> Initiating checkout places a temporary
            5-minute hold on your selected station(s) so another player cannot book them mid-payment.
          </li>
          <li>
            <strong className="text-foreground">Check-In &amp; Grace Period:</strong> Present your digital booking ID at
            venue reception before your slot starts. Unclaimed slots beyond 15 minutes may be treated as a no-show under
            the{" "}
            <Link href="/refund-policy" className="text-primary underline underline-offset-4">
              Refund &amp; Cancellation Policy
            </Link>
            .
          </li>
          <li>
            <strong className="text-foreground">Cancellations:</strong> Free cancellation is available up to{" "}
            {LEGAL_CONFIG.cancellationCutoffHours} hours before start time. See{" "}
            <Link href="/refund-policy" className="text-primary underline underline-offset-4">
              /refund-policy
            </Link>{" "}
            for full details.
          </li>
        </ul>
      </section>

      <section id="venue-rules" className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">4. Venue Rules &amp; Responsible Gaming</h2>
        <Card className="rounded-xl border-primary/35 bg-card p-5 ring-0">
          <p className="text-[14px] font-semibold text-primary">
            No Real-Money Gaming, Betting, or Gambling Disclaimer
          </p>
          <p className="mt-1.5 text-[15px] leading-6 text-foreground">
            {LEGAL_CONFIG.brandName} ({LEGAL_CONFIG.productTagline}) is strictly a gaming-café seat and equipment booking
            platform. We do not offer, host, or facilitate any real-money gaming, wagering, cash contests, betting, or
            gambling.
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px] text-muted-foreground">
            <li>
              <strong className="text-foreground">Game Age Ratings:</strong> Players must respect PEGI/ESRB/local title
              age restrictions enforced by the venue.
            </li>
            <li>
              <strong className="text-foreground">Late-Night Minor Restrictions:</strong> Venues may restrict unescorted
              under-18 players after 10:00 PM IST in accordance with local municipal and safety rules.
            </li>
            <li>
              <strong className="text-foreground">Healthy Break Reminders:</strong> For multi-hour PC/VR sessions, we
              encourage 5–10 minute eye and posture breaks every hour.
            </li>
          </ul>
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">5. Prohibited Conduct</h2>
        <p className="text-muted-foreground">
          You agree not to install unauthorized software, cheats, malware, or crypto-miners on venue PCs; damage hardware
          or peripherals; harass staff or players; bypass age verification; or make fraudulent chargebacks. Venues may
          terminate an active session without refund for hardware tampering or misconduct.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">6. Pricing, GST &amp; Payment Processing</h2>
        <p className="text-muted-foreground">
          Hourly rates are set directly by each gaming café. Online payments are processed via{" "}
          {LEGAL_CONFIG.paymentAggregatorName}; we charge {LEGAL_CONFIG.platformCommissionPercent}% platform commission
          and ₹{LEGAL_CONFIG.walkInFeeRupees} walk-in fees. Applicable GST (18% unless a café is unregistered/exempt —
          shown transparently before payment) is remitted by the respective supplier/venue.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">7. Limitation of Liability &amp; Account Termination</h2>
        <p className="text-muted-foreground">
          To the maximum extent permitted under Indian law, {LEGAL_CONFIG.legalEntityName}&apos;s aggregate liability for
          any claim relating to a booking shall not exceed the total booking amount paid by you for that specific
          reservation. We may suspend accounts that violate these Terms or engage in abuse, and you may erase your account
          at any time via{" "}
          <Link href="/delete-account" className="text-primary underline underline-offset-4">
            /delete-account
          </Link>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">8. Changes, Governing Law &amp; Jurisdiction</h2>
        <p className="text-muted-foreground">
          We may update these Terms with prominent notice before material changes take effect. These Terms are governed by
          the <strong>{LEGAL_CONFIG.governingLaw}</strong>, and courts in{" "}
          <strong>{LEGAL_CONFIG.jurisdictionCity}</strong> shall have exclusive jurisdiction, subject to statutory
          consumer-forum rights under the Consumer Protection Act, 2019.
        </p>
      </section>
    </LegalPageShell>
  );
}
