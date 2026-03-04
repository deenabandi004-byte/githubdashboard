"use client";

import { useState, useEffect } from "react";
import { getDb } from "@/lib/firebase";
import { collection, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import type { CalendarEvent } from "@/types/calendar";

export function useCalendar(monthKey?: string) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const db = getDb();
    if (!db) {
      setLoading(false);
      return;
    }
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
      setLoading(false);
    };
    load();
  }, [monthKey]);

  const addEvent = async (event: Omit<CalendarEvent, "id" | "createdAt">) => {
    const db = getDb();
    if (!db) return null;
    const ref = await addDoc(collection(db, "calendar"), {
      ...event,
      createdAt: serverTimestamp(),
    });
    setEvents((prev) => [
      ...prev,
      {
        ...event,
        id: ref.id,
        createdAt: new Date(),
      },
    ]);
    return ref.id;
  };

  return { events, loading, addEvent };
}
