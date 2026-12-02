"use client";

import Link from "next/link";
import { CalendarDays, FileText, Receipt, ShieldCheck, Ticket } from "lucide-react";
import { Card } from "@nexus/ui/components/ui/card";
import { EmptyState } from "@/components/nexus/nexus-ui";
import { useNexus } from "@/components/nexus/nexus-provider";
import { formatINR } from "@/lib/nexus-data";
import { LEGAL_CONFIG } from "@/src/config/legal";

function getGstSplit(totalRupees: number) {
  const base = Math.round((totalRupees * 100) / (100 + LEGAL_CONFIG.gstRatePercent));
  const gst = totalRupees - base;
  return { base, gst };
}

export function WalletPage() {
  const { bookings } = useNexus();

  return (
    <div className="space-y-8 sm:space-y-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1.5 text-[13px] font-medium text-primary lg:text-sm">Payments &amp; GST Receipts</p>
          <h1 className="font-heading text-[30px] font-semibold leading-[1.12] tracking-[-0.02em] lg:text-[42px]">
            Booking Receipts &amp; Vouchers
          </h1>
          <p className="mt-1.5 max-w-2xl text-[15px] text-muted-foreground lg:text-base">
            Transparent per-booking GST receipts processed via {LEGAL_CONFIG.paymentAggregatorName}. We do not hold or
            pool prepaid wallet funds.
          </p>
        </div>
        <Link
          href="/refund-policy"
          className="nexus-btn-secondary inline-flex min-h-11 w-fit items-center gap-2 rounded-lg px-4 text-[14px] font-medium"
        >
          <FileText size={16} aria-hidden="true" /> Refund Policy
        </Link>
      </div>

      {/* RBI PPI Compliance Notice */}
      <Card className="rounded-xl border-primary/35 bg-card p-5 ring-0">
        <div className="flex items-start gap-3">
          <ShieldCheck size={20} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-heading text-[16px] font-semibold text-foreground">
              Direct UPI / Card Checkout (Zero Prepaid Stored-Value Wallet)
            </p>
            <p className="text-[14px] leading-6 text-muted-foreground">
              In compliance with RBI Payment Aggregator &amp; PPI guidelines, {LEGAL_CONFIG.brandName} does not accept
              prepaid wallet top-ups or hold customer cash balances. Payments go directly through hosted Zoho Payments
              UPI/Cards checkout with T+1 settlement to the gaming café, and eligible cancellations refund directly to
              your original UPI/card source in {LEGAL_CONFIG.refundTimelineBusinessDays}.
            </p>
          </div>
        </div>
      </Card>

      <section aria-labelledby="receipts-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="receipts-heading" className="font-heading text-[20px] font-semibold lg:text-[24px]">
              Session GST Receipts ({bookings.length})
            </h2>
            <p className="text-[14px] text-muted-foreground">
              SAC {LEGAL_CONFIG.defaultSacCode} · Platform fee ₹0 · GST breakdown shown per booking
            </p>
          </div>
          <Link href="/bookings" className="nexus-btn-primary inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-[14px] font-bold">
            <CalendarDays size={16} aria-hidden="true" /> Book a slot
          </Link>
        </div>

        {bookings.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {bookings.map((booking) => {
              const { base, gst } = getGstSplit(booking.total);
              const invoiceId = `${LEGAL_CONFIG.invoiceNumberPrefix}${booking.id.replace(/[^A-Z0-9]/gi, "")}`;
              return (
                <Card key={booking.id} className="rounded-xl border-border bg-card p-5 ring-0">
                  <div className="flex items-start justify-between gap-3 border-b border-border pb-3.5">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 font-mono text-[13px] text-primary">
                        <Receipt size={14} aria-hidden="true" /> {invoiceId}
                      </p>
                      <h3 className="mt-1 truncate font-heading text-[17px] font-semibold text-foreground">
                        {booking.arenaName}
                      </h3>
                      <p className="text-[13px] text-muted-foreground">
                        {booking.date} · {booking.time} · {booking.station}
                      </p>
                    </div>
                    <span className="rounded-md border border-border bg-background/60 px-2.5 py-1 text-[13px] font-medium capitalize text-foreground">
                      {booking.status}
                    </span>
                  </div>

                  <dl className="mt-3.5 space-y-1.5 font-mono text-[13px] tabular-nums">
                    <div className="flex justify-between text-muted-foreground">
                      <dt>Base station rate</dt>
                      <dd className="text-foreground">{formatINR(base)}</dd>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <dt>GST ({LEGAL_CONFIG.gstRatePercent}% — confirm with CA)</dt>
                      <dd className="text-foreground">{formatINR(gst)}</dd>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <dt>Platform fee</dt>
                      <dd className="text-foreground">₹0</dd>
                    </div>
                    <div className="flex justify-between border-t border-border pt-2 text-[14px] font-semibold">
                      <dt className="text-foreground">Total</dt>
                      <dd className="text-primary">{formatINR(booking.total)}</dd>
                    </div>
                  </dl>

                  <p className="mt-3 text-[13px] text-muted-foreground">
                    Venue GSTIN: <span className="font-mono text-foreground">{LEGAL_CONFIG.venueGstinPlaceholder}</span> ·{" "}
                    SAC: <span className="font-mono text-foreground">{LEGAL_CONFIG.defaultSacCode}</span>
                  </p>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No receipts yet"
            description="Your GST-itemized booking receipts will appear here after your first reservation."
            action={
              <Link href="/bookings" className="nexus-btn-primary mt-4 inline-flex min-h-11 items-center rounded-lg px-5 text-[14px] font-bold">
                Book a slot
              </Link>
            }
          />
        )}
      </section>

      <section aria-labelledby="vouchers-heading" className="space-y-4">
        <div>
          <h2 id="vouchers-heading" className="font-heading text-[20px] font-semibold lg:text-[24px]">
            Partner Discount Codes
          </h2>
          <p className="text-[14px] text-muted-foreground">
            Instant checkout promos applied directly on hourly station rates (not stored-value credit)
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { id: "squad", title: "Squad seating (2–4 stations)", detail: "10% instant discount at checkout", code: "SQUAD10" },
            { id: "offpeak", title: "Weekday off-peak hours", detail: "Lower hourly rates 12 PM – 4 PM", code: "AUTO-APPLIED" },
          ].map((promo) => (
            <Card key={promo.id} className="flex flex-row items-center gap-4 rounded-xl border-border bg-card p-4 ring-0 sm:p-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-primary">
                <Ticket size={18} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-heading text-[15px] font-semibold">{promo.title}</p>
                <p className="mt-0.5 text-[13px] text-muted-foreground">{promo.detail}</p>
                <p className="mt-1 font-mono text-[13px] text-primary">{promo.code}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
