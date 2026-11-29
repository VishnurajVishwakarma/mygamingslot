"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@nexus/ui/components/ui/button";

export default function StudioError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("mygamingslot Studio route error", error); }, [error]);
  return <div className="mx-auto grid min-h-[55vh] max-w-lg place-items-center p-6"><div className="text-center"><span className="mx-auto grid size-12 place-items-center rounded-2xl border border-rose-400/20 bg-rose-400/10 text-rose-300"><AlertTriangle size={22} /></span><h1 className="mt-5 font-heading text-xl font-bold">This workspace could not load</h1><p className="mt-2 text-sm leading-6 text-studio-muted">The demo view hit an unexpected error. Your other Studio pages are still available.</p><Button onClick={reset} className="studio-primary-button mt-5 gap-2"><RotateCcw size={15} /> Try again</Button></div></div>;
}
