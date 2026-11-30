"use client";

import Image from "next/image";
import { format } from "date-fns";
import { useState } from "react";
import {
  BadgeCheck,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  Save,
  Sparkles,
} from "lucide-react";
import { ChangePasswordCard } from "@/components/dashboard/ChangePasswordCard";
import { ImageUploadField } from "@/components/shared/ImageUploadField";
import { useToast } from "@/components/shared/ToastProvider";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MEDICAL_SPECIALTIES, NIGERIAN_STATES } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Prefs = {
  emailBooking?: boolean;
  emailCancellation?: boolean;
  emailReminder?: boolean;
  smsBooking?: boolean;
  smsReminder?: boolean;
};

type Persona = {
  tone?: string;
  practiceDescription?: string;
  faqs?: { question: string; answer: string }[];
};

type DoctorProfile = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  slug: string;
  specialty: string;
  bio?: string;
  photo?: string;
  languages?: string[];
  consultationFee?: number;
  appointmentDuration?: number;
  experience?: number;
  address?: { street?: string; city?: string; state?: string };
  subscriptionPlan?: string;
  subscriptionStatus?: string;
  trialEndDate?: string;
  isSolo?: boolean;
  notificationPreferences?: Prefs;
  aiPersona?: Persona;
  createdAt?: string;
};

type AccountInfo = {
  email: string;
  role: string;
  isEmailVerified?: boolean;
  createdAt?: string;
};

const TABS = [
  { id: "personal", label: "Personal" },
  { id: "practice", label: "Practice" },
  { id: "notifications", label: "Notifications" },
  { id: "security", label: "Security" },
  { id: "workspace", label: "Workspace" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function DoctorProfilePanel({
  initialDoctor,
  account,
  publicUrl,
  embedSnippet,
}: {
  initialDoctor: DoctorProfile;
  account: AccountInfo;
  publicUrl: string;
  embedSnippet: string;
}) {
  const toast = useToast();
  const [tab, setTab] = useState<TabId>("personal");
  const [saving, setSaving] = useState(false);
  const [doctor, setDoctor] = useState(initialDoctor);
  const [prefs, setPrefs] = useState<Prefs>(initialDoctor.notificationPreferences ?? {});
  const [persona, setPersona] = useState<Persona>(initialDoctor.aiPersona ?? {});
  const [languagesInput, setLanguagesInput] = useState((initialDoctor.languages ?? []).join(", "));
  const [faqQ, setFaqQ] = useState("");
  const [faqA, setFaqA] = useState("");

  const displayName = `Dr. ${doctor.firstName} ${doctor.lastName}`;
  const isTrial = doctor.subscriptionStatus === "trial" || doctor.subscriptionPlan === "trial";
  const memberSince = account.createdAt ? format(new Date(account.createdAt), "MMM yyyy") : "—";

  async function saveProfile(partial: Record<string, unknown>) {
    setSaving(true);
    try {
      const res = await fetch("/api/doctors/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(partial),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Could not save your profile.");
        return;
      }
      if (json.data) setDoctor((d) => ({ ...d, ...json.data }));
      toast.success("Profile saved.");
    } catch {
      toast.error("Network error.");
    } finally {
      setSaving(false);
    }
  }

  function copyLink() {
    void navigator.clipboard.writeText(publicUrl);
    toast.success("Link copied.");
  }

  return (
    <section className="grid gap-6 animate-[slideIn_0.3s_ease-out]">
      {/* Hero */}
      <Card className="overflow-hidden rounded-3xl border-slate-100 shadow-sm">
        <div className="border-b border-slate-800 bg-[#0f172a] px-6 py-8 text-white">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="relative shrink-0">
              {doctor.photo ? (
                <div className="size-24 overflow-hidden rounded-2xl border-2 border-[#00c9a7]/30 ring-4 ring-[#00c9a7]/10">
                  <Image src={doctor.photo} alt="" width={96} height={96} className="size-24 object-cover" />
                </div>
              ) : (
                <div className="flex size-24 items-center justify-center rounded-2xl bg-[#00c9a7]/15 text-2xl font-bold text-[#00c9a7]">
                  {doctor.firstName[0]}
                  {doctor.lastName[0]}
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold tracking-widest text-[#00c9a7] uppercase">Your profile</p>
              <h1 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">{displayName}</h1>
              <p className="mt-1 text-sm text-slate-400">{doctor.specialty}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
                  <Mail className="size-3.5" />
                  {account.email}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1a6fd4]/20 px-3 py-1 text-xs font-semibold text-[#93c5fd]">
                  <BadgeCheck className="size-3.5" />
                  {isTrial ? "Free trial" : "Active plan"}
                </span>
                <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-semibold text-slate-400">
                  Member since {memberSince}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 sm:flex-col">
              <ButtonLink
                href={publicUrl}
                target="_blank"
                variant="outline"
                className="h-10 rounded-xl border-white/20 bg-white/5 text-xs font-bold text-white hover:bg-white/10"
              >
                <ExternalLink className="size-4" />
                View public page
              </ButtonLink>
              <Button
                type="button"
                variant="outline"
                onClick={copyLink}
                className="h-10 rounded-xl border-white/20 bg-white/5 text-xs font-bold text-white hover:bg-white/10"
              >
                <Copy className="size-4" />
                Copy booking link
              </Button>
            </div>
          </div>
        </div>
        <CardContent className="flex flex-wrap gap-2 p-4">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "rounded-xl px-4 py-2 text-xs font-bold transition-all",
                tab === t.id
                  ? "bg-[#00c9a7] text-[#1a2b5f] shadow-sm"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100",
              )}
            >
              {t.label}
            </button>
          ))}
        </CardContent>
      </Card>

      {tab === "personal" ? (
        <Card className="rounded-3xl border-slate-100 p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900">Personal details</h2>
          <p className="mt-1 text-sm text-slate-500">How patients and your clinic see you on Clintra.</p>
          <div className="mt-6 grid gap-6">
            <ImageUploadField
              label="Profile photo"
              hint="Shown on your public booking page."
              value={doctor.photo ?? ""}
              onChange={(photo) => setDoctor((d) => ({ ...d, photo }))}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="doc-fn">First name</Label>
                <Input
                  id="doc-fn"
                  value={doctor.firstName}
                  onChange={(e) => setDoctor((d) => ({ ...d, firstName: e.target.value }))}
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="doc-ln">Last name</Label>
                <Input
                  id="doc-ln"
                  value={doctor.lastName}
                  onChange={(e) => setDoctor((d) => ({ ...d, lastName: e.target.value }))}
                  className="h-11 rounded-xl"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="doc-phone">Phone</Label>
              <Input
                id="doc-phone"
                type="tel"
                value={doctor.phone}
                onChange={(e) => setDoctor((d) => ({ ...d, phone: e.target.value }))}
                className="h-11 rounded-xl"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="doc-bio">About you</Label>
              <Textarea
                id="doc-bio"
                rows={4}
                value={doctor.bio ?? ""}
                onChange={(e) => setDoctor((d) => ({ ...d, bio: e.target.value }))}
                className="rounded-xl"
                placeholder="Your background, approach to care, and what patients can expect..."
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="doc-lang">Languages spoken</Label>
              <Input
                id="doc-lang"
                value={languagesInput}
                onChange={(e) => setLanguagesInput(e.target.value)}
                className="h-11 rounded-xl"
                placeholder="English, Yoruba, Hausa"
              />
              <p className="text-xs text-slate-400">Separate languages with commas.</p>
            </div>
            <Button
              disabled={saving}
              onClick={() =>
                saveProfile({
                  firstName: doctor.firstName.trim(),
                  lastName: doctor.lastName.trim(),
                  phone: doctor.phone.trim(),
                  bio: doctor.bio?.trim() ?? "",
                  photo: doctor.photo ?? "",
                  languages: languagesInput
                    .split(",")
                    .map((l) => l.trim())
                    .filter(Boolean),
                })
              }
              className="h-11 w-fit rounded-xl bg-[#00c9a7] px-6 text-sm font-bold text-[#1a2b5f] hover:bg-[#00b395]"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              Save personal details
            </Button>
          </div>
        </Card>
      ) : null}

      {tab === "practice" ? (
        <Card className="rounded-3xl border-slate-100 p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900">Practice information</h2>
          <p className="mt-1 text-sm text-slate-500">Specialty, fees, and location details for bookings.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2 sm:col-span-2">
              <Label>Specialty</Label>
              <Select
                value={doctor.specialty}
                onValueChange={(v) => v && setDoctor((d) => ({ ...d, specialty: v }))}
              >
                <SelectTrigger className="h-11 w-full rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MEDICAL_SPECIALTIES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="doc-fee">Consultation fee (NGN)</Label>
              <Input
                id="doc-fee"
                type="number"
                min={0}
                value={doctor.consultationFee ?? 0}
                onChange={(e) => setDoctor((d) => ({ ...d, consultationFee: Number(e.target.value) }))}
                className="h-11 rounded-xl"
              />
              <p className="text-xs text-slate-400">Amount patients see when booking.</p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="doc-dur">Default visit length (minutes)</Label>
              <Input
                id="doc-dur"
                type="number"
                min={10}
                max={180}
                value={doctor.appointmentDuration ?? 30}
                onChange={(e) => setDoctor((d) => ({ ...d, appointmentDuration: Number(e.target.value) }))}
                className="h-11 rounded-xl"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="doc-exp">Years of experience</Label>
              <Input
                id="doc-exp"
                type="number"
                min={0}
                value={doctor.experience ?? 0}
                onChange={(e) => setDoctor((d) => ({ ...d, experience: Number(e.target.value) }))}
                className="h-11 rounded-xl"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="doc-city">City</Label>
              <Input
                id="doc-city"
                value={doctor.address?.city ?? ""}
                onChange={(e) =>
                  setDoctor((d) => ({ ...d, address: { ...d.address, city: e.target.value } }))
                }
                className="h-11 rounded-xl"
              />
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <Label>State</Label>
              <Select
                value={doctor.address?.state ?? NIGERIAN_STATES[0]}
                onValueChange={(v) =>
                  v && setDoctor((d) => ({ ...d, address: { ...d.address, state: v } }))
                }
              >
                <SelectTrigger className="h-11 w-full rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {NIGERIAN_STATES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="doc-street">Street address (optional)</Label>
              <Input
                id="doc-street"
                value={doctor.address?.street ?? ""}
                onChange={(e) =>
                  setDoctor((d) => ({ ...d, address: { ...d.address, street: e.target.value } }))
                }
                className="h-11 rounded-xl"
              />
            </div>
            <div className="sm:col-span-2">
              <Button
                disabled={saving}
                onClick={() =>
                  saveProfile({
                    specialty: doctor.specialty,
                    consultationFee: doctor.consultationFee ?? 0,
                    appointmentDuration: doctor.appointmentDuration ?? 30,
                    experience: doctor.experience ?? 0,
                    address: {
                      street: doctor.address?.street ?? "",
                      city: doctor.address?.city ?? "",
                      state: doctor.address?.state ?? NIGERIAN_STATES[0],
                    },
                  })
                }
                className="h-11 rounded-xl bg-[#00c9a7] px-6 text-sm font-bold text-[#1a2b5f] hover:bg-[#00b395]"
              >
                {saving ? <Loader2 className="size-4 animate-spin" /> : "Save practice details"}
              </Button>
            </div>
          </div>
        </Card>
      ) : null}

      {tab === "notifications" ? (
        <Card className="rounded-3xl border-slate-100 p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900">Notification preferences</h2>
          <p className="mt-1 text-sm text-slate-500">Choose how you want to hear about bookings and reminders.</p>
          <div className="mt-6 grid gap-4">
            {(
              [
                ["emailBooking", "Email when a patient books"],
                ["emailCancellation", "Email when a visit is cancelled"],
                ["emailReminder", "Email reminders before visits"],
                ["smsBooking", "Text when a patient books"],
                ["smsReminder", "Text reminders before visits"],
              ] as const
            ).map(([key, label]) => (
              <div
                key={key}
                className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50/50 px-4 py-3"
              >
                <Label htmlFor={key} className="text-sm font-semibold text-slate-700">
                  {label}
                </Label>
                <Switch
                  id={key}
                  checked={Boolean(prefs[key])}
                  onCheckedChange={(v) => setPrefs((p) => ({ ...p, [key]: v }))}
                />
              </div>
            ))}
            <Button
              disabled={saving}
              onClick={() => saveProfile({ notificationPreferences: prefs })}
              className="h-11 w-fit rounded-xl bg-[#1a6fd4] px-6 text-sm font-bold text-white hover:bg-[#155bb5]"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : "Save notifications"}
            </Button>
          </div>
        </Card>
      ) : null}

      {tab === "security" ? (
        <div className="grid gap-4">
          <Card className="rounded-3xl border-slate-100 p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-slate-900">Account</h2>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                <dt className="text-xs font-bold text-slate-400 uppercase">Login email</dt>
                <dd className="mt-1 font-semibold text-slate-900">{account.email}</dd>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                <dt className="text-xs font-bold text-slate-400 uppercase">Account type</dt>
                <dd className="mt-1 font-semibold capitalize text-slate-900">
                  {account.role.replace(/_/g, " ")}
                </dd>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                <dt className="text-xs font-bold text-slate-400 uppercase">Email verified</dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {account.isEmailVerified ? "Yes" : "Pending verification"}
                </dd>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                <dt className="text-xs font-bold text-slate-400 uppercase">Public slug</dt>
                <dd className="mt-1 font-semibold text-[#1a6fd4]">{doctor.slug}</dd>
              </div>
            </dl>
            {!account.isEmailVerified ? (
              <p className="mt-4 text-sm text-amber-700">
                Check your inbox to verify your email and unlock all features.
              </p>
            ) : null}
          </Card>
          <ChangePasswordCard />
        </div>
      ) : null}

      {tab === "workspace" ? (
        <div className="grid gap-6">
          <Card className="rounded-3xl border-slate-100 p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Sparkles className="size-5 text-[#1a6fd4]" />
              <h2 className="font-display text-lg font-bold text-slate-900">Booking assistant tone</h2>
            </div>
            <p className="mt-1 text-sm text-slate-500">How your AI assistant speaks to patients on your embed widget.</p>
            <div className="mt-6 grid gap-4">
              <div className="grid gap-2">
                <Label>Tone</Label>
                <Select
                  value={persona.tone ?? "professional"}
                  onValueChange={(tone) => setPersona((p) => ({ ...p, tone: tone ?? undefined }))}
                >
                  <SelectTrigger className="h-11 w-full max-w-xs rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="friendly">Friendly</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="practice-desc">Practice description</Label>
                <Textarea
                  id="practice-desc"
                  rows={4}
                  value={persona.practiceDescription ?? ""}
                  onChange={(e) => setPersona((p) => ({ ...p, practiceDescription: e.target.value }))}
                  className="rounded-xl"
                />
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                <Label className="text-sm font-bold">Common questions</Label>
                <div className="mt-3 grid gap-2">
                  <Input
                    placeholder="Question patients ask"
                    value={faqQ}
                    onChange={(e) => setFaqQ(e.target.value)}
                    className="rounded-xl"
                  />
                  <Textarea
                    placeholder="Your answer"
                    rows={2}
                    value={faqA}
                    onChange={(e) => setFaqA(e.target.value)}
                    className="rounded-xl"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="w-fit rounded-xl"
                    onClick={() => {
                      if (!faqQ.trim() || !faqA.trim()) return;
                      setPersona((p) => ({
                        ...p,
                        faqs: [...(p.faqs ?? []), { question: faqQ.trim(), answer: faqA.trim() }],
                      }));
                      setFaqQ("");
                      setFaqA("");
                    }}
                  >
                    Add question
                  </Button>
                </div>
                <ul className="mt-4 space-y-2 text-sm text-slate-600">
                  {(persona.faqs ?? []).map((f, i) => (
                    <li key={i} className="rounded-xl border border-slate-100 bg-white p-3">
                      <strong className="text-slate-900">{f.question}</strong>
                      <p className="mt-1 text-slate-500">{f.answer}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <Button
                disabled={saving}
                onClick={() => saveProfile({ aiPersona: persona })}
                className="h-11 w-fit rounded-xl bg-[#1a6fd4] px-6 text-sm font-bold text-white hover:bg-[#155bb5]"
              >
                {saving ? <Loader2 className="size-4 animate-spin" /> : "Save assistant settings"}
              </Button>
            </div>
          </Card>
          <Card className="rounded-3xl border-slate-100 p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-slate-900">Embed on your website</h2>
            <p className="mt-1 text-sm text-slate-500">Paste this on any site to add your booking assistant.</p>
            <pre className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-900 p-4 text-xs text-slate-100">
              {embedSnippet}
            </pre>
          </Card>
          <Card className="rounded-3xl border-slate-100 p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-slate-900">Quick links</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink href="/dashboard/doctor/landing-page" variant="outline" className="rounded-xl text-xs font-bold">
                Edit public page copy
              </ButtonLink>
              <ButtonLink href="/dashboard/doctor/availability" variant="outline" className="rounded-xl text-xs font-bold">
                Manage availability
              </ButtonLink>
              <ButtonLink href="/dashboard/doctor/billing" variant="outline" className="rounded-xl text-xs font-bold">
                Plan & billing
              </ButtonLink>
            </div>
          </Card>
        </div>
      ) : null}
    </section>
  );
}
