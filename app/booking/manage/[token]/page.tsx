import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { ManageBookingClient } from "@/components/public/ManageBookingClient";

export const metadata = {
  title: "Manage appointment | Clintra",
  description: "Reschedule or cancel your Clintra appointment.",
};

export default async function ManageBookingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <div className="flex min-h-screen flex-col bg-[#f7fafc]">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <ManageBookingClient token={token} />
      </main>
      <SiteFooter />
    </div>
  );
}
