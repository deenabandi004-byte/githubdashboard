"use client";

import { useCallback, useEffect, useState } from "react";
import { getDb } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { getAgent } from "@/lib/agents";
import { useAgents } from "@/hooks/useAgents";
import { useChat } from "@/hooks/useChat";
import { useCalendar } from "@/hooks/useCalendar";
import { Header } from "@/components/layout/Header";
import { AgentHeader } from "@/components/chat/AgentHeader";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { StatusDot } from "@/components/shared/StatusDot";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import tierPriorities from "@/data/tier-priorities.json";

const ORCHESTRATOR_ID = "orchestrator";
const WEEKLY_BRIEFING_PROMPT =
  "Please produce this week's founder briefing: key metrics, top performing content, blockers, and recommended next steps. Keep it concise.";

export default function OrchestratorPage() {
  const agent = getAgent(ORCHESTRATOR_ID);
  const { runtimeByAgent } = useAgents();
  const { messages, loading, error, sendMessage, setConversation, conversationId } =
    useChat(ORCHESTRATOR_ID);
  const { events } = useCalendar();

  const activeAgents = Object.entries(runtimeByAgent).filter(
    ([_, r]) => r.status === "active"
  );
  const thisWeek = events.filter((e) => {
    const d = new Date(e.date);
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - now.getDay());
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return d >= start && d <= end;
  });

  const handleGenerateBriefing = useCallback(() => {
    sendMessage(WEEKLY_BRIEFING_PROMPT);
  }, [sendMessage]);

  if (!agent) {
    return (
      <Header title="Orchestrator" />
    );
  }

  return (
    <>
      <Header
        title="Orchestrator"
        description="Coordinate all marketing agents and get briefings"
      />
      <div className="flex h-[calc(100vh-8rem)] flex-col lg:flex-row">
        <div className="flex w-full flex-col lg:w-[70%]">
          <div className="border-b border-[var(--border)] px-6 py-2">
            <AgentHeader agent={agent} />
          </div>
          <div className="flex-1 min-h-0">
            <ChatInterface
              messages={messages}
              loading={loading}
              error={error}
              onSend={sendMessage}
              placeholder="Ask the Orchestrator…"
            />
          </div>
        </div>
        <aside className="w-full border-t lg:border-t-0 lg:border-l border-[var(--border)] bg-[var(--bg-surface)] lg:w-[30%] flex flex-col">
          <div className="p-4 space-y-4 overflow-y-auto">
            <section>
              <h3 className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Focus Tier
              </h3>
              <p className="text-sm text-[var(--text-primary)]">
                Tier {tierPriorities.currentFocusTier}:{" "}
                {tierPriorities.tierDescriptions[String(tierPriorities.currentFocusTier) as "1" | "2" | "3" | "4"]}
              </p>
            </section>
            <section>
              <h3 className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Active Agents
              </h3>
              <ul className="space-y-1">
                {activeAgents.length === 0 ? (
                  <li className="text-xs text-[var(--text-muted)]">None yet</li>
                ) : (
                  activeAgents.map(([id]) => {
                    const a = getAgent(id);
                    return (
                      <li key={id} className="flex items-center gap-2 text-sm">
                        <StatusDot status="active" pulse />
                        <span className="text-[var(--text-primary)]">{a?.name ?? id}</span>
                      </li>
                    );
                  })
                )}
              </ul>
            </section>
            <section>
              <h3 className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mb-2">
                This Week&apos;s Calendar
              </h3>
              <ul className="space-y-1">
                {thisWeek.length === 0 ? (
                  <li className="text-xs text-[var(--text-muted)]">No items</li>
                ) : (
                  thisWeek.slice(0, 8).map((e) => {
                    const a = getAgent(e.agentId);
                    return (
                      <li key={e.id} className="text-xs">
                        <span className="text-[var(--text-muted)]">{e.date}</span>{" "}
                        <span className="text-[var(--text-primary)]">{a?.name ?? e.agentId}</span>:{" "}
                        {e.title}
                      </li>
                    );
                  })
                )}
              </ul>
            </section>
            <button
              type="button"
              onClick={handleGenerateBriefing}
              disabled={loading}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-hover)] disabled:opacity-50"
            >
              Generate Weekly Briefing
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}
