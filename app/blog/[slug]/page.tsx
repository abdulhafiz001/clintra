import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { MarketingPageHero } from "@/components/landing/MarketingPageHero";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { BLOG_POSTS, getBlogPost } from "@/lib/content/blog";

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return { title: "Article not found — Clintra" };
  return { title: `${post.title} — Clintra`, description: post.excerpt };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <SiteHeader />
      <MarketingPageHero
        eyebrow={post.category}
        title={post.title}
        description={post.excerpt}
        crumbs={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: post.title }]}
      />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-400">
          <span className="flex items-center gap-1">
            <CalendarDays className="size-3.5" /> {post.publishedAt}
          </span>
          <span>{post.readingMinutes} min read</span>
        </div>
        <article className="space-y-5">
          {post.body.map((paragraph) => (
            <p key={paragraph} className="text-base leading-8 text-slate-600">
              {paragraph}
            </p>
          ))}
        </article>
        <div className="mt-12 rounded-2xl border border-[#1a6fd4]/15 bg-[#1a6fd4]/5 p-6">
          <p className="font-display font-bold text-slate-900">Run a cleaner practice with Clintra</p>
          <p className="mt-1 text-sm text-slate-500">Bookings, patient records, and reminders in one place.</p>
          <Link href="/register/clinic" className="mt-4 inline-flex text-xs font-bold text-[#1a6fd4]">
            Get started →
          </Link>
        </div>
        <Link href="/blog" className="mt-10 inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-[#1a6fd4]">
          <ArrowLeft className="size-4" /> Back to blog
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
