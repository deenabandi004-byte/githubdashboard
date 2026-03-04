"use client";

import { Badge } from "@/components/shared/Badge";
import { cn } from "@/lib/utils";
import type { ContentItem as ContentItemType } from "@/types/calendar";

export function ContentItem({
  item,
  compact = false,
}: {
  item: ContentItemType;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] p-2">
        <p className="text-xs font-medium text-[var(--text-primary)] truncate">
          {item.title || "(Untitled)"}
        </p>
        <Badge variant="default" className="mt-1">
          {item.status}
        </Badge>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-medium text-[var(--text-primary)]">{item.title || "(Untitled)"}</h4>
        <Badge variant="default">{item.status}</Badge>
      </div>
      <p className="mt-1 text-xs text-[var(--text-muted)]">
        {item.type} • {item.createdAt.toLocaleDateString()}
      </p>
      {item.body && (
        <p className="mt-2 text-sm text-[var(--text-secondary)] line-clamp-2">
          {item.body}
        </p>
      )}
      {item.platformUrl && (
        <a
          href={item.platformUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 block text-xs text-violet-400 hover:underline"
        >
          View on platform →
        </a>
      )}
    </div>
  );
}
