"use client";

import { getAgent } from "@/lib/agents";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { ChannelTabs } from "@/components/channels/ChannelTabs";

export default function ChannelAgentPage({
  params,
}: {
  params: { agentId: string };
}) {
  const { agentId } = params;
  const agent = getAgent(agentId);
  if (!agent) notFound();

  return (
    <>
      <Header
        title={agent.name}
        description={`${agent.funnelPath} • Tier ${agent.priorityTier}`}
      />
      <div className="p-6">
        <ChannelTabs agentId={agentId} agent={agent} />
      </div>
    </>
  );
}
