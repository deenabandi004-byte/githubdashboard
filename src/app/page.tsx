"use client";

import { getAgentsSortedByPriority } from "@/lib/agents";
import { useAgents } from "@/hooks/useAgents";
import { useMetrics } from "@/hooks/useMetrics";
import { Header } from "@/components/layout/Header";
import { MetricCard } from "@/components/overview/MetricCard";
import { AgentCard } from "@/components/overview/AgentCard";
import { QuickActions } from "@/components/overview/QuickActions";
import { ActivityFeed } from "@/components/overview/ActivityFeed";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

export default function OverviewPage() {
  const { metrics, loading: metricsLoading } = useMetrics();
  const { runtimeByAgent } = useAgents();
  const agents = getAgentsSortedByPriority();

  return (
    <>
      <Header
        title="Overview"
        description="System health and agent status at a glance"
      />
      <div className="p-6 space-y-6">
        <QuickActions />

        {metricsLoading ? (
          <div className="flex items-center gap-2 text-[var(--text-muted)]">
            <LoadingSpinner className="h-4 w-4" />
            Loading metrics…
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Total Signups This Week"
              value={metrics?.totalSignups ?? 0}
              sparkline={metrics?.signupsSparkline}
            />
            <MetricCard
              title="MRR"
              value={`$${((metrics?.mrr ?? 0) / 1000).toFixed(1)}k`}
              subValue={
                metrics?.mrrChange != null
                  ? `${metrics.mrrChange > 0 ? "+" : ""}${metrics.mrrChange}%`
                  : undefined
              }
            />
            <MetricCard
              title="Active Agents"
              value={`${metrics?.activeAgents ?? 0} / 16`}
            />
            <MetricCard
              title="Content Published This Week"
              value={metrics?.contentPublished ?? 0}
            />
          </div>
        )}

        <section>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-3">
            Agents
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {agents.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                runtime={runtimeByAgent[agent.id]}
              />
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ActivityFeed maxItems={10} />
          </div>
        </section>
      </div>
    </>
  );
}
