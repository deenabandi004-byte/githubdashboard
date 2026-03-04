"use client";

import { useState, useEffect } from "react";
import { getDb } from "@/lib/firebase";
import { collection, getDocs, addDoc, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { ContentItem } from "./ContentItem";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { FileText } from "lucide-react";
import type { ContentItem as ContentItemType } from "@/types/calendar";

export function ContentQueue({ agentId }: { agentId: string }) {
  const [items, setItems] = useState<ContentItemType[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"list" | "kanban">("list");

  useEffect(() => {
    const db = getDb();
    if (!db) {
      setLoading(false);
      return;
    }
    const load = async () => {
      const snap = await getDocs(collection(db, "content"));
      const list = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            agentId: data.agentId,
            title: data.title,
            type: data.type,
            status: data.status,
            body: data.body ?? "",
            platformUrl: data.platformUrl,
            utmLink: data.utmLink ?? "",
            scheduledDate: data.scheduledDate?.toDate?.(),
            publishedAt: data.publishedAt?.toDate?.(),
            createdAt: data.createdAt?.toDate?.() ?? new Date(),
            metrics: data.metrics,
          };
        })
        .filter((i) => i.agentId === agentId)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      setItems(list);
      setLoading(false);
    };
    load();
  }, [agentId]);

  const statuses = ["planned", "drafted", "in_review", "published", "archived"];

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-[var(--text-muted)]">
        <LoadingSpinner className="h-4 w-4" />
        Loading content…
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setView("list")}
            className={`rounded-lg px-3 py-1.5 text-sm ${view === "list" ? "bg-violet-500/20 text-violet-400" : "text-[var(--text-secondary)]"}`}
          >
            List
          </button>
          <button
            type="button"
            onClick={() => setView("kanban")}
            className={`rounded-lg px-3 py-1.5 text-sm ${view === "kanban" ? "bg-violet-500/20 text-violet-400" : "text-[var(--text-secondary)]"}`}
          >
            Kanban
          </button>
        </div>
      </div>
      {view === "list" && (
        <div className="space-y-2">
          {items.length === 0 ? (
            <EmptyState
              title="No content yet"
              description="Add content or generate with AI."
              icon={FileText}
            />
          ) : (
            items.map((item) => (
              <ContentItem key={item.id} item={item} />
            ))
          )}
        </div>
      )}
      {view === "kanban" && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {statuses.map((status) => (
            <div
              key={status}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-3"
            >
              <h4 className="text-xs font-mono uppercase text-[var(--text-muted)] mb-2">
                {status.replace("_", " ")}
              </h4>
              <div className="space-y-2">
                {items
                  .filter((i) => i.status === status)
                  .map((item) => (
                    <ContentItem key={item.id} item={item} compact />
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
