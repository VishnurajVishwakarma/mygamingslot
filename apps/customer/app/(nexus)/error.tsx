"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center px-5 text-center">
      <span className="mb-4 grid size-12 place-items-center rounded-xl border border-destructive/25 bg-destructive/10 text-destructive"><AlertTriangle size={20} strokeWidth={1.75} /></span>
      <p className="text-xs font-medium text-primary">Connection interrupted</p>
      <h1 className="mt-2 font-heading text-2xl font-semibold">We hit a temporary snag</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Your arena data is safe. Try loading the page again</p>
      <Button type="button" onClick={reset} className="mt-5 h-10 rounded-lg px-5"><RotateCcw size={16} strokeWidth={1.75} /> Try again</Button>
    </div>
  );
}
