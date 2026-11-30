import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  ChevronRight,
  Landmark,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";
import { ClinicBookingExperience, ClinicBookVisitButton } from "@/components/public/ClinicBookingExperience";
import { BRAND } from "@/lib/constants";
import { connectToDatabase } from "@/lib/db/connect";
import { syncClinicServicesFromOnboarding } from "@/lib/services/sync-onboarding-services";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";
import { ServiceItem } from "@/models/ServiceItem";
import { formatNaira } from "@/lib/utils";

type ClinicPageProps = { params: Promise<{ slug: string }> };

type ClinicPublic = {
  _id: object;
  name: string;
  type?: string;
  description?: string;
  phone?: string;
  logo?: string;
  coverImage?: string;
  gallery?: string[];
  address?: { city?: string; state?: string };
  services?: string[];
  landingPageSettings?: { mapEmbedUrl?: string; tagline?: string };
};

type DoctorPublic = {
  _id: object;
  firstName: string;
  lastName: string;
  slug: string;
  photo?: string;
  phone?: string;
  appointmentDuration?: number;
  specialty: string;
  experience?: number;
  services?: string[];
};

export async function generateMetadata({ params }: ClinicPageProps): Promise<Metadata> {
  const { slug } = await params;
  await connectToDatabase();

  const clinic = await Clinic.findOne({ slug, isSuspended: false })
    .select("name description logo coverImage landingPageSettings")
    .lean<Pick<ClinicPublic, "name" | "description" | "logo" | "coverImage" | "landingPageSettings">>();

  if (!clinic) {
    return { title: "Clinic not found" };
  }

  const description =
    clinic.description ?? clinic.landingPageSettings?.tagline ?? `Book trusted care with ${clinic.name} on Clintra.`;
  const canonical = `${BRAND.appUrl.replace(/\/$/, "")}/clinic/${slug}`;
  const image = clinic.coverImage ?? clinic.logo;

  return {
    title: clinic.name,
    description,
    alternates: { canonical },
    openGraph: {
      title: clinic.name,
      description,
      url: canonical,
      type: "website",
      images: image ? [image] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: clinic.name,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ClinicPublicPage({ params }: ClinicPageProps) {
  const { slug } = await params;

  console.log(`[ClinicPublicPage] Loading public page for slug: ${slug}`);

  await connectToDatabase();
  const clinic = await Clinic.findOne({ slug, isSuspended: false }).lean<ClinicPublic>();

  if (!clinic) {
    console.warn(`[ClinicPublicPage] No active clinic found for slug: ${slug}`);
    notFound();
  }

  console.log(`[ClinicPublicPage] Loaded clinic: ${clinic.name} (${String(clinic._id)})`);

  await syncClinicServicesFromOnboarding(String(clinic._id));

  const doctors = await Doctor.find({ clinicId: clinic._id, isActive: true })
    .select("firstName lastName specialty consultationFee photo experience phone appointmentDuration slug services")
    .lean<DoctorPublic[]>();

  const firstDoctor = doctors[0];
  console.log(`[ClinicPublicPage] Found ${doctors.length} active doctor(s)`);

  const clinicServiceDocs = await ServiceItem.find({ clinicId: clinic._id, isActive: true }).sort({ name: 1 }).lean();

  const mapServiceItems = (docs: typeof clinicServiceDocs) =>
    docs.map((s) => ({
      id: String(s._id),
      name: s.name,
      duration: s.duration,
      price: s.price,
      description: s.description,
    }));

  const doctorsForBooking = await Promise.all(
    doctors.map(async (doctor) => {
      const doctorServiceDocs =
        clinicServiceDocs.length > 0
          ? clinicServiceDocs
          : await ServiceItem.find({ doctorId: doctor._id, isActive: true }).sort({ name: 1 }).lean();

      return {
        id: String(doctor._id),
        firstName: doctor.firstName,
        lastName: doctor.lastName,
        photo: doctor.photo,
        specialty: doctor.specialty,
        phone: doctor.phone,
        appointmentDuration: doctor.appointmentDuration ?? 30,
        serviceItems: mapServiceItems(doctorServiceDocs),
        legacyServiceLabels: doctor.services ?? clinic.services ?? [],
      };
    }),
  );

  const displayServices = clinicServiceDocs.length > 0 ? clinicServiceDocs : (doctorsForBooking[0]?.serviceItems ?? []);
  console.log(`[ClinicPublicPage] Loaded ${displayServices.length} service items for display`);

  const tagline = clinic.landingPageSettings?.tagline;
  const mapEmbedUrl = clinic.landingPageSettings?.mapEmbedUrl;
  const gallery = clinic.gallery?.filter(Boolean) ?? [];

  const location = [clinic.address?.city, clinic.address?.state].filter(Boolean).join(", ") || "Nigeria";

  const pageBody = (
    <main className="min-h-screen bg-[#f8fafc] antialiased">

      {/* ── Trust-first Hero ── */}
      <section className="border-b border-slate-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_480px]">

            {/* Left: Identity & CTAs */}
            <div>
              {clinic.logo ? (
                <div className="mb-5 inline-block overflow-hidden rounded-2xl border border-slate-100 bg-white p-2 shadow-sm">
                  <Image
                    src={clinic.logo}
                    alt=""
                    width={64}
                    height={64}
                    className="size-16 object-contain"
                  />
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full border border-[#00c9a7]/30 bg-[#00c9a7]/5 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#00a893]">
                  {clinic.type?.replace(/_/g, " ") ?? "Healthcare Centre"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-100 bg-[#f8fafc] px-3.5 py-1 text-xs font-bold text-slate-500">
                  <ShieldCheck className="size-3.5 text-[#00c9a7]" />
                  Verified Clinic
                </span>
              </div>

              <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-[#1a2b5f] sm:text-5xl">
                {clinic.name}
              </h1>

              {tagline ? (
                <p className="mt-2 text-base font-semibold text-[#1a6fd4]">{tagline}</p>
              ) : null}

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                {clinic.description ??
                  "A trusted medical partner dedicated to comprehensive care with modern scheduling and a patient-first approach."}
              </p>

              {/* Meta chips */}
              <div className="mt-6 flex flex-wrap gap-3">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-100 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 shadow-sm transition-all duration-200 hover:scale-[1.02]">
                  <MapPin className="size-4 text-[#1a6fd4]" />
                  {location}
                </div>
                {clinic.phone ? (
                  <a
                    href={`tel:${clinic.phone}`}
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-100 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 shadow-sm transition-all duration-200 hover:scale-[1.02] hover:border-[#00c9a7]/30"
                  >
                    <Phone className="size-4 text-[#00c9a7]" />
                    {clinic.phone}
                  </a>
                ) : null}
                <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-100 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 shadow-sm transition-all duration-200 hover:scale-[1.02]">
                  <Users className="size-4 text-[#1a6fd4]" />
                  {doctors.length} {doctors.length === 1 ? "Doctor" : "Doctors"}
                </div>
              </div>

              {firstDoctor ? (
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <ClinicBookVisitButton />
                  <span className="text-xs font-semibold text-slate-400">No deposit · instant confirmation</span>
                </div>
              ) : null}
            </div>

            {/* Right: Cover image */}
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="overflow-hidden rounded-[2rem] border border-slate-100 bg-slate-100 shadow-[0_20px_40px_rgba(26,43,95,0.06)]">
                <Image
                  className="h-[300px] w-full object-cover transition-transform duration-500 hover:scale-[1.02] lg:h-[360px]"
                  src={clinic.coverImage || "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=900"}
                  alt={clinic.name}
                  width={900}
                  height={600}
                  priority
                />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── Quick Trust Strip ── */}
      <section className="border-b border-slate-100 bg-white">
        <div className="mx-auto grid max-w-7xl gap-3 px-4 py-5 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            { icon: ShieldCheck, label: "Licensed & Verified", desc: "All credentials are checked", tone: "text-[#00c9a7]" },
            { icon: Calendar, label: "Fast Online Booking", desc: "Book in under 60 seconds", tone: "text-[#1a6fd4]" },
            { icon: CheckCircle2, label: "Visit Reminders", desc: "SMS & email alerts included", tone: "text-[#1a6fd4]" },
          ].map(({ icon: Icon, label, desc, tone }) => (
            <div
              key={label}
              className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-[#f8fafc] px-4 py-3.5 transition-all duration-200 hover:scale-[1.01] hover:border-slate-200"
            >
              <div className="rounded-xl bg-white p-2.5 shadow-sm">
                <Icon className={`size-5 ${tone}`} />
              </div>
              <div>
                <p className="text-xs font-extrabold text-[#1a2b5f]">{label}</p>
                <p className="text-[11px] font-semibold text-slate-400">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Main Content ── */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">

          {/* ─ Left & Centre: Info (spans 2/3) ─ */}
          <div className="space-y-8 lg:col-span-2">

            {/* Services Card */}
            <article className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
                <div className="rounded-2xl bg-[#00c9a7]/10 p-3 text-[#00c9a7]">
                  <Stethoscope className="size-6" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#1a2b5f]">Services We Offer</h2>
                  <p className="text-xs text-slate-400">Healthcare services available at this clinic</p>
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {displayServices.length > 0
                  ? displayServices.map((s) => (
                      <div
                        key={"_id" in s ? String(s._id) : s.id}
                        className="group flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-200 hover:scale-[1.01] hover:border-[#00c9a7]/30 hover:shadow-[0_8px_20px_rgba(26,43,95,0.04)]"
                      >
                        <div className="space-y-0.5">
                          <p className="text-sm font-extrabold text-[#1a2b5f] group-hover:text-[#00a893] transition-colors duration-200">{s.name}</p>
                          <p className="flex items-center gap-1 text-[11px] font-bold text-slate-400">
                            <Clock className="size-3 text-[#00c9a7]" />
                            {s.duration} mins
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-extrabold text-[#1a6fd4]">{formatNaira(s.price)}</span>
                        </div>
                      </div>
                    ))
                  : (clinic.services?.length ? clinic.services : ["General Consultation"]).map((svc) => (
                      <div
                        key={svc}
                        className="group flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-200 hover:scale-[1.01] hover:border-[#00c9a7]/30"
                      >
                        <span className="text-sm font-bold text-[#1a2b5f] group-hover:text-[#00a893] transition-colors">{svc}</span>
                        <ChevronRight className="size-4 text-slate-300 group-hover:text-[#00c9a7] transition-colors" />
                      </div>
                    ))}
              </div>
            </article>

            {/* Doctors Roster Card */}
            <article className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
                <div className="rounded-2xl bg-[#1a6fd4]/10 p-3 text-[#1a6fd4]">
                  <Users className="size-6" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#1a2b5f]">Our Doctors</h2>
                  <p className="text-xs text-slate-400">The practitioners ready to care for you</p>
                </div>
              </div>

              {doctors.length === 0 ? (
                <div className="mt-6 text-center">
                  <Stethoscope className="mx-auto size-10 text-slate-200" />
                  <p className="mt-3 text-sm text-slate-400">No doctors listed yet. Please check back soon.</p>
                </div>
              ) : (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {doctors.map((doctor) => (
                    <a
                      key={String(doctor._id)}
                      href={`/doctor/${doctor.slug}`}
                      className="group flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-200 hover:scale-[1.01] hover:border-[#1a6fd4]/25 hover:shadow-[0_8px_20px_rgba(26,43,95,0.04)]"
                    >
                      {doctor.photo ? (
                        <div className="size-12 shrink-0 overflow-hidden rounded-xl border border-slate-100">
                          <Image
                            src={doctor.photo}
                            alt=""
                            width={48}
                            height={48}
                            className="size-12 object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#1a6fd4]/10 text-xs font-extrabold text-[#1a6fd4]">
                          {doctor.firstName[0]}{doctor.lastName[0]}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-[#1a2b5f] group-hover:text-[#1a6fd4] transition-colors truncate">
                          Dr. {doctor.firstName} {doctor.lastName}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-slate-400 truncate">{doctor.specialty}</p>
                        {doctor.experience ? (
                          <p className="mt-1 text-[11px] font-bold text-[#00a893]">{doctor.experience}+ yrs experience</p>
                        ) : null}
                      </div>
                      <ChevronRight className="ml-auto mt-1 size-4 shrink-0 text-slate-300 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </a>
                  ))}
                </div>
              )}
            </article>

            {/* About / Care Philosophy */}
            <article className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
                <div className="rounded-2xl bg-[#1a6fd4]/10 p-3 text-[#1a6fd4]">
                  <Award className="size-6" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#1a2b5f]">Why Choose Us</h2>
                  <p className="text-xs text-slate-400">Our commitment to your health and experience</p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-slate-600">
                At {clinic.name}, patients come first. We combine modern medical practices with compassionate, personalised care. From booking to follow-up, every step is designed to be clear, respectful, and effective.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {[
                  { icon: ShieldCheck, label: "Board-Licensed Staff", tone: "text-[#00c9a7] bg-[#00c9a7]/10" },
                  { icon: Clock, label: "Flexible Scheduling", tone: "text-[#1a6fd4] bg-[#1a6fd4]/10" },
                  { icon: CheckCircle2, label: "Instant Reminders", tone: "text-[#1a6fd4] bg-[#1a6fd4]/10" },
                ].map(({ icon: Icon, label, tone }) => (
                  <div
                    key={label}
                    className="flex flex-col items-center gap-2 rounded-2xl border border-slate-100 px-3 py-4 text-center transition-all hover:scale-[1.02]"
                  >
                    <div className={`rounded-xl p-2.5 ${tone.split(" ")[1]}`}>
                      <Icon className={`size-5 ${tone.split(" ")[0]}`} />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wide text-slate-600 leading-tight">{label}</span>
                  </div>
                ))}
              </div>
            </article>

            {/* Gallery */}
            {gallery.length > 0 ? (
              <article className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-5">
                  <div className="rounded-2xl bg-[#00c9a7]/10 p-3 text-[#00c9a7]">
                    <Sparkles className="size-6" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#1a2b5f]">Inside Our Clinic</h2>
                    <p className="text-xs text-slate-400">A glimpse of our facility and care environment</p>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {gallery.map((src) => (
                    <div
                      key={src}
                      className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-slate-100"
                    >
                      <Image
                        src={src}
                        alt=""
                        fill
                        className="object-cover transition-transform duration-500 hover:scale-105"
                      />
                    </div>
                  ))}
                </div>
              </article>
            ) : null}

            {/* Map */}
            {mapEmbedUrl ? (
              <article className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-[#1a6fd4]/10 p-3 text-[#1a6fd4]">
                      <MapPin className="size-6" />
                    </div>
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#1a2b5f]">Find Us</h2>
                      <p className="text-xs text-slate-400">{location}</p>
                    </div>
                  </div>
                </div>
                <div className="aspect-[16/9] w-full bg-slate-100">
                  <iframe
                    title="Clinic location"
                    src={mapEmbedUrl}
                    className="size-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              </article>
            ) : null}

          </div>

          {/* ─ Right: Sticky Booking Card (spans 1/3) ─ */}
          <div className="lg:col-span-1">
            <aside className="space-y-5 lg:sticky lg:top-8">

              {/* Main Booking Card */}
              {firstDoctor ? (
                <div className="rounded-3xl border-x border-b border-slate-100 border-t-4 border-t-[#00c9a7] bg-white p-6 shadow-[0_12px_40px_rgba(26,43,95,0.06)]">
                  <div className="space-y-4">
                    {/* Live status badge */}
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#00c9a7]/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#00a893]">
                      <span className="relative flex size-1.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00c9a7] opacity-75" />
                        <span className="relative inline-flex size-1.5 rounded-full bg-[#00c9a7]" />
                      </span>
                      Accepting Bookings
                    </div>

                    <div>
                      <h3 className="font-display text-lg font-bold text-[#1a2b5f]">Book an Appointment</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        Schedule a visit at {clinic.name}. Pick your preferred time and our team will confirm quickly.
                      </p>
                    </div>

                    {/* Location summary */}
                    <div className="rounded-2xl border border-slate-50 bg-[#f8fafc] p-4">
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-[#1a6fd4]" />
                        <div>
                          <p className="text-xs font-extrabold text-[#1a2b5f]">{location}</p>
                          {clinic.phone ? (
                            <p className="mt-0.5 text-[11px] font-semibold text-slate-400">{clinic.phone}</p>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    {/* Active doctor name */}
                    <div className="flex items-center gap-3 rounded-2xl border border-slate-50 bg-[#f8fafc] px-4 py-3">
                      {firstDoctor.photo ? (
                        <div className="size-8 overflow-hidden rounded-full border border-slate-100">
                          <Image
                            src={firstDoctor.photo}
                            alt=""
                            width={32}
                            height={32}
                            className="size-8 object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex size-8 items-center justify-center rounded-full bg-[#1a6fd4]/10 text-[10px] font-extrabold text-[#1a6fd4]">
                          {firstDoctor.firstName[0]}{firstDoctor.lastName[0]}
                        </div>
                      )}
                      <div>
                        <p className="text-xs font-extrabold text-[#1a2b5f]">
                          Dr. {firstDoctor.firstName} {firstDoctor.lastName}
                        </p>
                        <p className="text-[11px] font-semibold text-slate-400">{firstDoctor.specialty}</p>
                      </div>
                    </div>

                    {/* Primary CTA */}
                    <div className="pt-1">
                      <ClinicBookVisitButton className="w-full h-12 rounded-2xl text-sm font-bold transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]" />
                    </div>

                    {/* Trust bullets */}
                    <div className="space-y-2 border-t border-slate-100 pt-4">
                      {[
                        "No upfront deposit required",
                        "Fast appointment confirmation",
                        "Reschedule or cancel anytime",
                      ].map((t) => (
                        <div key={t} className="flex items-center gap-2 text-[10px] font-semibold text-slate-500">
                          <CheckCircle2 className="size-3 shrink-0 text-[#00c9a7]" />
                          {t}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl border border-slate-100 bg-white p-6 text-center shadow-sm">
                  <Stethoscope className="mx-auto size-10 text-slate-200" />
                  <h3 className="mt-4 font-display text-base font-bold text-[#1a2b5f]">
                    Booking opening soon
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    This clinic is still setting up their doctors. Please call directly in the meantime.
                  </p>
                  {clinic.phone ? (
                    <a
                      href={`tel:${clinic.phone}`}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-100 bg-[#f8fafc] px-4 py-2.5 text-xs font-bold text-[#1a2b5f] transition-all hover:scale-[1.02]"
                    >
                      <Phone className="size-4 text-[#00c9a7]" />
                      {clinic.phone}
                    </a>
                  ) : null}
                </div>
              )}

              {/* Clinic type badge strip */}
              <div className="rounded-2xl border border-slate-100 bg-[#f8fafc] p-5">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl border border-slate-100 bg-white p-2 shadow-sm">
                    <Landmark className="size-4 text-[#1a6fd4]" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-[#1a2b5f]">
                      {clinic.type?.replace(/_/g, " ") ?? "Healthcare Centre"}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-slate-400">
                      {doctors.length} active {doctors.length === 1 ? "practitioner" : "practitioners"} on the team
                    </p>
                  </div>
                </div>
              </div>

            </aside>
          </div>

        </div>
      </section>

      {/* ── Footer strip ── */}
      <footer className="border-t border-slate-100 bg-white px-4 py-8 text-center">
        <p className="text-xs font-semibold text-slate-400">
          Powered by{" "}
          <span className="font-extrabold text-[#1a2b5f]">Clintra</span>
          {" "}· Simple, secure patient scheduling
        </p>
      </footer>

    </main>
  );

  if (!firstDoctor) {
    return pageBody;
  }

  return (
    <ClinicBookingExperience
      clinicName={clinic.name}
      clinicSlug={slug}
      clinicLogo={clinic.logo}
      doctors={doctorsForBooking}
    >
      {pageBody}
    </ClinicBookingExperience>
  );
}
