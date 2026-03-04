"use client";

import { useState, useEffect } from "react";
import {
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  format,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  parseISO,
} from "date-fns";
import { getDb } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { getAgent } from "@/lib/agents";
import { Header } from "@/components/layout/Header";
import { CalendarDay } from "@/components/calendar/CalendarDay";
import { AddContentModal } from "@/components/calendar/AddContentModal";
import type { CalendarEvent } from "@/types/calendar";

const tierColors: Record<string, string> = {
  orchestrator: "#8b5cf6",
  channel: "#10b981",
  growth: "#ec4899",
  intelligence: "#06b6d4",
  measurement: "#f97316",
  external: "#64748b",
  founders: "#f59e0b",
};

export default function CalendarPage() {
  const [current, setCurrent] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const monthStart = startOfMonth(current);
  const monthEnd = endOfMonth(current);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const paddingStart = monthStart.getDay();
  const paddingEnd = 6 - monthEnd.getDay();

  useEffect(() => {
    const db = getDb();
    if (!db) return;
    const load = async () => {
      const snap = await getDocs(collection(db, "calendar"));
      const list: CalendarEvent[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          date: data.date,
          agentId: data.agentId,
          title: data.title,
          type: data.type,
          status: data.status,
          notes: data.notes ?? "",
          contentId: data.contentId,
          createdAt: data.createdAt?.toDate?.() ?? new Date(),
        };
      });
      setEvents(list);
    };
    load();
  }, [current]);

  const eventsByDate: Record<string, CalendarEvent[]> = {};
  events.forEach((e) => {
    if (!eventsByDate[e.date]) eventsByDate[e.date] = [];
    eventsByDate[e.date].push(e);
  });

  const handleDayClick = (dateStr: string) => {
    setSelectedDate(dateStr);
    setModalOpen(true);
  };

  const handleEventAdded = () => {
    setModalOpen(false);
    setSelectedDate(null);
    const db = getDb();
    if (!db) return;
    getDocs(collection(db, "calendar")).then((snap) => {
      const list: CalendarEvent[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          date: data.date,
          agentId: data.agentId,
          title: data.title,
          type: data.type,
          status: data.status,
          notes: data.notes ?? "",
          contentId: data.contentId,
          createdAt: data.createdAt?.toDate?.() ?? new Date(),
        };
      });
      setEvents(list);
    });
  };

  return (
    <>
      <Header
        title="Content Calendar"
        description="Planned content across all channels"
      />
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrent(subMonths(current, 1))}
              className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm hover:bg-[var(--bg-surface-hover)]"
            >
              ←
            </button>
            <h2 className="text-lg font-semibold text-[var(--text-primary)] min-w-[180px] text-center">
              {format(current, "MMMM yyyy")}
            </h2>
            <button
              type="button"
              onClick={() => setCurrent(addMonths(current, 1))}
              className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm hover:bg-[var(--bg-surface-hover)]"
            >
              →
            </button>
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="grid grid-cols-7 text-center text-[11px] font-mono uppercase text-[var(--text-muted)] border-b border-[var(--border)]">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-2">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {Array.from({ length: paddingStart }).map((_, i) => (
              <div key={`pad-${i}`} className="min-h-[100px] border border-[var(--border)] p-1 bg-[var(--bg-primary)]" />
            ))}
            {days.map((day) => (
              <CalendarDay
                key={day.toISOString()}
                date={day}
                dateStr={format(day, "yyyy-MM-dd")}
                events={eventsByDate[format(day, "yyyy-MM-dd")] ?? []}
                isCurrentMonth={isSameMonth(day, current)}
                onDayClick={handleDayClick}
                getAgentColor={(id) => getAgent(id) && tierColors[getAgent(id)!.tier] ? tierColors[getAgent(id)!.tier] : "#64748b"}
              />
            ))}
            {Array.from({ length: paddingEnd }).map((_, i) => (
              <div key={`pad-end-${i}`} className="min-h-[100px] border border-[var(--border)] p-1 bg-[var(--bg-primary)]" />
            ))}
          </div>
        </div>
      </div>
      {modalOpen && selectedDate && (
        <AddContentModal
          date={selectedDate}
          onClose={() => setModalOpen(false)}
          onAdded={handleEventAdded}
        />
      )}
    </>
  );
}
