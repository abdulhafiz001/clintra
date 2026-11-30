"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ArrowRight, ArrowLeft, CheckCircle2, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { useToast } from "@/components/shared/ToastProvider";
import { MEDICAL_SPECIALTIES, NIGERIAN_STATES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { PlanKey } from "@/lib/plans";
import { doctorRegistrationSchema } from "@/lib/validations/auth";

type DoctorRegistrationInput = z.input<typeof doctorRegistrationSchema>;
type DoctorRegistrationOutput = z.output<typeof doctorRegistrationSchema>;
type ApiResponse = { success: boolean; message?: string; error?: string; data?: { redirectTo?: string } };

const selectClass = cn(
  "border-input bg-background text-foreground h-11 md:h-12 w-full rounded-xl border px-4 py-2.5 text-sm outline-none md:text-sm transition-all focus:border-ring focus:ring-2 focus:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50",
);

export function DoctorRegistrationForm({ selectedPlanKey }: { selectedPlanKey?: PlanKey }) {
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
  } = useForm<DoctorRegistrationInput, unknown, DoctorRegistrationOutput>({
    resolver: zodResolver(doctorRegistrationSchema),
    mode: "onTouched",
    defaultValues: {
      specialty: "General Practice",
      state: "Lagos",
      acceptedTerms: false,
      confirmedPractitioner: false,
      planKey: selectedPlanKey,
    },
  });

  const onNextStep = async () => {
    // Validate only Step 1 fields
    const step1Fields: (keyof DoctorRegistrationInput)[] = [
      "firstName",
      "lastName",
      "email",
      "phone",
      "yearsOfExperience",
      "city",
      "specialty",
      "state",
    ];
    const isStep1Valid = await trigger(step1Fields);
    if (isStep1Valid) {
      setStep(2);
    } else {
      toast.error("Please fill in your professional details correctly before proceeding.");
    }
  };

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

      toast.success(result.message ?? "Doctor account created. Verification email sent!");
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
            {step === 1 ? "Professional Profile" : "Account Security"}
          </p>
        </div>
        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-[#00c9a7] transition-all duration-500 ease-in-out"
            style={{ width: step === 1 ? "50%" : "100%" }}
          />
        </div>
      </div>

      {/* STEP 1: Personal and professional info */}
      {step === 1 && (
        <div className="grid gap-5 animate-[slideIn_0.3s_ease-out]">
          <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 flex items-start gap-3 mb-2">
            <CheckCircle2 className="size-5 text-[#00c9a7] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-slate-800">Establish your professional profile</p>
              <p className="text-xs text-slate-500 mt-0.5">These details will be used to generate your public booking profile and help patients schedule consultations with you.</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="First name" id="firstName" error={errors.firstName?.message}>
              <Input id="firstName" placeholder="John" {...register("firstName")} />
            </Field>

            <Field label="Last name" id="lastName" error={errors.lastName?.message}>
              <Input id="lastName" placeholder="Adeyemi" {...register("lastName")} />
            </Field>

            <Field label="Email address" id="email" error={errors.email?.message}>
              <Input id="email" placeholder="doctor@example.com" type="email" {...register("email")} />
            </Field>

            <Field label="Phone number" id="phone" error={errors.phone?.message}>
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

            <Field label="Medical Specialty" id="specialty" error={errors.specialty?.message}>
              <select id="specialty" className={selectClass} {...register("specialty")}>
                {MEDICAL_SPECIALTIES.map((specialty) => (
                  <option key={specialty} value={specialty}>
                    {specialty}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="State of Practice" id="state" error={errors.state?.message}>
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
            Continue to Account Credentials
            <ArrowRight className="size-5" />
          </Button>
        </div>
      )}

      {/* STEP 2: Credentials and checkboxes */}
      {step === 2 && (
        <div className="grid gap-5 animate-[slideIn_0.3s_ease-out]">
          <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 flex items-start gap-3 mb-2">
            <ShieldAlert className="size-5 text-[#1a6fd4] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-slate-800">Secure credentials & practitioner check</p>
              <p className="text-xs text-slate-500 mt-0.5">Choose a secure password and confirm your medical practitioner license to register your private booking workspace.</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Password" id="docPassword" error={errors.password?.message}>
              <PasswordInput id="docPassword" placeholder="Minimum 8 characters" {...register("password")} />
            </Field>

            <Field label="Confirm password" id="docConfirmPassword" error={errors.confirmPassword?.message}>
              <PasswordInput id="docConfirmPassword" placeholder="Repeat your password" {...register("confirmPassword")} />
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
          </div>

          {/* Navigation buttons */}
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
                  Registering Doctor…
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
