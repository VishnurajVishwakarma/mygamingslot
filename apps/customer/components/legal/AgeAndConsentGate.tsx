"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, ShieldAlert, ShieldCheck } from "lucide-react";
import { Input } from "@nexus/ui/components/ui/input";
import {
  computeAgeFromDob,
  updateAgeGateState,
  updateConsentState,
  useAgeGate,
  useDpdpConsent,
} from "@/lib/privacy-consent";

export function useComplianceGateReady() {
  const consent = useDpdpConsent();
  const ageGate = useAgeGate();
  const agePassed = ageGate.status === "adult" || ageGate.status === "minor-guardian-consented";
  return {
    consent,
    ageGate,
    agePassed,
    isReady: consent.dpdpNoticeAccepted && consent.termsAccepted && agePassed,
  };
}

export function AgeAndConsentGate({
  contextLabel = "checkout",
}: {
  contextLabel?: "signup" | "checkout";
}) {
  const consent = useDpdpConsent();
  const ageGate = useAgeGate();
  const [dobInput, setDobInput] = useState(ageGate.dob ?? "");
  const [guardianName, setGuardianName] = useState(ageGate.guardianName ?? "");
  const [guardianPhone, setGuardianPhone] = useState(ageGate.guardianPhone ?? "");
  const [otpInput, setOtpInput] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [ageMode, setAgeMode] = useState<"adult" | "under18" | null>(
    ageGate.status === "adult"
      ? "adult"
      : ageGate.status === "minor-blocked" || ageGate.status === "minor-guardian-consented"
      ? "under18"
      : null,
  );
  const [statusMessage, setStatusMessage] = useState("");

  function handleDobChange(value: string) {
    setDobInput(value);
    const computedAge = computeAgeFromDob(value);
    if (computedAge === null || computedAge < 0) return;
    if (computedAge >= 18) {
      setAgeMode("adult");
      updateAgeGateState({
        status: "adult",
        dob: value,
        verifiedAt: new Date().toISOString(),
      });
      setStatusMessage("Age verified: 18+ self-declared.");
    } else {
      setAgeMode("under18");
      updateAgeGateState({
        status: "minor-blocked",
        dob: value,
      });
      setStatusMessage("Under-18 selected: Verifiable Parental Consent is required under DPDP Act s.9.");
    }
  }

  function confirmAdult() {
    setAgeMode("adult");
    updateAgeGateState({
      status: "adult",
      dob: dobInput || undefined,
      verifiedAt: new Date().toISOString(),
    });
    setStatusMessage("18+ confirmation recorded for this session.");
  }

  function selectUnder18() {
    setAgeMode("under18");
    updateAgeGateState({
      status: "minor-blocked",
      dob: dobInput || undefined,
    });
    setStatusMessage("Under-18 mode active: tracking & profiling disabled. Complete guardian verification below.");
  }

  function sendDemoGuardianOtp() {
    const cleaned = guardianPhone.replace(/\D/g, "");
    if (!guardianName.trim() || cleaned.length < 10) {
      setStatusMessage("Enter parent/guardian full name and a valid 10-digit Indian mobile number.");
      return;
    }
    setOtpSent(true);
    setStatusMessage("Demo verification code 123456 prepared for parent/guardian consent.");
  }

  function verifyGuardianConsent(method: "phone-otp-demo" | "guardian-booked") {
    const cleaned = guardianPhone.replace(/\D/g, "");
    if (!guardianName.trim() || cleaned.length < 10) {
      setStatusMessage("Enter parent/guardian name and mobile number before verifying.");
      return;
    }
    if (method === "phone-otp-demo" && otpInput.trim().length < 4) {
      setStatusMessage("Enter the 6-digit guardian OTP (use 123456 in this demo).");
      return;
    }
    updateAgeGateState({
      status: "minor-guardian-consented",
      dob: dobInput || undefined,
      guardianName: guardianName.trim(),
      guardianPhone: guardianPhone.trim(),
      verificationMethod: method,
      verifiedAt: new Date().toISOString(),
    });
    setStatusMessage("Verifiable Parental Consent recorded. Behavioral tracking & ads remain hard-disabled.");
  }

  const isMinor = ageGate.status === "minor-blocked" || ageGate.status === "minor-guardian-consented";

  return (
    <section
      aria-label="Age verification and DPDP consent"
      className="space-y-3 rounded-xl border border-border bg-background/60 p-3.5 sm:p-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[13px] font-semibold text-foreground lg:text-sm">
            Age Verification &amp; DPDP Consent (Required)
          </p>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            Required under India&apos;s DPDP Act 2023 (s.5–6 &amp; s.9) before {contextLabel === "signup" ? "creating an account" : "booking or paying"}.
          </p>
        </div>
        {ageGate.status === "adult" || ageGate.status === "minor-guardian-consented" ? (
          <CheckCircle2 size={18} className="shrink-0 text-[#34D399]" aria-hidden="true" />
        ) : (
          <ShieldAlert size={18} className="shrink-0 text-[#FBBF24]" aria-hidden="true" />
        )}
      </div>

      {/* Age Gate: DOB or 18+ confirmation */}
      <div className="space-y-2.5 rounded-lg border border-border bg-card/80 p-3">
        <p className="text-[13px] font-medium text-foreground">1. Age Gate (DPDP Act s.9)</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            aria-pressed={ageMode === "adult" || ageGate.status === "adult"}
            onClick={confirmAdult}
            className={`min-h-11 rounded-lg border px-3 text-[13px] font-medium transition-colors ${
              ageGate.status === "adult"
                ? "border-primary bg-primary/15 text-primary"
                : "border-border bg-background/60 text-foreground hover:border-primary/45"
            }`}
          >
            I confirm I am 18 years or older
          </button>
          <button
            type="button"
            aria-pressed={ageMode === "under18" || isMinor}
            onClick={selectUnder18}
            className={`min-h-11 rounded-lg border px-3 text-[13px] font-medium transition-colors ${
              isMinor
                ? "border-[#FBBF24] bg-[#FBBF24]/12 text-[#FBBF24]"
                : "border-border bg-background/60 text-foreground hover:border-primary/45"
            }`}
          >
            I am under 18
          </button>
        </div>

        <label className="block space-y-1 text-[13px] text-muted-foreground">
          <span>Or enter Date of Birth (optional check)</span>
          <input
            type="date"
            aria-label="Date of birth"
            value={dobInput}
            onChange={(e) => handleDobChange(e.target.value)}
            className="h-11 w-full rounded-lg border border-border bg-background px-3 font-mono text-[14px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </label>

        {isMinor ? (
          <div
            role="region"
            aria-label="Verifiable parental consent required"
            className="mt-2 space-y-3 rounded-lg border border-[#FBBF24]/45 bg-[#FBBF24]/10 p-3 text-[13px]"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-[#FBBF24]" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold text-foreground">
                  Verifiable Parental Consent required for Under-18 players
                </p>
                <p className="text-muted-foreground">
                  Direct unconsented data collection for minors is blocked. Behavioral tracking, profiling, and targeted
                  ads are hard-disabled for this session. A parent/guardian must verify consent via OTP, DigiLocker
                  (coming soon), or book the session under their own 18+ account.
                </p>
              </div>
            </div>

            {ageGate.status === "minor-guardian-consented" ? (
              <p className="flex items-center gap-2 rounded-md border border-[#34D399]/35 bg-[#34D399]/12 px-3 py-2 font-medium text-[#34D399]">
                <ShieldCheck size={16} aria-hidden="true" />
                Parental consent verified for guardian {ageGate.guardianName} ({ageGate.verificationMethod}).
              </p>
            ) : (
              <div className="space-y-2.5">
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    aria-label="Parent or guardian full name"
                    placeholder="Parent / guardian full name"
                    className="h-11 border-border bg-background text-[14px]"
                  />
                  <Input
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    aria-label="Parent or guardian mobile number"
                    placeholder="Guardian mobile (+91...)"
                    inputMode="tel"
                    className="h-11 border-border bg-background text-[14px]"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={sendDemoGuardianOtp}
                    className="nexus-btn-secondary min-h-11 rounded-lg px-3.5 text-[13px] font-medium"
                  >
                    {otpSent ? "Resend Guardian OTP" : "Send Guardian Phone OTP"}
                  </button>
                  <button
                    type="button"
                    onClick={() => verifyGuardianConsent("guardian-booked")}
                    className="nexus-btn-secondary min-h-11 rounded-lg px-3.5 text-[13px] font-medium"
                  >
                    Guardian-booked session
                  </button>
                  <span className="inline-flex min-h-11 items-center rounded-lg border border-dashed border-border px-3 text-[13px] text-muted-foreground">
                    DigiLocker Verification (Post-KYC)
                  </span>
                </div>
                {otpSent ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <Input
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      aria-label="Enter 6-digit guardian OTP"
                      placeholder="Enter OTP (demo: 123456)"
                      inputMode="numeric"
                      className="h-11 w-48 border-border bg-background font-mono text-[14px]"
                    />
                    <button
                      type="button"
                      onClick={() => verifyGuardianConsent("phone-otp-demo")}
                      className="nexus-btn-secondary min-h-11 rounded-lg border-primary/50 px-4 text-[13px] font-semibold text-primary"
                    >
                      Verify Guardian Consent
                    </button>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Standalone, unticked DPDP Consent & Terms Checkboxes */}
      <div className="space-y-2">
        <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-border bg-card/80 p-3 text-[13px] leading-5">
          <input
            type="checkbox"
            checked={consent.dpdpNoticeAccepted}
            onChange={(e) => updateConsentState({ dpdpNoticeAccepted: e.target.checked })}
            className="mt-0.5 size-5 shrink-0 accent-[#D08762]"
          />
          <span className="text-foreground/95">
            <strong>DPDP Consent:</strong> I consent to processing my name, contact, and booking details solely to
            reserve gaming café slots and issue receipts (withdrawable anytime).
          </span>
        </label>

        <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-border bg-card/80 p-3 text-[13px] leading-5">
          <input
            type="checkbox"
            checked={consent.termsAccepted}
            onChange={(e) => updateConsentState({ termsAccepted: e.target.checked })}
            className="mt-0.5 size-5 shrink-0 accent-[#D08762]"
          />
          <span className="text-foreground/95">
            I accept the Terms of Service (including Venue Rules &amp; Responsible Gaming) and the Refund &amp;
            Cancellation Policy.
          </span>
        </label>

        <div className="flex flex-wrap gap-2 pt-0.5">
          <Link
            href="/privacy"
            className="nexus-btn-secondary inline-flex min-h-11 items-center rounded-lg px-3 text-[13px] font-medium text-primary"
          >
            Read Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="nexus-btn-secondary inline-flex min-h-11 items-center rounded-lg px-3 text-[13px] font-medium text-primary"
          >
            Read Terms of Service
          </Link>
          <Link
            href="/refund-policy"
            className="nexus-btn-secondary inline-flex min-h-11 items-center rounded-lg px-3 text-[13px] font-medium text-primary"
          >
            Refund Policy
          </Link>
        </div>
      </div>

      {statusMessage ? (
        <p role="status" aria-live="polite" className="text-[13px] text-primary">
          {statusMessage}
        </p>
      ) : null}
    </section>
  );
}
