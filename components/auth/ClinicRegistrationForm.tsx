"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ArrowRight, ArrowLeft, CheckCircle2, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { CLINIC_TYPES, NIGERIAN_STATES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { PlanKey } from "@/lib/plans";
import { clinicRegistrationSchema } from "@/lib/validations/auth";

type ClinicRegistrationInput = z.input<typeof clinicRegistrationSchema>;
type ClinicRegistrationOutput = z.output<typeof clinicRegistrationSchema>;
type ApiResponse = { success: boolean; message?: string; error?: string; data?: { redirectTo?: string } };

const selectClass = cn(
  "border-input bg-background text-foreground h-11 md:h-12 w-full rounded-xl border px-4 py-2.5 text-sm outline-none md:text-sm transition-all focus:border-ring focus:ring-2 focus:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50",
);

export function ClinicRegistrationForm({ selectedPlanKey }: { selectedPlanKey?: PlanKey }) {
  const router = useRouter();
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  const {
    register,
    handleSubmit,
    control,
    trigger,
    formState: { errors },
  } = useForm<ClinicRegistrationInput, unknown, ClinicRegistrationOutput>({
    resolver: zodResolver(clinicRegistrationSchema),
    mode: "onTouched",
    defaultValues: {
      clinicType: "general",
      state: "Lagos",
      acceptedTerms: false,
      confirmedRealClinic: false,
      planKey: selectedPlanKey,
    },
  });

  const onNextStep = async () => {
    // Validate only Step 1 fields
    const step1Fields: (keyof ClinicRegistrationInput)[] = [
      "clinicName",
      "clinicEmail",
      "phone",
      "city",
      "clinicType",
      "state",
    ];
    const isStep1Valid = await trigger(step1Fields);
    if (isStep1Valid) {
      setStep(2);
    } else {
      toast.error("Please fill in all clinic details correctly before proceeding.");
    }
  };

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
      toast.success(result.message ?? "Clinic account created. Verification email sent!");
      router.push(result.data?.redirectTo ?? "/verify-email");
    } catch {
      toast.error("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="grid gap-6" onSubmit={handleSubmit(onSubmit)}>
      
      {/* Visual Step Indicator (Premium, No Gradients, Touch of Secondary Blue) */}
      <div className="mb-2">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Progress Setup — Step {step} of 2
          </p>
          <p className="text-xs font-bold text-[#1a6fd4]">
            {step === 1 ? "Clinic Information" : "Admin Credentials"}
          </p>
        </div>
        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-[#00c9a7] transition-all duration-500 ease-in-out"
            style={{ width: step === 1 ? "50%" : "100%" }}
          />
        </div>
      </div>

      {/* STEP 1: Clinic details */}
      {step === 1 && (
        <div className="grid gap-5 animate-[slideIn_0.3s_ease-out]">
          <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 flex items-start gap-3 mb-2">
            <CheckCircle2 className="size-5 text-[#00c9a7] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-slate-800">Establish your workspace</p>
              <p className="text-xs text-slate-500 mt-0.5">These details will be used to generate your public clinic booking profile and calendar.</p>
            </div>
          </div>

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

          <Button 
            onClick={onNextStep}
            type="button"
            className="w-full h-12 rounded-xl text-base font-bold transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] hover:shadow-md bg-[#1a6fd4] hover:bg-[#1a5fb8] text-white flex items-center justify-center gap-2 mt-4 cursor-pointer"
          >
            Continue to Admin Setup
            <ArrowRight className="size-5" />
          </Button>
        </div>
      )}

      {/* STEP 2: Admin account & terms and conditions */}
      {step === 2 && (
        <div className="grid gap-5 animate-[slideIn_0.3s_ease-out]">
          <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 flex items-start gap-3 mb-2">
            <ShieldAlert className="size-5 text-[#1a6fd4] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-slate-800">Secure administrator account</p>
              <p className="text-xs text-slate-500 mt-0.5">Create your primary administrator credentials to manage staff, doctors, and general settings.</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Admin full name" id="adminFullName" error={errors.adminFullName?.message} className="sm:col-span-2">
              <Input id="adminFullName" placeholder="e.g. Dr. Abdul Rahman" {...register("adminFullName")} />
            </Field>

            <Field label="Password" id="password" error={errors.password?.message}>
              <PasswordInput id="password" placeholder="Minimum 8 characters" {...register("password")} />
            </Field>

            <Field label="Confirm password" id="confirmPassword" error={errors.confirmPassword?.message}>
              <PasswordInput id="confirmPassword" placeholder="Repeat your password" {...register("confirmPassword")} />
            </Field>
          </div>

          {/* Terms and conditions at the bottom of the form */}
          <div className="space-y-3.5 mt-4">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
              Terms & Verification
            </p>
            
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
                  label="I confirm this is a real, licensed medical clinic"
                />
              )}
            />
          </div>

          {/* Nav buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_2fr] gap-3 mt-4">
            <Button
              onClick={() => setStep(1)}
              type="button"
              variant="outline"
              className="w-full h-12 rounded-xl text-base font-bold flex items-center justify-center gap-2 border-slate-200 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="size-5" />
              Back
            </Button>
            
            <Button 
              className="w-full h-12 rounded-xl text-base font-bold transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] hover:shadow-md bg-[#00c9a7] hover:bg-[#00b395] text-[#1a2b5f] flex items-center justify-center gap-2 cursor-pointer" 
              disabled={isSubmitting} 
              type="submit"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-5 animate-spin" />
                  Registering Clinic…
                </>
              ) : (
                <>
                  Complete Registration
                  <CheckCircle2 className="size-5" />
                </>
              )}
            </Button>
          </div>
        </div>
      )}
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
    <div className={cn("grid gap-1.5", className)}>
      <Label htmlFor={id} className="text-xs font-bold text-slate-700 tracking-wide">
        {label}
        <span className="text-destructive ml-0.5">*</span>
      </Label>
      {children}
      {error ? <p className="text-destructive text-xs font-medium mt-0.5">{error}</p> : null}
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
    <div className="grid gap-1.5">
      <div className={cn(
        "flex items-start gap-3 rounded-xl border p-3.5 transition-all duration-200 hover:bg-slate-50/50",
        checked ? "border-[#00c9a7]/30 bg-[#00c9a7]/5" : "border-slate-100"
      )}>
        <Checkbox 
          id={id} 
          checked={checked} 
          onCheckedChange={(v) => onCheckedChange(v === true)} 
          className="mt-0.5 border-slate-300 data-[state=checked]:bg-[#00c9a7] data-[state=checked]:border-[#00c9a7]" 
        />
        <Label htmlFor={id} className="text-xs leading-relaxed font-semibold text-slate-600 cursor-pointer select-none">
          {label}
        </Label>
      </div>
      {error ? <p className="text-destructive text-xs font-medium">{error}</p> : null}
    </div>
  );
}
