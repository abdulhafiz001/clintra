"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { CLINIC_TYPES, NIGERIAN_STATES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { clinicRegistrationSchema } from "@/lib/validations/auth";

type ClinicRegistrationInput = z.input<typeof clinicRegistrationSchema>;
type ClinicRegistrationOutput = z.output<typeof clinicRegistrationSchema>;
type ApiResponse = { success: boolean; message?: string; error?: string; data?: { redirectTo?: string } };

const selectClass = cn(
  "border-input bg-background text-foreground h-8 w-full rounded-lg border px-2.5 py-1 text-sm outline-none md:text-sm",
  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
);

export function ClinicRegistrationForm() {
  const router = useRouter();
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ClinicRegistrationInput, unknown, ClinicRegistrationOutput>({
    resolver: zodResolver(clinicRegistrationSchema),
    defaultValues: { clinicType: "general", state: "Lagos", acceptedTerms: false, confirmedRealClinic: false },
  });

  const onSubmit = async (values: ClinicRegistrationOutput) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/register/clinic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = (await response.json()) as ApiResponse;
      if (!response.ok || !result.success) {
        toast.error(result.error ?? "Unable to create clinic account.");
        return;
      }
      toast.success(result.message ?? "Clinic account created.");
      router.push(result.data?.redirectTo ?? "/verify-email");
    } catch {
      toast.error("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="grid gap-6" onSubmit={handleSubmit(onSubmit)}>
      <div className="bg-muted/50 rounded-lg border px-4 py-3 text-sm font-semibold">Step 1 of 3 — Clinic details</div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Clinic name" id="clinicName" error={errors.clinicName?.message}>
          <Input id="clinicName" placeholder="Riverside Family Clinic" {...register("clinicName")} />
        </Field>
        <Field label="Clinic email" id="clinicEmail" error={errors.clinicEmail?.message}>
          <Input id="clinicEmail" placeholder="clinic@example.com" type="email" {...register("clinicEmail")} />
        </Field>
        <Field label="Phone number" id="phone" error={errors.phone?.message}>
          <Input id="phone" placeholder="08012345678" {...register("phone")} />
        </Field>
        <Field label="City / LGA" id="city" error={errors.city?.message}>
          <Input id="city" placeholder="Ikeja" {...register("city")} />
        </Field>
        <Field label="Clinic type" id="clinicType" error={errors.clinicType?.message}>
          <select id="clinicType" className={cn(selectClass, "capitalize")} {...register("clinicType")}>
            {CLINIC_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </Field>
        <Field label="State" id="state" error={errors.state?.message}>
          <select id="state" className={selectClass} {...register("state")}>
            {NIGERIAN_STATES.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Separator />
      <div className="bg-muted/50 rounded-lg border px-4 py-3 text-sm font-semibold">Step 2 of 3 — Admin account</div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Admin full name" id="adminFullName" error={errors.adminFullName?.message}>
          <Input id="adminFullName" placeholder="Your full name" {...register("adminFullName")} />
        </Field>
        <Field label="Password" id="password" error={errors.password?.message}>
          <Input id="password" placeholder="Minimum 8 characters" type="password" {...register("password")} />
        </Field>
        <Field label="Confirm password" id="confirmPassword" error={errors.confirmPassword?.message} className="sm:col-span-2">
          <Input id="confirmPassword" placeholder="Repeat your password" type="password" {...register("confirmPassword")} />
        </Field>
      </div>

      <Separator />
      <div className="bg-muted/50 rounded-lg border px-4 py-3 text-sm font-semibold">Step 3 of 3 — Terms</div>
      <Controller
        name="acceptedTerms"
        control={control}
        render={({ field }) => (
          <TermsRow
            id="acceptedTerms"
            error={errors.acceptedTerms?.message}
            checked={!!field.value}
            onCheckedChange={field.onChange}
            label="I agree to the Terms of Service and Privacy Policy"
          />
        )}
      />
      <Controller
        name="confirmedRealClinic"
        control={control}
        render={({ field }) => (
          <TermsRow
            id="confirmedRealClinic"
            error={errors.confirmedRealClinic?.message}
            checked={!!field.value}
            onCheckedChange={field.onChange}
            label="I confirm this is a real medical clinic"
          />
        )}
      />

      <Button className="w-full" disabled={isSubmitting} type="submit">
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Creating account…
          </>
        ) : (
          "Create clinic account"
        )}
      </Button>
    </form>
  );
}

function Field({
  label,
  id,
  error,
  children,
  className,
}: {
  label: string;
  id: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-2", className)}>
      <Label htmlFor={id}>
        {label}
        <span className="text-destructive">*</span>
      </Label>
      {children}
      {error ? <p className="text-destructive text-xs font-medium">{error}</p> : null}
    </div>
  );
}

function TermsRow({
  id,
  label,
  checked,
  onCheckedChange,
  error,
}: {
  id: string;
  label: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  error?: string;
}) {
  return (
    <div className="grid gap-2">
      <div className="flex items-start gap-3 rounded-lg border p-3">
        <Checkbox id={id} checked={checked} onCheckedChange={(v) => onCheckedChange(v === true)} className="mt-0.5" />
        <Label htmlFor={id} className="text-sm leading-snug font-normal">
          {label}
        </Label>
      </div>
      {error ? <p className="text-destructive text-xs font-medium">{error}</p> : null}
    </div>
  );
}
