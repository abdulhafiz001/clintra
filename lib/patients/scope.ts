import type { ApiScope } from "@/lib/auth/api";

/** Tenant filter shared by patient list, detail, export and management APIs. */
export function patientScope(scope: ApiScope): Record<string, string> | null {
  if (scope.clinicId) return { clinicId: scope.clinicId };
  if (scope.doctorId) return { doctorId: scope.doctorId };
  return null;
}
