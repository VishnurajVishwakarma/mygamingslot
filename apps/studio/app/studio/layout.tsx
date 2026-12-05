import type { ReactNode } from "react";
import { Suspense } from "react";
import type { Metadata } from "next";
import "./studio.css";
import { StudioProvider } from "@/components/studio/studio-provider";
import { StudioShell } from "@/components/studio/studio-shell";

export const metadata: Metadata = {
  title: { default: "Today", template: "%s · mygamingslot Studio" },
  description: "The operating workspace for Indian gaming cafés — Book My Game Studio.",
};

export default function StudioLayout({ children }: { children: ReactNode }) {
  return <StudioProvider><Suspense fallback={<div className="min-h-screen bg-background" aria-label="Loading mygamingslot Studio" />}><StudioShell>{children}</StudioShell></Suspense></StudioProvider>;
}
