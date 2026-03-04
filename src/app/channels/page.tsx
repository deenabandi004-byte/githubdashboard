"use client";

import Link from "next/link";
import { getAgentsSortedByPriority } from "@/lib/agents";
import { useAgents } from "@/hooks/useAgents";
import { Header } from "@/components/layout/Header";
import { AgentCard } from "@/components/overview/AgentCard";

export default function ChannelsPage() {
  const agents = getAgentsSortedByPriority();
  const { runtimeByAgent } = useAgents();
  const channelAgents = agents.filter((a) => a.id !== "orchestrator");

  return (
    <>
      <Header
        title="Channels"
        description="All marketing channel agents"
      />
      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {channelAgents.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              runtime={runtimeByAgent[agent.id]}
            />
          ))}
        </div>
      </div>
    </>
  );
}
