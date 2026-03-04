"use client";

import { cn } from "@/lib/utils";

export function Header({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "flex flex-col gap-1 border-b border-[var(--border)] bg-[var(--bg-primary)] px-6 py-4",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">
            {title}
          </h1>
          {description && (
            <p className="mt-0.5 text-sm text-[var(--text-muted)]">
              {description}
            </p>
          )}
        </div>
        {children}
      </div>
    </header>
  );
}
