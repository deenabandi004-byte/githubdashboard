"use client";

import { cn } from "@/lib/utils";

type BadgeVariant =
  | "founders"
  | "orchestrator"
  | "intelligence"
  | "channel"
  | "growth"
  | "measurement"
  | "external"
  | "tier1"
  | "tier2"
  | "tier3"
  | "tier4"
  | "default";

const variantStyles: Record<BadgeVariant, string> = {
  founders: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  orchestrator: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  intelligence: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  channel: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  growth: "bg-pink-500/10 text-pink-400 border-pink-500/20",
  measurement: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  external: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  tier1: "bg-red-500/10 text-red-400 border-red-500/20",
  tier2: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  tier3: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  tier4: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  default: "bg-white/5 text-[var(--text-secondary)] border-[var(--border)]",
};

export function Badge({
  children,
  variant = "default",
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
