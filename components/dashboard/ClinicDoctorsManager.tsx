"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Stethoscope, Trash2 } from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DrawerModal } from "@/components/shared/DrawerModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MEDICAL_SPECIALTIES } from "@/lib/constants";
import { cn, formatNaira } from "@/lib/utils";

type DoctorRow = {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  specialty: string;
  consultationFee?: number;
  isActive?: boolean;
};

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  specialty: MEDICAL_SPECIALTIES[0] as string,
  consultationFee: "",
};

export function ClinicDoctorsManager({ initialDoctors }: { initialDoctors: DoctorRow[] }) {
  const toast = useToast();
  const [doctors, setDoctors] = useState(initialDoctors);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [inviteSent, setInviteSent] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  async function refresh() {
    const res = await fetch("/api/doctors");
    const json = (await res.json()) as { data?: DoctorRow[] };
    if (json.data) {
      setDoctors(
        json.data.map((d) => ({
          ...d,
          _id: String(d._id),
        })),
      );
    }
  }

  function openCreate() {
    setEditingId(null);
    setInviteSent(null);
    setForm(emptyForm);
    setDrawerOpen(true);
  }

  function openEdit(doctor: DoctorRow) {
    setEditingId(doctor._id);
    setInviteSent(null);
    setForm({
      firstName: doctor.firstName,
      lastName: doctor.lastName,
      email: doctor.email,
      phone: doctor.phone,
      specialty: doctor.specialty,
      consultationFee: doctor.consultationFee ? String(doctor.consultationFee) : "",
    });
    setDrawerOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        const res = await fetch(`/api/doctors/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            firstName: form.firstName.trim(),
            lastName: form.lastName.trim(),
            phone: form.phone.trim(),
            specialty: form.specialty,
            consultationFee: form.consultationFee ? Number(form.consultationFee) : 0,
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          toast.error(json.error ?? "Could not update this doctor.");
          return;
        }
        toast.success("Doctor updated.");
      } else {
        const res = await fetch("/api/doctors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            firstName: form.firstName.trim(),
            lastName: form.lastName.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            specialty: form.specialty,
            consultationFee: form.consultationFee ? Number(form.consultationFee) : 0,
          }),
        });
        const json = (await res.json()) as { success?: boolean; error?: string; message?: string };
        if (!res.ok || !json.success) {
          toast.error(json.error ?? "Could not add this doctor.");
          return;
        }
        setInviteSent(form.email.trim());
        toast.success(json.message ?? "Doctor added to your clinic.");
      }
      await refresh();
      if (editingId) setDrawerOpen(false);
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/doctors/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Could not remove this doctor.");
      return;
    }
    toast.success("Doctor removed.");
    setDeleteId(null);
    await refresh();
  }

  return (
    <section className="grid gap-6 animate-[slideIn_0.3s_ease-out]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex rounded-full bg-[#00c9a7]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#00a893]">
            Doctors
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900">
            Your medical team
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Add doctors, manage their profiles, and give them access to their own dashboard.
          </p>
        </div>
        <Button
          onClick={openCreate}
          className="h-11 rounded-xl bg-[#00c9a7] px-5 text-xs font-bold text-[#1a2b5f] hover:bg-[#00b395]"
        >
          <Plus className="size-4" />
          Add doctor
        </Button>
      </div>

      {doctors.length === 0 ? (
        <EmptyState
          icon={<Stethoscope className="size-8 text-[#1a6fd4]" />}
          title="No doctors yet"
          description="Add your first doctor to start scheduling visits and sharing booking pages."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {doctors.map((doctor) => (
            <article
              key={doctor._id}
              className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#1a6fd4]/20 hover:shadow-md"
            >
              <div className="border-b border-slate-100 bg-slate-50/50 px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Dr. {doctor.firstName} {doctor.lastName}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">{doctor.specialty}</p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                      doctor.isActive === false
                        ? "bg-slate-100 text-slate-500"
                        : "bg-[#00c9a7]/10 text-[#00a893]",
                    )}
                  >
                    {doctor.isActive === false ? "Inactive" : "Active"}
                  </span>
                </div>
              </div>
              <div className="space-y-3 p-5 text-sm">
                <p className="text-slate-600">{doctor.email}</p>
                <p className="text-slate-500">{doctor.phone}</p>
                <p className="text-xs font-bold text-[#1a6fd4]">
                  {doctor.consultationFee ? formatNaira(doctor.consultationFee) : "Free consultation"}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(doctor)}
                    className="rounded-xl border-slate-200 text-xs font-bold hover:border-[#1a6fd4]/30 hover:bg-[#1a6fd4]/5"
                  >
                    <Pencil className="size-3.5" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteId(doctor._id)}
                    className="rounded-xl border-slate-200 text-xs font-bold hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="size-3.5" />
                    Remove
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <DrawerModal
        isOpen={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setInviteSent(null);
        }}
        size="lg"
        title={editingId ? "Edit doctor" : "Add doctor"}
        description={
          editingId
            ? "Update this doctor's profile details."
            : "Create a doctor profile and login for your clinic team."
        }
        footer={
          <div className="flex w-full justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setDrawerOpen(false)} className="rounded-xl">
              {inviteSent ? "Done" : "Cancel"}
            </Button>
            {!inviteSent ? (
              <Button
                type="submit"
                form="doctor-form"
                disabled={saving}
                className="rounded-xl bg-[#00c9a7] text-[#1a2b5f] hover:bg-[#00b395]"
              >
                {saving ? <Loader2 className="size-4 animate-spin" /> : editingId ? "Save changes" : "Add doctor"}
              </Button>
            ) : null}
          </div>
        }
      >
        {inviteSent ? (
          <div className="grid gap-3 rounded-2xl border border-[#1a6fd4]/20 bg-[#1a6fd4]/5 p-5">
            <p className="text-sm font-semibold text-slate-800">Invitation sent</p>
            <p className="text-sm leading-relaxed text-slate-600">
              We emailed <strong>{inviteSent}</strong> a secure link to set their password and activate their account.
              No password was created or shared by the clinic.
            </p>
          </div>
        ) : (
          <form id="doctor-form" className="grid gap-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="doc-fn">First name</Label>
                <Input
                  id="doc-fn"
                  value={form.firstName}
                  onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                  required
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="doc-ln">Last name</Label>
                <Input
                  id="doc-ln"
                  value={form.lastName}
                  onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                  required
                  className="h-11 rounded-xl"
                />
              </div>
            </div>
            {!editingId ? (
              <div className="grid gap-2">
                <Label htmlFor="doc-email">Email</Label>
                <Input
                  id="doc-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  required
                  className="h-11 rounded-xl"
                />
              </div>
            ) : null}
            <div className="grid gap-2">
              <Label htmlFor="doc-phone">Phone</Label>
              <Input
                id="doc-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                required
                className="h-11 rounded-xl"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="doc-spec">Specialty</Label>
              <select
                id="doc-spec"
                value={form.specialty}
                onChange={(e) => setForm((f) => ({ ...f, specialty: e.target.value }))}
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#00c9a7]"
              >
                {MEDICAL_SPECIALTIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="doc-fee">Consultation fee (NGN)</Label>
              <Input
                id="doc-fee"
                type="number"
                min={0}
                value={form.consultationFee}
                onChange={(e) => setForm((f) => ({ ...f, consultationFee: e.target.value }))}
                placeholder="Optional"
                className="h-11 rounded-xl"
              />
            </div>
          </form>
        )}
      </DrawerModal>

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        title="Remove this doctor?"
        description="They will lose access to the clinic dashboard. Existing appointments stay on record."
        confirmLabel="Remove doctor"
        variant="destructive"
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && handleDelete(deleteId)}
      />
    </section>
  );
}
