"use client";

import { useState, useEffect } from "react";
import { getDb } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import type { Report } from "@/types/report";

export function useReports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const db = getDb();
    if (!db) {
      setLoading(false);
      return;
    }
    const load = async () => {
      const snap = await getDocs(collection(db, "reports"));
      const list: Report[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            type: data.type,
            dateRange: data.dateRange,
            content: data.content,
            summary: data.summary ?? "",
            generatedAt: data.generatedAt?.toDate?.() ?? new Date(),
          };
        })
        .sort((a, b) => b.generatedAt.getTime() - a.generatedAt.getTime());
      setReports(list);
      setLoading(false);
    };
    load();
  }, []);

  const addReport = (report: Report) => {
    setReports((prev) => [report, ...prev]);
  };

  return { reports, loading, addReport };
}
