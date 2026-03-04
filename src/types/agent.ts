export type AgentTier =
  | "founders"
  | "orchestrator"
  | "intelligence"
  | "channel"
  | "growth"
  | "measurement"
  | "external";

export type AgentStatus = "active" | "building" | "paused" | "placeholder";

export interface Agent {
  id: string;
  number: string;
  name: string;
  tier: AgentTier;
  funnelPath: string;
  priorityTier: 1 | 2 | 3 | 4;
  description?: string;
}

export interface AgentRuntime {
  status: AgentStatus;
  lastActivity?: Date;
  activatedAt?: Date;
  conversationCount?: number;
  contentCount?: number;
}
