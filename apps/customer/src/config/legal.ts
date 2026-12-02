export type ZohoFeeRefundHandling = "absorbed" | "deducted";

export const LEGAL_CONFIG = {
  brandName: "mygamingslot",
  productTagline: "Book My Game",
  siteUrl: "https://www.mygamingslot.com",

  // Replace bracketed placeholders before production legal sign-off
  legalEntityName: "[LEGAL_ENTITY_NAME]",
  registeredIndianAddress: "[REGISTERED_INDIAN_ADDRESS]",
  platformGstin: "[PLATFORM_GSTIN]",
  cinOrRegistration: "[CIN_OR_LLPIN_PLACEHOLDER]",

  // Grievance Redressal Officer (IT Rules 2021 & Consumer Protection E-Commerce Rules 2020)
  grievanceOfficerName: "[GRIEVANCE_OFFICER_NAME]",
  grievanceEmail: "[GRIEVANCE_EMAIL]",
  grievancePhone: "[GRIEVANCE_PHONE]",
  grievanceHours: "Monday – Saturday, 10:00 AM – 6:00 PM IST",

  // Data Protection / DPDP Act 2023 contact
  dpdpEmail: "[DPDP_EMAIL]",

  // Statutory SLAs & Cancellation / Refund rules
  grievanceAckHours: 24,
  grievanceResolutionDays: 15,
  cancellationCutoffHours: 2,
  cancellationCutoffMinutes: 120,
  refundTimelineBusinessDays: "5–7 business days",

  // Payments, Fees & GST (Open-platform "Book My Show for gaming" economics)
  paymentAggregatorName: "Zoho Payments (PCI-DSS SAQ-A Hosted Checkout)",
  zohoOnlineUpiFeeLabel: "~0.59% (0.50% + 18% GST)",
  /**
   * Controls whether Zoho's ~0.59% online UPI gateway fee is absorbed by the platform
   * or deducted on eligible >=2h cancellations. Confirm final policy with CA/Legal.
   */
  zohoFeeOnEligibleRefund: "absorbed" as ZohoFeeRefundHandling,
  platformCommissionPercent: 0,
  walkInFeeRupees: 0,
  settlementCycle: "T+1 direct settlement to Venue Partner bank/UPI",
  gstRatePercent: 18,
  defaultSacCode: "999652 (confirm with CA)",
  venueGstinPlaceholder: "[VENUE_GSTIN]",
  invoiceNumberPrefix: "MGS-INV-",

  // RBI PPI safety: keep simulated stored-value wallet disabled for Indian launch MVP
  enableSimulatedStoredWallet: false,

  // Analytics / marketing pixels: currently disabled; toggle only with explicit opt-in & 18+ check
  analyticsPixelsEnabled: false,

  jurisdictionCity: "Mumbai, Maharashtra",
  governingLaw: "Laws of the Republic of India",
  nationalConsumerHelplineUrl: "https://consumerhelpline.gov.in/",

  lastUpdated: "December 3, 2026",
  policyVersion: "v1.0-india-launch",

  dataProcessors: [
    {
      name: "Zoho Payments",
      role: "RBI-authorized Payment Aggregator (hosted UPI Intent/QR & Cards checkout)",
      region: "India (Zoho Corp India data centers)",
    },
    {
      name: "WhatsApp Business API (optional alert channel)",
      role: "Booking confirmations and 2-hour slot reminders (opt-in only)",
      region: "Global / Meta Cloud infrastructure",
    },
    {
      name: "Vercel Inc.",
      role: "Web application edge hosting and static asset delivery",
      region: "Global Edge / Mumbai (bom1) region",
    },
  ],

  localStorageKeys: [
    {
      key: "nexus-customer-bookings-v1",
      category: "Essential",
      purpose: "Stores your local booking history, station IDs, and digital booking tickets in this browser.",
      retention: "Until you cancel/delete your data or clear browser storage",
    },
    {
      key: "nexus-theme",
      category: "Essential UI",
      purpose: "Remembers dark or light theme appearance preference.",
      retention: "Persistent until changed or cleared",
    },
    {
      key: "nexus-experience-preferences",
      category: "Essential UI",
      purpose: "Remembers optional sound, haptics, and reduced-motion accessibility settings.",
      retention: "Persistent until reset or cleared",
    },
    {
      key: "mgs-dpdp-consent-v1",
      category: "Compliance",
      purpose: "Records your DPDP Act consent timestamp, policy version, and optional analytics opt-in.",
      retention: "Until consent is withdrawn or account data is erased",
    },
    {
      key: "mgs-age-gate-v1",
      category: "Compliance (DPDP s.9)",
      purpose: "Records 18+ verification or Verifiable Parental Consent status to protect minors.",
      retention: "Until erased via /delete-account",
    },
    {
      key: "mgs-privacy-nominee-v1",
      category: "Compliance (DPDP s.14)",
      purpose: "Stores your designated Data Principal nominee details if configured.",
      retention: "Until removed or account data is erased",
    },
  ],
} as const;

export function getZohoFeeDisclosureText(): string {
  if (LEGAL_CONFIG.zohoFeeOnEligibleRefund === "absorbed") {
    return `Zoho Payments charges ${LEGAL_CONFIG.zohoOnlineUpiFeeLabel} on online UPI transactions. For cancellations made at least ${LEGAL_CONFIG.cancellationCutoffHours} hours before slot start, ${LEGAL_CONFIG.brandName} absorbs this payment gateway fee so you receive a 100% refund of the amount paid (configurable policy prior to launch).`;
  }
  return `Zoho Payments charges a non-refundable ${LEGAL_CONFIG.zohoOnlineUpiFeeLabel} processing fee on online UPI transactions. For cancellations made at least ${LEGAL_CONFIG.cancellationCutoffHours} hours before slot start, the station booking amount is refunded less Zoho's non-refundable gateway fee.`;
}
