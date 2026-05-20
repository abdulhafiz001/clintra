import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type StatsCardProps = {
  title: string;
  value: string;
  change?: string;
  trend?: "up" | "down" | "flat";
  icon: ReactNode;
  color?: "teal" | "blue" | "cyan" | "navy";
};

const colorMap = {
  teal: "bg-[#e7fbf7] text-teal",
  blue: "bg-[#e8f2ff] text-blue",
  cyan: "bg-[#e6f8fd] text-cyan",
  navy: "bg-[#edf1fb] text-navy",
};

export function StatsCard({
  title,
  value,
  change,
  trend = "flat",
  icon,
  color = "teal",
}: StatsCardProps) {
  const TrendIcon = trend === "down" ? ArrowDownRight : ArrowUpRight;

  return (
    <article className="rounded-xl border border-border bg-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted">{title}</p>
          <p className="mt-3 font-display text-3xl font-bold text-navy">{value}</p>
        </div>
        <div className={cn("rounded-xl p-3", colorMap[color])}>{icon}</div>
      </div>
      {change ? (
        <p className="mt-4 flex items-center gap-1 text-sm font-medium text-muted">
          {trend !== "flat" ? (
            <TrendIcon className={cn("size-4", trend === "down" ? "text-[#ef4444]" : "text-[#10b981]")} />
          ) : null}
          {change}
        </p>
      ) : null}
    </article>
  );
}
