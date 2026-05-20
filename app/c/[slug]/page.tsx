import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Stethoscope } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { connectToDatabase } from "@/lib/db/connect";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";

type PageProps = {
  params: Promise<{ slug: string }>;
};

type ClinicPageRecord = {
  _id: object;
  name: string;
  email: string;
  phone: string;
  description?: string;
  services?: string[];
  address?: { city?: string; state?: string; street?: string };
};

type DoctorCard = {
  _id: object;
  firstName: string;
  lastName: string;
  slug: string;
  specialty: string;
  bio?: string;
};

export default async function PublicClinicPage({ params }: PageProps) {
  const { slug } = await params;
  await connectToDatabase();

  const clinic = await Clinic.findOne({ slug, isSuspended: false }).lean<ClinicPageRecord>();

  if (!clinic) {
    notFound();
  }

  const doctors = await Doctor.find({ clinicId: clinic._id, isActive: true }).lean<DoctorCard[]>();

  return (
    <main className="min-h-screen bg-background">
      <section className="bg-navy px-6 py-16 text-white">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-bold uppercase tracking-wide text-teal">Clintra clinic</p>
          <h1 className="mt-4 font-display text-4xl font-bold">{clinic.name}</h1>
          <p className="mt-4 max-w-2xl text-[#cbd5e1]">{clinic.description ?? "Book trusted care with this Clintra clinic."}</p>
          <p className="mt-4 flex items-center gap-2 text-sm text-[#cbd5e1]">
            <MapPin className="size-4" />
            {[clinic.address?.street, clinic.address?.city, clinic.address?.state].filter(Boolean).join(", ")}
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-8 px-6 py-12 lg:grid-cols-[1fr_340px]">
        <div className="grid gap-6">
          <article className="rounded-2xl border border-border bg-white p-6 shadow-card">
            <h2 className="font-display text-2xl font-bold text-navy">Services</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {(clinic.services ?? []).map((service) => (
                <span key={service} className="rounded-full bg-[#e7fbf7] px-3 py-2 text-sm font-semibold text-navy">
                  {service}
                </span>
              ))}
            </div>
          </article>
          <div className="grid gap-4">
            {doctors.map((doctor) => (
              <article key={String(doctor._id)} className="rounded-2xl border border-border bg-white p-6 shadow-card">
                <div className="flex items-start gap-4">
                  <div className="grid size-12 place-items-center rounded-xl bg-[#eef6ff] text-blue">
                    <Stethoscope className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-navy">
                      Dr. {doctor.firstName} {doctor.lastName}
                    </h3>
                    <p className="text-sm font-semibold text-teal">{doctor.specialty}</p>
                    <p className="mt-2 text-sm text-muted">{doctor.bio ?? "Available for appointments."}</p>
                    <Link className="mt-3 inline-flex font-semibold text-blue" href={`/d/${doctor.slug}`}>
                      View profile and book
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
        <aside className="rounded-2xl border border-border bg-white p-6 shadow-card">
          <h2 className="font-display text-2xl font-bold text-navy">Contact</h2>
          <p className="mt-3 text-muted">{clinic.email}</p>
          <p className="mt-1 text-muted">{clinic.phone}</p>
          {doctors[0] ? (
            <ButtonLink className="mt-6 w-full" href={`/d/${doctors[0].slug}`}>
              Book Appointment
            </ButtonLink>
          ) : null}
        </aside>
      </section>
    </main>
  );
}
