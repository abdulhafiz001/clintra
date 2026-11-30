type LeanRecord = Record<string, unknown>;

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function list(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function id(value: unknown): string {
  return value && typeof value === "object" && "toString" in value ? String(value) : String(value ?? "");
}

export function toPublicDoctor(doctor: LeanRecord) {
  const faqs = Array.isArray(doctor.aiPersona)
    ? []
    : doctor.aiPersona && typeof doctor.aiPersona === "object" && "faqs" in doctor.aiPersona && Array.isArray(doctor.aiPersona.faqs)
      ? doctor.aiPersona.faqs
      : [];

  return {
    id: id(doctor._id),
    firstName: text(doctor.firstName) ?? "",
    lastName: text(doctor.lastName) ?? "",
    slug: text(doctor.slug) ?? "",
    specialty: text(doctor.specialty) ?? "General Practitioner",
    subspecialties: list(doctor.subspecialties),
    bio: text(doctor.bio),
    photo: text(doctor.photo),
    phone: text(doctor.phone),
    experience: typeof doctor.experience === "number" ? doctor.experience : 0,
    languages: list(doctor.languages),
    consultationFee: typeof doctor.consultationFee === "number" ? doctor.consultationFee : 0,
    appointmentDuration: typeof doctor.appointmentDuration === "number" ? doctor.appointmentDuration : 30,
    services: list(doctor.services),
    address: doctor.address && typeof doctor.address === "object" ? doctor.address : undefined,
    clinicName: text(doctor.clinicName),
    landingPageSettings:
      doctor.landingPageSettings && typeof doctor.landingPageSettings === "object" ? doctor.landingPageSettings : undefined,
    faqs: faqs.filter(
      (item): item is { question: string; answer: string } =>
        !!item && typeof item === "object" && typeof item.question === "string" && typeof item.answer === "string",
    ),
  };
}

export function toPublicClinic(clinic: LeanRecord) {
  return {
    id: id(clinic._id),
    name: text(clinic.name) ?? "Clinic",
    slug: text(clinic.slug) ?? "",
    type: text(clinic.type),
    description: text(clinic.description),
    phone: text(clinic.phone),
    logo: text(clinic.logo),
    coverImage: text(clinic.coverImage),
    gallery: list(clinic.gallery),
    address: clinic.address && typeof clinic.address === "object" ? clinic.address : undefined,
    services: list(clinic.services),
    workingHours: Array.isArray(clinic.workingHours) ? clinic.workingHours : [],
    socialLinks: clinic.socialLinks && typeof clinic.socialLinks === "object" ? clinic.socialLinks : undefined,
    landingPageSettings:
      clinic.landingPageSettings && typeof clinic.landingPageSettings === "object" ? clinic.landingPageSettings : undefined,
    isVerified: Boolean(clinic.isVerified),
  };
}
