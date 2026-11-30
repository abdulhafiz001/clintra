import { Calendar, Clock, MapPin, ShieldCheck, Stethoscope } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function ClinicPreviewMock() {
  return (
    <div className="mx-auto w-full max-w-md pb-6 sm:pb-0 lg:max-w-none">
      <div className="animate-float relative">
        {/* Browser chrome */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_rgba(26,43,95,0.1)] sm:rounded-3xl">
          {/* Title bar */}
          <div className="flex items-center gap-2 border-b border-slate-100 bg-[#f8fafc] px-3 py-2.5 sm:px-4 sm:py-3">
            <span className="size-2 shrink-0 rounded-full bg-red-400 sm:size-2.5" />
            <span className="size-2 shrink-0 rounded-full bg-amber-400 sm:size-2.5" />
            <span className="size-2 shrink-0 rounded-full bg-emerald-400 sm:size-2.5" />
            <div className="mx-auto flex h-5 min-w-0 flex-1 items-center justify-center rounded-md bg-white px-2 text-[8px] font-semibold text-slate-400 sm:max-w-[10rem] sm:flex-none sm:text-[9px]">
              <span className="truncate">clintra.com/clinic/your-clinic</span>
            </div>
          </div>

          {/* Page content mock */}
          <div className="p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#1a2b5f] text-[10px] font-extrabold text-white sm:size-10 sm:text-xs">
                RC
              </div>
              <div className="min-w-0">
                <Badge
                  variant="outline"
                  className="border-[#00c9a7]/30 bg-[#00c9a7]/5 text-[8px] font-bold text-[#00a893] sm:text-[9px]"
                >
                  General clinic
                </Badge>
                <p className="mt-1 truncate font-display text-xs font-extrabold text-[#1a2b5f] sm:text-sm">
                  Riverside Family Clinic
                </p>
                <p className="flex items-center gap-1 truncate text-[9px] font-semibold text-slate-400 sm:text-[10px]">
                  <MapPin className="size-3 shrink-0 text-[#1a6fd4]" />
                  Victoria Island, Lagos
                </p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-4">
              {["General Consultation", "Health Check-up", "Lab Review", "Follow-up"].map((svc) => (
                <div
                  key={svc}
                  className="truncate rounded-xl border border-slate-100 bg-[#f8fafc] px-2 py-2 text-[9px] font-bold text-slate-600 sm:px-3 sm:text-[10px]"
                >
                  {svc}
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2 rounded-xl border border-slate-100 p-2.5">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#1a6fd4]/10 text-[9px] font-extrabold text-[#1a6fd4]">
                DR
              </div>
              <div className="min-w-0">
                <p className="truncate text-[10px] font-extrabold text-[#1a2b5f]">Dr. Amara Okonkwo</p>
                <p className="text-[9px] text-slate-400">Family Medicine</p>
              </div>
            </div>

            <div className="mt-3 rounded-2xl border-x border-b border-slate-100 border-t-2 border-t-[#00c9a7] bg-white p-3.5 shadow-sm sm:mt-4 sm:p-4">
              <div className="flex items-center gap-1.5">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00c9a7] opacity-75" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-[#00c9a7]" />
                </span>
                <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#00a893]">
                  Accepting bookings
                </span>
              </div>
              <p className="mt-2 text-xs font-extrabold text-[#1a2b5f]">Book an appointment</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[9px] font-semibold text-slate-400 sm:gap-3">
                <span className="flex items-center gap-1">
                  <Clock className="size-3 text-[#1a6fd4]" />
                  30 mins
                </span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="size-3 text-[#00c9a7]" />
                  No deposit
                </span>
              </div>
              <Button
                disabled
                className="mt-3 h-8 w-full rounded-xl bg-[#1a6fd4] text-[10px] font-bold text-white opacity-90"
              >
                <Calendar className="size-3" />
                Book a visit
              </Button>
            </div>
          </div>
        </div>

        {/* Badge — in flow on mobile, floating on sm+ */}
        <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-slate-100 bg-white px-3 py-2 shadow-md sm:absolute sm:-bottom-4 sm:-left-4 sm:mt-0">
          <Stethoscope className="size-4 text-[#00c9a7]" />
          <span className="text-[10px] font-extrabold text-[#1a2b5f]">Live in minutes</span>
        </div>
      </div>
    </div>
  );
}
