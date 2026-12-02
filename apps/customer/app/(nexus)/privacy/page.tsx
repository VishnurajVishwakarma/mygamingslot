import type { Metadata } from "next";
import { PrivacyPolicyView } from "@/components/legal/PrivacyPolicyView";
import { LEGAL_CONFIG } from "@/src/config/legal";

export const metadata: Metadata = {
  title: "Privacy Policy & DPDP Consent Notice",
  description: `DPDP Act 2023 privacy policy, data retention schedule, localStorage inventory, and Data Principal rights for ${LEGAL_CONFIG.brandName}.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return <PrivacyPolicyView />;
}
