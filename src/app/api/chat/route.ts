import { NextRequest, NextResponse } from "next/server";
import { getAnthropicClient, DEFAULT_MODEL } from "@/lib/anthropic";
import { getAgent } from "@/lib/agents";
import { loadSkillFilesForAgent, loadAgentRegistry, loadTierPriorities } from "@/lib/skill-loader";
import { getDb } from "@/lib/firebase";
import {
  collection,
  doc,
  getDoc,
  addDoc,
  updateDoc,
  serverTimestamp,
  getDocs,
  setDoc,
} from "firebase/firestore";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { agentId, message, conversationId } = body as {
      agentId?: string;
      message?: string;
      conversationId?: string;
    };

    if (!agentId || !message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Missing agentId or message" },
        { status: 400 }
      );
    }

    const agent = getAgent(agentId);
    if (!agent) {
      return NextResponse.json(
        { error: "Unknown agent" },
        { status: 400 }
      );
    }

    const anthropic = getAnthropicClient();
    if (!anthropic) {
      return NextResponse.json(
        { error: "Anthropic API not configured. Add ANTHROPIC_API_KEY in Settings." },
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

    const skillContent = loadSkillFilesForAgent(agentId);
    const registryJson = loadAgentRegistry();
    const tierJson = loadTierPriorities();

    const systemParts: string[] = [
      agentId === "orchestrator"
        ? "You are the Orchestrator for Offerloop's marketing agent system."
        : `You are the ${agent.name} agent in Offerloop's marketing system.`,
      "",
      "=== BRAND GUIDE ===",
      skillContent.includes("BRAND_GUIDE") ? "" : "(See loaded skills)",
      "",
      "=== OFFERLOOP CONTEXT ===",
      "",
      "=== FUNNEL DEFINITIONS ===",
      "",
      "=== AGENT REGISTRY ===",
      registryJson,
      "",
      "=== TIER PRIORITIES ===",
      tierJson,
      "",
      "=== YOUR SKILL FILES ===",
      skillContent,
      "",
      "You are speaking with the Offerloop founders (Nick, Sid, Rylan). Follow the instructions in your skill files. Be concise and actionable.",
    ];

    const systemPrompt = systemParts.join("\n");

    let convId = conversationId;
    const messagesRef = convId
      ? collection(db, "conversations", convId, "messages")
      : null;

    let existingMessages: { role: "user" | "assistant"; content: string }[] = [];
    if (convId && messagesRef) {
      const snap = await getDocs(messagesRef);
      const sorted = snap.docs
        .map((d) => {
          const dta = d.data();
          return {
            role: dta.role as "user" | "assistant",
            content: dta.content,
            createdAt: dta.createdAt?.toMillis?.() ?? 0,
          };
        })
        .sort((a, b) => a.createdAt - b.createdAt)
        .slice(-50);
      existingMessages = sorted.map(({ role, content }) => ({ role, content }));
    }

    const apiMessages = existingMessages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));
    apiMessages.push({ role: "user" as const, content: message });

    const response = await anthropic.messages.create({
      model: DEFAULT_MODEL,
      max_tokens: 4096,
      system: systemPrompt,
      messages: apiMessages,
    });

    const assistantContent =
      response.content.find((c) => c.type === "text")?.type === "text"
        ? (response.content.find((c) => c.type === "text") as { type: "text"; text: string }).text
        : "";

    const inputTokens = response.usage?.input_tokens ?? 0;
    const outputTokens = response.usage?.output_tokens ?? 0;

    if (db) {
      try {
        if (!convId) {
          const convRef = await addDoc(collection(db, "conversations"), {
            agentId,
            title: message.slice(0, 80) + (message.length > 80 ? "…" : ""),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          convId = convRef.id;
          await addDoc(collection(db, "conversations", convId, "messages"), {
            role: "user",
            content: message,
            createdAt: serverTimestamp(),
          });
          await addDoc(collection(db, "conversations", convId, "messages"), {
            role: "assistant",
            content: assistantContent,
            createdAt: serverTimestamp(),
            tokenCount: outputTokens,
          });
          await updateDoc(doc(db, "conversations", convId), {
            updatedAt: serverTimestamp(),
          });
        } else {
          await addDoc(collection(db, "conversations", convId, "messages"), {
            role: "user",
            content: message,
            createdAt: serverTimestamp(),
          });
          await addDoc(collection(db, "conversations", convId, "messages"), {
            role: "assistant",
            content: assistantContent,
            createdAt: serverTimestamp(),
            tokenCount: outputTokens,
          });
          await updateDoc(doc(db, "conversations", convId), {
            updatedAt: serverTimestamp(),
          });
        }

        await addDoc(collection(db, "usage"), {
          agentId,
          inputTokens,
          outputTokens,
          model: DEFAULT_MODEL,
          createdAt: serverTimestamp(),
        });

        await addDoc(collection(db, "activity"), {
          agentId,
          action: message.slice(0, 120) + (message.length > 120 ? "…" : ""),
          type: "chat",
          createdAt: serverTimestamp(),
        });

        const agentRef = doc(db, "agents", agentId);
        const agentSnap = await getDoc(agentRef);
        if (agentSnap.exists()) {
          await updateDoc(agentRef, {
            lastActivity: serverTimestamp(),
            conversationCount: (agentSnap.data().conversationCount ?? 0) + 1,
          });
        } else {
          await setDoc(agentRef, {
            status: "active",
            lastActivity: serverTimestamp(),
            conversationCount: 1,
          });
        }
      } catch (firestoreError) {
        console.error("Firestore write error:", firestoreError);
      }
    }

    return NextResponse.json({
      content: assistantContent,
      conversationId: convId,
    });
  } catch (err) {
    console.error("Chat API error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Chat request failed" },
      { status: 500 }
    );
  }
}
