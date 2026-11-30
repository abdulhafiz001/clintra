import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { cn } from "@/lib/utils";

type MarketingPageHeroProps = {
  eyebrow: string;
  title: string;
  description?: string;
  crumbs?: { label: string; href?: string }[];
};

export function MarketingPageHero({ eyebrow, title, description, crumbs }: MarketingPageHeroProps) {
  return (
    <section className="border-b border-slate-100">
      {crumbs && crumbs.length > 0 ? (
        <div className="relative overflow-hidden bg-[#1a2b5f] px-4 py-3 sm:px-6 lg:px-8">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_50%,rgba(0,201,167,0.14),transparent_45%)]" />
          <div className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
            <span className="hidden text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#00c9a7] sm:inline">
              You are here
            </span>
            <Breadcrumb className="animate-fade-in">
              <BreadcrumbList className="flex-wrap gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs shadow-inner backdrop-blur-sm sm:text-sm">
                {crumbs.map((crumb, index) => (
                  <span key={crumb.label} className="contents">
                    {index > 0 ? <BreadcrumbSeparator className="text-[#00c9a7]/70" /> : null}
                    <BreadcrumbItem>
                      {crumb.href ? (
                        <BreadcrumbLink
                          render={<Link href={crumb.href} />}
                          className="rounded-full px-1 py-0.5 font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          {crumb.label}
                        </BreadcrumbLink>
                      ) : (
                        <BreadcrumbPage className="rounded-full bg-[#00c9a7]/15 px-3 py-1 font-bold text-[#00c9a7]">
                          {crumb.label}
                        </BreadcrumbPage>
                      )}
                    </BreadcrumbItem>
                  </span>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </div>
      ) : null}

      <div className={cn("bg-[#eef2f8] px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14")}>
        <div className="mx-auto max-w-7xl">
          <p className="animate-fade-in-up landing-delay-1 text-xs font-extrabold uppercase tracking-widest text-[#00a893]">
            {eyebrow}
          </p>
          <h1 className="animate-fade-in-up landing-delay-2 mt-3 max-w-3xl font-display text-3xl font-extrabold tracking-tight text-[#1a2b5f] sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          {description ? (
            <p className="animate-fade-in-up landing-delay-3 mt-4 max-w-2xl text-sm leading-relaxed text-slate-500 sm:text-base">
              {description}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
