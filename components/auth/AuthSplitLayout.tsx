import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

type AuthSplitLayoutProps = {
  children: ReactNode;
  eyebrow: string;
  asideTitle: string;
  asideDescription: string;
  bullets?: Array<{ label: string; Icon: LucideIcon }>;
  /** Unsplash or local image URL for the aside panel */
  asideImageSrc?: string;
  asideImageAlt?: string;
};

export function AuthSplitLayout({
  children,
  eyebrow,
  asideTitle,
  asideDescription,
  bullets,
  asideImageSrc = "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=900",
  asideImageAlt = "Healthcare professional",
}: AuthSplitLayoutProps) {
  return (
    <main className="bg-background min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <section className="border-border shadow-card mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl overflow-hidden rounded-3xl border bg-white lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="bg-navy hidden flex-col justify-between p-8 text-white lg:flex">
          <div>
            <Link className="flex items-center gap-3" href="/">
              <Image src="/images/clintra-logo-no-bg.png" alt="Clintra logo" width={52} height={52} priority />
              <div>
                <p className="font-display text-xl font-bold">Clintra</p>
                <p className="text-sm text-[#b8e8df]">Care. Connect. Clintra.</p>
              </div>
            </Link>
            <div className="mt-16">
              <p className="inline-flex rounded-md bg-white/10 px-3 py-1 text-sm font-semibold text-[#b8e8df]">
                {eyebrow}
              </p>
              <h1 className="font-display mt-5 max-w-md text-4xl leading-tight font-bold">{asideTitle}</h1>
              <p className="mt-5 max-w-md leading-7 text-[#d9e4f2]">{asideDescription}</p>
            </div>
            {bullets?.length ? (
              <div className="mt-8 grid gap-3">
                {bullets.map(({ label, Icon }) => (
                  <p key={label} className="flex items-center gap-3 text-sm text-[#d9e4f2]">
                    <Icon className="text-primary size-5" />
                    {label}
                  </p>
                ))}
              </div>
            ) : null}
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
            <Image
              className="h-60 w-full rounded-xl object-cover"
              src={asideImageSrc}
              alt={asideImageAlt}
              width={900}
              height={600}
            />
          </div>
        </aside>

        <div className="flex flex-col justify-center px-5 py-8 sm:px-8 lg:px-14">
          <div className="mx-auto w-full max-w-md">
            <Link className="mb-8 flex items-center gap-3 lg:hidden" href="/">
              <Image src="/images/clintra-logo-no-bg.png" alt="Clintra logo" width={44} height={44} />
              <span className="font-display text-navy text-xl font-bold">Clintra</span>
            </Link>
            {children}
          </div>
        </div>
      </section>
    </main>
  );
}
