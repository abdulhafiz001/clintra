import Image from "next/image";
import Link from "next/link";
import { Globe, Mail, MessageCircle, Send } from "lucide-react";
import { BRAND, CONTACT } from "@/lib/constants";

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
              <p className="text-sm text-[#b8e8df]">{BRAND.tagline}</p>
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
            <div className="mt-4 flex flex-wrap gap-3 text-[#cbd5e1]">
              <Link aria-label="Clintra website" href={BRAND.appUrl} className="transition hover:text-white">
                <Globe className="size-5" />
              </Link>
              {CONTACT.whatsappUrl ? (
                <Link aria-label="Chat with us on WhatsApp" href={CONTACT.whatsappUrl} className="transition hover:text-white">
                  <MessageCircle className="size-5" />
                </Link>
              ) : null}
              <Link aria-label="Read updates" href="/blog" className="transition hover:text-white">
                <Send className="size-5" />
              </Link>
              {CONTACT.email ? (
                <Link aria-label="Email Clintra support" href={`mailto:${CONTACT.email}`} className="transition hover:text-white">
                  <Mail className="size-5" />
                </Link>
              ) : (
                <Link aria-label="Contact Clintra support" href="/contact" className="transition hover:text-white">
                  <Mail className="size-5" />
                </Link>
              )}
            </div>
            {CONTACT.email || CONTACT.phone ? (
              <div className="mt-4 grid gap-1 text-xs text-[#cbd5e1]">
                {CONTACT.email ? <p>{CONTACT.email}</p> : null}
                {CONTACT.phone ? <p>{CONTACT.phone}</p> : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-sm text-[#cbd5e1]">
        © 2026 Clintra. All rights reserved.
      </div>
    </footer>
  );
}
