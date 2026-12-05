"use client";

import Link from "next/link";
import { useEffect, type ComponentType } from "react";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";
import { Panel, PageHeader } from "@/components/studio/studio-ui";
import { AnalyticsPage, AuditPage, FinancePage } from "@/components/studio/modules/insights";
import { BookingsPage, SessionsPage, StationsPage } from "@/components/studio/modules/operations";
import { CashPage, PosPage } from "@/components/studio/modules/payments";
import { CustomersPage, MembershipsPage, OutletsPage, StaffPage } from "@/components/studio/modules/people";
import { MarketplacePage, SettingsPage, SubscriptionPage } from "@/components/studio/modules/platform";
import { PackagesPage, PricingPage, WhatsappPage } from "@/components/studio/modules/pricing-growth";
import { TenancyPage } from "@/components/studio/modules/tenancy";
import { CommandPage } from "@/components/studio/modules/command";
import { OverviewPage } from "@/components/studio/modules/overview";
import { moduleById, moduleHref, type StudioModuleId } from "@/lib/studio-data";
import { useStudioStore } from "@/lib/studio-store";

const moduleComponents: Record<StudioModuleId, ComponentType> = {
  overview: OverviewPage,
  command: CommandPage,
  stations: StationsPage,
  sessions: SessionsPage,
  bookings: BookingsPage,
  pricing: PricingPage,
  whatsapp: WhatsappPage,
  packages: PackagesPage,
  pos: PosPage,
  cash: CashPage,
  customers: CustomersPage,
  memberships: MembershipsPage,
  finance: FinancePage,
  analytics: AnalyticsPage,
  staff: StaffPage,
  outlets: OutletsPage,
  tenancy: TenancyPage,
  marketplace: MarketplacePage,
  subscription: SubscriptionPage,
  audit: AuditPage,
  settings: SettingsPage,
};

export function StudioModulePage({ moduleId }: { moduleId: StudioModuleId }) {
  const role = useStudioStore((state) => state.role);
  const definition = moduleById(moduleId);
  const Page = moduleComponents[moduleId];

  useEffect(() => {
    if (definition) {
      document.title = `${definition.label} · mygamingslot Studio`;
    }
  }, [definition]);

  if (!definition) return <PageHeader title="Workspace unavailable" description="This Studio page could not be found." />;
  if (!definition.roles.includes(role)) {
    return (
      <div>
        <PageHeader title={definition.label} description={definition.description} eyebrow="Role preview" />
        <Panel className="mx-auto max-w-xl p-6 text-center sm:p-8">
          <span className="mx-auto grid size-11 place-items-center rounded-xl border border-studio-border bg-studio-raised text-studio-muted"><LockKeyhole size={19} /></span>
          <h2 className="mt-4 font-heading text-base font-bold">This page is hidden for {role}</h2>
          <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-studio-muted">The current role preview hides this page from navigation. Choose another demo role in the account menu to preview its view.</p>
          <Button nativeButton={false} render={<Link href={moduleHref("overview")} />} className="studio-primary-button mt-4 min-h-11 gap-2 text-xs">Back to Today <ArrowRight size={13} /></Button>
        </Panel>
      </div>
    );
  }
  return <Page />;
}
