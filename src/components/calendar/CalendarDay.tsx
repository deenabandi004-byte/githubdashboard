"use client";

import { format } from "date-fns";
import { getAgent } from "@/lib/agents";
import type { CalendarEvent } from "@/types/calendar";

export function CalendarDay({
  date,
  dateStr,
  events,
  isCurrentMonth,
  onDayClick,
  getAgentColor,
}: {
  date: Date;
  dateStr: string;
  events: CalendarEvent[];
  isCurrentMonth: boolean;
  onDayClick: (dateStr: string) => void;
  getAgentColor: (agentId: string) => string;
}) {
  return (
    <div
      onClick={() => onDayClick(dateStr)}
      className={`min-h-[100px] border border-[var(--border)] p-1 cursor-pointer transition hover:bg-[var(--bg-surface-hover)] ${
        isCurrentMonth ? "bg-[var(--bg-surface)]" : "bg-[var(--bg-primary)] opacity-60"
      }`}
    >
      <div className="text-xs font-mono text-[var(--text-muted)] mb-1">
        {format(date, "d")}
      </div>
      <div className="space-y-0.5">
        {events.slice(0, 3).map((e) => {
          const agent = getAgent(e.agentId);
          const color = getAgentColor(e.agentId);
          return (
            <div
              key={e.id}
              className="rounded px-1 py-0.5 text-[10px] truncate"
              style={{ backgroundColor: `${color}20`, color }}
              title={`${agent?.name ?? e.agentId}: ${e.title}`}
            >
              {agent?.name ?? e.agentId}: {e.title}
            </div>
          );
        })}
        {events.length > 3 && (
          <div className="text-[10px] text-[var(--text-muted)]">
            +{events.length - 3} more
          </div>
        )}
      </div>
    </div>
  );
}
