import Image from "next/image";
import { notFound } from "next/navigation";
import { MapPin, Phone, Stethoscope } from "lucide-react";
import { PublicBookingForm } from "@/components/booking/PublicBookingForm";
import { ButtonLink } from "@/components/ui/button";
import { connectToDatabase } from "@/lib/db/connect";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";
import { ServiceItem } from "@/models/ServiceItem";

type ClinicPageProps = { params: Promise<{ slug: string }> };
type ClinicPublic = { _id: object; name: string; type?: string; description?: string; phone?: string; address?: { city?: string; state?: string }; services?: string[]; coverImage?: string };
type DoctorPublic = {
  _id: object;
  firstName: string;
  lastName: string;
  slug: string;
  phone?: string;
  appointmentDuration?: number;
  specialty: string;
  consultationFee?: number;
  services?: string[];
};

export default async function ClinicPublicPage({ params }: ClinicPageProps) {
  const { slug } = await params;
  await connectToDatabase();
  const clinic = await Clinic.findOne({ slug, isSuspended: false }).lean<ClinicPublic>();

  if (!clinic) {
    notFound();
  }

  const doctors = await Doctor.find({ clinicId: clinic._id, isActive: true })
    .select("firstName lastName specialty consultationFee phone appointmentDuration slug services")
    .lean<DoctorPublic[]>();
  const firstDoctor = doctors[0];
  const serviceDocs = firstDoctor
    ? await ServiceItem.find({ doctorId: firstDoctor._id, isActive: true }).sort({ name: 1 }).lean()
    : [];
  const serviceItems = serviceDocs.map((s) => ({
    id: String(s._id),
    name: s.name,
    duration: s.duration,
    price: s.price,
    description: s.description,
  }));

  return (
    <main className="bg-background">
      <section className="bg-navy text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_0.8fr] lg:px-8">
          <div>
            <p className="inline-flex rounded-md bg-white/10 px-3 py-1 text-sm font-semibold text-teal">{clinic.type ?? "Clinic"}</p>
            <h1 className="mt-5 font-display text-5xl font-bold">{clinic.name}</h1>
            <p className="mt-4 max-w-2xl text-[#d9e4f2]">{clinic.description ?? "A professional healthcare provider powered by Clintra."}</p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-[#d9e4f2]">
              <span className="flex items-center gap-2"><MapPin className="size-4 text-teal" /> {clinic.address?.city ?? "Nigeria"}, {clinic.address?.state ?? ""}</span>
              {clinic.phone ? <span className="flex items-center gap-2"><Phone className="size-4 text-teal" /> {clinic.phone}</span> : null}
            </div>
            <ButtonLink className="mt-8" href={`/clinic/${slug}/book`}>Book Appointment</ButtonLink>
          </div>
          <Image className="h-72 w-full rounded-2xl object-cover" src={clinic.coverImage || "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=900"} alt={clinic.name} width={900} height={600} />
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_0.8fr] lg:px-8">
        <div className="grid gap-6">
          <article className="rounded-2xl border border-border bg-white p-6 shadow-card">
            <h2 className="font-display text-2xl font-bold text-navy">Services</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {(clinic.services?.length ? clinic.services : ["General Consultation"]).map((service) => (
                <span key={service} className="rounded-full bg-[#e7fbf7] px-3 py-2 text-sm font-semibold text-navy">{service}</span>
              ))}
            </div>
          </article>
          <article className="rounded-2xl border border-border bg-white p-6 shadow-card">
            <h2 className="font-display text-2xl font-bold text-navy">Our Doctors</h2>
            <div className="mt-4 grid gap-3">
              {doctors.map((doctor) => (
                <div key={String(doctor._id)} className="rounded-xl border border-border p-4">
                  <p className="font-semibold text-navy">Dr. {doctor.firstName} {doctor.lastName}</p>
                  <p className="text-sm text-muted">{doctor.specialty}</p>
                </div>
              ))}
            </div>
          </article>
        </div>
        {firstDoctor ? (
          <PublicBookingForm
            doctorId={String(firstDoctor._id)}
            doctorSlug={firstDoctor.slug}
            doctorDisplayName={`Dr. ${firstDoctor.firstName} ${firstDoctor.lastName}`}
            doctorPhone={firstDoctor.phone}
            appointmentDuration={firstDoctor.appointmentDuration ?? 30}
            serviceItems={serviceItems}
            legacyServiceLabels={firstDoctor.services ?? []}
          />
        ) : (
          <article className="rounded-2xl border border-border bg-white p-6 text-center shadow-card">
            <Stethoscope className="mx-auto size-10 text-teal" />
            <h2 className="mt-4 font-display text-xl font-bold text-navy">Booking not available yet</h2>
            <p className="mt-2 text-sm text-muted">This clinic has not added active doctors.</p>
          </article>
        )}
      </section>
    </main>
  );
}
