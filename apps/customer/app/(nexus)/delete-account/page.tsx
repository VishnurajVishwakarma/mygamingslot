import type { Metadata } from "next";
import { DeleteAccountView } from "@/components/legal/DeleteAccountView";
import { LEGAL_CONFIG } from "@/src/config/legal";

export const metadata: Metadata = {
  title: "Delete Account & Data Principal Rights",
  description: `Self-serve DPDP Act account deletion, JSON data export, consent withdrawal, and Data Principal nomination for ${LEGAL_CONFIG.brandName}.`,
  alternates: { canonical: "/delete-account" },
};

export default function DeleteAccountPage() {
  return <DeleteAccountView />;
}
