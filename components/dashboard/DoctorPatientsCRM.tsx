"use client";

import { format } from "date-fns";
import { Loader2, Plus, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { DataTable, type DataTableColumn } from "@/components/shared/DataTable";
import { DrawerModal } from "@/components/shared/DrawerModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { useToast } from "@/components/shared/ToastProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    setPatients(initialPatients);
  }, [initialPatients]);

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

  const history = useMemo(() => {
    if (!selected) return [];
    return appts.filter(
      (a) =>
        (a.patientId && a.patientId === selected.id) || (!a.patientId && a.patientPhone === selected.phone),
    );
  }, [selected, appts]);

  const columns: DataTableColumn<Row>[] = [
    { key: "name", header: "Patient", sortable: true },
    { key: "phone", header: "Phone", sortable: true },
    { key: "email", header: "Email", sortable: true },
  ];

  const openDetail = (row: Row) => {
    const p = patients.find((x) => x.id === row.id) ?? null;
    setSelected(p);
    setDetailOpen(true);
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
    <section className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-primary text-sm font-semibold tracking-wide uppercase">Patients</p>
          <h1 className="font-display text-3xl font-bold">Patient directory</h1>
          <p className="text-muted-foreground mt-1 max-w-2xl text-sm">
            Manage records and view recent visits. Click a row for history.
          </p>
        </div>
        <Button type="button" onClick={() => setAddOpen(true)}>
          <Plus className="size-4" />
          Add patient
        </Button>
      </div>

      <DataTable<Row>
        columns={columns}
        data={rows}
        rowKey={(row) => row.id}
        onRowClick={openDetail}
        searchPlaceholder="Search patients"
        emptyState={
          <EmptyState
            icon={<Users className="size-6" />}
            title="No patients yet"
            description="Add a patient or wait for bookings to create records."
          />
        }
      />

      <DrawerModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add patient"
        description="Create a record for your directory."
        footer={
          <Button className="w-full" disabled={saving} type="button" onClick={createPatient}>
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
        description="Contact and recent appointments."
        size="lg"
      >
        {selected ? (
          <div className="grid gap-6">
            <div className="text-sm">
              <p>
                <strong>Phone:</strong> {selected.phone}
              </p>
              {selected.email ? (
                <p className="mt-1">
                  <strong>Email:</strong> {selected.email}
                </p>
              ) : null}
              {selected.notes ? (
                <p className="text-muted-foreground mt-2">{selected.notes}</p>
              ) : null}
            </div>
            <div>
              <h3 className="text-sm font-semibold">Visit history</h3>
              <div className="mt-3 max-h-80 space-y-2 overflow-y-auto">
                {history.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No linked appointments yet.</p>
                ) : (
                  history.map((a) => (
                    <div key={a.id} className="rounded-lg border p-3 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium">
                          {format(new Date(a.appointmentDate), "EEE, MMM d, yyyy")} · {a.startTime}
                        </span>
                        <Badge variant="secondary" className="capitalize">
                          {a.status}
                        </Badge>
                      </div>
                      <p className="text-muted-foreground mt-1">{a.patientName}</p>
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
