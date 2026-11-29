import type { ReactNode } from "react";
import { CustomerExperienceProvider } from "@nexus/experience/components/experience/customer-experience-provider";
import { NexusProvider } from "@/components/nexus/nexus-provider";
import { NexusShell } from "@/components/nexus/nexus-shell";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <NexusProvider>
      <CustomerExperienceProvider>
        <NexusShell>{children}</NexusShell>
      </CustomerExperienceProvider>
    </NexusProvider>
  );
}
