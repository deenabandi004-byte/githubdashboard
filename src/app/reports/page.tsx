"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { useReports } from "@/hooks/useReports";
import { Header } from "@/components/layout/Header";
import { ReportCard } from "@/components/reports/ReportCard";
import { GenerateReportButton } from "@/components/reports/GenerateReportButton";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { EmptyState } from "@/components/shared/EmptyState";
import { FileText } from "lucide-react";

export default function ReportsPage() {
  const { reports, loading, addReport } = useReports();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <>
      <Header
        title="Reports"
        description="Generated weekly and monthly briefings"
      />
      <div className="p-6 space-y-6">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
            Generate Report
          </h3>
          <div className="flex gap-3">
            <GenerateReportButton type="weekly" onGenerated={addReport} />
            <GenerateReportButton type="monthly" onGenerated={addReport} />
          </div>
        </section>
        <section>
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
            Past Reports
          </h3>
          {loading ? (
            <div className="flex items-center gap-2 text-[var(--text-muted)]">
              <LoadingSpinner className="h-4 w-4" />
              Loading…
            </div>
          ) : reports.length === 0 ? (
            <EmptyState
              title="No reports yet"
              description="Generate a weekly or monthly report above."
              icon={FileText}
            />
          ) : (
            <div className="space-y-3">
              {reports.map((report) => (
                <ReportCard
                  key={report.id}
                  report={report}
                  expanded={expandedId === report.id}
                  onToggle={() =>
                    setExpandedId((id) => (id === report.id ? null : report.id))
                  }
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
