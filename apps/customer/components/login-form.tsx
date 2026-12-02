"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@nexus/ui/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@nexus/ui/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@nexus/ui/components/ui/field";
import { Input } from "@nexus/ui/components/ui/input";
import { AgeAndConsentGate, useComplianceGateReady } from "@/components/legal/AgeAndConsentGate";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter();
  const { isReady } = useComplianceGateReady();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submittedNotice, setSubmittedNotice] = useState("");

  function handleSignIn(event: React.FormEvent) {
    event.preventDefault();
    if (!isReady) {
      setSubmittedNotice("Complete the 18+ / parental consent gate and check both DPDP & Terms boxes first.");
      return;
    }
    setSubmittedNotice("Consent verified. Redirecting to your bookings...");
    window.setTimeout(() => router.push("/bookings"), 450);
  }

  return (
    <div className={cn("nexus-app flex flex-col gap-5", className)} {...props}>
      <Card className="rounded-xl border-border bg-card ring-0">
        <CardHeader className="text-center">
          <CardTitle className="font-heading text-xl font-semibold">Sign in or create account</CardTitle>
          <CardDescription className="text-[14px]">
            Access your gaming café bookings and digital tickets
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignIn} className="space-y-4">
            <AgeAndConsentGate contextLabel="signup" />

            <FieldGroup>
              <Field>
                <button
                  type="button"
                  disabled={!isReady}
                  onClick={() => handleSignIn({ preventDefault: () => {} } as React.FormEvent)}
                  className="nexus-btn-secondary inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg text-[14px] font-medium disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="size-4" aria-hidden="true">
                    <path
                      d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"
                      fill="currentColor"
                    />
                  </svg>
                  Continue with Apple
                </button>
                <button
                  type="button"
                  disabled={!isReady}
                  onClick={() => handleSignIn({ preventDefault: () => {} } as React.FormEvent)}
                  className="nexus-btn-secondary inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg text-[14px] font-medium disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="size-4" aria-hidden="true">
                    <path
                      d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                      fill="currentColor"
                    />
                  </svg>
                  Continue with Google
                </button>
              </Field>
              <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
                Or continue with email
              </FieldSeparator>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="player@mygamingslot.com"
                  className="h-11 rounded-lg"
                  required
                />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <Link
                    href="/grievance"
                    className="ml-auto inline-flex min-h-11 items-center text-[13px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Account help
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 rounded-lg"
                  required
                />
              </Field>
              <Field>
                <button
                  type="submit"
                  disabled={!isReady}
                  className="nexus-btn-primary min-h-12 w-full rounded-lg text-[15px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Continue &amp; sign in
                </button>
                {submittedNotice ? (
                  <p role="status" aria-live="polite" className="mt-2 flex items-center justify-center gap-1.5 text-[13px] text-primary">
                    <CheckCircle2 size={14} aria-hidden="true" /> {submittedNotice}
                  </p>
                ) : null}
                <FieldDescription className="text-center">
                  <Link href="/" className="inline-flex min-h-11 items-center text-primary hover:underline">
                    Return to gaming cafés
                  </Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center text-[13px] text-muted-foreground">
        Demo sign-in surface. Local bookings work without an account once DPDP consent and age verification are confirmed.
      </FieldDescription>
    </div>
  );
}
