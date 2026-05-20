import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";

const navItems = [
  { label: "Product", href: "/" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <Link className="flex items-center gap-3" href="/">
          <Image src="/images/clintra-logo-no-bg.png" alt="Clintra logo" width={44} height={44} priority />
          <div>
            <p className="font-display text-lg font-bold text-white">Clintra</p>
            <p className="text-xs text-[#b8e8df]">Care. Connect. Clintra.</p>
          </div>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-[#cbd5e1] md:flex">
          {navItems.map((item) => (
            <Link key={item.href} className="transition hover:text-white" href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 sm:flex">
          <ButtonLink className="text-white hover:bg-white/10" href="/login" variant="ghost">
            Login
          </ButtonLink>
          <ButtonLink href="/register">Start Free Trial</ButtonLink>
        </div>
      </div>
    </header>
  );
}
