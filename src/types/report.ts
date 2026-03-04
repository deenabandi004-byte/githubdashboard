export type ReportType = "weekly" | "monthly";

export interface Report {
  id: string;
  type: ReportType;
  dateRange: string;
  content: string;
  summary: string;
  generatedAt: Date;
}
