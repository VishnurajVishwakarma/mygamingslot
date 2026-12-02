"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { Card } from "@nexus/ui/components/ui/card";
import { Input } from "@nexus/ui/components/ui/input";
import { LegalPageShell } from "@/components/legal/LegalPageShell";
import { LEGAL_CONFIG } from "@/src/config/legal";

export function GrievanceView() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [bookingRef, setBookingRef] = useState("");
  const [category, setCategory] = useState("Refund / Payment Issue");
  const [message, setMessage] = useState("");
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [error, setError] = useState("");

  function submitGrievance(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please fill in your name, contact email, and a short description of your issue.");
      return;
    }
    setError("");
    const id = `MGS-GRV-${String(Date.now()).slice(-6)}`;
    setTicketId(id);
  }

  const mailtoHref = `mailto:${encodeURIComponent(LEGAL_CONFIG.grievanceEmail)}?subject=${encodeURIComponent(
    `[Grievance] ${category}${bookingRef ? ` (${bookingRef})` : ""}`,
  )}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\nBooking ID: ${bookingRef || "N/A"}\n\n${message}`)}`;

  return (
    <LegalPageShell
      eyebrow="IT Rules 2021 · Consumer Protection E-Commerce Rules 2020"
      title="Grievance Redressal & Contact"
      summary="Statutory Grievance Officer details, 24-hour acknowledgment SLA, 15-day resolution timeline, and direct escalation channels."
      activeHref="/grievance"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="rounded-xl border-border bg-card p-5 ring-0">
          <h2 className="font-heading text-[20px] font-semibold text-foreground">Grievance Redressal Officer</h2>
          <dl className="mt-3 space-y-2.5 text-[14px]">
            <div>
              <dt className="text-[13px] text-muted-foreground">Appointed Officer</dt>
              <dd className="font-semibold text-foreground">{LEGAL_CONFIG.grievanceOfficerName}</dd>
            </div>
            <div>
              <dt className="text-[13px] text-muted-foreground">Legal Entity</dt>
              <dd className="font-medium text-foreground">{LEGAL_CONFIG.legalEntityName}</dd>
            </div>
            <div className="flex items-start gap-2">
              <Mail size={16} className="mt-1 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <dt className="text-[13px] text-muted-foreground">Grievance Email</dt>
                <dd className="font-mono text-foreground">{LEGAL_CONFIG.grievanceEmail}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Phone size={16} className="mt-1 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <dt className="text-[13px] text-muted-foreground">Support Phone ({LEGAL_CONFIG.grievanceHours})</dt>
                <dd className="font-mono text-foreground">{LEGAL_CONFIG.grievancePhone}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <MapPin size={16} className="mt-1 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <dt className="text-[13px] text-muted-foreground">Registered Indian Address</dt>
                <dd className="text-foreground">{LEGAL_CONFIG.registeredIndianAddress}</dd>
              </div>
            </div>
          </dl>
        </Card>

        <Card className="rounded-xl border-border bg-card p-5 ring-0">
          <h2 className="font-heading text-[20px] font-semibold text-foreground">Statutory SLAs &amp; Escalation</h2>
          <div className="mt-3 space-y-3 text-[14px]">
            <div className="rounded-lg border border-border bg-background/60 p-3">
              <p className="font-mono text-[15px] font-semibold text-primary">
                {LEGAL_CONFIG.grievanceAckHours} hours · Acknowledgment
              </p>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                Every grievance receives a unique ticket reference within {LEGAL_CONFIG.grievanceAckHours} hours.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background/60 p-3">
              <p className="font-mono text-[15px] font-semibold text-[#34D399]">
                {LEGAL_CONFIG.grievanceResolutionDays} days · Final Resolution
              </p>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                Resolved within {LEGAL_CONFIG.grievanceResolutionDays} days (meeting IT Rules 2021 &amp; Consumer
                Protection Rules).
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background/60 p-3">
              <p className="text-[13px] font-semibold text-foreground">DPDP Act Privacy / Data Requests</p>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                Dedicated DPDP contact: <span className="font-mono text-foreground">{LEGAL_CONFIG.dpdpEmail}</span>
              </p>
              <Link href="/delete-account" className="mt-2 inline-flex min-h-11 items-center rounded-lg border border-border bg-card px-3 text-[13px] font-medium text-primary hover:border-primary/45">
                Self-serve deletion &amp; export
              </Link>
            </div>
            <a
              href={LEGAL_CONFIG.nationalConsumerHelplineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nexus-btn-secondary inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-4 text-[14px] font-medium"
            >
              National Consumer Helpline (consumerhelpline.gov.in) <ExternalLink size={15} aria-hidden="true" />
            </a>
          </div>
        </Card>
      </div>

      {/* Client-side Grievance Intake Form + mailto fallback */}
      <Card className="rounded-xl border-border bg-card p-5 ring-0">
        <h2 className="font-heading text-[20px] font-semibold text-foreground">Submit a Grievance</h2>
        <p className="mt-1 text-[13px] text-muted-foreground lg:text-sm">
          Log your complaint below to generate a reference ID, or send directly via email.
        </p>

        {ticketId ? (
          <div role="status" aria-live="polite" className="mt-4 space-y-3 rounded-xl border border-[#34D399]/40 bg-[#34D399]/10 p-4">
            <p className="flex items-center gap-2 font-heading text-[16px] font-semibold text-[#34D399]">
              <CheckCircle2 size={18} aria-hidden="true" /> Grievance logged: <span className="font-mono">{ticketId}</span>
            </p>
            <p className="text-[14px] text-foreground">
              Demo ticket reference recorded in this browser. To also send a copy directly to{" "}
              <span className="font-mono">{LEGAL_CONFIG.grievanceEmail}</span>, use the button below.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={mailtoHref}
                className="nexus-btn-primary inline-flex min-h-12 items-center gap-2 rounded-lg px-5 text-[14px] font-bold"
              >
                <Mail size={16} aria-hidden="true" /> Email Grievance Officer
              </a>
              <button
                type="button"
                onClick={() => {
                  setTicketId(null);
                  setMessage("");
                }}
                className="nexus-btn-secondary min-h-12 rounded-lg px-4 text-[14px] font-medium"
              >
                Submit another
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submitGrievance} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-[13px] font-medium">
                <span>Your full name</span>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aarav Mehta"
                  className="h-11 border-border bg-background"
                  required
                />
              </label>
              <label className="space-y-1 text-[13px] font-medium">
                <span>Contact email</span>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 border-border bg-background"
                  required
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-[13px] font-medium">
                <span>Category</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-11 w-full rounded-lg border border-border bg-background px-3 text-[14px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option>Refund / Payment Issue</option>
                  <option>Venue Did Not Honour Slot</option>
                  <option>DPDP Privacy / Data Request</option>
                  <option>Content / Listing Takedown</option>
                  <option>Other Consumer Complaint</option>
                </select>
              </label>
              <label className="space-y-1 text-[13px] font-medium">
                <span>Booking ID (optional)</span>
                <Input
                  value={bookingRef}
                  onChange={(e) => setBookingRef(e.target.value)}
                  placeholder="MGS-2481"
                  className="h-11 border-border bg-background font-mono"
                />
              </label>
            </div>

            <label className="block space-y-1 text-[13px] font-medium">
              <span>Describe the issue</span>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Include date, gaming café name, and UPI reference if applicable..."
                className="w-full rounded-lg border border-border bg-background p-3 text-[14px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary"
                required
              />
            </label>

            {error ? (
              <p role="alert" className="text-[13px] text-[#F87171]">
                {error}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground">
                <ShieldCheck size={15} className="text-primary" aria-hidden="true" />
                Ack ≤ {LEGAL_CONFIG.grievanceAckHours}h · Resolution ≤ {LEGAL_CONFIG.grievanceResolutionDays} days
              </span>
              <div className="flex w-full flex-wrap gap-2.5 sm:w-auto">
                <a
                  href={mailtoHref}
                  className="nexus-btn-secondary inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg px-4 text-[14px] font-medium sm:flex-initial"
                >
                  <Mail size={15} aria-hidden="true" /> Mailto fallback
                </a>
                <button
                  type="submit"
                  className="nexus-btn-primary min-h-12 flex-1 rounded-lg px-6 text-[15px] font-bold sm:flex-initial"
                >
                  Generate Grievance Reference
                </button>
              </div>
            </div>
          </form>
        )}
      </Card>
    </LegalPageShell>
  );
}
