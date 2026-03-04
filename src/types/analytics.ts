export interface FunnelMetricsDoc {
  id: string;
  agentId: string;
  weekOf: string;
  impressions: number;
  clicks: number;
  signups: number;
  activations: number;
  upgrades: number;
  spend: number;
  revenue: number;
  createdAt: Date;
}

export interface TopLevelMetrics {
  weekOf: string;
  totalSignups: number;
  totalUpgrades: number;
  mrr: number;
  contentPublished: number;
  activeAgents: number;
  updatedAt: Date;
}

export interface ActivityItem {
  id: string;
  agentId: string;
  action: string;
  type: string;
  createdAt: Date;
}
