import { NextResponse } from "next/server";
import { forbidden, unauthorized } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { patientScope } from "@/lib/patients/scope";
import { Patient } from "@/models/Patient";

const HEADERS = [
  "firstName",
  "lastName",
  "email",
  "phone",
  "dateOfBirth",
  "gender",
  "address",
  "bloodGroup",
  "genotype",
  "allergies",
  "emergencyContact",
  "medicalHistory",
  "notes",
  "createdAt",
];

function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let text: string;
  if (value instanceof Date) {
    text = value.toISOString();
  } else if (Array.isArray(value)) {
    text = value.map((entry) => String(entry)).join("; ");
  } else if (typeof value === "object") {
    text = Object.values(value as Record<string, unknown>)
      .filter(Boolean)
      .map((entry) => String(entry))
      .join(", ");
  } else {
    text = String(value);
  }
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET() {
  const scope = await getApiScope();
  if (!scope) return unauthorized();
  const ps = patientScope(scope);
  if (!ps) return forbidden("A scoped profile is required.");

  const patients = await Patient.find({ ...ps, deletedAt: null })
    .sort({ createdAt: -1 })
    .select("firstName lastName email phone dateOfBirth gender address bloodGroup genotype allergies emergencyContact medicalHistory notes createdAt")
    .lean();

  const lines = [
    HEADERS.join(","),
    ...patients.map((p) =>
      [
        p.firstName,
        p.lastName,
        p.email,
        p.phone,
        p.dateOfBirth,
        p.gender,
        p.address,
        p.bloodGroup,
        p.genotype,
        p.allergies,
        p.emergencyContact,
        p.medicalHistory,
        p.notes,
        p.createdAt,
      ]
        .map(csvCell)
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
