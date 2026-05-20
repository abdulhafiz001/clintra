import { NextResponse } from "next/server";
import { forbidden, unauthorized } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { Patient } from "@/models/Patient";

function patientScope(scope: NonNullable<Awaited<ReturnType<typeof getApiScope>>>) {
  if (scope.clinicId) return { clinicId: scope.clinicId };
  if (scope.doctorId) return { doctorId: scope.doctorId };
  return null;
}

export async function GET() {
  const scope = await getApiScope();
  if (!scope) return unauthorized();
  const ps = patientScope(scope);
  if (!ps) return forbidden("A scoped profile is required.");

  const patients = await Patient.find(ps).sort({ createdAt: -1 }).select("firstName lastName email phone createdAt").lean();

  const header = ["firstName", "lastName", "email", "phone", "createdAt"];
  const lines = [
    header.join(","),
    ...patients.map((p) =>
      [
        p.firstName,
        p.lastName,
        p.email ?? "",
        p.phone,
        p.createdAt ? new Date(p.createdAt).toISOString() : "",
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(","),
    ),
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="patients.csv"',
    },
  });
}
