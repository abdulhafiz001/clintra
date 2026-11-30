"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";

const resetFormSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(8, "Confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type ResetFormInput = z.infer<typeof resetFormSchema>;

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetFormInput>({
    resolver: zodResolver(resetFormSchema),
    mode: "onTouched",
  });

  const onSubmit = async (values: ResetFormInput) => {
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: values.password, confirmPassword: values.confirmPassword }),
      });
      const result = (await response.json()) as { success: boolean; message?: string; error?: string };

      if (!response.ok || !result.success) {
        toast.error(result.error ?? "Unable to reset password.");
        return;
      }

      toast.success(result.message ?? "Password reset successful.");
      router.push("/login");
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-2">
        <Label htmlFor="reset-password">New password</Label>
        <PasswordInput id="reset-password" placeholder="Minimum 8 characters" {...register("password")} />
        {errors.password?.message ? (
          <p className="text-destructive text-xs font-medium">{errors.password.message}</p>
        ) : null}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="reset-password-confirm">Confirm password</Label>
        <PasswordInput id="reset-password-confirm" placeholder="Repeat your password" {...register("confirmPassword")} />
        {errors.confirmPassword?.message ? (
          <p className="text-destructive text-xs font-medium">{errors.confirmPassword.message}</p>
        ) : null}
      </div>
      <Button className="w-full" disabled={isSubmitting} type="submit">
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Resetting…
          </>
        ) : (
          "Reset password"
        )}
      </Button>
    </form>
  );
}
