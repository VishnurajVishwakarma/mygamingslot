import { Suspense } from "react";
import { ExplorePage } from "@/components/nexus/explore-page";

export default function Page() {
  return (
    <Suspense fallback={<div aria-label="Loading arena discovery" aria-busy="true" className="skeleton-shimmer min-h-[32rem] rounded-[22px]" />}>
      <ExplorePage />
    </Suspense>
  );
}
