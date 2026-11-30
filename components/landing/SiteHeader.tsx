"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Menu } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavClick = (label: string) => {
    console.log(`[SiteHeader] Navigation selected: ${label}`);
    setMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur-md supports-[backdrop-filter]:bg-white/80">
        <div className="mx-auto flex h-14 min-w-0 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:gap-4 sm:px-6 lg:px-8">
          {/* Text-only brand — no logo image */}
          <Link
            href="/"
            className="group flex min-w-0 shrink items-center gap-2 transition-transform duration-200 hover:scale-[1.02] sm:gap-2.5"
            onClick={() => console.log("[SiteHeader] Brand link clicked")}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#1a2b5f] font-display text-sm font-extrabold text-white transition-colors group-hover:bg-[#1a6fd4] sm:size-9">
              C
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate font-display text-base font-extrabold tracking-tight text-[#1a2b5f] sm:text-lg">
                Clintra
              </p>
              <p className="hidden text-[10px] font-semibold text-[#00a893] sm:block">
                Care. Connect. Clintra.
              </p>
            </div>
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200",
                    active
                      ? "bg-[#00c9a7]/10 text-[#00a893]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-[#1a2b5f]",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop actions */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <ButtonLink
              href="/login"
              variant="ghost"
              className="h-10 rounded-xl px-4 text-sm font-bold text-slate-600 hover:bg-slate-50 hover:text-[#1a2b5f]"
            >
              Sign in
            </ButtonLink>
            <ButtonLink
              href="/register"
              className="group h-10 gap-2 rounded-xl bg-[#1a6fd4] px-5 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:scale-[1.02] hover:bg-[#155bb5] active:scale-[0.98]"
            >
              Get started free
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </ButtonLink>
          </div>

          {/* Mobile / tablet menu trigger */}
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-9 shrink-0 rounded-xl border-slate-200 sm:size-10 lg:hidden"
            aria-label="Open menu"
            onClick={() => {
              console.log("[SiteHeader] Mobile menu opened");
              setMenuOpen(true);
            }}
          >
            <Menu className="size-5 text-[#1a2b5f]" />
          </Button>
        </div>
      </header>

      {/* Right-side navigation drawer */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="right" className="flex w-[min(100vw,20rem)] flex-col gap-0 border-slate-100 p-0 sm:max-w-xs">
          <SheetHeader className="border-b border-slate-100 bg-[#f8fafc] px-6 py-5 text-left">
            <SheetTitle className="font-display text-xl font-extrabold text-[#1a2b5f]">Menu</SheetTitle>
            <SheetDescription className="text-sm text-slate-500">
              Explore Clintra and get your practice online.
            </SheetDescription>
          </SheetHeader>

          <nav className="flex-1 space-y-1 px-4 py-5" aria-label="Mobile">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => handleNavClick(item.label)}
                  className={cn(
                    "flex items-center justify-between rounded-2xl px-4 py-3.5 text-sm font-bold transition-all duration-200",
                    active
                      ? "bg-[#00c9a7]/10 text-[#00a893]"
                      : "text-[#1a2b5f] hover:bg-slate-50",
                  )}
                >
                  {item.label}
                  <ArrowRight className={cn("size-4", active ? "text-[#00c9a7]" : "text-slate-300")} />
                </Link>
              );
            })}
          </nav>

          <div className="space-y-2.5 border-t border-slate-100 bg-white px-4 py-5">
            <ButtonLink
              href="/login"
              variant="outline"
              className="h-11 w-full rounded-xl border-slate-200 text-sm font-bold"
              onClick={() => setMenuOpen(false)}
            >
              Sign in
            </ButtonLink>
            <ButtonLink
              href="/register"
              className="h-11 w-full rounded-xl bg-[#1a6fd4] text-sm font-bold text-white hover:bg-[#155bb5]"
              onClick={() => setMenuOpen(false)}
            >
              Get started free
            </ButtonLink>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
