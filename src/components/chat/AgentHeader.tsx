"use client";

import { Badge } from "@/components/shared/Badge";
import type { Agent } from "@/types/agent";

const tierVariant: Record<string, "orchestrator" | "channel" | "growth" | "intelligence" | "default"> = {
  orchestrator: "orchestrator",
  channel: "channel",
  growth: "growth",
  intelligence: "intelligence",
  default: "default",
};

export function AgentHeader({ agent }: { agent: Agent }) {
  return (
    <div className="flex items-center gap-2">
      <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
        {agent.number}
      </span>
      <h2 className="font-semibold text-[var(--text-primary)]">{agent.name}</h2>
      <Badge variant={tierVariant[agent.tier] ?? "default"}>
        {agent.tier}
      </Badge>
    </div>
  );
}
