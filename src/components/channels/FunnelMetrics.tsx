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
} from "recharts";
import { getDb } from "@/lib/firebase";
import { collection, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { getMonday } from "@/lib/utils";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

interface FunnelDoc {
  weekOf: string;
  impressions: number;
  clicks: number;
  signups: number;
  activations: number;
  upgrades: number;
  spend: number;
}

export function FunnelMetrics({ agentId }: { agentId: string }) {
  const [weekly, setWeekly] = useState<FunnelDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    impressions: "",
    clicks: "",
    signups: "",
    upgrades: "",
    spend: "",
  });

  useEffect(() => {
    const db = getDb();
    if (!db) {
      setLoading(false);
      return;
    }
    const load = async () => {
      const snap = await getDocs(collection(db, "funnel_metrics"));
      const raw = snap.docs.map((d) => ({ ...d.data(), id: d.id })) as unknown as (FunnelDoc & { agentId?: string })[];
      const list = raw
        .filter((d) => d.agentId === agentId)
        .sort((a, b) => b.weekOf.localeCompare(a.weekOf))
        .slice(0, 8)
        .reverse();
      setWeekly(list);
      setLoading(false);
    };
    load();
  }, [agentId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const db = getDb();
    if (!db) return;
    const weekOf = getMonday(new Date());
    await addDoc(collection(db, "funnel_metrics"), {
      agentId,
      weekOf,
      impressions: Number(form.impressions) || 0,
      clicks: Number(form.clicks) || 0,
      signups: Number(form.signups) || 0,
      activations: 0,
      upgrades: Number(form.upgrades) || 0,
      spend: Number(form.spend) || 0,
      revenue: 0,
      createdAt: serverTimestamp(),
    });
    setWeekly((prev) => [
      ...prev,
      {
        weekOf,
        impressions: Number(form.impressions) || 0,
        clicks: Number(form.clicks) || 0,
        signups: Number(form.signups) || 0,
        activations: 0,
        upgrades: Number(form.upgrades) || 0,
        spend: Number(form.spend) || 0,
      },
    ]);
    setForm({ impressions: "", clicks: "", signups: "", upgrades: "", spend: "" });
  };

  const latest = weekly[weekly.length - 1];
  const funnelData = latest
    ? [
        { name: "Impressions", value: latest.impressions, fill: "#8b5cf6" },
        { name: "Clicks", value: latest.clicks, fill: "#6366f1" },
        { name: "Signups", value: latest.signups, fill: "#3b82f6" },
        { name: "Upgrades", value: latest.upgrades, fill: "#10b981" },
      ]
    : [];

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-[var(--text-muted)]">
        <LoadingSpinner className="h-4 w-4" />
        Loading metrics…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
        <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
          Update metrics (this week)
        </h4>
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-4">
          <input
            type="number"
            placeholder="Impressions"
            value={form.impressions}
            onChange={(e) => setForm((p) => ({ ...p, impressions: e.target.value }))}
            className="w-28 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
          />
          <input
            type="number"
            placeholder="Clicks"
            value={form.clicks}
            onChange={(e) => setForm((p) => ({ ...p, clicks: e.target.value }))}
            className="w-28 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
          />
          <input
            type="number"
            placeholder="Signups"
            value={form.signups}
            onChange={(e) => setForm((p) => ({ ...p, signups: e.target.value }))}
            className="w-28 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
          />
          <input
            type="number"
            placeholder="Upgrades"
            value={form.upgrades}
            onChange={(e) => setForm((p) => ({ ...p, upgrades: e.target.value }))}
            className="w-28 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
          />
          <input
            type="number"
            step="0.01"
            placeholder="Spend ($)"
            value={form.spend}
            onChange={(e) => setForm((p) => ({ ...p, spend: e.target.value }))}
            className="w-28 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-lg bg-violet-500 px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            Save
          </button>
        </form>
      </div>
      {funnelData.length > 0 && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
          <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
            Funnel (latest week)
          </h4>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} layout="vertical" margin={{ left: 80 }}>
                <XAxis type="number" stroke="#4b5069" fontSize={11} />
                <YAxis type="category" dataKey="name" stroke="#4b5069" fontSize={11} width={70} />
                <Tooltip
                  contentStyle={{ background: "#0f0f1a", border: "1px solid rgba(255,255,255,0.06)" }}
                  labelStyle={{ color: "#e8e8f0" }}
                />
                <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
      {weekly.length > 0 && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
          <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
            Signups over time
          </h4>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="weekOf" stroke="#4b5069" fontSize={10} />
                <YAxis stroke="#4b5069" fontSize={11} />
                <Tooltip
                  contentStyle={{ background: "#0f0f1a", border: "1px solid rgba(255,255,255,0.06)" }}
                />
                <Line type="monotone" dataKey="signups" stroke="#10b981" strokeWidth={2} dot={{ fill: "#10b981" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
