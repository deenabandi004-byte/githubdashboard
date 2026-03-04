"use client";

import { useState, useEffect } from "react";
import { getDb } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";

export interface TopLevelMetricsData {
  totalSignups: number;
  totalUpgrades: number;
  mrr: number;
  contentPublished: number;
  activeAgents: number;
  weekOf?: string;
  mrrChange?: number;
  signupsSparkline?: number[];
}

export function useMetrics() {
  const [metrics, setMetrics] = useState<TopLevelMetricsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const db = getDb();
    if (!db) {
      setLoading(false);
      return;
    }
    const load = async () => {
      const snap = await getDocs(collection(db, "metrics"));
      type MetricDoc = { id: string; weekOf?: string; totalSignups?: number; [key: string]: unknown };
      const sorted = (snap.docs.map((d) => ({ id: d.id, ...d.data() })) as MetricDoc[])
        .filter((m) => m.weekOf)
        .sort((a, b) => (b.weekOf ?? "").localeCompare(a.weekOf ?? ""));
      const latest = sorted[0];
      if (latest) {
        const data = latest as {
          totalSignups?: number;
          totalUpgrades?: number;
          mrr?: number;
          contentPublished?: number;
          activeAgents?: number;
          weekOf?: string;
          mrrChange?: number;
        };
        setMetrics({
          totalSignups: data.totalSignups ?? 0,
          totalUpgrades: data.totalUpgrades ?? 0,
          mrr: data.mrr ?? 0,
          contentPublished: data.contentPublished ?? 0,
          activeAgents: data.activeAgents ?? 0,
          weekOf: data.weekOf,
          mrrChange: data.mrrChange,
          signupsSparkline: sorted
            .slice(0, 7)
            .reverse()
            .map((w) => w.totalSignups ?? 0),
        });
      } else {
        setMetrics({
          totalSignups: 0,
          totalUpgrades: 0,
          mrr: 0,
          contentPublished: 0,
          activeAgents: 0,
        });
      }
      setLoading(false);
    };
    load();
  }, []);

  return { metrics, loading };
}
