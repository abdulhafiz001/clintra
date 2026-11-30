"use client";

import Image from "next/image";
import { format } from "date-fns";
import { useState } from "react";
import {
  Building2,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Save,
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
import { CLINIC_TYPES, NIGERIAN_STATES } from "@/lib/constants";
import { cn } from "@/lib/utils";

type WorkingRow = {
  day: string;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
};

type Prefs = {
  emailBooking?: boolean;
  emailCancellation?: boolean;
  emailReminder?: boolean;
  smsBooking?: boolean;
  smsReminder?: boolean;
};

type ClinicProfile = {
  name: string;
  slug: string;
  email: string;
  phone: string;
  type?: string;
  description?: string;
  logo?: string;
  address?: { street?: string; city?: string; state?: string; lga?: string };
  workingHours?: WorkingRow[];
  socialLinks?: { website?: string; facebook?: string; instagram?: string; twitter?: string };
  subscriptionPlan?: string;
  subscriptionStatus?: string;
  trialEndDate?: string;
  notificationPreferences?: Prefs;
  createdAt?: string;
};

type AccountInfo = {
  email: string;
  role: string;
  isEmailVerified?: boolean;
  createdAt?: string;
};

const DEFAULT_HOURS: WorkingRow[] = [
  { day: "Monday", openTime: "08:00", closeTime: "17:00", isClosed: false },
  { day: "Tuesday", openTime: "08:00", closeTime: "17:00", isClosed: false },
  { day: "Wednesday", openTime: "08:00", closeTime: "17:00", isClosed: false },
  { day: "Thursday", openTime: "08:00", closeTime: "17:00", isClosed: false },
  { day: "Friday", openTime: "08:00", closeTime: "17:00", isClosed: false },
  { day: "Saturday", openTime: "09:00", closeTime: "14:00", isClosed: false },
  { day: "Sunday", openTime: "09:00", closeTime: "14:00", isClosed: true },
];

const TABS = [
  { id: "clinic", label: "Clinic" },
  { id: "contact", label: "Contact & hours" },
  { id: "social", label: "Social" },
  { id: "notifications", label: "Notifications" },
  { id: "security", label: "Security" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const CLINIC_TYPE_LABELS: Record<string, string> = {
  general: "General clinic",
  specialist: "Specialist centre",
  dental: "Dental clinic",
  maternity: "Maternity & women's health",
  eye: "Eye care",
  pediatric: "Pediatric clinic",
  other: "Other healthcare",
};

export function ClinicProfilePanel({
  initialClinic,
  account,
  publicUrl,
}: {
  initialClinic: ClinicProfile;
  account: AccountInfo;
  publicUrl: string;
}) {
  const toast = useToast();
  const [tab, setTab] = useState<TabId>("clinic");
  const [saving, setSaving] = useState(false);
  const [clinic, setClinic] = useState(initialClinic);
  const [hours, setHours] = useState<WorkingRow[]>(
    initialClinic.workingHours?.length ? initialClinic.workingHours : DEFAULT_HOURS,
  );
  const [prefs, setPrefs] = useState<Prefs>(initialClinic.notificationPreferences ?? {});
  const [social, setSocial] = useState(initialClinic.socialLinks ?? {});

  const isTrial = clinic.subscriptionStatus === "trial" || clinic.subscriptionPlan === "trial";
  const memberSince = account.createdAt ? format(new Date(account.createdAt), "MMM yyyy") : "—";

  async function saveProfile(partial: Record<string, unknown>) {
    setSaving(true);
    try {
      const res = await fetch("/api/clinic/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(partial),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Could not save your profile.");
        return;
      }
      if (json.data) setClinic((c) => ({ ...c, ...json.data }));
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
      <Card className="overflow-hidden rounded-3xl border-slate-100 shadow-sm">
        <div className="border-b border-slate-800 bg-[#0f172a] px-6 py-8 text-white">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="shrink-0">
              {clinic.logo ? (
                <div className="size-24 overflow-hidden rounded-2xl border-2 border-[#1a6fd4]/30 bg-white p-2">
                  <Image src={clinic.logo} alt="" width={88} height={88} className="size-[88px] object-contain" />
                </div>
              ) : (
                <div className="flex size-24 items-center justify-center rounded-2xl bg-[#1a6fd4]/15 text-[#1a6fd4]">
                  <Building2 className="size-10" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold tracking-widest text-[#1a6fd4] uppercase">Clinic profile</p>
              <h1 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">{clinic.name}</h1>
              <p className="mt-1 text-sm text-slate-400">
                {CLINIC_TYPE_LABELS[clinic.type ?? "general"] ?? "Healthcare clinic"}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
                  <Mail className="size-3.5" />
                  {account.email}
                </span>
                <span className="rounded-full bg-[#00c9a7]/20 px-3 py-1 text-xs font-semibold text-[#6ee7b7]">
                  {isTrial ? "Free trial" : "Active plan"}
                </span>
                <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-semibold text-slate-400">
                  Admin since {memberSince}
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
                Copy public link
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
                  ? "bg-[#1a6fd4] text-white shadow-sm"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100",
              )}
            >
              {t.label}
            </button>
          ))}
        </CardContent>
      </Card>

      {tab === "clinic" ? (
        <Card className="rounded-3xl border-slate-100 p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900">Clinic details</h2>
          <p className="mt-1 text-sm text-slate-500">Core information about your practice.</p>
          <div className="mt-6 grid gap-6">
            <ImageUploadField
              label="Clinic logo"
              hint="Used on your public page and profile."
              value={clinic.logo ?? ""}
              onChange={(logo) => setClinic((c) => ({ ...c, logo }))}
            />
            <div className="grid gap-2">
              <Label htmlFor="clinic-name">Clinic name</Label>
              <Input
                id="clinic-name"
                value={clinic.name}
                onChange={(e) => setClinic((c) => ({ ...c, name: e.target.value }))}
                className="h-11 rounded-xl"
              />
            </div>
            <div className="grid gap-2">
              <Label>Clinic type</Label>
              <Select value={clinic.type ?? "general"} onValueChange={(v) => v && setClinic((c) => ({ ...c, type: v }))}>
                <SelectTrigger className="h-11 w-full rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CLINIC_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {CLINIC_TYPE_LABELS[t] ?? t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="clinic-desc">About the clinic</Label>
              <Textarea
                id="clinic-desc"
                rows={5}
                value={clinic.description ?? ""}
                onChange={(e) => setClinic((c) => ({ ...c, description: e.target.value }))}
                className="rounded-xl"
                placeholder="Tell patients what makes your clinic special..."
              />
            </div>
            <Button
              disabled={saving}
              onClick={() =>
                saveProfile({
                  name: clinic.name.trim(),
                  type: clinic.type ?? "general",
                  description: clinic.description?.trim() ?? "",
                  logo: clinic.logo ?? "",
                })
              }
              className="h-11 w-fit rounded-xl bg-[#00c9a7] px-6 text-sm font-bold text-[#1a2b5f] hover:bg-[#00b395]"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              Save clinic details
            </Button>
          </div>
        </Card>
      ) : null}

      {tab === "contact" ? (
        <Card className="rounded-3xl border-slate-100 p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900">Contact & opening hours</h2>
          <p className="mt-1 text-sm text-slate-500">How patients reach you and when you&apos;re open.</p>
          <div className="mt-6 grid gap-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="clinic-email">Clinic email</Label>
                <Input
                  id="clinic-email"
                  type="email"
                  value={clinic.email}
                  onChange={(e) => setClinic((c) => ({ ...c, email: e.target.value }))}
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="clinic-phone">Phone</Label>
                <Input
                  id="clinic-phone"
                  type="tel"
                  value={clinic.phone}
                  onChange={(e) => setClinic((c) => ({ ...c, phone: e.target.value }))}
                  className="h-11 rounded-xl"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="clinic-street">Street address</Label>
              <Input
                id="clinic-street"
                value={clinic.address?.street ?? ""}
                onChange={(e) =>
                  setClinic((c) => ({ ...c, address: { ...c.address, street: e.target.value } }))
                }
                className="h-11 rounded-xl"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="clinic-city">City</Label>
                <Input
                  id="clinic-city"
                  value={clinic.address?.city ?? ""}
                  onChange={(e) =>
                    setClinic((c) => ({ ...c, address: { ...c.address, city: e.target.value } }))
                  }
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="grid gap-2">
                <Label>State</Label>
                <Select
                  value={clinic.address?.state ?? NIGERIAN_STATES[0]}
                  onValueChange={(v) =>
                    v && setClinic((c) => ({ ...c, address: { ...c.address, state: v } }))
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
            </div>

            <div>
              <div className="mb-3 flex items-center gap-2">
                <Clock className="size-4 text-[#1a6fd4]" />
                <h3 className="text-sm font-bold text-slate-800">Opening hours</h3>
              </div>
              <div className="grid gap-2">
                {hours.map((row, i) => (
                  <div
                    key={row.day}
                    className="grid gap-2 rounded-2xl border border-slate-100 bg-slate-50/50 p-3 sm:grid-cols-[1fr_auto_auto_auto]"
                  >
                    <span className="self-center text-sm font-semibold text-slate-800">{row.day}</span>
                    <Input
                      type="time"
                      value={row.openTime}
                      disabled={row.isClosed}
                      onChange={(e) =>
                        setHours((h) => h.map((r, idx) => (idx === i ? { ...r, openTime: e.target.value } : r)))
                      }
                      className="h-9 rounded-lg"
                    />
                    <Input
                      type="time"
                      value={row.closeTime}
                      disabled={row.isClosed}
                      onChange={(e) =>
                        setHours((h) => h.map((r, idx) => (idx === i ? { ...r, closeTime: e.target.value } : r)))
                      }
                      className="h-9 rounded-lg"
                    />
                    <label className="flex items-center gap-2 self-center text-xs font-semibold text-slate-600">
                      <Switch
                        checked={!row.isClosed}
                        onCheckedChange={(open) =>
                          setHours((h) => h.map((r, idx) => (idx === i ? { ...r, isClosed: !open } : r)))
                        }
                      />
                      Open
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <Button
              disabled={saving}
              onClick={() =>
                saveProfile({
                  email: clinic.email.trim(),
                  phone: clinic.phone.trim(),
                  address: {
                    street: clinic.address?.street ?? "",
                    city: clinic.address?.city ?? "",
                    state: clinic.address?.state ?? NIGERIAN_STATES[0],
                    lga: clinic.address?.lga ?? "",
                  },
                  workingHours: hours,
                })
              }
              className="h-11 w-fit rounded-xl bg-[#1a6fd4] px-6 text-sm font-bold text-white hover:bg-[#155bb5]"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : "Save contact & hours"}
            </Button>
          </div>
        </Card>
      ) : null}

      {tab === "social" ? (
        <Card className="rounded-3xl border-slate-100 p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Globe className="size-5 text-[#1a6fd4]" />
            <h2 className="font-display text-lg font-bold text-slate-900">Social & web links</h2>
          </div>
          <p className="mt-1 text-sm text-slate-500">Optional links shown on your public clinic page.</p>
          <div className="mt-6 grid gap-4">
            {(
              [
                ["website", "Website"],
                ["facebook", "Facebook"],
                ["instagram", "Instagram"],
                ["twitter", "X (Twitter)"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="grid gap-2">
                <Label htmlFor={`social-${key}`}>{label}</Label>
                <Input
                  id={`social-${key}`}
                  value={social[key] ?? ""}
                  onChange={(e) => setSocial((s) => ({ ...s, [key]: e.target.value }))}
                  className="h-11 rounded-xl"
                  placeholder="https://"
                />
              </div>
            ))}
            <Button
              disabled={saving}
              onClick={() => saveProfile({ socialLinks: social })}
              className="h-11 w-fit rounded-xl bg-[#00c9a7] px-6 text-sm font-bold text-[#1a2b5f] hover:bg-[#00b395]"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : "Save social links"}
            </Button>
            <ButtonLink
              href="/dashboard/clinic/landing-page"
              variant="outline"
              className="h-10 w-fit rounded-xl text-xs font-bold"
            >
              Edit gallery & map on public page
            </ButtonLink>
          </div>
        </Card>
      ) : null}

      {tab === "notifications" ? (
        <Card className="rounded-3xl border-slate-100 p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900">Notification preferences</h2>
          <p className="mt-1 text-sm text-slate-500">Stay informed about bookings across your clinic.</p>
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
                <Label htmlFor={`clinic-${key}`} className="text-sm font-semibold text-slate-700">
                  {label}
                </Label>
                <Switch
                  id={`clinic-${key}`}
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
                <dt className="text-xs font-bold text-slate-400 uppercase">Admin login</dt>
                <dd className="mt-1 font-semibold text-slate-900">{account.email}</dd>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                <dt className="text-xs font-bold text-slate-400 uppercase">Clinic contact email</dt>
                <dd className="mt-1 font-semibold text-slate-900">{clinic.email}</dd>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                <dt className="text-xs font-bold text-slate-400 uppercase">Public page</dt>
                <dd className="mt-1 font-semibold text-[#1a6fd4]">/clinic/{clinic.slug}</dd>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                <dt className="text-xs font-bold text-slate-400 uppercase">Location</dt>
                <dd className="mt-1 flex items-center gap-1 font-semibold text-slate-900">
                  <MapPin className="size-3.5 text-[#00a893]" />
                  {clinic.address?.city ?? "—"}, {clinic.address?.state ?? ""}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink href="/dashboard/clinic/billing" variant="outline" className="rounded-xl text-xs font-bold">
                Plan & billing
              </ButtonLink>
              <ButtonLink href="/dashboard/clinic/doctors" variant="outline" className="rounded-xl text-xs font-bold">
                Manage doctors
              </ButtonLink>
            </div>
          </Card>
          <ChangePasswordCard />
        </div>
      ) : null}
    </section>
  );
}
