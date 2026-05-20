import Image from "next/image";
import Link from "next/link";
import { CalendarCheck, LockKeyhole, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-6 sm:px-6 lg:px-8">
      <section className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl overflow-hidden rounded-3xl border border-border bg-white shadow-card lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="hidden bg-navy p-8 text-white lg:flex lg:flex-col lg:justify-between">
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
                Secure dashboard access
              </p>
              <h1 className="mt-5 max-w-md font-display text-4xl font-bold leading-tight">
                Welcome back to your clinic command centre.
              </h1>
              <p className="mt-5 max-w-md leading-7 text-[#d9e4f2]">
                Continue managing appointments, doctors, patients, availability, and your public booking page.
              </p>
            </div>
            <div className="mt-8 grid gap-3">
              {[
                ["Protected access", ShieldCheck],
                ["Appointment dashboard", CalendarCheck],
                ["Account security", LockKeyhole],
              ].map(([label, Icon]) => (
                <p key={String(label)} className="flex items-center gap-3 text-sm text-[#d9e4f2]">
                  <Icon className="size-5 text-teal" />
                  {String(label)}
                </p>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
            <Image
              className="h-60 w-full rounded-xl object-cover"
              src="https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?w=900"
              alt="Clintra dashboard login"
              width={900}
              height={600}
            />
          </div>
        </aside>

        <div className="flex flex-col justify-center px-5 py-8 sm:px-8 lg:px-14">
          <div className="mx-auto w-full max-w-md">
            <Link className="mb-8 flex items-center gap-3 lg:hidden" href="/">
              <Image src="/images/clintra-logo-no-bg.png" alt="Clintra logo" width={44} height={44} />
              <span className="font-display text-xl font-bold text-navy">Clintra</span>
            </Link>
            <Card className="shadow-card border-border">
              <CardHeader className="pb-2">
                <CardTitle className="font-display text-2xl text-foreground">Login to Clintra</CardTitle>
                <CardDescription>
                  Enter your credentials to access your dashboard and continue managing care.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <LoginForm />
                <div className="mt-4 flex justify-end">
                  <Link className="text-primary text-sm font-semibold hover:underline" href="/forgot-password">
                    Forgot password?
                  </Link>
                </div>
                <p className="text-muted-foreground mt-6 text-center text-sm">
                  New to Clintra?{" "}
                  <Link className="text-primary font-semibold hover:underline" href="/register">
                    Create an account
                  </Link>
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </main>
  );
}
