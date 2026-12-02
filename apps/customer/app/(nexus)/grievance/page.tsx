import type { Metadata } from "next";
import { GrievanceView } from "@/components/legal/GrievanceView";
import { LEGAL_CONFIG } from "@/src/config/legal";

export const metadata: Metadata = {
  title: "Grievance Officer & Contact",
  description: `Contact ${LEGAL_CONFIG.brandName} Grievance Redressal Officer (24h acknowledgment, 15-day resolution SLA) and DPDP privacy desk.`,
  alternates: { canonical: "/grievance" },
};

export default function GrievancePage() {
  return <GrievanceView />;
}
