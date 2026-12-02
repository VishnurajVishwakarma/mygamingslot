import type { Metadata } from "next";
import { ProfilePage } from "@/components/nexus/profile-page";

export const metadata: Metadata = {
  title: "Player Profile & Saved Gaming Cafes",
  description: "Manage your saved gaming cafes, recent sessions, and preferences.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <ProfilePage />;
}
