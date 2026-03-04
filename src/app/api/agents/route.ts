import { NextRequest, NextResponse } from "next/server";
import { getAgent } from "@/lib/agents";
import { getDb } from "@/lib/firebase";
import { collection, getDocs, doc, setDoc, serverTimestamp } from "firebase/firestore";

export async function GET() {
  const agents = (await import("@/data/agent-registry.json")).default;
  const db = getDb();
  let runtime: Record<string, { status: string; lastActivity?: string }> = {};
  if (db) {
    const snap = await getDocs(collection(db, "agents"));
    snap.docs.forEach((d) => {
      const data = d.data();
      runtime[d.id] = {
        status: data.status ?? "placeholder",
        lastActivity: data.lastActivity?.toDate?.()?.toISOString?.(),
      };
    });
  }
  return NextResponse.json({ agents, runtime });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { agentId, status } = body as { agentId?: string; status?: string };
    if (!agentId || !status) {
      return NextResponse.json(
        { error: "Missing agentId or status" },
        { status: 400 }
      );
    }
    const agent = getAgent(agentId);
    if (!agent) {
      return NextResponse.json({ error: "Unknown agent" }, { status: 400 });
    }
    const db = getDb();
    if (!db) {
      return NextResponse.json(
        { error: "Firestore not configured" },
        { status: 503 }
      );
    }
    await setDoc(
      doc(db, "agents", agentId),
      {
        status,
        lastActivity: serverTimestamp(),
      },
      { merge: true }
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Update failed" },
      { status: 500 }
    );
  }
}
