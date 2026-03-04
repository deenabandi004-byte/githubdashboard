import * as fs from "fs";
import * as path from "path";

const SKILL_BASE = path.join(process.cwd(), "src", "data", "skill-files");

function readFileSafe(filePath: string): string | null {
  try {
    return fs.readFileSync(filePath, "utf-8");
  } catch {
    return null;
  }
}

function readDirSafe(dirPath: string): string[] {
  try {
    if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) return [];
    return fs.readdirSync(dirPath);
  } catch {
    return [];
  }
}

/** Load all .md and .txt files from a directory, with "--- filename ---" headers. */
function loadDirWithHeaders(dirPath: string): string[] {
  const parts: string[] = [];
  const names = readDirSafe(dirPath);
  const files = names
    .filter((n) => n.endsWith(".md") || n.endsWith(".txt"))
    .sort();
  for (const name of files) {
    const content = readFileSafe(path.join(dirPath, name));
    if (content != null) parts.push(`--- ${name} ---\n${content}`);
  }
  return parts;
}

/** First 500 chars of first skill file for an agent (for orchestrator context). */
function getAgentSummary(agentId: string): string {
  const agentDir = path.join(SKILL_BASE, agentId);
  const names = readDirSafe(agentDir)
    .filter((n) => n.endsWith(".md") || n.endsWith(".txt"))
    .sort();
  if (names.length === 0) return "";
  const content = readFileSafe(path.join(agentDir, names[0]));
  if (!content) return "";
  return content.slice(0, 500).trim() + (content.length > 500 ? "…" : "");
}

export function loadSkillFilesForAgent(agentId: string): string {
  try {
    const sharedDir = path.join(SKILL_BASE, "shared");
    const agentDir = path.join(SKILL_BASE, agentId);

    const parts: string[] = [];

    // Shared files first
    const sharedParts = loadDirWithHeaders(sharedDir);
    if (sharedParts.length > 0) parts.push(...sharedParts);

    // Agent-specific files (skip if agent is orchestrator and we're loading orchestrator dir — we'll load it explicitly)
    if (fs.existsSync(agentDir) && fs.statSync(agentDir).isDirectory()) {
      const agentParts = loadDirWithHeaders(agentDir);
      if (agentParts.length > 0) parts.push(...agentParts);
    }

    // For orchestrator: add truncated summary of each other agent's first skill file
    if (agentId === "orchestrator") {
      const otherAgentIds = readDirSafe(SKILL_BASE).filter(
        (n) => n !== "shared" && n !== "orchestrator" && !n.startsWith(".")
      );
      const summaries: string[] = [];
      for (const otherId of otherAgentIds) {
        const summary = getAgentSummary(otherId);
        if (summary) summaries.push(`--- context: ${otherId} (first 500 chars) ---\n${summary}`);
      }
      if (summaries.length > 0) parts.push(...summaries);
    }

    if (parts.length === 0) return "(No skill files found)";
    return parts.join("\n\n");
  } catch (err) {
    console.warn("[skill-loader] loadSkillFilesForAgent failed:", err);
    return "(No skill files found)";
  }
}

export function loadAgentRegistry(): string {
  try {
    const p = path.join(process.cwd(), "src", "data", "agent-registry.json");
    if (!fs.existsSync(p)) {
      console.warn("[skill-loader] agent-registry.json not found");
      return "[]";
    }
    return fs.readFileSync(p, "utf-8");
  } catch (err) {
    console.warn("[skill-loader] loadAgentRegistry failed:", err);
    return "[]";
  }
}

export function loadTierPriorities(): string {
  try {
    const p = path.join(process.cwd(), "src", "data", "tier-priorities.json");
    if (!fs.existsSync(p)) {
      console.warn("[skill-loader] tier-priorities.json not found");
      return JSON.stringify(
        {
          currentFocusTier: 1,
          tierDescriptions: { "1": "Tier 1", "2": "Tier 2", "3": "Tier 3", "4": "Tier 4" },
          tier1_priority: ["reddit", "quora", "seo", "email-nurture", "analytics", "orchestrator"],
          tier2_priority: ["instagram", "linkedin", "tiktok", "x-twitter", "llm-seo", "community"],
          tier3_priority: ["paid-ads", "market-research", "reputation", "mass-outreach"],
        },
        null,
        2
      );
    }
    return fs.readFileSync(p, "utf-8");
  } catch (err) {
    console.warn("[skill-loader] loadTierPriorities failed:", err);
    return JSON.stringify({
      currentFocusTier: 1,
      tierDescriptions: { "1": "Tier 1", "2": "Tier 2", "3": "Tier 3", "4": "Tier 4" },
      tier1_priority: [],
      tier2_priority: [],
      tier3_priority: [],
    });
  }
}
