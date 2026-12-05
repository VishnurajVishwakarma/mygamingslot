import type { Metadata } from "next";
import { StudioModulePage } from "@/components/studio/studio-module-page";

export const metadata: Metadata = {
  title: "Today",
};

export default function StudioOverviewRoute() {
  return <StudioModulePage moduleId="overview" />;
}
