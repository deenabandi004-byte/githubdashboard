"use client";

import { useState, useEffect } from "react";
import { getDb } from "@/lib/firebase";
import { collection, getDocs, doc, setDoc } from "firebase/firestore";
import { getAgentsSortedByPriority } from "@/lib/agents";
import { Header } from "@/components/layout/Header";
import { useAgents } from "@/hooks/useAgents";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

export default function SettingsPage() {
  const { runtimeByAgent } = useAgents();
  const agents = getAgentsSortedByPriority();
  const [saving, setSaving] = useState<string | null>(null);
  const [metricsForm, setMetricsForm] = useState({
    totalSignups: "",
    totalUpgrades: "",
    mrr: "",
    contentPublished: "",
    activeAgents: "",
  });

  const handleAgentStatus = async (agentId: string, status: string) => {
    const db = getDb();
    if (!db) return;
    setSaving(agentId);
    await setDoc(doc(db, "agents", agentId), {
      status,
      lastActivity: new Date(),
      conversationCount: runtimeByAgent[agentId]?.conversationCount ?? 0,
      contentCount: runtimeByAgent[agentId]?.contentCount ?? 0,
    }, { merge: true });
    setSaving(null);
  };

  const handleSaveMetrics = async (e: React.FormEvent) => {
    e.preventDefault();
    const db = getDb();
    if (!db) return;
    const weekOf = new Date();
    weekOf.setDate(weekOf.getDate() - weekOf.getDay());
    const weekStr = weekOf.toISOString().slice(0, 10);
    await setDoc(doc(db, "metrics", weekStr), {
      weekOf: weekStr,
      totalSignups: Number(metricsForm.totalSignups) || 0,
      totalUpgrades: Number(metricsForm.totalUpgrades) || 0,
      mrr: Number(metricsForm.mrr) || 0,
      contentPublished: Number(metricsForm.contentPublished) || 0,
      activeAgents: Number(metricsForm.activeAgents) || 0,
      updatedAt: new Date(),
    });
    setMetricsForm({ totalSignups: "", totalUpgrades: "", mrr: "", contentPublished: "", activeAgents: "" });
  };

  return (
    <>
      <Header
        title="Settings"
        description="Agent management, context, and configuration"
      />
      <div className="p-6 space-y-8">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
            Top-level metrics (this week)
          </h3>
          <p className="text-xs text-[var(--text-muted)] mb-3">
            Enter numbers manually; later this can pull from Stripe/Firebase.
          </p>
          <form onSubmit={handleSaveMetrics} className="flex flex-wrap gap-4">
            <input
              type="number"
              placeholder="Total signups"
              value={metricsForm.totalSignups}
              onChange={(e) => setMetricsForm((p) => ({ ...p, totalSignups: e.target.value }))}
              className="w-32 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Total upgrades"
              value={metricsForm.totalUpgrades}
              onChange={(e) => setMetricsForm((p) => ({ ...p, totalUpgrades: e.target.value }))}
              className="w-32 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="MRR"
              value={metricsForm.mrr}
              onChange={(e) => setMetricsForm((p) => ({ ...p, mrr: e.target.value }))}
              className="w-32 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Content published"
              value={metricsForm.contentPublished}
              onChange={(e) => setMetricsForm((p) => ({ ...p, contentPublished: e.target.value }))}
              className="w-32 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Active agents"
              value={metricsForm.activeAgents}
              onChange={(e) => setMetricsForm((p) => ({ ...p, activeAgents: e.target.value }))}
              className="w-32 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-lg bg-violet-500 px-4 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              Save
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
            Agent management
          </h3>
          <p className="text-xs text-[var(--text-muted)] mb-3">
            Toggle agents active/building/paused. Deactivated agents are hidden from dropdowns.
          </p>
          <div className="space-y-2">
            {agents.map((agent) => {
              const status = runtimeByAgent[agent.id]?.status ?? "placeholder";
              return (
                <div
                  key={agent.id}
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2"
                >
                  <span className="text-sm text-[var(--text-primary)]">{agent.name}</span>
                  <div className="flex gap-2">
                    {(["active", "building", "paused", "placeholder"] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleAgentStatus(agent.id, s)}
                        disabled={saving === agent.id}
                        className={`rounded px-2 py-1 text-xs capitalize ${
                          status === s ? "bg-violet-500/20 text-violet-400" : "text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)]"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
            Team
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Nick, Sid, Rylan. Add member is disabled (locked to 3 founders).
          </p>
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
            API configuration
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Model: claude-sonnet-4-20250514. Token usage is logged in Firestore <code className="font-mono">usage</code> collection.
          </p>
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
            Data management
          </h3>
          <p className="text-xs text-[var(--text-muted)] mb-3">
            Export and reset are available when Firestore is configured. Run seed from Settings or use the seed API.
          </p>
          <a
            href="/api/seed"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-lg border border-[var(--border)] px-4 py-2 text-sm hover:bg-[var(--bg-surface-hover)]"
          >
            Seed demo data (open in new tab)
          </a>
        </section>
      </div>
    </>
  );
}
