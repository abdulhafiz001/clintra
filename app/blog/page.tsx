import Link from "next/link";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { MarketingPageHero } from "@/components/landing/MarketingPageHero";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { BLOG_POSTS } from "@/lib/content/blog";

export const metadata = {
  title: "Clintra blog — practice notes for Nigerian clinics",
  description: "Practical notes on booking, reminders, and clinic operations from the Clintra team.",
};

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <SiteHeader />
      <MarketingPageHero
        eyebrow="Blog"
        title="Clintra healthcare growth notes"
        description="Practical writing for Nigerian clinics and doctors who want a cleaner practice."
        crumbs={[{ label: "Home", href: "/" }, { label: "Blog" }]}
      />
      <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-5">
          {BLOG_POSTS.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition hover:border-[#1a6fd4]/30 hover:shadow-md"
            >
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-wide text-[#1a6fd4]">
                <span>{post.category}</span>
                <span className="flex items-center gap-1 text-slate-400">
                  <CalendarDays className="size-3.5" /> {post.publishedAt}
                </span>
                <span className="text-slate-400">{post.readingMinutes} min read</span>
              </div>
              <h2 className="mt-3 flex items-center gap-2 font-display text-xl font-bold text-slate-900 group-hover:text-[#1a6fd4]">
                {post.title} <ArrowUpRight className="size-4 opacity-0 transition group-hover:opacity-100" />
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">{post.excerpt}</p>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
