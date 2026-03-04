"use client";

import { useState, useEffect } from "react";
import type { AgentRuntime } from "@/types/agent";

export function useAgents() {
  const [runtimeByAgent, setRuntimeByAgent] = useState<Record<string, AgentRuntime>>({});

  useEffect(() => {
    let cancelled = false;
    fetch("/api/agents")
      .then((res) => (res.ok ? res.json() : { runtime: {} }))
      .then((data: { runtime?: Record<string, { status?: string; lastActivity?: string }> }) => {
        if (cancelled) return;
        const runtime = data.runtime ?? {};
        const next: Record<string, AgentRuntime> = {};
        Object.entries(runtime).forEach(([id, r]) => {
          next[id] = {
            status: (r.status as AgentRuntime["status"]) ?? "placeholder",
            lastActivity: r.lastActivity ? new Date(r.lastActivity) : undefined,
          };
        });
        setRuntimeByAgent(next);
      })
      .catch(() => {
        if (!cancelled) setRuntimeByAgent({});
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { runtimeByAgent };
}
