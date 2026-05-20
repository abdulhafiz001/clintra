"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Loader2, Mail } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/shared/ToastProvider";

type ApiResponse = {
  success: boolean;
  message?: string;
  error?: string;
};

export function VerifyEmailCard() {
  const searchParams = useSearchParams();
  const toast = useToast();
  const emailFromUrl = useMemo(() => searchParams.get("email") ?? "", [searchParams]);
  const [email, setEmail] = useState(emailFromUrl);
  const [isSending, setIsSending] = useState(false);

  const resend = async () => {
    if (!email) {
      toast.error("Enter your email address first.");
      return;
    }

    setIsSending(true);

    try {
      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = (await response.json()) as ApiResponse;

      if (!response.ok || !result.success) {
        toast.error(result.error ?? "Unable to resend verification email.");
        return;
      }

      toast.success(result.message ?? "Verification email sent.");
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Card className="shadow-card border-border text-center">
      <CardHeader className="space-y-2">
        <div className="bg-primary/10 text-primary mx-auto flex size-16 items-center justify-center rounded-full">
          <Mail className="size-8" />
        </div>
        <CardTitle className="font-display text-2xl">Check your email</CardTitle>
        <CardDescription className="text-balance">
          We sent a verification link to your email. Click it to activate your account and continue onboarding.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-left">
        <div className="grid gap-2">
          <Label htmlFor="verify-email-input">Email address</Label>
          <Input
            id="verify-email-input"
            placeholder="you@example.com"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <Button className="w-full" disabled={isSending} type="button" onClick={resend}>
          {isSending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Sending…
            </>
          ) : (
            "Resend verification email"
          )}
        </Button>
        <p className="text-muted-foreground text-center text-sm">The link expires in 24 hours.</p>
      </CardContent>
      <CardFooter className="flex justify-center pt-0">
        <ButtonLink href="/login" variant="ghost" className="font-semibold">
          Back to login
        </ButtonLink>
      </CardFooter>
    </Card>
  );
}
