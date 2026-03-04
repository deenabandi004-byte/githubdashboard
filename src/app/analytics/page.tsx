"use client";

import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  Cell,
} from "recharts";
import { getDb } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { getAgent } from "@/lib/agents";
import { Header } from "@/components/layout/Header";
import { MetricTile } from "@/components/analytics/MetricTile";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { getMonday } from "@/lib/utils";
import { format, subWeeks } from "date-fns";

const TIER_COLORS: Record<string, string> = {
  channel: "#10b981",
  growth: "#ec4899",
  orchestrator: "#8b5cf6",
  intelligence: "#06b6d4",
  measurement: "#f97316",
  external: "#64748b",
};

export default function AnalyticsPage() {
  const [metrics, setMetrics] = useState<any[]>([]);
  const [topLevel, setTopLevel] = useState<{
    totalSignups: number;
    totalUpgrades: number;
    blendedCac: number;
    bestChannel: string;
    conversionRate: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const db = getDb();
    if (!db) {
      setLoading(false);
      return;
    }
    const load = async () => {
      const [metricsSnap, funnelSnap] = await Promise.all([
        getDocs(collection(db, "metrics")),
        getDocs(collection(db, "funnel_metrics")),
      ]);
      const funnelList = funnelSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as {
        id: string;
        weekOf?: string;
        agentId?: string;
        signups?: number;
        upgrades?: number;
        spend?: number;
      }[];
      const thisMonth = format(new Date(), "yyyy-MM");
      const monthMetrics = funnelList.filter(
        (m) => (m.weekOf || "").startsWith(thisMonth)
      );
      const totalSignups = monthMetrics.reduce((s, m) => s + (m.signups ?? 0), 0);
      const totalUpgrades = monthMetrics.reduce((s, m) => s + (m.upgrades ?? 0), 0);
      const totalSpend = monthMetrics.reduce((s, m) => s + (m.spend ?? 0), 0);
      const byChannel: Record<string, { signups: number; spend: number }> = {};
      monthMetrics.forEach((m) => {
        const id = m.agentId ?? "unknown";
        if (!byChannel[id]) byChannel[id] = { signups: 0, spend: 0 };
        byChannel[id].signups += m.signups ?? 0;
        byChannel[id].spend += m.spend ?? 0;
      });
      const best = Object.entries(byChannel).sort((a, b) => b[1].signups - a[1].signups)[0];
      setTopLevel({
        totalSignups,
        totalUpgrades,
        blendedCac: totalSignups > 0 ? totalSpend / totalSignups : 0,
        bestChannel: best ? getAgent(best[0])?.name ?? best[0] : "—",
        conversionRate: totalSignups > 0 ? (totalUpgrades / totalSignups) * 100 : 0,
      });
      const weekStart = new Date(getMonday(new Date()));
      const weeks = Array.from({ length: 8 }, (_, i) => format(subWeeks(weekStart, 8 - i), "yyyy-MM-dd"));
      const byWeek: Record<string, Record<string, number>> = {};
      weeks.forEach((w) => (byWeek[w] = {}));
      funnelList.forEach((m) => {
        const w = m.weekOf;
        if (!w || !byWeek[w]) return;
        const agent = m.agentId ?? "other";
        byWeek[w][agent] = (byWeek[w][agent] ?? 0) + (m.signups ?? 0);
      });
      const chartData = weeks.map((w) => {
        const row: { week: string; total: number; [key: string]: string | number } = {
          week: format(new Date(w), "MMM d"),
          total: 0,
        };
        Object.entries(byWeek[w] ?? {}).forEach(([agent, count]) => {
          row[agent] = count;
          row.total += count;
        });
        return row;
      });
      setMetrics(chartData);
      setLoading(false);
    };
    load();
  }, []);

  const funnelStages = topLevel
    ? [
        { name: "Signups", value: topLevel.totalSignups, fill: "#3b82f6" },
        { name: "Upgrades", value: topLevel.totalUpgrades, fill: "#10b981" },
      ]
    : [];

  return (
    <>
      <Header
        title="Analytics"
        description="Unified performance across all channels"
      />
      <div className="p-6 space-y-6">
        {loading ? (
          <div className="flex items-center gap-2 text-[var(--text-muted)]">
            <LoadingSpinner className="h-4 w-4" />
            Loading…
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <MetricTile title="Total Signups (Month)" value={String(topLevel?.totalSignups ?? 0)} />
              <MetricTile title="Total Upgrades (Month)" value={String(topLevel?.totalUpgrades ?? 0)} />
              <MetricTile title="Blended CAC" value={topLevel?.blendedCac != null ? `$${topLevel.blendedCac.toFixed(2)}` : "—"} />
              <MetricTile title="Best Channel" value={topLevel?.bestChannel ?? "—"} />
              <MetricTile title="Conversion (Signup→Upgrade)" value={topLevel?.conversionRate != null ? `${topLevel.conversionRate.toFixed(1)}%` : "—"} />
            </div>
            {funnelStages.length > 0 && (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
                <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
                  Funnel Overview
                </h3>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={funnelStages} layout="vertical" margin={{ left: 90 }}>
                      <XAxis type="number" stroke="#4b5069" fontSize={11} />
                      <YAxis type="category" dataKey="name" stroke="#4b5069" fontSize={11} width={80} />
                      <Tooltip contentStyle={{ background: "#0f0f1a", border: "1px solid rgba(255,255,255,0.06)" }} />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {funnelStages.map((_, i) => (
                          <Cell key={i} fill={["#3b82f6", "#10b981"][i]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
            {metrics.length > 0 && (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
                <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
                  Signups by week
                </h3>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={metrics}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis dataKey="week" stroke="#4b5069" fontSize={10} />
                      <YAxis stroke="#4b5069" fontSize={11} />
                      <Tooltip contentStyle={{ background: "#0f0f1a", border: "1px solid rgba(255,255,255,0.06)" }} />
                      <Line type="monotone" dataKey="total" stroke="#10b981" strokeWidth={2} dot={{ fill: "#10b981" }} name="Total signups" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
