"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/shared/Badge";
import { StatusDot } from "@/components/shared/StatusDot";
import type { Agent } from "@/types/agent";
import type { AgentRuntime } from "@/types/agent";
import { formatRelativeTime } from "@/lib/utils";

const tierBadgeVariant: Record<string, "orchestrator" | "channel" | "growth" | "intelligence" | "measurement" | "external" | "founders"> = {
  orchestrator: "orchestrator",
  channel: "channel",
  growth: "growth",
  intelligence: "intelligence",
  measurement: "measurement",
  external: "external",
  founders: "founders",
};

const priorityVariant: Record<number, "tier1" | "tier2" | "tier3" | "tier4"> = {
  1: "tier1",
  2: "tier2",
  3: "tier3",
  4: "tier4",
};

export function AgentCard({
  agent,
  runtime,
}: {
  agent: Agent;
  runtime?: AgentRuntime;
}) {
  const status = runtime?.status ?? "placeholder";
  return (
    <Link
      href={agent.id === "orchestrator" ? "/orchestrator" : `/channels/${agent.id}`}
      className={cn(
        "card-surface flex flex-col gap-2 p-4 transition-all hover:-translate-y-px",
        "border border-[var(--border)] bg-[var(--bg-surface)] rounded-xl"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          {agent.number}
        </span>
        <Badge variant={tierBadgeVariant[agent.tier] ?? "default"}>
          {agent.tier}
        </Badge>
      </div>
      <h3 className="font-semibold text-[var(--text-primary)]">{agent.name}</h3>
      <div className="flex items-center gap-2 flex-wrap">
        <StatusDot status={status} pulse={status === "active"} />
        <Badge variant={priorityVariant[agent.priorityTier] ?? "tier4"}>
          Tier {agent.priorityTier}
        </Badge>
      </div>
      {runtime?.lastActivity && (
        <p className="text-[11px] text-[var(--text-muted)]">
          {formatRelativeTime(runtime.lastActivity)}
        </p>
      )}
      <p className="text-[11px] text-[var(--text-muted)] truncate">
        {agent.funnelPath}
      </p>
    </Link>
  );
}
