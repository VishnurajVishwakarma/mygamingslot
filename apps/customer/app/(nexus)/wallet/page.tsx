import type { Metadata } from "next";
import { WalletPage } from "@/components/nexus/wallet-page";

export const metadata: Metadata = {
  title: "Booking Receipts & GST Invoices",
  description: "View itemized GST booking receipts and partner promo discounts on mygamingslot.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <WalletPage />;
}
