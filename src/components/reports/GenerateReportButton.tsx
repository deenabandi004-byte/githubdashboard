"use client";

import { useState } from "react";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import type { Report } from "@/types/report";

export function GenerateReportButton({
  type,
  onGenerated,
}: {
  type: "weekly" | "monthly";
  onGenerated: (report: Report) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate report");
      onGenerated({
        id: data.id,
        type: data.type,
        dateRange: data.dateRange,
        content: data.content,
        summary: data.summary ?? "",
        generatedAt: new Date(data.generatedAt),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="rounded-lg bg-gradient-to-r from-violet-500 to-emerald-500 px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50 flex items-center gap-2"
      >
        {loading ? (
          <LoadingSpinner className="h-4 w-4" />
        ) : null}
        Generate {type === "weekly" ? "Weekly" : "Monthly"} Report
      </button>
      {error && (
        <p className="text-xs text-red-400">{error}</p>
      )}
    </div>
  );
}
