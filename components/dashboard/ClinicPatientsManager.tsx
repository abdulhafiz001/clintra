"use client";

import { useState } from "react";
import { Download, Loader2, Pencil, Plus, RotateCcw, Search, Trash2, Users } from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DrawerModal } from "@/components/shared/DrawerModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type PatientRow = {
  _id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  dateOfBirth?: string;
  gender?: string;
  address?: { street?: string; city?: string; state?: string };
  bloodGroup?: string;
  genotype?: string;
  allergies?: string[];
  emergencyContact?: { name?: string; phone?: string; relationship?: string };
  medicalHistory?: string[];
  notes?: string;
  deletedAt?: string | null;
};

type PatientForm = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  dateOfBirth: string;
  gender: string;
  street: string;
  city: string;
  state: string;
  bloodGroup: string;
  genotype: string;
  allergies: string;
  emergencyName: string;
  emergencyPhone: string;
  emergencyRelationship: string;
  medicalHistory: string;
  notes: string;
};

const emptyForm: PatientForm = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  dateOfBirth: "",
  gender: "",
  street: "",
  city: "",
  state: "",
  bloodGroup: "",
  genotype: "",
  allergies: "",
  emergencyName: "",
  emergencyPhone: "",
  emergencyRelationship: "",
  medicalHistory: "",
  notes: "",
};

function toForm(patient: PatientRow): PatientForm {
  return {
    firstName: patient.firstName ?? "",
    lastName: patient.lastName ?? "",
    phone: patient.phone ?? "",
    email: patient.email ?? "",
    dateOfBirth: patient.dateOfBirth ? String(patient.dateOfBirth).slice(0, 10) : "",
    gender: patient.gender ?? "",
    street: patient.address?.street ?? "",
    city: patient.address?.city ?? "",
    state: patient.address?.state ?? "",
    bloodGroup: patient.bloodGroup ?? "",
    genotype: patient.genotype ?? "",
    allergies: (patient.allergies ?? []).join(", "),
    emergencyName: patient.emergencyContact?.name ?? "",
    emergencyPhone: patient.emergencyContact?.phone ?? "",
    emergencyRelationship: patient.emergencyContact?.relationship ?? "",
    medicalHistory: (patient.medicalHistory ?? []).join(", "),
    notes: patient.notes ?? "",
  };
}

function splitList(value: string): string[] {
  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function toPayload(form: PatientForm) {
  const address = { street: form.street.trim(), city: form.city.trim(), state: form.state.trim() };
  const emergencyContact = {
    name: form.emergencyName.trim(),
    phone: form.emergencyPhone.trim(),
    relationship: form.emergencyRelationship.trim(),
  };
  return {
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    phone: form.phone.trim(),
    email: form.email.trim() || undefined,
    dateOfBirth: form.dateOfBirth || undefined,
    gender: form.gender.trim() || undefined,
    address: Object.values(address).some(Boolean) ? address : undefined,
    bloodGroup: form.bloodGroup.trim() || undefined,
    genotype: form.genotype.trim() || undefined,
    allergies: splitList(form.allergies),
    emergencyContact: Object.values(emergencyContact).some(Boolean) ? emergencyContact : undefined,
    medicalHistory: splitList(form.medicalHistory),
    notes: form.notes.trim() || undefined,
  };
}

export function ClinicPatientsManager({ initialPatients }: { initialPatients: PatientRow[] }) {
  const toast = useToast();
  const [patients, setPatients] = useState(initialPatients);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [restoreId, setRestoreId] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<PatientForm>(emptyForm);

  const filtered = patients
    .filter((p) => (showArchived ? Boolean(p.deletedAt) : !p.deletedAt))
    .filter((p) => {
      const q = query.toLowerCase();
      const full = `${p.firstName} ${p.lastName}`.toLowerCase();
      return full.includes(q) || p.phone.includes(q) || (p.email ?? "").toLowerCase().includes(q);
    });

  async function refresh(archived = showArchived) {
    const res = await fetch(archived ? "/api/patients?includeArchived=true" : "/api/patients");
    const json = (await res.json()) as { data?: PatientRow[] };
    if (json.data) setPatients(json.data.map((p) => ({ ...p, _id: String(p._id) })));
  }

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function openEdit(patient: PatientRow) {
    setEditingId(patient._id);
    setForm(toForm(patient));
    setOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = Boolean(editingId);
      const res = await fetch(isEdit ? `/api/patients/${editingId}` : "/api/patients", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toPayload(form)),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? `Could not ${isEdit ? "update" : "add"} this patient.`);
        return;
      }
      toast.success(isEdit ? "Patient updated." : "Patient added.");
      setOpen(false);
      await refresh();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    const res = await fetch(`/api/patients/${deleteId}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Could not archive this patient.");
      return;
    }
    toast.success("Patient archived.");
    setDeleteId(null);
    await refresh();
  }

  async function handleRestore() {
    if (!restoreId) return;
    const res = await fetch(`/api/patients/${restoreId}/restore`, { method: "POST" });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Could not restore this patient.");
      return;
    }
    toast.success("Patient restored.");
    setRestoreId(null);
    await refresh();
  }

  return (
    <section className="grid gap-6 animate-[slideIn_0.3s_ease-out]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex rounded-full bg-[#1a6fd4]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1a6fd4]">
            Patients
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900">
            Patient records
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Everyone who books or visits your clinic — add new patients anytime.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => {
              const next = !showArchived;
              setShowArchived(next);
              void refresh(next);
            }}
            className="h-11 rounded-xl border-slate-200 text-xs font-bold"
          >
            {showArchived ? "Active patients" : "Archived"}
          </Button>
          {!showArchived ? (
            <Button
              variant="outline"
              onClick={() => {
                window.location.href = "/api/export/patients";
              }}
              className="h-11 rounded-xl border-slate-200 text-xs font-bold"
            >
              <Download className="size-4" />
              Export CSV
            </Button>
          ) : null}
          {!showArchived ? (
            <Button
              onClick={openCreate}
              className="h-11 rounded-xl bg-[#00c9a7] px-5 text-xs font-bold text-[#1a2b5f] hover:bg-[#00b395]"
            >
              <Plus className="size-4" />
              Add patient
            </Button>
          ) : null}
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search patients..."
          className="h-11 rounded-xl pl-10"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="size-8 text-[#1a6fd4]" />}
          title={query ? "No matches" : "No patients yet"}
          description={
            query
              ? "Try a different name or phone number."
              : "Patients appear here after bookings or when you add them manually."
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((patient) => (
            <article
              key={patient._id}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#00c9a7]/25 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#00c9a7]/10 text-sm font-bold text-[#00a893]">
                    {patient.firstName[0]}
                    {patient.lastName[0]}
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      {patient.firstName} {patient.lastName}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">{patient.phone}</p>
                    {patient.email ? <p className="text-xs text-slate-400">{patient.email}</p> : null}
                  </div>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openEdit(patient)}
                  className="rounded-xl border-slate-200 text-xs font-bold"
                >
                  <Pencil className="size-3.5" />
                  View / edit
                </Button>
                {patient.deletedAt ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setRestoreId(patient._id)}
                    className="rounded-xl border-emerald-200 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
                  >
                    <RotateCcw className="size-3.5" />
                    Restore
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteId(patient._id)}
                    className="rounded-xl border-slate-200 text-xs font-bold hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="size-3.5" />
                    Archive
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <DrawerModal
        isOpen={open}
        onClose={() => setOpen(false)}
        size="lg"
        title={editingId ? "Patient details" : "Add patient"}
        description={editingId ? "Update this patient's record." : "Create a patient record for your clinic."}
        footer={
          <div className="flex w-full justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button
              type="submit"
              form="patient-form"
              disabled={saving}
              className="rounded-xl bg-[#00c9a7] text-[#1a2b5f] hover:bg-[#00b395]"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : editingId ? "Save changes" : "Save patient"}
            </Button>
          </div>
        }
      >
        <form id="patient-form" className="grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="pt-fn">First name</Label>
              <Input id="pt-fn" value={form.firstName} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))} required className="h-11 rounded-xl" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pt-ln">Last name</Label>
              <Input id="pt-ln" value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))} required className="h-11 rounded-xl" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="pt-phone">Phone</Label>
              <Input id="pt-phone" type="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} required className="h-11 rounded-xl" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pt-email">Email (optional)</Label>
              <Input id="pt-email" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className="h-11 rounded-xl" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
              <Label htmlFor="pt-dob">Date of birth</Label>
              <Input id="pt-dob" type="date" value={form.dateOfBirth} onChange={(e) => setForm((f) => ({ ...f, dateOfBirth: e.target.value }))} className="h-11 rounded-xl" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pt-gender">Gender</Label>
              <Input id="pt-gender" value={form.gender} onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))} className="h-11 rounded-xl" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pt-blood">Blood group</Label>
              <Input id="pt-blood" value={form.bloodGroup} onChange={(e) => setForm((f) => ({ ...f, bloodGroup: e.target.value }))} className="h-11 rounded-xl" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
              <Label htmlFor="pt-street">Street</Label>
              <Input id="pt-street" value={form.street} onChange={(e) => setForm((f) => ({ ...f, street: e.target.value }))} className="h-11 rounded-xl" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pt-city">City</Label>
              <Input id="pt-city" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} className="h-11 rounded-xl" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pt-state">State</Label>
              <Input id="pt-state" value={form.state} onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))} className="h-11 rounded-xl" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="pt-genotype">Genotype</Label>
              <Input id="pt-genotype" value={form.genotype} onChange={(e) => setForm((f) => ({ ...f, genotype: e.target.value }))} className="h-11 rounded-xl" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pt-allergies">Allergies (comma separated)</Label>
              <Input id="pt-allergies" value={form.allergies} onChange={(e) => setForm((f) => ({ ...f, allergies: e.target.value }))} className="h-11 rounded-xl" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="grid gap-2">
              <Label htmlFor="pt-ec-name">Emergency contact</Label>
              <Input id="pt-ec-name" value={form.emergencyName} onChange={(e) => setForm((f) => ({ ...f, emergencyName: e.target.value }))} className="h-11 rounded-xl" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pt-ec-phone">Emergency phone</Label>
              <Input id="pt-ec-phone" value={form.emergencyPhone} onChange={(e) => setForm((f) => ({ ...f, emergencyPhone: e.target.value }))} className="h-11 rounded-xl" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pt-ec-rel">Relationship</Label>
              <Input id="pt-ec-rel" value={form.emergencyRelationship} onChange={(e) => setForm((f) => ({ ...f, emergencyRelationship: e.target.value }))} className="h-11 rounded-xl" />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="pt-history">Medical history (comma separated)</Label>
            <Input id="pt-history" value={form.medicalHistory} onChange={(e) => setForm((f) => ({ ...f, medicalHistory: e.target.value }))} className="h-11 rounded-xl" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="pt-notes">Notes</Label>
            <Textarea id="pt-notes" rows={3} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} className="rounded-xl" />
          </div>
        </form>
      </DrawerModal>

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        title="Archive this patient?"
        description="The record will be hidden from your patient list and exports. It will not be permanently deleted."
        confirmLabel="Archive patient"
        variant="destructive"
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />

      <ConfirmDialog
        isOpen={Boolean(restoreId)}
        title="Restore this patient?"
        description="The record will return to your active patient list."
        confirmLabel="Restore patient"
        onClose={() => setRestoreId(null)}
        onConfirm={handleRestore}
      />
    </section>
  );
}
