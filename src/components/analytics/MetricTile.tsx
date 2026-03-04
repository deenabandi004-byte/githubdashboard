"use client";

import { cn } from "@/lib/utils";

export function MetricTile({
  title,
  value,
  className,
}: {
  title: string;
  value: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4",
        className
      )}
    >
      <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
        {title}
      </p>
      <p className="mt-1 font-semibold text-[var(--text-primary)]">{value}</p>
    </div>
  );
}
