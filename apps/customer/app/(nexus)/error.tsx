"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center px-5 text-center">
      <span className="mb-4 grid size-14 place-items-center rounded-2xl border border-rose-300/20 bg-rose-400/10 text-rose-300"><AlertTriangle size={23} /></span>
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Connection interrupted</p>
      <h1 className="mt-2 font-heading text-2xl font-bold">We hit a temporary snag</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Your arena data is safe. Try loading the page again.</p>
      <Button type="button" onClick={reset} className="mt-5 h-11 rounded-xl px-5"><RotateCcw size={16} /> Try again</Button>
    </div>
  );
}
