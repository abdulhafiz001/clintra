import Image from "next/image";
import Link from "next/link";
import { Calendar, ShieldCheck, Clock, Users, ArrowRight } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <section className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl overflow-hidden rounded-[2rem] border border-slate-100 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.05)] lg:grid-cols-[0.9fr_1.1fr]">
        
        {/* Left Side: Modern Interactive Info Panel (No Image) */}
        <aside className="hidden bg-[#0f172a] p-10 text-white lg:flex lg:flex-col lg:justify-between relative overflow-hidden">
          
          {/* Logo & Header */}
          <div className="z-10">
            <Link className="flex items-center gap-3.5 group" href="/">
              <div className="bg-white/10 rounded-2xl p-2.5 transition-all duration-300 group-hover:scale-105 group-hover:bg-white/15">
                <Image src="/images/clintra-logo-no-bg.png" alt="Clintra logo" width={42} height={42} priority />
              </div>
              <div>
                <p className="font-display text-2xl font-bold tracking-tight text-white">Clintra</p>
                <p className="text-xs font-medium text-[#00c9a7]">Care. Connect. Clintra.</p>
              </div>
            </Link>
            
            {/* Welcome Copy */}
            <div className="mt-16">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1a6fd4]/20 border border-[#1a6fd4]/30 px-3.5 py-1 text-xs font-semibold text-[#60a5fa] transition-all hover:bg-[#1a6fd4]/30">
                <ShieldCheck className="size-3.5" /> Secure Workspace Access
              </span>
              <h1 className="mt-6 font-display text-4xl font-extrabold leading-tight text-slate-100 tracking-tight">
                Your clinic command centre awaits.
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-slate-400 max-w-md">
                Log in to securely manage patient records, coordinate with medical staff, streamline scheduling, and monitor booking operations.
              </p>
            </div>
          </div>

          {/* Interactive CSS Widgets (Beautiful Dashboard Simulation with Touch of Secondary Blue) */}
          <div className="z-10 my-8 space-y-4">
            
            {/* Widget 1: Appointment Reminder Alert (Touch of Secondary Blue) */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 transition-all duration-300 hover:translate-y-[-2px] hover:border-[#1a6fd4]/40 hover:bg-slate-900/80">
              <div className="flex items-center gap-3">
                <div className="bg-[#1a6fd4]/20 text-[#60a5fa] rounded-xl p-2">
                  <Clock className="size-5 animate-pulse" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-300">Upcoming Consultation</p>
                    <span className="text-[10px] font-bold text-slate-500">In 15 mins</span>
                  </div>
                  <p className="text-sm font-semibold text-white mt-0.5">Dr. Sarah Jenkins</p>
                  <p className="text-xs text-slate-400">Patient Check-up • Cardiology</p>
                </div>
              </div>
            </div>

            {/* Widget 2: Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-4 transition-all duration-300 hover:translate-y-[-2px] hover:border-[#00c9a7]/30">
                <p className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                  <Users className="size-3.5 text-[#00c9a7]" /> Active Patients
                </p>
                <p className="text-2xl font-bold mt-2 text-white tracking-tight">1,248</p>
                <p className="text-[10px] text-[#00c9a7] font-medium mt-1">↑ 12% this week</p>
              </div>

              <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-4 transition-all duration-300 hover:translate-y-[-2px] hover:border-[#1a6fd4]/30">
                <p className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-[#60a5fa]" /> Booked Today
                </p>
                <p className="text-2xl font-bold mt-2 text-white tracking-tight">42</p>
                <p className="text-[10px] text-[#60a5fa] font-medium mt-1">94% completion rate</p>
              </div>
            </div>

          </div>

          {/* Footer of Sidebar */}
          <div className="z-10 flex items-center justify-between text-xs text-slate-500 border-t border-slate-900 pt-6">
            <p>© 2026 Clintra Healthcare</p>
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy & Security</Link>
          </div>
        </aside>

        {/* Right Side: Sleek Modern Login Form */}
        <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16 bg-white">
          <div className="mx-auto w-full max-w-md">
            
            {/* Mobile Header */}
            <Link className="mb-10 flex items-center gap-3 lg:hidden group" href="/">
              <div className="bg-[#0f172a] rounded-xl p-2">
                <Image src="/images/clintra-logo-no-bg.png" alt="Clintra logo" width={32} height={32} />
              </div>
              <div>
                <span className="font-display text-2xl font-bold tracking-tight text-[#0f172a]">Clintra</span>
                <p className="text-[10px] font-bold text-[#00c9a7]">Care. Connect. Clintra.</p>
              </div>
            </Link>

            {/* Header Content */}
            <div className="mb-8">
              <h2 className="font-display text-3xl font-extrabold text-slate-900 tracking-tight">Welcome back</h2>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Provide your email and password to access your secure practice environment.
              </p>
            </div>

            {/* Form Section */}
            <div className="space-y-6">
              <LoginForm />
              
              <div className="flex items-center justify-between text-sm mt-2">
                <Link 
                  className="text-[#1a6fd4] font-semibold hover:text-[#2563eb] transition-colors flex items-center gap-1 group" 
                  href="/forgot-password"
                >
                  Forgot password?
                </Link>
                <Link 
                  className="text-slate-500 hover:text-slate-800 transition-colors" 
                  href="/contact"
                >
                  Need support?
                </Link>
              </div>

              {/* Divider */}
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-100"></div>
                <span className="flex-shrink mx-4 text-xs font-semibold text-slate-400 uppercase tracking-widest">or</span>
                <div className="flex-grow border-t border-slate-100"></div>
              </div>

              {/* Link to Register */}
              <div className="text-center">
                <p className="text-sm text-slate-500">
                  New to Clintra?{" "}
                  <Link 
                    className="inline-flex items-center gap-1 text-[#00c9a7] font-bold hover:text-[#00b395] transition-colors group" 
                    href="/register"
                  >
                    Create a free workspace
                    <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>
    </main>
  );
}
