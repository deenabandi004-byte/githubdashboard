import { NextResponse } from "next/server";
import { getDb } from "@/lib/firebase";
import {
  collection,
  getDocs,
  writeBatch,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { getMonday } from "@/lib/utils";

export async function GET() {
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { error: "Firestore not configured. Set Firebase env vars." },
      { status: 503 }
    );
  }

  const batch = writeBatch(db);
  const weekStr = getMonday(new Date());
  const weekStart = new Date(weekStr);

  // Top-level metrics
  batch.set(doc(db, "metrics", weekStr), {
    weekOf: weekStr,
    totalSignups: 42,
    totalUpgrades: 8,
    mrr: 2400,
    contentPublished: 12,
    activeAgents: 4,
    mrrChange: 5,
    updatedAt: serverTimestamp(),
  });

  // Funnel metrics for Reddit, Quora, SEO, Email (4 weeks)
  const agents = ["reddit", "quora", "seo", "email-nurture"];
  for (let w = 0; w < 4; w++) {
    const d = new Date(weekStart);
    d.setDate(d.getDate() - w * 7);
    const wStr = d.toISOString().slice(0, 10);
    batch.set(doc(db, "funnel_metrics", `reddit-${wStr}`), {
      agentId: "reddit",
      weekOf: wStr,
      impressions: 5000 - w * 200,
      clicks: 150 - w * 5,
      signups: 12 - w,
      activations: 8,
      upgrades: 2,
      spend: 0,
      revenue: 0,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, "funnel_metrics", `quora-${wStr}`), {
      agentId: "quora",
      weekOf: wStr,
      impressions: 8000 - w * 300,
      clicks: 200 - w * 10,
      signups: 18 - w,
      activations: 12,
      upgrades: 3,
      spend: 0,
      revenue: 0,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, "funnel_metrics", `seo-${wStr}`), {
      agentId: "seo",
      weekOf: wStr,
      impressions: 3000 - w * 100,
      clicks: 100 - w * 3,
      signups: 8 - w,
      activations: 5,
      upgrades: 1,
      spend: 0,
      revenue: 0,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, "funnel_metrics", `email-nurture-${wStr}`), {
      agentId: "email-nurture",
      weekOf: wStr,
      impressions: 0,
      clicks: 0,
      signups: 0,
      activations: 20,
      upgrades: 5,
      spend: 0,
      revenue: 0,
      createdAt: serverTimestamp(),
    });
  }

  // Content items
  const contentItems = [
    { agentId: "reddit", title: "r/cscareerquestions comment", type: "comment", status: "published" },
    { agentId: "reddit", title: "Draft: internship tips", type: "post", status: "drafted" },
    { agentId: "quora", title: "How to cold email hiring managers", type: "answer", status: "published" },
    { agentId: "seo", title: "Blog: Networking in college", type: "blog_post", status: "in_review" },
    { agentId: "email-nurture", title: "Welcome sequence email 1", type: "email", status: "published" },
  ];
  contentItems.forEach((item, i) => {
    const ref = doc(collection(db, "content"));
    batch.set(ref, {
      ...item,
      body: "Sample content body.",
      utmLink: "https://offerloop.com/?utm_source=dashboard",
      createdAt: serverTimestamp(),
    });
  });

  // Calendar events (current month)
  const today = new Date();
  for (let i = 0; i < 10; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().slice(0, 10);
    const agentId = agents[i % agents.length];
    const ref = doc(collection(db, "calendar"));
    batch.set(ref, {
      date: dateStr,
      agentId,
      title: `Planned ${agentId} content ${i + 1}`,
      type: "post",
      status: "planned",
      notes: "",
      createdAt: serverTimestamp(),
    });
  }

  // Activity
  const activities = [
    { agentId: "reddit", action: "Drafted Reddit comment for r/cscareerquestions" },
    { agentId: "quora", action: "Published blog post: How to Cold Email a Hiring Manager" },
    { agentId: "orchestrator", action: "Generated weekly report" },
  ];
  activities.forEach((a) => {
    const ref = doc(collection(db, "activity"));
    batch.set(ref, { ...a, type: "content_published", createdAt: serverTimestamp() });
  });

  // Agent runtime status
  agents.forEach((id) => {
    batch.set(doc(db, "agents", id), {
      status: "active",
      lastActivity: serverTimestamp(),
      conversationCount: 0,
      contentCount: 0,
    });
  });

  // Sample reports
  const reportRef = doc(collection(db, "reports"));
  batch.set(reportRef, {
    type: "weekly",
    dateRange: "Mar 1–7, 2026",
    content: "## Weekly Briefing\n\nThis week signups were strong from Quora and Reddit. Focus next week on SEO content and email sequences.",
    summary: "This week signups were strong from Quora and Reddit.",
    generatedAt: serverTimestamp(),
  });
  const monthlyRef = doc(collection(db, "reports"));
  batch.set(monthlyRef, {
    type: "monthly",
    dateRange: "March 2026",
    content: "## Monthly Strategic Report\n\nChannel performance improved. Recommend scaling Reddit and Quora while building Instagram.",
    summary: "Channel performance improved.",
    generatedAt: serverTimestamp(),
  });

  await batch.commit();

  return NextResponse.json({ ok: true, message: "Seed data written." });
}
