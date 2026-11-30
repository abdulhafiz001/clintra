import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  MapPin,
  Stethoscope,
  Briefcase,
  Award,
  Globe,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  Calendar,
  AlertCircle
} from "lucide-react";
import {
  BookVisitButton,
  BookVisitLinkButton,
  DoctorBookingExperience,
  InteractiveServiceCard,
} from "@/components/public/DoctorBookingExperience";
import { BRAND } from "@/lib/constants";
import { connectToDatabase } from "@/lib/db/connect";
import { Doctor } from "@/models/Doctor";
import { ServiceItem } from "@/models/ServiceItem";
import { formatNaira, cn } from "@/lib/utils";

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
  consultationFee?: number;
  landingPageSettings?: { metaDescription?: string };
  aiPersona?: { faqs?: { question: string; answer: string }[] };
};

export async function generateMetadata({ params }: DoctorPageProps): Promise<Metadata> {
  const { slug } = await params;
  await connectToDatabase();

  const doctor = await Doctor.findOne({ slug, isActive: true })
    .select("firstName lastName specialty bio photo landingPageSettings")
    .lean<DoctorPublic>();

  if (!doctor) {
    return { title: "Doctor not found" };
  }

  const doctorName = `Dr. ${doctor.firstName} ${doctor.lastName}`;
  const description =
    doctor.landingPageSettings?.metaDescription ??
    doctor.bio ??
    `Book an appointment with ${doctorName}, ${doctor.specialty}, on Clintra.`;
  const canonical = `${BRAND.appUrl.replace(/\/$/, "")}/doctor/${slug}`;

  return {
    title: doctorName,
    description,
    alternates: { canonical },
    openGraph: {
      title: doctorName,
      description,
      url: canonical,
      type: "profile",
      images: doctor.photo ? [doctor.photo] : undefined,
    },
    twitter: {
      card: doctor.photo ? "summary_large_image" : "summary",
      title: doctorName,
      description,
      images: doctor.photo ? [doctor.photo] : undefined,
    },
  };
}

export default async function DoctorPublicPage({ params }: DoctorPageProps) {
  const { slug } = await params;
  
  // Log the entry of rendering
  console.log(`[DoctorPublicPage] Initiating server-side render for slug: ${slug}`);

  // Establish database connection
  await connectToDatabase();
  console.log(`[DoctorPublicPage] Successfully connected to database for slug: ${slug}`);

  // Fetch doctor data
  const doctor = await Doctor.findOne({ slug, isActive: true })
    .select(
      "firstName lastName slug phone appointmentDuration specialty bio photo experience languages address services consultationFee landingPageSettings aiPersona.faqs",
    )
    .lean<DoctorPublic>();

  if (!doctor) {
    console.warn(`[DoctorPublicPage] Doctor not found or inactive for slug: ${slug}`);
    notFound();
  }

  const doctorName = `Dr. ${doctor.firstName} ${doctor.lastName}`;
  console.log(`[DoctorPublicPage] Retrieved doctor: ${doctorName} (ID: ${String(doctor._id)})`);

  // Fetch service items
  const serviceDocs = await ServiceItem.find({ doctorId: doctor._id, isActive: true }).sort({ name: 1 }).lean();
  const serviceItems = serviceDocs.map((s) => ({
    id: String(s._id),
    name: s.name,
    duration: s.duration,
    price: s.price,
    description: s.description,
  }));
  console.log(`[DoctorPublicPage] Fetched ${serviceItems.length} active service items for Dr. ${doctor.lastName}`);

  const bookingProps = {
    doctorId: String(doctor._id),
    doctorSlug: doctor.slug,
    doctorDisplayName: doctorName,
    doctorPhone: doctor.phone,
    doctorPhoto: doctor.photo,
    doctorSpecialty: doctor.specialty,
    appointmentDuration: doctor.appointmentDuration ?? 30,
    serviceItems,
    legacyServiceLabels: doctor.services ?? [],
  };

  return (
    <DoctorBookingExperience {...bookingProps}>
      {/* Background color of page - clean, clinically-polished slate background */}
      <main className="min-h-screen bg-[#f8fafc] text-slate-800 antialiased">
        
        {/* Trust-First Hero Section (No Gradients) */}
        <section className="border-b border-slate-100 bg-white py-12 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-8 lg:grid-cols-[240px_1fr] lg:gap-12">
              
              {/* Doctor Avatar / Photo (with micro-interaction scaling) */}
              <div className="mx-auto shrink-0">
                <div className="group relative overflow-hidden rounded-[2rem] border-4 border-white bg-slate-100 shadow-[0_20px_40px_rgba(26,43,95,0.06)] ring-1 ring-slate-100 transition-transform duration-300 hover:scale-[1.02]">
                  <Image
                    className="size-52 object-cover sm:size-56"
                    src={doctor.photo || "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=500"}
                    alt={doctorName}
                    width={500}
                    height={500}
                    priority
                  />
                  {/* Subtle, non-gradient overlay tag on hover */}
                  <div className="absolute inset-0 bg-[#1a2b5f]/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </div>
              </div>

              {/* Doctor Credentials & Trust Details */}
              <div className="text-center lg:text-left">
                <div className="flex flex-wrap justify-center gap-2 lg:justify-start">
                  {/* Specialty Tag (touch of Teal secondary color) */}
                  <span className="inline-flex items-center rounded-full border border-[#00c9a7]/35 bg-[#00c9a7]/5 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#00a893]">
                    {doctor.specialty}
                  </span>

                  {/* Verified Clinician Badge (Trust-First Hierarchy with soft touch of Teal) */}
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-100 bg-[#f8fafc] px-3.5 py-1 text-xs font-bold text-slate-600">
                    <ShieldCheck className="size-4 text-[#00c9a7]" />
                    Verified Practitioner
                  </span>
                </div>

                {/* Doctor Name */}
                <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-[#1a2b5f] sm:text-5xl">
                  {doctorName}
                </h1>

                {/* Bio statement */}
                <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base lg:mx-0">
                  {doctor.bio ??
                    "Trusted care with easy online booking. Choose a time that works for you and send your visit request in minutes."}
                </p>

                {/* Meta details (Pills with neat scale on hover) */}
                <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-100 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 shadow-sm transition-all duration-300 hover:scale-[1.02] hover:border-slate-200">
                    <Briefcase className="size-4 text-[#00c9a7]" />
                    {doctor.experience ?? 0}+ Years Experience
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-100 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 shadow-sm transition-all duration-300 hover:scale-[1.02] hover:border-slate-200">
                    <Globe className="size-4 text-[#1a6fd4]" />
                    {(doctor.languages ?? ["English"]).join(", ")}
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-100 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 shadow-sm transition-all duration-300 hover:scale-[1.02] hover:border-slate-200">
                    <MapPin className="size-4 text-[#1a6fd4]" />
                    {doctor.address?.city ?? "Nigeria"}
                    {doctor.address?.state ? `, ${doctor.address.state}` : ""}
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Quick Trust Highlights Strip (Solid background, no gradients) */}
        <section className="border-b border-slate-100 bg-white">
          <div className="mx-auto grid max-w-7xl gap-4 px-4 py-6 sm:grid-cols-3 sm:px-6 lg:px-8">
            {[
              { icon: ShieldCheck, label: "Verified medical licensing", desc: "Credentials fully verified", tone: "text-[#00c9a7]" },
              { icon: Clock, label: "Hassle-free online booking", desc: "Choose date & time directly", tone: "text-[#1a6fd4]" },
              { icon: CheckCircle2, label: "Reminders & updates", desc: "Email and SMS notifications", tone: "text-[#1a6fd4]" },
            ].map(({ icon: Icon, label, desc, tone }) => (
              <div
                key={label}
                className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-[#f8fafc] p-4 text-left transition-all duration-300 hover:scale-[1.01] hover:border-slate-200"
              >
                <div className="rounded-xl bg-white p-2.5 shadow-sm">
                  <Icon className={cn("size-5", tone)} />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-[#1a2b5f]">{label}</p>
                  <p className="text-[11px] font-semibold text-slate-400">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Dual-Column Layout (Efficiency & Sticky card) */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-3">
            
            {/* Left Column: Doctor Detailed Info & Services (Spans 2/3 of grid) */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Care Philosophy / About Card */}
              <article className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
                  <div className="rounded-2xl bg-[#1a6fd4]/10 p-3 text-[#1a6fd4]">
                    <Award className="size-6" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#1a2b5f]">About your care</h2>
                    <p className="text-xs text-slate-400">What to expect from your treatment sessions</p>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <p className="text-sm leading-relaxed text-slate-600">
                    Dr. {doctor.lastName} is dedicated to providing high-quality healthcare tailored to your unique clinical needs. Every session is structured around clarity, respect, and clinical accuracy.
                  </p>
                  <p className="text-sm leading-relaxed text-slate-600">
                    We welcome all questions regarding treatment paths. To secure your appointment, use our automated portal on the right to select your preferred service, confirm details, and submit a booking request.
                  </p>
                </div>
              </article>

              {/* Services Offered Card (Clear Service Transparency) */}
              <article className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
                  <div className="rounded-2xl bg-[#00c9a7]/10 p-3 text-[#00c9a7]">
                    <Stethoscope className="size-6" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#1a2b5f]">Available Services</h2>
                    <p className="text-xs text-slate-400">Select any service card below to initiate scheduling</p>
                  </div>
                </div>

                {/* Grid of Interactive Service Cards */}
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {serviceItems.length > 0 ? (
                    serviceItems.map((service) => (
                      <InteractiveServiceCard
                        key={service.id}
                        className="group flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:scale-[1.02] hover:border-[#00c9a7]/40 hover:shadow-[0_12px_24px_rgba(26,43,95,0.04)]"
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-extrabold text-[#1a2b5f] group-hover:text-[#00a893] transition-colors duration-200">
                              {service.name}
                            </h3>
                            <span className="shrink-0 text-xs font-bold text-[#1a6fd4]">
                              {formatNaira(service.price)}
                            </span>
                          </div>
                          {service.description && (
                            <p className="text-xs leading-relaxed text-slate-400 line-clamp-2">
                              {service.description}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-3">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400">
                            <Clock className="size-3 text-[#00c9a7]" />
                            {service.duration} mins
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1a6fd4] opacity-0 transition-all duration-300 transform translate-x-1 group-hover:opacity-100 group-hover:translate-x-0">
                            Book
                            <ChevronRight className="size-3.5" />
                          </span>
                        </div>
                      </InteractiveServiceCard>
                    ))
                  ) : (
                    <div className="col-span-2 space-y-4">
                      {/* Legacy fallback */}
                      <div className="grid gap-3 sm:grid-cols-2">
                        {(doctor.services?.length ? doctor.services : ["General Consultation"]).map((service) => (
                          <InteractiveServiceCard
                            key={service}
                            className="group flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-300 hover:scale-[1.02] hover:border-[#00c9a7]/40 hover:shadow-[0_8px_16px_rgba(26,43,95,0.03)]"
                          >
                            <span className="text-xs font-bold text-[#1a2b5f]">{service}</span>
                            <span className="flex size-6 items-center justify-center rounded-full bg-[#f8fafc] text-[#1a6fd4] group-hover:bg-[#00c9a7]/10 group-hover:text-[#00a893] transition-colors">
                              <ChevronRight className="size-3.5" />
                            </span>
                          </InteractiveServiceCard>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                        <AlertCircle className="size-4 shrink-0 text-slate-400" />
                        <p className="text-[11px] font-semibold text-slate-500">
                          Standard appointment duration: {doctor.appointmentDuration ?? 30} minutes. Specific session rates will be displayed in the scheduler.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </article>

            </div>

            {/* Right Column: Sticky Booking Action Card (Spans 1/3 of grid) */}
            <div className="lg:col-span-1">
              <aside className="lg:sticky lg:top-8 self-start space-y-6">
                
                {/* Main Booking Action Card */}
                <div className="rounded-3xl border-t-4 border-[#00c9a7] border-x border-b border-slate-100 bg-white p-6 shadow-[0_12px_40px_rgba(26,43,95,0.06)]">
                  <div className="space-y-4">
                    
                    {/* Status availability badge */}
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#00c9a7]/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#00a893]">
                      <span className="relative flex size-1.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00c9a7] opacity-75"></span>
                        <span className="relative inline-flex size-1.5 rounded-full bg-[#00c9a7]"></span>
                      </span>
                      Accepting Appointments
                    </div>

                    <div>
                      <h3 className="font-display text-lg font-bold text-[#1a2b5f]">
                        Book an Appointment
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        Schedule a private visit with {doctorName} online. Pick a convenient time slot and get fast feedback.
                      </p>
                    </div>

                    {/* Standard consultation fee (if present) */}
                    <div className="rounded-2xl bg-[#f8fafc] p-4 border border-slate-50">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">Consultation Rate</span>
                        <span className="text-base font-extrabold text-[#1a2b5f]">
                          {doctor.consultationFee ? formatNaira(doctor.consultationFee) : "Rates Vary by Service"}
                        </span>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[10px] font-semibold text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock className="size-3 text-[#1a6fd4]" />
                          Average {doctor.appointmentDuration ?? 30} mins
                        </span>
                        <span>Pay at the clinic</span>
                      </div>
                    </div>

                    {/* Booking Primary CTA Button with scale and hover transitions */}
                    <div className="pt-2">
                      <BookVisitButton className="w-full h-12 flex items-center justify-center gap-2 rounded-2xl bg-[#1a6fd4] text-xs font-bold text-white shadow-sm hover:scale-[1.03] hover:bg-[#155bb5] active:scale-[0.98] transition-all duration-300" />
                    </div>

                    {/* Quick Link scheduling secondary action */}
                    <div className="text-center pt-1">
                      <BookVisitLinkButton className="text-xs text-slate-500 hover:text-[#1a6fd4] justify-center" />
                    </div>

                    {/* Subtle Trust Indicators inside Card */}
                    <div className="border-t border-slate-100 pt-4 space-y-2.5">
                      {[
                        "No upfront deposit needed",
                        "Instant confirmation alerts",
                        "Cancel or reschedule anytime",
                      ].map((trust) => (
                        <div key={trust} className="flex items-center gap-2 text-[10px] font-semibold text-slate-500">
                          <CheckCircle2 className="size-3 text-[#00c9a7]" />
                          {trust}
                        </div>
                      ))}
                    </div>

                  </div>
                </div>

                {/* Saved FAQs and care assistant */}
                {doctor.aiPersona?.faqs?.length ? (
                  <div className="rounded-2xl border border-slate-100 bg-white p-5">
                    <p className="text-xs font-extrabold text-[#1a2b5f]">Common questions</p>
                    <div className="mt-3 grid gap-3">
                      {doctor.aiPersona.faqs.map((faq, index) => (
                        <div key={`${faq.question}-${index}`} className="rounded-xl bg-[#f8fafc] p-3">
                          <p className="text-[11px] font-bold text-slate-800">{faq.question}</p>
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{faq.answer}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
                <div className="rounded-2xl border border-slate-100 bg-[#f8fafc] p-5">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-white p-2 border border-slate-100 text-[#1a6fd4] shrink-0 shadow-sm">
                      <Sparkles className="size-4" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-[#1a2b5f]">Looking for assistance?</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                        Open the care assistant from the chat button to get answers and book a visit.
                      </p>
                    </div>
                  </div>
                </div>

              </aside>
            </div>

          </div>
        </section>

      </main>
    </DoctorBookingExperience>
  );
}
