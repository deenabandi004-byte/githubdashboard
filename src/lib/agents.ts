import type { Agent } from "@/types/agent";
import registry from "@/data/agent-registry.json";

export const agents = registry as Agent[];

export function getAgent(id: string): Agent | undefined {
  return agents.find((a) => a.id === id);
}

export function getAgentsByTier(tier: Agent["tier"]): Agent[] {
  return agents.filter((a) => a.tier === tier);
}

export function getAgentsByPriority(priority: 1 | 2 | 3 | 4): Agent[] {
  return agents.filter((a) => a.priorityTier === priority);
}

export function getAgentsSortedByPriority(): Agent[] {
  return [...agents].sort((a, b) => a.priorityTier - b.priorityTier);
}
