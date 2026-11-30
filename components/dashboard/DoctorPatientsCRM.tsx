"use client";

import { format } from "date-fns";
import { Loader2, Mail, Phone, Plus, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { DrawerModal } from "@/components/shared/DrawerModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { useToast } from "@/components/shared/ToastProvider";
import { StatusBadge } from "@/components/dashboard/appointment-status";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type PatientDto = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  notes: string;
};

export type AppointmentSummary = {
  id: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  appointmentDate: string;
  startTime: string;
  status: string;
};

type Row = {
  id: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  firstName: string;
  lastName: string;
};

export function DoctorPatientsCRM({
  initialPatients,
  initialAppointments,
}: {
  initialPatients: PatientDto[];
  initialAppointments: AppointmentSummary[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [patients, setPatients] = useState<PatientDto[]>(initialPatients);
  const [appts] = useState<AppointmentSummary[]>(initialAppointments);
  const [addOpen, setAddOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selected, setSelected] = useState<PatientDto | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [editPhone, setEditPhone] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editNotes, setEditNotes] = useState("");

  const rows: Row[] = useMemo(
    () =>
      patients.map((p) => ({
        id: p.id,
        name: `${p.firstName} ${p.lastName}`,
        phone: p.phone,
        email: p.email || "",
        notes: p.notes || "",
        firstName: p.firstName,
        lastName: p.lastName,
      })),
    [patients],
  );

  const filteredRows = useMemo(() => {
    if (!search.trim()) return rows;
    const q = search.toLowerCase();
    return rows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q),
    );
  }, [rows, search]);

  const history = useMemo(() => {
    if (!selected) return [];
    return appts.filter(
      (a) =>
        (a.patientId && a.patientId === selected.id) || (!a.patientId && a.patientPhone === selected.phone),
    );
  }, [selected, appts]);

  const openDetail = (row: Row) => {
    const p = patients.find((x) => x.id === row.id) ?? null;
    setSelected(p);
    setEditPhone(p?.phone ?? "");
    setEditEmail(p?.email ?? "");
    setEditNotes(p?.notes ?? "");
    setEditMode(false);
    setDetailOpen(true);
  };

  const savePatient = async () => {
    if (!selected || !editPhone.trim()) {
      toast.error("Phone is required.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/patients/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: editPhone.trim(),
          email: editEmail.trim() || undefined,
          notes: editNotes.trim() || undefined,
        }),
      });
      const json = (await res.json()) as { success?: boolean; error?: string; message?: string };
      if (!res.ok || !json.success) {
        toast.error(json.error ?? "Could not update patient.");
        return;
      }
      const updated: PatientDto = {
        ...selected,
        phone: editPhone.trim(),
        email: editEmail.trim(),
        notes: editNotes.trim(),
      };
      setPatients((list) => list.map((p) => (p.id === updated.id ? updated : p)));
      setSelected(updated);
      setEditMode(false);
      toast.success(json.message ?? "Patient updated.");
      router.refresh();
    } catch {
      toast.error("Network error.");
    } finally {
      setSaving(false);
    }
  };

  const createPatient = async () => {
    if (!firstName.trim() || !lastName.trim() || !phone.trim()) {
      toast.error("First name, last name, and phone are required.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          notes: notes.trim() || undefined,
        }),
      });
      const json = (await res.json()) as {
        success?: boolean;
        error?: string;
        message?: string;
        data?: { _id?: string };
      };
      if (!res.ok || !json.success) {
        toast.error(json.error ?? "Could not create patient.");
        return;
      }
      const id = String(json.data?._id ?? "");
      setPatients((list) => [
        {
          id,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          notes: notes.trim(),
        },
        ...list,
      ]);
      toast.success(json.message ?? "Patient added.");
      setAddOpen(false);
      setFirstName("");
      setLastName("");
      setPhone("");
      setEmail("");
      setNotes("");
      router.refresh();
    } catch {
      toast.error("Network error.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="grid gap-6 animate-[slideIn_0.3s_ease-out]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex rounded-full bg-[#1a6fd4]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1a6fd4]">
            Patients
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900">
            Patient directory
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Keep contact details, notes, and visit history in one clean workspace.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => setAddOpen(true)}
          className="h-11 rounded-xl bg-[#00c9a7] px-5 text-xs font-bold text-[#1a2b5f] hover:bg-[#00b395]"
        >
          <Plus className="size-4" />
          Add patient
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatPill label="Total patients" value={String(patients.length)} tone="teal" />
        <StatPill label="With email" value={String(patients.filter((p) => p.email).length)} tone="blue" />
        <StatPill label="Recent visits logged" value={String(appts.length)} tone="cyan" />
      </div>

      <Card className="overflow-hidden rounded-3xl border-slate-100 shadow-sm">
        <div className="border-b border-slate-100 bg-slate-50/40 p-5">
          <Input
            className="h-11 max-w-md rounded-xl border-slate-200 bg-white"
            placeholder="Search patients by name, phone, or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {filteredRows.length === 0 ? (
          <CardContent className="p-6">
            <EmptyState
              icon={<Users className="size-6" />}
              title="No patients yet"
              description="Add a patient manually or wait for bookings to create records automatically."
            />
          </CardContent>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredRows.map((row) => (
              <button
                key={row.id}
                type="button"
                onClick={() => openDetail(row)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-slate-50/70"
              >
                <div className="flex items-center gap-4">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#00c9a7]/10 text-sm font-bold text-[#00a893]">
                    {row.firstName.charAt(0)}
                    {row.lastName.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{row.name}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="size-3.5 text-[#1a6fd4]" />
                        {row.phone}
                      </span>
                      {row.email ? (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="size-3.5 text-[#00c9a7]" />
                          {row.email}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
                <span className="hidden rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-500 sm:inline-flex">
                  View profile
                </span>
              </button>
            ))}
          </div>
        )}
      </Card>

      <DrawerModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add patient"
        description="Create a new record in your directory."
        footer={
          <Button
            className="h-11 w-full rounded-xl bg-[#1a6fd4] hover:bg-[#155bb5]"
            disabled={saving}
            type="button"
            onClick={createPatient}
          >
            {saving ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Saving…
              </>
            ) : (
              "Save patient"
            )}
          </Button>
        }
      >
        <div className="grid gap-4">
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="np-fn">First name</Label>
              <Input id="np-fn" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="np-ln">Last name</Label>
              <Input id="np-ln" value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="np-phone">Phone</Label>
            <Input id="np-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="np-email">Email (optional)</Label>
            <Input id="np-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="np-notes">Notes (optional)</Label>
            <Textarea id="np-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </div>
      </DrawerModal>

      <DrawerModal
        isOpen={detailOpen}
        onClose={() => {
          setDetailOpen(false);
          setSelected(null);
        }}
        title={selected ? `${selected.firstName} ${selected.lastName}` : "Patient"}
        description="Contact details and recent visits."
        size="lg"
      >
        {selected ? (
          <div className="grid gap-6">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-5">
              <div className="mb-4 flex justify-end">
                {editMode ? (
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => setEditMode(false)} className="rounded-xl">
                      Cancel
                    </Button>
                    <Button type="button" size="sm" onClick={savePatient} disabled={saving} className="rounded-xl bg-[#00c9a7] text-[#1a2b5f]">
                      {saving ? <Loader2 className="size-4 animate-spin" /> : null}
                      Save changes
                    </Button>
                  </div>
                ) : (
                  <Button type="button" variant="outline" size="sm" onClick={() => setEditMode(true)} className="rounded-xl">
                    Edit details
                  </Button>
                )}
              </div>
              {editMode ? (
                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="ep-phone">Phone</Label>
                    <Input id="ep-phone" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="ep-email">Email</Label>
                    <Input id="ep-email" type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="ep-notes">Notes</Label>
                    <Textarea id="ep-notes" rows={3} value={editNotes} onChange={(e) => setEditNotes(e.target.value)} />
                  </div>
                </div>
              ) : (
              <div className="grid gap-3 text-sm">
                <p className="inline-flex items-center gap-2 font-semibold text-slate-800">
                  <Phone className="size-4 text-[#1a6fd4]" />
                  {selected.phone}
                </p>
                {selected.email ? (
                  <p className="inline-flex items-center gap-2 font-semibold text-slate-800">
                    <Mail className="size-4 text-[#00c9a7]" />
                    {selected.email}
                  </p>
                ) : null}
                {selected.notes ? <p className="text-slate-500 leading-relaxed">{selected.notes}</p> : null}
              </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Visit history</h3>
              <div className="mt-3 max-h-80 space-y-2 overflow-y-auto">
                {history.length === 0 ? (
                  <p className="text-sm text-slate-500">No linked visits yet.</p>
                ) : (
                  history.map((a) => (
                    <div key={a.id} className="rounded-2xl border border-slate-100 bg-white p-4 text-sm shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">
                          {format(new Date(a.appointmentDate), "EEE, MMM d, yyyy")} · {a.startTime}
                        </span>
                        <StatusBadge status={a.status} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        ) : null}
      </DrawerModal>
    </section>
  );
}

function StatPill({ label, value, tone }: { label: string; value: string; tone: "teal" | "blue" | "cyan" }) {
  const toneMap = {
    teal: "border-[#00c9a7]/20 bg-[#00c9a7]/5 text-[#00a893]",
    blue: "border-[#1a6fd4]/20 bg-[#1a6fd4]/5 text-[#1a6fd4]",
    cyan: "border-cyan-200 bg-cyan-50 text-cyan-700",
  };

  return (
    <div className={`rounded-2xl border p-4 shadow-sm ${toneMap[tone]}`}>
      <p className="text-xs font-bold uppercase tracking-wider opacity-80">{label}</p>
      <p className="mt-2 font-display text-3xl font-extrabold text-slate-900">{value}</p>
    </div>
  );
}
