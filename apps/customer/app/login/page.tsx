"use client";

import Link from "next/link";
import { LoginForm } from "@/components/login-form";
import { MyGamingSlotMark } from "@nexus/ui/components/mygamingslot-mark";

export default function LoginPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link href="/" className="flex min-h-11 items-center gap-2.5 self-center rounded-lg px-2 font-heading text-base font-semibold tracking-[-0.02em] text-foreground">
          <span className="grid size-7 place-items-center text-foreground">
            <MyGamingSlotMark className="size-full" />
          </span>
          <span>mygamingslot<span className="text-primary">.</span></span>
        </Link>
        <LoginForm />
      </div>
    </div>
  );
}
