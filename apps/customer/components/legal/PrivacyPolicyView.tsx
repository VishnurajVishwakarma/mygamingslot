"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Download, ShieldCheck, Trash2 } from "lucide-react";
import { Card } from "@nexus/ui/components/ui/card";
import { LegalPageShell } from "@/components/legal/LegalPageShell";
import { LEGAL_CONFIG } from "@/src/config/legal";
import {
  exportAllLocalPlayerData,
  updateConsentState,
  useAgeGate,
  useDpdpConsent,
} from "@/lib/privacy-consent";

type Lang = "en" | "hi" | "mr";

const langSummaries: Record<
  Exclude<Lang, "en">,
  { heading: string; badge: string; paragraphs: string[]; note: string }
> = {
  hi: {
    heading: "गोपनीयता नीति और DPDP अधिनियम 2023 सूचना (हिन्दी सारांश)",
    badge: "आठवीं अनुसूची सारांश · कानूनी समीक्षा लंबित",
    paragraphs: [
      `${LEGAL_CONFIG.brandName} (${LEGAL_CONFIG.legalEntityName}) गेमिंग कैफ़े में पीसी, PS5 और VR स्लॉट बुक करने के लिए केवल आवश्यक जानकारी (नाम, फ़ोन नंबर, ईमेल, बुकिंग इतिहास, भुगतान संदर्भ और शहर/स्थान) एकत्र करता है।`,
      "आपकी सहमति के बिना कोई विज्ञापन ट्रैकिंग नहीं की जाती। आप किसी भी समय सहमति वापस ले सकते हैं, अपना डेटा देख या डाउनलोड कर सकते हैं, डेटा प्रिंसिपल नॉमिनी जोड़ सकते हैं, या /delete-account पर जाकर अपना खाता और डेटा हटा सकते हैं।",
      `18 वर्ष से कम आयु के खिलाड़ियों के लिए माता-पिता/अभिभावक की सत्यापित सहमति अनिवार्य है और नाबालिगों के लिए कोई व्यवहार संबंधी ट्रैकिंग या विज्ञापन नहीं चलाए जाते। शिकायत अधिकारी: ${LEGAL_CONFIG.grievanceOfficerName} (${LEGAL_CONFIG.dpdpEmail}) — 24 घंटे में पावती और 15 दिनों में समाधान।`,
    ],
    note: "पूर्ण बाध्यकारी पाठ नीचे अंग्रेज़ी में उपलब्ध है; लॉन्च से पहले प्रमाणित हिन्दी अनुवाद अपडेट किया जाएगा।",
  },
  mr: {
    heading: "गोपनीयता धोरण आणि DPDP कायदा 2023 सूचना (मराठी सारांश)",
    badge: "आठवे परिशिष्ट सारांश · कायदेशीर पुनरावलोकन बाकी",
    paragraphs: [
      `${LEGAL_CONFIG.brandName} (${LEGAL_CONFIG.legalEntityName}) गेमिंग कॅफेमध्ये PC, PS5 आणि VR स्लॉट बुक करण्यासाठी फक्त आवश्यक माहिती (नाव, फोन नंबर, ईमेल, बुकिंग इतिहास, पेमेंट संदर्भ आणि शहर/स्थान) संकलित करते.`,
      "तुमच्या स्पष्ट संमतीशिवाय कोणतीही जाहिरात ट्रॅकिंग केली जात नाही. तुम्ही कधीही संमती मागे घेऊ शकता, तुमचा डेटा डाउनलोड करू शकता, नॉमिनी नेमू शकता किंवा /delete-account वर जाऊन खाते व डेटा कायमचा हटवू शकता.",
      `18 वर्षांखालील खेळाडूंसाठी पालक/पालकत्वाची सत्यापित संमती आवश्यक आहे आणि अल्पवयीन वापरकर्त्यांसाठी कोणतीही प्रोफायलिंग किंवा जाहिराती चालवल्या जात नाहीत. तक्रार निवारण अधिकारी: ${LEGAL_CONFIG.grievanceOfficerName} (${LEGAL_CONFIG.dpdpEmail}) — 24 तासांत पोचपावती आणि 15 दिवसांत निवारण.`,
    ],
    note: "संपूर्ण कायदेशीर मजकूर इंग्रजीमध्ये खाली उपलब्ध आहे; लाँचपूर्वी प्रमाणित मराठी भाषांतर जोडले जाईल.",
  },
};

export function PrivacyPolicyView() {
  const [lang, setLang] = useState<Lang>("en");
  const consent = useDpdpConsent();
  const ageGate = useAgeGate();
  const [notice, setNotice] = useState("");
  const isMinor = ageGate.status === "minor-blocked" || ageGate.status === "minor-guardian-consented";

  function handleExportData() {
    const data = exportAllLocalPlayerData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mygamingslot-data-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice("Your browser-stored personal & booking data was exported as JSON.");
  }

  return (
    <LegalPageShell
      eyebrow="DPDP Act 2023 · Data Principal Notice"
      title="Privacy Policy & DPDP Consent Notice"
      summary={`How ${LEGAL_CONFIG.legalEntityName} collects, uses, retains, and protects your personal data under India's Digital Personal Data Protection Act, 2023 and IT Rules.`}
      activeHref="/privacy"
    >
      {/* Language Switcher (English / Hindi / Marathi per DPDP Eighth Schedule) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
        <div>
          <p className="text-[14px] font-semibold text-foreground">Choose Notice Language (DPDP s.5(3))</p>
          <p className="text-[13px] text-muted-foreground">English complete · Hindi &amp; Marathi summary blocks ready</p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Privacy policy language selector">
          {(
            [
              { code: "en", label: "English" },
              { code: "hi", label: "हिन्दी (Hindi)" },
              { code: "mr", label: "मराठी (Marathi)" },
            ] as const
          ).map((item) => (
            <button
              key={item.code}
              type="button"
              aria-pressed={lang === item.code}
              onClick={() => setLang(item.code)}
              className={
                "min-h-11 rounded-lg border px-4 text-[13px] font-medium transition-colors lg:text-sm " +
                (lang === item.code
                  ? "border-primary bg-primary/15 text-primary"
                  : "border-border bg-background/60 text-foreground hover:border-primary/45")
              }
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {lang !== "en" ? (
        <Card className="rounded-xl border-primary/40 bg-card p-5 ring-0">
          <p className="text-[13px] font-medium text-primary">{langSummaries[lang].badge}</p>
          <h2 className="mt-1 font-heading text-[20px] font-semibold text-foreground">{langSummaries[lang].heading}</h2>
          <div className="mt-3 space-y-3 text-[15px] leading-7 text-foreground/90">
            {langSummaries[lang].paragraphs.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
          <p className="mt-4 border-t border-border pt-3 text-[13px] text-muted-foreground">{langSummaries[lang].note}</p>
        </Card>
      ) : null}

      {/* Self-Serve DPDP Controls Card */}
      <Card className="rounded-xl border-border bg-card p-5 ring-0">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-heading text-[20px] font-semibold text-foreground">Your Live Privacy &amp; Consent Controls</h2>
            <p className="mt-1 text-[13px] text-muted-foreground lg:text-sm">
              Withdraw consent, export your data, manage your nominee, or erase your account anytime.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background/60 px-3 py-1.5 font-mono text-[13px] text-foreground">
            <ShieldCheck size={15} className="text-[#34D399]" aria-hidden="true" />
            {consent.dpdpNoticeAccepted ? "Consent active" : "Consent pending"}
          </span>
        </div>

        <div className="mt-4 space-y-2.5">
          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg border border-border bg-background/50 px-3.5 py-2.5 text-[14px]">
            <span>
              Core booking &amp; DPDP processing consent{" "}
              <span className="block text-[13px] text-muted-foreground">
                Required only to hold/book gaming slots and issue digital tickets
              </span>
            </span>
            <input
              type="checkbox"
              checked={consent.dpdpNoticeAccepted}
              onChange={(e) => {
                updateConsentState({ dpdpNoticeAccepted: e.target.checked });
                setNotice(
                  e.target.checked
                    ? "DPDP core booking consent recorded."
                    : "DPDP booking consent withdrawn. Existing tickets remain viewable locally.",
                );
              }}
              className="size-5 shrink-0 accent-[#D08762]"
            />
          </label>

          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg border border-border bg-background/50 px-3.5 py-2.5 text-[14px]">
            <span>
              Optional WhatsApp slot alerts &amp; product analytics{" "}
              <span className="block text-[13px] text-muted-foreground">
                {isMinor
                  ? "Hard-disabled for under-18 sessions (DPDP Act s.9(3))"
                  : "Optional — unticked by default; withdraw anytime"}
              </span>
            </span>
            <input
              type="checkbox"
              disabled={isMinor}
              checked={!isMinor && consent.optionalAnalyticsAccepted}
              onChange={(e) => {
                updateConsentState({ optionalAnalyticsAccepted: e.target.checked });
                setNotice(e.target.checked ? "Optional alerts/analytics enabled." : "Optional alerts/analytics withdrawn.");
              }}
              className="size-5 shrink-0 accent-[#D08762] disabled:opacity-40"
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExportData}
            className="nexus-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-[14px] font-medium"
          >
            <Download size={16} aria-hidden="true" /> Export my data (JSON)
          </button>
          <Link
            href="/delete-account"
            className="nexus-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-lg border-[#F87171]/40 px-4 text-[14px] font-medium text-[#F87171] hover:bg-[#F87171]/10"
          >
            <Trash2 size={16} aria-hidden="true" /> Delete account &amp; nominate rights
          </Link>
        </div>

        {notice ? (
          <p role="status" aria-live="polite" className="mt-3 flex items-center gap-2 text-[13px] text-[#34D399]">
            <CheckCircle2 size={15} aria-hidden="true" /> {notice}
          </p>
        ) : null}
      </Card>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">1. Data Fiduciary Identity &amp; Contact</h2>
        <p>
          <strong>{LEGAL_CONFIG.legalEntityName}</strong> (&ldquo;{LEGAL_CONFIG.brandName}&rdquo; / &ldquo;Book My Game&rdquo;),
          having its registered office at <strong>{LEGAL_CONFIG.registeredIndianAddress}</strong>, acts as the{" "}
          <strong>Data Fiduciary</strong> under the Digital Personal Data Protection Act, 2023 (&ldquo;DPDP Act&rdquo;).
          For all privacy requests or to contact our Data Protection / Grievance Officer, write to{" "}
          <span className="font-mono text-primary">{LEGAL_CONFIG.dpdpEmail}</span> or visit{" "}
          <Link href="/grievance" className="text-primary underline underline-offset-4">
            /grievance
          </Link>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">2. Personal Data Collected &amp; Specific Purposes</h2>
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[560px] text-left text-[14px]">
            <thead className="border-b border-border bg-background/60 text-[13px] text-muted-foreground">
              <tr>
                <th className="p-3.5 font-semibold">Category</th>
                <th className="p-3.5 font-semibold">Data Points</th>
                <th className="p-3.5 font-semibold">Purpose (DPDP s.4–6)</th>
                <th className="p-3.5 font-semibold">Retention Window</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="p-3.5 font-medium">Account &amp; Identity</td>
                <td className="p-3.5 text-muted-foreground">Name, phone number, email, 18+ / DOB verification</td>
                <td className="p-3.5 text-muted-foreground">Create account, prevent duplicate/minor abuse, venue reception check-in</td>
                <td className="p-3.5 text-muted-foreground">Active account + up to 30 days after deletion request</td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium">Booking &amp; Station History</td>
                <td className="p-3.5 text-muted-foreground">Gaming café, game, date, slot time, station IDs, ticket ref</td>
                <td className="p-3.5 text-muted-foreground">Reserve stations, enforce 2h cancellation window, prevent double booking</td>
                <td className="p-3.5 text-muted-foreground">Up to 3 years for support disputes (or erased earlier upon request)</td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium">Payment &amp; Tax References</td>
                <td className="p-3.5 text-muted-foreground">UPI/Zoho transaction ID, GST invoice details (no raw card/CVV stored)</td>
                <td className="p-3.5 text-muted-foreground">Reconcile UPI payments, process 5–7 day refunds, statutory GST compliance</td>
                <td className="p-3.5 text-muted-foreground">8 years as mandated under GST Act &amp; Companies Act, 2013</td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium">Approximate Location</td>
                <td className="p-3.5 text-muted-foreground">Selected city (e.g., Mumbai) or neighbourhood filter</td>
                <td className="p-3.5 text-muted-foreground">Show nearby gaming cafés and distance calculations</td>
                <td className="p-3.5 text-muted-foreground">Session / UI preference only</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">3. Named Data Processors &amp; Cross-Border Disclosures</h2>
        <p>We do not sell your personal data. We share necessary data strictly with these processors and your chosen gaming café:</p>
        <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
          {LEGAL_CONFIG.dataProcessors.map((proc) => (
            <li key={proc.name}>
              <strong className="text-foreground">{proc.name}:</strong> {proc.role} ({proc.region}).
            </li>
          ))}
          <li>
            <strong className="text-foreground">Selected Gaming Café Partner:</strong> Receives your booking reference,
            station IDs, slot time, and player name/contact solely to honour your reserved PC, PS5, or VR station.
          </li>
        </ul>
        <p className="text-muted-foreground">
          Where edge delivery or optional messaging involves cross-border servers outside India, transfers comply with
          Government of India DPDP Act s.16 rules and standard contractual safeguards.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">4. Children&apos;s Data Protection (DPDP Act s.9)</h2>
        <p>
          Users under 18 years of age cannot create an account or submit personal data without{" "}
          <strong>Verifiable Parental Consent</strong>. We strictly prohibit behavioural monitoring, tracking, profiling,
          or targeted advertising directed at children.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">5. Your Data Principal Rights &amp; Breach Notification</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
          <li><strong className="text-foreground">Right to Access &amp; Summary:</strong> Export your data above or request a summary from {LEGAL_CONFIG.dpdpEmail}.</li>
          <li><strong className="text-foreground">Right to Correction &amp; Erasure:</strong> Update details on <Link href="/profile" className="text-primary underline">/profile</Link> or erase account data on <Link href="/delete-account" className="text-primary underline">/delete-account</Link>.</li>
          <li><strong className="text-foreground">Right to Withdraw Consent:</strong> Toggle off consent at any time; withdrawal does not affect statutory tax records.</li>
          <li><strong className="text-foreground">Right to Nominate (DPDP s.14):</strong> Designate a nominee on <Link href="/delete-account" className="text-primary underline">/delete-account</Link> to exercise rights in case of death or incapacity.</li>
          <li><strong className="text-foreground">Right to Grievance Redressal:</strong> Contact <Link href="/grievance" className="text-primary underline">/grievance</Link> (24-hour acknowledgment, 15-day resolution) before approaching the Data Protection Board of India.</li>
          <li><strong className="text-foreground">Personal Data Breach Notification:</strong> In the event of any personal data breach, we will notify the Data Protection Board of India and each affected user without undue delay in accordance with DPDP Act s.8(6).</li>
        </ul>
      </section>

      <section id="storage-keys" className="space-y-3">
        <h2 className="font-heading text-[20px] font-semibold lg:text-[24px]">6. First-Party Browser Storage (<code className="font-mono">localStorage</code>) Inventory</h2>
        <p className="text-muted-foreground">
          Currently, {LEGAL_CONFIG.brandName} uses zero third-party ad cookies. Only the first-party keys below are
          stored in your browser:
        </p>
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[540px] text-left text-[14px]">
            <thead className="border-b border-border bg-background/60 text-[13px] text-muted-foreground">
              <tr>
                <th className="p-3.5 font-semibold">Storage Key</th>
                <th className="p-3.5 font-semibold">Category</th>
                <th className="p-3.5 font-semibold">Purpose &amp; Retention</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {LEGAL_CONFIG.localStorageKeys.map((item) => (
                <tr key={item.key}>
                  <td className="p-3.5 font-mono text-[13px] text-primary">{item.key}</td>
                  <td className="p-3.5 font-medium">{item.category}</td>
                  <td className="p-3.5 text-muted-foreground">
                    {item.purpose} <span className="block text-[13px]">Retention: {item.retention}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </LegalPageShell>
  );
}
