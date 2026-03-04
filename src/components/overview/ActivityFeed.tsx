"use client";

import { useEffect, useState } from "react";
import { getDb } from "@/lib/firebase";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import { getAgent } from "@/lib/agents";
import { formatRelativeTime } from "@/lib/utils";
import { Badge } from "@/components/shared/Badge";

const tierVariant: Record<string, "orchestrator" | "channel" | "growth" | "intelligence" | "default"> = {
  orchestrator: "orchestrator",
  channel: "channel",
  growth: "growth",
  intelligence: "intelligence",
  default: "default",
};

export function ActivityFeed({ maxItems = 10 }: { maxItems?: number }) {
  const [items, setItems] = useState<{ id: string; agentId: string; action: string; type: string; createdAt: Date }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const db = getDb();
    if (!db) {
      setLoading(false);
      return;
    }
    const load = async () => {
      const snap = await getDocs(collection(db, "activity"));
      const list = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            agentId: data.agentId ?? "",
            action: data.action ?? "",
            type: data.type ?? "",
            createdAt: data.createdAt?.toDate?.() ?? new Date(),
          };
        })
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, maxItems);
      setItems(list);
      setLoading(false);
    };
    load();
  }, [maxItems]);

  if (loading) {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Recent Activity</h3>
        <div className="mt-3 h-24 animate-pulse rounded bg-white/5" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">Recent Activity</h3>
      <ul className="mt-3 space-y-2">
        {items.length === 0 ? (
          <li className="text-xs text-[var(--text-muted)]">No activity yet.</li>
        ) : (
          items.map((item) => {
            const agent = getAgent(item.agentId);
            return (
              <li key={item.id} className="flex flex-col gap-0.5 border-b border-[var(--border)] pb-2 last:border-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {formatRelativeTime(item.createdAt)}
                  </span>
                  {agent && (
                    <Badge variant={tierVariant[agent.tier] ?? "default"}>
                      {agent.name}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{item.action}</p>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
