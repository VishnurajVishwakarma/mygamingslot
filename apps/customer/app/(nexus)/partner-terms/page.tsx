import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@nexus/ui/components/ui/card";
import { LegalPageShell } from "@/components/legal/LegalPageShell";
import { LEGAL_CONFIG } from "@/src/config/legal";

export const metadata: Metadata = {
  title: "For Café Owners / Partner Terms",
  description: `Open-platform Venue Partner Agreement for Indian gaming cafés on ${LEGAL_CONFIG.brandName}: ₹0 walk-ins, 0% platform commission, ~0.59% UPI, T+1 settlement.`,
  alternates: { canonical: "/partner-terms" },
};

export default function PartnerTermsPage() {
  return (
    <LegalPageShell
      eyebrow="B2B Venue Partner Agreement · Open Platform"
      title="For Café Owners / Partner Terms"
      summary={`Free-to-list Venue Partner Agreement for Indian PC, PS5, console, and VR gaming cafés listing on ${LEGAL_CONFIG.brandName} (${LEGAL_CONFIG.productTagline}).`}
      activeHref="/partner-terms"
    >
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="rounded-xl border-border bg-card p-4 ring-0">
          <p className="text-[13px] text-muted-foreground">Listing fee</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#34D399]">Free</p>
        </Card>
        <Card className="rounded-xl border-border bg-card p-4 ring-0">
          <p className="text-[13px] text-muted-foreground">Walk-in fee</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-foreground">₹{LEGAL_CONFIG.walkInFeeRupees}</p>
        </Card>
        <Card className="rounded-xl border-border bg-card p-4 ring-0">
          <p className="text-[13px] text-muted-foreground">Platform commission</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-foreground">
            {LEGAL_CONFIG.platformCommissionPercent}%
          </p>
        </Card>
        <Card className="rounded-xl border-border bg-card p-4 ring-0">
          <p className="text-[13px] text-muted-foreground">Online UPI (Zoho)</p>
          <p className="mt-1 font-mono text-xl font-semibold text-primary">~0.59%</p>
        </Card>
      </div>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">1. Open-Platform Listing &amp; KYC Eligibility</h2>
        <p className="text-muted-foreground">
          Any legitimate Indian PC, PS5, console, or VR gaming café may list for free after completing merchant KYC
          (PAN, bank/UPI settlement account, shop/trade registration, and GSTIN if registered or threshold-applicable)
          for Zoho Payments onboarding.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">2. Owner-Controlled Pricing, Fee Transparency &amp; T+1 Settlement</h2>
        <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
          <li>
            <strong className="text-foreground">100% Owner Pricing Control:</strong> Venue owners set and update their
            hourly off-peak, standard, peak, and squad rates directly in Studio.
          </li>
          <li>
            <strong className="text-foreground">Zero Commission &amp; Walk-In Freedom:</strong>{" "}
            {LEGAL_CONFIG.brandName} charges <strong>0% platform commission</strong> and{" "}
            <strong>₹{LEGAL_CONFIG.walkInFeeRupees} on walk-in customers</strong>. Online UPI bookings processed via{" "}
            {LEGAL_CONFIG.paymentAggregatorName} incur only Zoho&apos;s gateway fee ({LEGAL_CONFIG.zohoOnlineUpiFeeLabel}).
          </li>
          <li>
            <strong className="text-foreground">T+1 Direct Settlement:</strong> Customer funds settle directly from Zoho
            Payments&apos; RBI-regulated nodal/escrow flow to your verified venue bank account on a{" "}
            <strong>{LEGAL_CONFIG.settlementCycle}</strong> basis. {LEGAL_CONFIG.legalEntityName} never pools merchant
            funds.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">3. GST, TDS &amp; TCS Responsibility Split (Confirm with CA)</h2>
        <p className="text-muted-foreground">
          Each gaming café is the supplier of gaming services and remains solely responsible for GST invoicing (SAC{" "}
          {LEGAL_CONFIG.defaultSacCode}), charging {LEGAL_CONFIG.gstRatePercent}% GST where registered/applicable, and
          filing GST returns. Where e-commerce TCS (Section 52 CGST Act) or Section 194-O TDS applies based on gross
          facilitated volume and platform fee structure, statutory deductions and certificates will be applied per
          Chartered Accountant review (Platform GSTIN: <span className="font-mono text-foreground">{LEGAL_CONFIG.platformGstin}</span>).
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">4. Duty to Honour Confirmed Bookings</h2>
        <p className="text-muted-foreground">
          Partners must maintain accurate station availability and honour every confirmed booking ID without charging
          walk-up surcharges. If a partner fails to provide a confirmed station, the player receives a 100% refund or
          rebooking under our{" "}
          <Link href="/refund-policy" className="text-primary underline underline-offset-4">
            Refund &amp; Cancellation Policy
          </Link>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">5. Player Data DPA &amp; Venue Safety Indemnity</h2>
        <p className="text-muted-foreground">
          Partners receive player booking details strictly as a limited Data Processor/recipient for check-in and must not
          export, spam, or resell player phone numbers or emails under the DPDP Act, 2023. Partners warrant compliance with
          local fire safety, electrical safety, municipal gaming-parlour permits, game licensing, and age-rating rules, and
          indemnify {LEGAL_CONFIG.legalEntityName} against premise/equipment claims.
        </p>
      </section>
    </LegalPageShell>
  );
}
