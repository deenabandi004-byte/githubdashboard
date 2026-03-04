"use client";

import { useState } from "react";
import { LayoutList, BarChart3, MessageCircle } from "lucide-react";
import { ContentQueue } from "./ContentQueue";
import { FunnelMetrics } from "./FunnelMetrics";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { useChat } from "@/hooks/useChat";
import type { Agent } from "@/types/agent";

const tabs = [
  { id: "content", label: "Content Queue", icon: LayoutList },
  { id: "funnel", label: "Funnel Metrics", icon: BarChart3 },
  { id: "chat", label: "Agent Chat", icon: MessageCircle },
];

export function ChannelTabs({ agentId, agent }: { agentId: string; agent: Agent }) {
  const [active, setActive] = useState("content");
  const { messages, loading, error, sendMessage } = useChat(agentId);

  return (
    <div className="space-y-4">
      <div className="flex gap-2 border-b border-[var(--border)]">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActive(id)}
            className={`flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition ${
              active === id
                ? "border-violet-500 text-violet-400"
                : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>
      {active === "content" && <ContentQueue agentId={agentId} />}
      {active === "funnel" && <FunnelMetrics agentId={agentId} />}
      {active === "chat" && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden min-h-[400px]">
          <ChatInterface
            messages={messages}
            loading={loading}
            error={error}
            onSend={sendMessage}
            placeholder={`Ask ${agent.name}…`}
          />
        </div>
      )}
    </div>
  );
}
