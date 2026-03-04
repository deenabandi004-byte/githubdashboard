"use client";

import { cn } from "@/lib/utils";

type StatusType = "active" | "building" | "paused" | "placeholder";

const statusColors: Record<StatusType, string> = {
  active: "bg-[var(--status-active)]",
  building: "bg-[var(--status-building)]",
  paused: "bg-[var(--status-paused)]",
  placeholder: "bg-[var(--status-placeholder)]",
};

export function StatusDot({
  status = "placeholder",
  pulse = false,
  className,
}: {
  status?: StatusType;
  pulse?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block h-2 w-2 rounded-full",
        statusColors[status],
        pulse && "animate-pulse",
        className
      )}
      title={status}
    />
  );
}
