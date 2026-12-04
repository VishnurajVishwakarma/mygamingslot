import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@nexus/ui/components/ui/card";
import { LegalPageShell } from "@/components/legal/LegalPageShell";
import { LEGAL_CONFIG } from "@/src/config/legal";

export const metadata: Metadata = {
  title: "For Café Owners / Partner Terms",
  description: `B2B Venue Partner Agreement for Indian gaming cafés on ${LEGAL_CONFIG.brandName}: ₹0 walk-ins, 0.59% platform share + ~0.59% Zoho UPI (keep 98.82%).`,
  alternates: { canonical: "/partner-terms" },
};

export default function PartnerTermsPage() {
  return (
    <LegalPageShell
      eyebrow="B2B Venue Partner Agreement · Open Platform · v2.0-india-launch"
      title="For Café Owners / Partner Terms"
      summary="Zero fixed fees. Keep 98.82% of every online booking, and 100% of your walk-ins. List your PC, PS5, console, or VR gaming café for free."
      activeHref="/partner-terms"
    >
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="rounded-xl border-border bg-card p-4 ring-0">
          <p className="text-[13px] text-muted-foreground">Listing fee</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#34D399]">Free (₹0)</p>
        </Card>
        <Card className="rounded-xl border-border bg-card p-4 ring-0">
          <p className="text-[13px] text-muted-foreground">Walk-in POS fee</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-foreground">₹{LEGAL_CONFIG.walkInFeeRupees} (0%)</p>
        </Card>
        <Card className="rounded-xl border-border bg-card p-4 ring-0">
          <p className="text-[13px] text-muted-foreground">Platform share</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-primary">0.59%</p>
        </Card>
        <Card className="rounded-xl border-border bg-card p-4 ring-0">
          <p className="text-[13px] text-muted-foreground">Zoho UPI (at cost)</p>
          <p className="mt-1 font-mono text-xl font-semibold text-foreground">~0.59%</p>
        </Card>
      </div>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">1. Free Open-Platform Listing &amp; KYC Eligibility</h2>
        <p className="text-muted-foreground">
          Any legitimate Indian PC, PS5, console, or VR gaming café can list on mygamingslot with{" "}
          <strong className="text-foreground">₹0 upfront or listing fee</strong>. Before publishing live bookable slots,
          complete merchant KYC (PAN, verified bank account &amp; IFSC, shop/trade registration, and GSTIN if registered
          or threshold-applicable) to activate your Zoho Payments Connected Account and Cashfree OneEscrow beneficiary
          profile.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">2. Walk-In Freedom &amp; 0.59% Online Platform Share</h2>
        <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
          <li>
            <strong className="text-foreground">Walk-In Bookings Are 100% Free:</strong> Walk-in customers billed or
            tracked through Studio POS incur <strong className="text-foreground">₹{LEGAL_CONFIG.walkInFeeRupees} platform commission</strong> and ₹0 per-booking fees.
          </li>
          <li>
            <strong className="text-foreground">Online Bookings (Keep 98.82%):</strong> Paid online bookings incur{" "}
            <strong className="text-foreground">0.59%</strong> Book My Game platform share (0.50% + 18% GST) plus{" "}
            <strong className="text-foreground">~0.59%</strong> Zoho UPI passed through at cost (1.18% combined). Gamers pay a separate ₹5 convenience fee at checkout.
          </li>
          <li>
            <strong className="text-foreground">Optional Refundable Deposit &amp; Scheduled Payouts:</strong> Cafés may opt into a ₹5,000–₹15,000 security deposit (based on café size, 100% refundable on exit) for reduced online per-booking fees, with weekly or monthly Zoho settlement ({LEGAL_CONFIG.settlementCycle} nodal flow).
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
