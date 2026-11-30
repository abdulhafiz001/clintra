"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { setPasswordSchema } from "@/lib/validations/auth";
import type { z } from "zod";

type SetPasswordInput = z.infer<typeof setPasswordSchema>;

export function SetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SetPasswordInput>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: { token, password: "", confirmPassword: "" },
    mode: "onTouched",
  });

  const onSubmit = async (values: SetPasswordInput) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/set-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = (await response.json()) as { success?: boolean; error?: string; message?: string };
      if (!response.ok || !json.success) {
        toast.error(json.error ?? "Unable to set your password.");
        return;
      }
      toast.success(json.message ?? "Password set. You can now sign in.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Unable to set your password right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
      <input type="hidden" {...register("token")} />
      <div className="grid gap-2">
        <Label htmlFor="set-password">New password</Label>
        <PasswordInput id="set-password" placeholder="At least 8 characters" {...register("password")} />
        {errors.password ? <p className="text-xs text-red-500">{errors.password.message}</p> : null}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="confirm-set-password">Confirm password</Label>
        <PasswordInput id="confirm-set-password" placeholder="Repeat your new password" {...register("confirmPassword")} />
        {errors.confirmPassword ? <p className="text-xs text-red-500">{errors.confirmPassword.message}</p> : null}
      </div>
      <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
        {isSubmitting ? "Saving..." : "Set password"}
      </Button>
    </form>
  );
}
