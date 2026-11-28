import type { ReactNode } from "react";
import { NexusProvider } from "@/components/nexus/nexus-provider";
import { NexusShell } from "@/components/nexus/nexus-shell";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <NexusProvider>
      <NexusShell>{children}</NexusShell>
    </NexusProvider>
  );
}
