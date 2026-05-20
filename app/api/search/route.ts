import { NextResponse } from "next/server";
import { unauthorized, serverError } from "@/lib/api/responses";
import { getApiScope, scopeFilter, type ApiScope } from "@/lib/auth/api";
import { Appointment } from "@/models/Appointment";
import { Patient } from "@/models/Patient";

export type SearchHit = { id: string; label: string; type: "patient" | "appointment"; href: string };

function patientFilter(scope: ApiScope) {
  if (scope.clinicId) return { clinicId: scope.clinicId };
  if (scope.doctorId) return { doctorId: scope.doctorId };
  return null;
}

function listPaths(scope: ApiScope) {
  const isClinicSide = scope.role === "clinic_admin" || scope.role === "super_admin";
  return {
    patients: isClinicSide ? "/dashboard/clinic/patients" : "/dashboard/doctor/patients",
    appointments: isClinicSide ? "/dashboard/clinic/appointments" : "/dashboard/doctor/appointments",
  };
}

export async function GET(request: Request) {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();

    const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
    if (q.length < 2) {
      return NextResponse.json({ success: true, data: [] as SearchHit[] });
    }

    const pf = patientFilter(scope);
    if (!pf) {
      return NextResponse.json({ success: true, data: [] as SearchHit[] });
    }

    const paths = listPaths(scope);
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const hits: SearchHit[] = [];

    const patients = await Patient.find({
      ...pf,
      $or: [{ firstName: rx }, { lastName: rx }, { phone: rx }, { email: rx }],
    })
      .limit(8)
      .select("_id firstName lastName")
      .lean();

    for (const p of patients) {
      hits.push({
        id: String(p._id),
        label: `${p.firstName} ${p.lastName}`.trim(),
        type: "patient",
        href: paths.patients,
      });
    }

    const apptFilter = scopeFilter(scope);
    const appts = apptFilter
      ? await Appointment.find({
          ...apptFilter,
          patientName: rx,
        })
          .limit(8)
          .select("_id patientName appointmentDate startTime")
          .lean()
      : [];

    for (const a of appts ?? []) {
      hits.push({
        id: String(a._id),
        label: `${a.patientName} · ${new Date(a.appointmentDate).toLocaleDateString()} ${a.startTime}`,
        type: "appointment",
        href: paths.appointments,
      });
    }

    return NextResponse.json({ success: true, data: hits });
  } catch (error) {
    return serverError(error, "Search failed.");
  }
}
