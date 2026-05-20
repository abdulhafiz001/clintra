import { slugify } from "@/lib/utils";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";

export async function createUniqueClinicSlug(name: string, city: string) {
  const baseSlug = slugify(`${name}-${city}`) || "clinic";
  let slug = baseSlug;
  let suffix = 2;

  while (await Clinic.exists({ slug })) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

export async function createUniqueDoctorSlug(firstName: string, lastName: string, specialty: string) {
  const baseSlug = slugify(`dr-${firstName}-${lastName}-${specialty}`) || "doctor";
  let slug = baseSlug;
  let suffix = 2;

  while (await Doctor.exists({ slug })) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

export function getTrialDates() {
  const start = new Date();
  const duration = Number(process.env.TRIAL_DURATION_DAYS ?? 5);
  const end = new Date(start);
  end.setDate(start.getDate() + duration);

  return { start, end };
}
