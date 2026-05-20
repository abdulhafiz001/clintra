import Image from "next/image";
import { notFound } from "next/navigation";
import { Languages, MapPin, Stethoscope } from "lucide-react";
import { PublicBookingForm } from "@/components/booking/PublicBookingForm";
import { connectToDatabase } from "@/lib/db/connect";
import { Doctor } from "@/models/Doctor";
import { ServiceItem } from "@/models/ServiceItem";

type DoctorPageProps = { params: Promise<{ slug: string }> };
type DoctorPublic = {
  _id: object;
  firstName: string;
  lastName: string;
  slug: string;
  phone?: string;
  appointmentDuration?: number;
  specialty: string;
  bio?: string;
  photo?: string;
  experience?: number;
  languages?: string[];
  address?: { city?: string; state?: string };
  services?: string[];
};

export default async function DoctorPublicPage({ params }: DoctorPageProps) {
  const { slug } = await params;
  await connectToDatabase();
  const doctor = await Doctor.findOne({ slug, isActive: true }).lean<DoctorPublic>();

  if (!doctor) {
    notFound();
  }

  const doctorName = `Dr. ${doctor.firstName} ${doctor.lastName}`;

  const serviceDocs = await ServiceItem.find({ doctorId: doctor._id, isActive: true }).sort({ name: 1 }).lean();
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
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1fr] lg:px-8">
          <Image className="mx-auto size-56 rounded-full border-4 border-white object-cover" src={doctor.photo || "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=500"} alt={doctorName} width={500} height={500} />
          <div>
            <p className="inline-flex rounded-md bg-white/10 px-3 py-1 text-sm font-semibold text-teal">{doctor.specialty}</p>
            <h1 className="mt-5 font-display text-5xl font-bold">{doctorName}</h1>
            <p className="mt-4 max-w-2xl text-[#d9e4f2]">{doctor.bio ?? "A healthcare professional accepting appointments through Clintra."}</p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-[#d9e4f2]">
              <span className="flex items-center gap-2"><Stethoscope className="size-4 text-teal" /> {doctor.experience ?? 0} years experience</span>
              <span className="flex items-center gap-2"><Languages className="size-4 text-teal" /> {(doctor.languages ?? ["English"]).join(", ")}</span>
              <span className="flex items-center gap-2"><MapPin className="size-4 text-teal" /> {doctor.address?.city ?? "Nigeria"}</span>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_0.8fr] lg:px-8">
        <article className="rounded-2xl border border-border bg-white p-6 shadow-card">
          <h2 className="font-display text-2xl font-bold text-navy">Services</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {(doctor.services?.length ? doctor.services : ["General Consultation"]).map((service) => (
              <span key={service} className="rounded-full bg-[#e7fbf7] px-3 py-2 text-sm font-semibold text-navy">{service}</span>
            ))}
          </div>
        </article>
        <PublicBookingForm
          doctorId={String(doctor._id)}
          doctorSlug={doctor.slug}
          doctorDisplayName={doctorName}
          doctorPhone={doctor.phone}
          appointmentDuration={doctor.appointmentDuration ?? 30}
          serviceItems={serviceItems}
          legacyServiceLabels={doctor.services ?? []}
        />
      </section>
    </main>
  );
}
