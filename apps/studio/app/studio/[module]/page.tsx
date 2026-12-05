import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StudioLoading from "../loading";
import { StudioModulePage } from "@/components/studio/studio-module-page";
import { moduleById, type StudioModuleId } from "@/lib/studio-data";

type StudioModuleRouteProps = { params: Promise<{ module: string }> };

export async function generateMetadata({ params }: StudioModuleRouteProps): Promise<Metadata> {
  const { module } = await params;
  const definition = moduleById(module);
  if (!definition) return { title: "Workspace" };
  return {
    title: definition.label,
    description: definition.description,
  };
}

export default function StudioModuleRoute({ params }: StudioModuleRouteProps) {
  return <Suspense fallback={<StudioLoading />}><StudioModuleContent params={params} /></Suspense>;
}

async function StudioModuleContent({ params }: StudioModuleRouteProps) {
  const { module } = await params;
  const definition = moduleById(module);
  if (!definition || definition.id === "overview") notFound();
  return <StudioModulePage moduleId={definition.id as StudioModuleId} />;
}
