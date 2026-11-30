"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { resolveSafeCallbackUrl } from "@/lib/auth/callback-url";
import { loginSchema } from "@/lib/validations/auth";

type LoginInput = z.infer<typeof loginSchema>;

function getLoginErrorMessage(error?: string) {
  if (!error) {
    return "Invalid email or password.";
  }

  const err = error.toLowerCase();

  if (err.includes("email_not_verified") || err.includes("verify")) {
    return "Please verify your email before logging in.";
  }

  if (err.includes("account_disabled") || err.includes("disabled")) {
    return "This account has been disabled.";
  }

  if (err.includes("validation_error")) {
    return "Enter a valid email and password.";
  }

  if (err.includes("password_setup_required")) {
    return "Please use your invitation link to set your password first.";
  }

  return "Invalid email or password.";
}

export function LoginForm() {
  const router = useRouter();
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
  });

  const onSubmit = async (values: LoginInput) => {
    setIsSubmitting(true);

    try {
      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      if (result?.error) {
        toast.error(getLoginErrorMessage(result.error));
        return;
      }

      const response = await fetch("/api/auth/session");
      const session = (await response.json()) as { user?: { role?: string } };
      const role = session.user?.role;
      const callbackUrl = new URLSearchParams(window.location.search).get("callbackUrl");

      toast.success("Login successful.");
      router.push(resolveSafeCallbackUrl(callbackUrl, role));

      router.refresh();
    } catch {
      toast.error("Unable to log in right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="mt-8 grid gap-4" onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-2">
        <Label htmlFor="login-email">Email</Label>
        <Input id="login-email" placeholder="you@example.com" type="email" {...register("email")} />
        {errors.email?.message ? (
          <p className="text-destructive text-xs font-medium">{errors.email.message}</p>
        ) : null}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="login-password">Password</Label>
        <PasswordInput id="login-password" placeholder="Your password" {...register("password")} />
        {errors.password?.message ? (
          <p className="text-destructive text-xs font-medium">{errors.password.message}</p>
        ) : null}
      </div>
      <Button className="w-full h-12 rounded-xl text-base font-bold transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] hover:shadow-md bg-[#00c9a7] hover:bg-[#00b395] text-[#1a2b5f] flex items-center justify-center gap-2" disabled={isSubmitting} type="submit">
        {isSubmitting ? (
          <>
            <Loader2 className="size-5 animate-spin" />
            Logging in…
          </>
        ) : (
          "Login to Dashboard"
        )}
      </Button>
    </form>
  );
}
