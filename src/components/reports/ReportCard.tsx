"use client";

import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";
import type { Report } from "@/types/report";
import { formatDate } from "@/lib/utils";

export function ReportCard({
  report,
  expanded,
  onToggle,
}: {
  report: Report;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden transition"
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-4 p-4 text-left hover:bg-[var(--bg-surface-hover)]"
      >
        <div>
          <span className="text-xs font-mono uppercase text-[var(--text-muted)]">
            {report.type}
          </span>
          <p className="font-medium text-[var(--text-primary)]">{report.dateRange}</p>
          <p className="text-sm text-[var(--text-secondary)] line-clamp-1 mt-0.5">
            {report.summary || report.content.slice(0, 120) + "…"}
          </p>
        </div>
        <span className="text-[var(--text-muted)]">{expanded ? "▼" : "▶"}</span>
      </button>
      {expanded && (
        <div className="border-t border-[var(--border)] p-4 prose prose-invert prose-sm max-w-none">
          <ReactMarkdown>{report.content}</ReactMarkdown>
          <p className="mt-4 text-[11px] text-[var(--text-muted)]">
            Generated {formatDate(report.generatedAt)}
          </p>
        </div>
      )}
    </div>
  );
}
