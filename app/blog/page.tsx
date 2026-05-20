import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-wide text-teal">Blog</p>
        <h1 className="mt-3 font-display text-4xl font-bold text-navy">Clintra healthcare growth notes</h1>
        <p className="mt-4 text-muted">Articles for Nigerian clinics and doctors will be published here.</p>
      </main>
      <SiteFooter />
    </div>
  );
}
