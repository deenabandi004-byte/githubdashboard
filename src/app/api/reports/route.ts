import { NextRequest, NextResponse } from "next/server";
import * as fs from "fs";
import * as path from "path";
import { getAnthropicClient, DEFAULT_MODEL } from "@/lib/anthropic";
import { loadSkillFilesForAgent, loadAgentRegistry, loadTierPriorities } from "@/lib/skill-loader";
import { getDb } from "@/lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { getMonday } from "@/lib/utils";
import { format } from "date-fns";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type } = body as { type?: "weekly" | "monthly" };

    if (!type || (type !== "weekly" && type !== "monthly")) {
      return NextResponse.json(
        { error: "Missing or invalid type (weekly | monthly)" },
        { status: 400 }
      );
    }

    const anthropic = getAnthropicClient();
    if (!anthropic) {
      return NextResponse.json(
        { error: "Anthropic API not configured." },
        { status: 503 }
      );
    }

    const db = getDb();
    if (!db) {
      return NextResponse.json(
        { error: "Firestore not configured." },
        { status: 503 }
      );
    }

    const now = new Date();
    const weekStart = getMonday(now);
    const monthStart = format(new Date(now.getFullYear(), now.getMonth(), 1), "yyyy-MM-dd");
    const isWeekly = type === "weekly";

    const [metricsSnap, calendarSnap, activitySnap] = await Promise.all([
      getDocs(collection(db, "funnel_metrics")),
      getDocs(collection(db, "calendar")),
      getDocs(collection(db, "activity")),
    ]);

    const metricsList = metricsSnap.docs
      .map((d) => d.data())
      .filter((m: { weekOf?: string }) =>
        isWeekly ? m.weekOf === weekStart : (m.weekOf || "").startsWith(monthStart.slice(0, 7))
      );
    const calendarList = calendarSnap.docs.map((d) => d.data());
    const activityList = activitySnap.docs
      .map((d) => d.data())
      .slice(0, 30);

    const skillContent = loadSkillFilesForAgent("orchestrator");
    const registry = loadAgentRegistry();
    const tier = loadTierPriorities();

    const systemPrompt = [
      "You are the Orchestrator for Offerloop's marketing system. Produce a structured report using the reporting templates.",
      "",
      "=== REPORTING TEMPLATES ===",
      skillContent,
      "",
      "=== AGENT REGISTRY ===",
      registry,
      "",
      "=== TIER PRIORITIES ===",
      tier,
    ].join("\n");

    const dataBlob = JSON.stringify(
      {
        funnel_metrics: metricsList,
        calendar_sample: calendarList.slice(0, 20),
        activity_sample: activityList,
        period: isWeekly ? `Week of ${weekStart}` : `Month ${monthStart}`,
      },
      null,
      2
    );

    const userPrompt = `Using the reporting template and the following data for this ${type} report, produce the ${type} report. Keep the executive summary to 2-3 sentences. Use markdown formatting.\n\nData:\n${dataBlob}`;

    const response = await anthropic.messages.create({
      model: DEFAULT_MODEL,
      max_tokens: 4096,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    });

    const content =
      response.content.find((c) => c.type === "text")?.type === "text"
        ? (response.content.find((c) => c.type === "text") as { type: "text"; text: string }).text
        : "";

    const summary = content.split("\n")[0]?.slice(0, 160) || "";

    const dateRange = isWeekly
      ? `${format(new Date(weekStart), "MMM d")}–${format(new Date(new Date(weekStart).getTime() + 6 * 86400000), "d, yyyy")}`
      : format(now, "MMMM yyyy");

    const docRef = await addDoc(collection(db, "reports"), {
      type,
      dateRange,
      content,
      summary,
      generatedAt: serverTimestamp(),
    });

    return NextResponse.json({
      id: docRef.id,
      type,
      dateRange,
      content,
      summary,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Reports API error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Report generation failed" },
      { status: 500 }
    );
  }
}
