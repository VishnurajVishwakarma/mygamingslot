import type { ReactNode } from "react";
import { Suspense } from "react";
import type { Metadata } from "next";
import "./studio.css";
import { StudioProvider } from "@/components/studio/studio-provider";
import { StudioShell } from "@/components/studio/studio-shell";

export const metadata: Metadata = {
  title: { default: "NEXUS Studio", template: "%s · NEXUS Studio" },
  description: "The operating workspace for NEXUS gaming venues.",
};

export default function StudioLayout({ children }: { children: ReactNode }) {
  return <StudioProvider><Suspense fallback={<div className="min-h-screen bg-background" aria-label="Loading NEXUS Studio" />}><StudioShell>{children}</StudioShell></Suspense></StudioProvider>;
}
