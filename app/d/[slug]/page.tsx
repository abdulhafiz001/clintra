import { notFound } from "next/navigation";
import { MapPin, Stethoscope } from "lucide-react";
import { BookingForm } from "@/components/public/BookingForm";
import { connectToDatabase } from "@/lib/db/connect";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";
import { ServiceItem } from "@/models/ServiceItem";

type PageProps = {
  params: Promise<{ slug: string }>;
};

type DoctorPageRecord = {
  _id: object;
  clinicId?: object | null;
  firstName: string;
  lastName: string;
  specialty: string;
  bio?: string;
  services?: string[];
  consultationFee?: number;
  phone?: string;
  appointmentDuration?: number;
  slug: string;
  address?: { city?: string; state?: string; street?: string };
  landingPageSettings?: { headline?: string; subheading?: string; metaDescription?: string };
};

type ClinicRecord = {
  name: string;
  slug: string;
  address?: { city?: string; state?: string };
};

export default async function PublicDoctorPage({ params }: PageProps) {
  const { slug } = await params;
  await connectToDatabase();

  const doctor = await Doctor.findOne({ slug, isActive: true }).lean<DoctorPageRecord>();

  if (!doctor) {
    notFound();
  }

  const clinic = doctor.clinicId ? await Clinic.findById(doctor.clinicId).select("name slug address").lean<ClinicRecord>() : null;

  const serviceDocs = await ServiceItem.find({ doctorId: doctor._id, isActive: true }).sort({ name: 1 }).lean();
  const serviceItems = serviceDocs.map((s) => ({
    id: String(s._id),
    name: s.name,
    duration: s.duration,
    price: s.price,
    description: s.description,
  }));

  const lp = doctor.landingPageSettings;

  return (
    <main className="min-h-screen bg-background">
      <section className="bg-navy px-6 py-16 text-white">
        <div className="mx-auto max-w-6xl">
          <div className="grid size-16 place-items-center rounded-2xl bg-teal text-navy">
            <Stethoscope className="size-8" />
          </div>
          <h1 className="mt-6 font-display text-4xl font-bold">
            Dr. {doctor.firstName} {doctor.lastName}
          </h1>
          {lp?.headline ? <p className="mt-3 text-xl font-semibold text-[#b8e8df]">{lp.headline}</p> : null}
          <p className="mt-2 text-lg font-semibold text-teal">{doctor.specialty}</p>
          <p className="mt-4 max-w-2xl text-[#cbd5e1]">
            {lp?.subheading?.trim() || doctor.bio || "Book a consultation through Clintra."}
          </p>
          <p className="mt-4 flex items-center gap-2 text-sm text-[#cbd5e1]">
            <MapPin className="size-4" />
            {clinic?.name ?? [doctor.address?.city, doctor.address?.state].filter(Boolean).join(", ")}
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-8 px-6 py-12 lg:grid-cols-[1fr_420px]">
        <div className="grid gap-6">
          <article className="rounded-2xl border border-border bg-white p-6 shadow-card">
            <h2 className="font-display text-2xl font-bold text-navy">Services</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {(doctor.services ?? ["General Consultation"]).map((service) => (
                <span key={service} className="rounded-full bg-[#e7fbf7] px-3 py-2 text-sm font-semibold text-navy">
                  {service}
                </span>
              ))}
            </div>
          </article>
          <article className="rounded-2xl border border-border bg-white p-6 shadow-card">
            <h2 className="font-display text-2xl font-bold text-navy">Consultation</h2>
            <p className="mt-3 text-muted">
              Fee: {doctor.consultationFee ? `NGN ${doctor.consultationFee.toLocaleString()}` : "Confirm with provider"}
            </p>
          </article>
        </div>
        <BookingForm
          doctorId={String(doctor._id)}
          doctorSlug={slug}
          doctorDisplayName={`Dr. ${doctor.firstName} ${doctor.lastName}`}
          doctorPhone={doctor.phone}
          appointmentDuration={doctor.appointmentDuration ?? 30}
          serviceItems={serviceItems}
          legacyServiceLabels={doctor.services ?? []}
        />
      </section>
    </main>
  );
}
