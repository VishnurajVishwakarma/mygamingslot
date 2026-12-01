import { Suspense } from "react";
import { BookingsPage } from "@/components/nexus/bookings-page";

export default function Page() {
  return (
    <Suspense fallback={<div aria-label="Loading slot booking" aria-busy="true" className="skeleton-shimmer min-h-[36rem] rounded-xl" />}>
      <BookingsPage />
    </Suspense>
  );
}
