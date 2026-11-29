import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CustomerExperienceProvider } from "@nexus/experience/components/experience/customer-experience-provider";
import { BookingConfirmationPreview } from "@nexus/experience/components/experience/booking-confirmation/booking-confirmation-preview";

export const metadata: Metadata = { title: "Booking confirmation preview · mygamingslot", robots: { index: false, follow: false } };

export default function BookingConfirmationPreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <CustomerExperienceProvider><BookingConfirmationPreview /></CustomerExperienceProvider>;
}
