import Image from "next/image";
import Link from "next/link";
import { Globe, MessageCircle, Send } from "lucide-react";

const footerLinks = ["Product", "Features", "Pricing", "About", "Blog", "Contact"];

export function SiteFooter() {
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <Image src="/images/clintra-logo-no-bg.png" alt="Clintra logo" width={48} height={48} />
            <div>
              <p className="font-display text-xl font-bold">Clintra</p>
              <p className="text-sm text-[#b8e8df]">Care. Connect. Clintra.</p>
            </div>
          </div>
          <p className="mt-4 max-w-md text-sm leading-6 text-[#cbd5e1]">
            Clinic and doctor management software made for Nigerian healthcare teams.
          </p>
          <p className="mt-6 text-sm text-[#cbd5e1]">Made for Nigerian Healthcare NG</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <h3 className="font-display font-semibold">Company</h3>
            <div className="mt-4 grid gap-3 text-sm text-[#cbd5e1]">
              {footerLinks.map((label) => (
                <Link key={label} className="transition hover:text-white" href={label === "Product" ? "/" : `/${label.toLowerCase()}`}>
                  {label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-display font-semibold">Connect</h3>
            <div className="mt-4 flex gap-3 text-[#cbd5e1]">
              <Link aria-label="Website" href="#">
                <Globe className="size-5" />
              </Link>
              <Link aria-label="Community" href="#">
                <MessageCircle className="size-5" />
              </Link>
              <Link aria-label="Updates" href="#">
                <Send className="size-5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-sm text-[#cbd5e1]">
        © 2026 Clintra. All rights reserved.
      </div>
    </footer>
  );
}
