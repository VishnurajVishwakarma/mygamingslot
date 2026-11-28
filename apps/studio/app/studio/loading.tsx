import { Skeleton } from "@nexus/ui/components/ui/skeleton";

export default function StudioLoading() {
  return <div className="space-y-6 p-1" aria-label="Loading Studio workspace"><Skeleton className="h-8 w-56 rounded-lg" /><Skeleton className="h-4 w-80 max-w-full rounded" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-32 rounded-xl" />)}</div><Skeleton className="h-[360px] rounded-xl" /></div>;
}
