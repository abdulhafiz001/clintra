import { permanentRedirect } from "next/navigation";

export default async function LegacyClinicBookingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  permanentRedirect(`/clinic/${slug}`);
}
