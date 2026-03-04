"use client";

import { cn } from "@/lib/utils";

export function MetricCard({
  title,
  value,
  subValue,
  sparkline,
  className,
}: {
  title: string;
  value: string | number;
  subValue?: string;
  sparkline?: number[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 transition hover:border-[var(--border-hover)]",
        className
      )}
    >
      <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
        {title}
      </p>
      <p className="mt-1 font-semibold text-[var(--text-primary)]">{value}</p>
      {subValue && (
        <p className="text-xs text-[var(--text-secondary)]">{subValue}</p>
      )}
      {sparkline && sparkline.length > 0 && (
        <div className="mt-2 flex items-end gap-0.5 h-6">
          {sparkline.map((v, i) => (
            <div
              key={i}
              className="flex-1 min-w-[2px] rounded-sm bg-violet-500/30"
              style={{ height: `${Math.max(4, (v / Math.max(...sparkline)) * 100)}%` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
