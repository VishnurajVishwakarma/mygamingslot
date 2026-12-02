"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Download, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { Card } from "@nexus/ui/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@nexus/ui/components/ui/dialog";
import { Input } from "@nexus/ui/components/ui/input";
import { LegalPageShell } from "@/components/legal/LegalPageShell";
import { LEGAL_CONFIG } from "@/src/config/legal";
import {
  clearAllLocalPlayerData,
  exportAllLocalPlayerData,
  saveDataNominee,
  updateConsentState,
  useDataNominee,
  useDpdpConsent,
} from "@/lib/privacy-consent";

export function DeleteAccountView() {
  const consent = useDpdpConsent();
  const nominee = useDataNominee();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deletedRef, setDeletedRef] = useState<string | null>(null);
  const [exportedPreview, setExportedPreview] = useState<string | null>(null);
  const [nomineeName, setNomineeName] = useState(nominee?.name ?? "");
  const [nomineeRelation, setNomineeRelation] = useState(nominee?.relationship ?? "");
  const [nomineeContact, setNomineeContact] = useState(nominee?.contact ?? "");
  const [actionNotice, setActionNotice] = useState("");

  function handleViewOrDownloadExport(download: boolean) {
    const payload = exportAllLocalPlayerData();
    const json = JSON.stringify(payload, null, 2);
    setExportedPreview(json);
    if (download) {
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mygamingslot-dpdp-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setActionNotice("Downloaded your local player & booking data JSON.");
    }
  }

  function handleSaveNominee(e: React.FormEvent) {
    e.preventDefault();
    if (!nomineeName.trim() || !nomineeRelation.trim() || !nomineeContact.trim()) {
      setActionNotice("Enter nominee full name, relationship, and email or phone.");
      return;
    }
    saveDataNominee({
      name: nomineeName.trim(),
      relationship: nomineeRelation.trim(),
      contact: nomineeContact.trim(),
    });
    setActionNotice("DPDP s.14 Data Principal nominee saved in this browser.");
  }

  function handleConfirmDeletion() {
    if (confirmText.trim().toUpperCase() !== "DELETE") return;
    clearAllLocalPlayerData();
    setConfirmOpen(false);
    setConfirmText("");
    setExportedPreview(null);
    const ref = `MGS-DEL-${String(Date.now()).slice(-6)}`;
    setDeletedRef(ref);
  }

  return (
    <LegalPageShell
      eyebrow="DPDP Act s.12–14 · Right to Erasure, Portability & Nomination"
      title="Delete Account & Data Principal Rights"
      summary="Exercise your DPDP Act rights directly: export your data, withdraw optional consent, nominate a representative, or permanently delete your local account data."
      activeHref="/delete-account"
    >
      {deletedRef ? (
        <Card role="status" aria-live="polite" className="rounded-xl border-[#34D399]/40 bg-[#34D399]/10 p-5 ring-0">
          <div className="flex items-start gap-3">
            <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-[#34D399]" aria-hidden="true" />
            <div className="space-y-2">
              <h2 className="font-heading text-[20px] font-semibold text-foreground">
                Account &amp; local data erased
              </h2>
              <p className="text-[14px] text-foreground/90">
                Erasure request reference: <strong className="font-mono text-primary">{deletedRef}</strong> · Timestamp:{" "}
                <span className="font-mono">{new Date().toISOString()}</span>.
              </p>
              <p className="text-[14px] text-muted-foreground">
                All local browser bookings, age/consent records, nominee data, and UI preferences have been cleared. If
                you also completed a paid GST invoice booking on a live server account, statutory tax/GST records are
                retained strictly for 8 years as required under the GST Act and Companies Act, 2013; contact{" "}
                <span className="font-mono text-foreground">{LEGAL_CONFIG.dpdpEmail}</span> for server-side confirmation.
              </p>
              <div className="pt-2">
                <Link href="/" className="nexus-btn-secondary inline-flex min-h-11 items-center rounded-lg px-4 text-[14px] font-medium">
                  Return to home
                </Link>
              </div>
            </div>
          </div>
        </Card>
      ) : null}

      {/* Data Export & Consent Withdrawal */}
      <Card className="rounded-xl border-border bg-card p-5 ring-0">
        <h2 className="font-heading text-[20px] font-semibold text-foreground">1. Export / View My Data &amp; Withdraw Consent</h2>
        <p className="mt-1 text-[14px] text-muted-foreground">
          Inspect or download everything stored in your browser, or withdraw optional marketing/analytics consent.
        </p>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => handleViewOrDownloadExport(false)}
            className="nexus-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-[14px] font-medium"
          >
            View my data
          </button>
          <button
            type="button"
            onClick={() => handleViewOrDownloadExport(true)}
            className="nexus-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-[14px] font-medium"
          >
            <Download size={16} aria-hidden="true" /> Export JSON
          </button>
          <button
            type="button"
            onClick={() => {
              updateConsentState({ optionalAnalyticsAccepted: false, marketingWhatsappAccepted: false });
              setActionNotice("Optional marketing and analytics consent withdrawn.");
            }}
            className="nexus-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-[14px] font-medium"
          >
            <ShieldCheck size={16} className="text-primary" aria-hidden="true" />
            {consent.optionalAnalyticsAccepted ? "Withdraw optional consent" : "Optional consent is off"}
          </button>
        </div>

        {exportedPreview ? (
          <pre className="mt-4 max-h-64 overflow-auto rounded-lg border border-border bg-background p-3 font-mono text-[13px] text-foreground">
            {exportedPreview}
          </pre>
        ) : null}
      </Card>

      {/* Data Principal Nominee (DPDP Act s.14) */}
      <Card className="rounded-xl border-border bg-card p-5 ring-0">
        <div className="flex items-start gap-2.5">
          <UserPlus size={18} className="mt-1 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <h2 className="font-heading text-[20px] font-semibold text-foreground">2. Nominate a Data Principal Representative (DPDP s.14)</h2>
            <p className="mt-1 text-[14px] text-muted-foreground">
              Nominate an individual authorized to exercise your data access or erasure rights in the event of death or
              incapacity.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveNominee} className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-[13px] font-medium">
              <span>Nominee full name</span>
              <Input
                value={nomineeName}
                onChange={(e) => setNomineeName(e.target.value)}
                placeholder="e.g. Priya Mehta"
                className="h-11 border-border bg-background"
              />
            </label>
            <label className="space-y-1 text-[13px] font-medium">
              <span>Relationship</span>
              <Input
                value={nomineeRelation}
                onChange={(e) => setNomineeRelation(e.target.value)}
                placeholder="e.g. Parent / Spouse"
                className="h-11 border-border bg-background"
              />
            </label>
            <label className="space-y-1 text-[13px] font-medium">
              <span>Nominee email or phone</span>
              <Input
                value={nomineeContact}
                onChange={(e) => setNomineeContact(e.target.value)}
                placeholder="nominee@example.com"
                className="h-11 border-border bg-background"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button type="submit" className="nexus-btn-secondary min-h-11 rounded-lg border-primary/50 px-4 text-[14px] font-semibold text-primary">
              Save nominee
            </button>
            {nominee ? (
              <button
                type="button"
                onClick={() => {
                  saveDataNominee(null);
                  setNomineeName("");
                  setNomineeRelation("");
                  setNomineeContact("");
                  setActionNotice("Nominee removed.");
                }}
                className="nexus-btn-secondary min-h-11 rounded-lg px-4 text-[14px] font-medium"
              >
                Remove nominee
              </button>
            ) : null}
          </div>
        </form>
      </Card>

      {actionNotice ? (
        <p role="status" aria-live="polite" className="text-[14px] font-medium text-primary">
          {actionNotice}
        </p>
      ) : null}

      {/* Permanent Account Deletion */}
      <Card className="rounded-xl border-[#F87171]/40 bg-card p-5 ring-0">
        <div className="flex items-start gap-3">
          <AlertTriangle size={20} className="mt-1 shrink-0 text-[#F87171]" aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="font-heading text-[20px] font-semibold text-foreground">3. Delete My Account &amp; Data</h2>
            <p className="text-[14px] leading-6 text-muted-foreground">
              This clears your local booking history, saved preferences, DPDP consent status, age-gate verification, and
              nominee records. Statutory GST/tax invoices, where issued, must be retained for 8 years under the GST Act
              and Companies Act, 2013.
            </p>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-[#F87171]/60 bg-[#F87171]/15 px-5 text-[15px] font-bold text-[#F87171] transition-colors hover:bg-[#F87171]/25 sm:w-auto"
            >
              <Trash2 size={17} aria-hidden="true" /> Delete my account &amp; data
            </button>
          </div>
        </div>
      </Card>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="rounded-2xl border border-border bg-card p-5 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-semibold">Confirm permanent deletion</DialogTitle>
            <DialogDescription className="text-[14px]">
              Type <strong className="font-mono text-foreground">DELETE</strong> below to erase all local account and
              booking data in this browser.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              aria-label="Type DELETE to confirm account deletion"
              placeholder="Type DELETE"
              className="h-11 border-border bg-background font-mono"
            />
          </div>
          <DialogFooter className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setConfirmOpen(false);
                setConfirmText("");
              }}
              className="nexus-btn-secondary min-h-12 flex-1 rounded-lg px-4 text-[14px] font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={confirmText.trim().toUpperCase() !== "DELETE"}
              onClick={handleConfirmDeletion}
              className="min-h-12 flex-1 rounded-lg bg-[#F87171] px-4 text-[14px] font-bold text-[#0D1418] transition-colors hover:bg-[#F87171]/90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Confirm erase
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </LegalPageShell>
  );
}
