import { cn } from "@/lib/utils";

export const APPOINTMENT_STATUSES = ["all", "pending", "confirmed", "completed", "cancelled", "no_show"] as const;

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export function formatStatusLabel(status: string) {
  if (status === "all") return "All";
  return status.replace("_", " ");
}

export function statusBadgeClass(status: string) {
  switch (status) {
    case "confirmed":
      return "bg-[#e7fbf7] text-[#007a65] border-[#00c9a7]/25";
    case "pending":
      return "bg-[#fff7ed] text-[#c2410c] border-[#fdba74]/40";
    case "completed":
      return "bg-[#e8f2ff] text-[#1a6fd4] border-[#1a6fd4]/20";
    case "cancelled":
      return "bg-[#fef2f2] text-[#dc2626] border-[#fecaca]/60";
    case "no_show":
      return "bg-[#f8fafc] text-[#64748b] border-slate-200";
    default:
      return "bg-slate-50 text-slate-600 border-slate-200";
  }
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize",
        statusBadgeClass(status),
        className,
      )}
    >
      {formatStatusLabel(status)}
    </span>
  );
}

export function statusFilterClass(active: boolean) {
  return cn(
    "rounded-xl border px-3.5 py-2 text-xs font-bold capitalize transition-all duration-200 cursor-pointer select-none",
    active
      ? "border-[#1a6fd4]/30 bg-[#1a6fd4]/10 text-[#1a6fd4] shadow-sm"
      : "border-slate-100 bg-white text-slate-500 hover:border-[#00c9a7]/25 hover:bg-[#00c9a7]/5 hover:text-slate-700",
  );
}
