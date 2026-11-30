"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { changePasswordSchema } from "@/lib/validations/profile";

type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export function ChangePasswordCard() {
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onTouched",
  });

  async function onSubmit(values: ChangePasswordInput) {
    setSaving(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Could not update your password.");
        return;
      }
      toast.success("Password updated.");
      reset();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="overflow-hidden rounded-3xl border-slate-100 shadow-sm">
      <CardHeader className="border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#1a6fd4]/10 text-[#1a6fd4]">
            <KeyRound className="size-5" />
          </div>
          <div>
            <CardTitle className="font-display text-lg">Password & security</CardTitle>
            <CardDescription>Keep your account secure with a strong password.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <form className="grid max-w-lg gap-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-2">
            <Label htmlFor="current-pw">Current password</Label>
            <PasswordInput
              id="current-pw"
              autoComplete="current-password"
              className="h-11 rounded-xl"
              {...register("currentPassword")}
            />
            {errors.currentPassword?.message ? (
              <p className="text-destructive text-xs font-medium">{errors.currentPassword.message}</p>
            ) : null}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="new-pw">New password</Label>
            <PasswordInput
              id="new-pw"
              autoComplete="new-password"
              className="h-11 rounded-xl"
              {...register("newPassword")}
            />
            {errors.newPassword?.message ? (
              <p className="text-destructive text-xs font-medium">{errors.newPassword.message}</p>
            ) : null}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="confirm-pw">Confirm new password</Label>
            <PasswordInput
              id="confirm-pw"
              autoComplete="new-password"
              className="h-11 rounded-xl"
              {...register("confirmPassword")}
            />
            {errors.confirmPassword?.message ? (
              <p className="text-destructive text-xs font-medium">{errors.confirmPassword.message}</p>
            ) : null}
          </div>
          <div className="flex items-start gap-2 rounded-2xl border border-[#00c9a7]/20 bg-[#00c9a7]/5 p-3 text-xs text-slate-600">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#00a893]" />
            Use at least 8 characters with a mix of letters and numbers.
          </div>
          <Button
            type="submit"
            disabled={saving}
            className="h-11 w-fit rounded-xl bg-[#00c9a7] px-6 text-sm font-bold text-[#1a2b5f] hover:bg-[#00b395]"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : "Update password"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
