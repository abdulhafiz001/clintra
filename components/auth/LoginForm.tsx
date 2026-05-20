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
import { getRoleRedirectPath } from "@/lib/auth/redirects";
import { loginSchema } from "@/lib/validations/auth";

type LoginInput = z.infer<typeof loginSchema>;

function getLoginErrorMessage(error?: string) {
  if (!error || error === "CredentialsSignin") {
    return "Invalid email or password.";
  }

  if (error.includes("verify")) {
    return "Please verify your email before logging in.";
  }

  return error;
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
      router.push(callbackUrl?.startsWith("/") ? callbackUrl : getRoleRedirectPath(role));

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
        <Input id="login-password" placeholder="Your password" type="password" {...register("password")} />
        {errors.password?.message ? (
          <p className="text-destructive text-xs font-medium">{errors.password.message}</p>
        ) : null}
      </div>
      <Button className="w-full" size="lg" disabled={isSubmitting} type="submit">
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Logging in…
          </>
        ) : (
          "Login"
        )}
      </Button>
    </form>
  );
}
