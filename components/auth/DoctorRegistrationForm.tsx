"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/shared/ToastProvider";
import { MEDICAL_SPECIALTIES, NIGERIAN_STATES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { doctorRegistrationSchema } from "@/lib/validations/auth";

type DoctorRegistrationInput = z.input<typeof doctorRegistrationSchema>;
type DoctorRegistrationOutput = z.output<typeof doctorRegistrationSchema>;

type ApiResponse = {
  success: boolean;
  message?: string;
  error?: string;
  data?: {
    redirectTo?: string;
  };
};

const selectClass = cn(
  "border-input bg-background text-foreground h-8 w-full rounded-lg border px-2.5 py-1 text-sm outline-none md:text-sm",
  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
);

export function DoctorRegistrationForm() {
  const router = useRouter();
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<DoctorRegistrationInput, unknown, DoctorRegistrationOutput>({
    resolver: zodResolver(doctorRegistrationSchema),
    defaultValues: {
      specialty: "General Practice",
      state: "Lagos",
      acceptedTerms: false,
      confirmedPractitioner: false,
    },
  });

  const onSubmit = async (values: DoctorRegistrationOutput) => {
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/register/doctor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = (await response.json()) as ApiResponse;

      if (!response.ok || !result.success) {
        toast.error(result.error ?? "Unable to create doctor account.");
        return;
      }

      toast.success(result.message ?? "Doctor account created.");
      router.push(result.data?.redirectTo ?? "/verify-email");
    } catch {
      toast.error("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="grid gap-6" onSubmit={handleSubmit(onSubmit)}>
      <div className="bg-muted/50 rounded-lg border px-4 py-3 text-sm font-semibold">Step 1 of 3 — Personal info</div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name" id="firstName" error={errors.firstName?.message}>
          <Input id="firstName" placeholder="John" {...register("firstName")} />
        </Field>
        <Field label="Last name" id="lastName" error={errors.lastName?.message}>
          <Input id="lastName" placeholder="Adeyemi" {...register("lastName")} />
        </Field>
        <Field label="Email" id="email" error={errors.email?.message}>
          <Input id="email" placeholder="doctor@example.com" type="email" {...register("email")} />
        </Field>
        <Field label="Phone" id="phone" error={errors.phone?.message}>
          <Input id="phone" placeholder="08012345678" {...register("phone")} />
        </Field>
        <Field label="Years of experience" id="yearsOfExperience" error={errors.yearsOfExperience?.message}>
          <Input
            id="yearsOfExperience"
            min={0}
            placeholder="8"
            type="number"
            {...register("yearsOfExperience", { valueAsNumber: true })}
          />
        </Field>
        <Field label="City" id="city" error={errors.city?.message}>
          <Input id="city" placeholder="Lekki" {...register("city")} />
        </Field>
        <Field label="Specialty" id="specialty" error={errors.specialty?.message}>
          <select id="specialty" className={selectClass} {...register("specialty")}>
            {MEDICAL_SPECIALTIES.map((specialty) => (
              <option key={specialty} value={specialty}>
                {specialty}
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
      <div className="bg-muted/50 rounded-lg border px-4 py-3 text-sm font-semibold">Step 2 of 3 — Account</div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Password" id="docPassword" error={errors.password?.message}>
          <Input id="docPassword" placeholder="Minimum 8 characters" type="password" {...register("password")} />
        </Field>
        <Field label="Confirm password" id="docConfirmPassword" error={errors.confirmPassword?.message}>
          <Input id="docConfirmPassword" placeholder="Repeat your password" type="password" {...register("confirmPassword")} />
        </Field>
      </div>

      <Separator />
      <div className="bg-muted/50 rounded-lg border px-4 py-3 text-sm font-semibold">Step 3 of 3 — Terms</div>
      <Controller
        name="acceptedTerms"
        control={control}
        render={({ field }) => (
          <TermsRow
            id="docAcceptedTerms"
            error={errors.acceptedTerms?.message}
            checked={!!field.value}
            onCheckedChange={field.onChange}
            label="I agree to the Terms of Service and Privacy Policy"
          />
        )}
      />
      <Controller
        name="confirmedPractitioner"
        control={control}
        render={({ field }) => (
          <TermsRow
            id="docConfirmedPractitioner"
            error={errors.confirmedPractitioner?.message}
            checked={!!field.value}
            onCheckedChange={field.onChange}
            label="I confirm I am a licensed medical practitioner"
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
          "Create doctor account"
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
