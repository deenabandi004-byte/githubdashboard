import Anthropic from "@anthropic-ai/sdk";

export const DEFAULT_MODEL = "claude-sonnet-4-20250514";

let cachedClient: Anthropic | undefined;

export function getAnthropicClient(): Anthropic | undefined {
  if (cachedClient) return cachedClient;
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || key === "your-anthropic-api-key-here") {
    console.warn("[anthropic] ANTHROPIC_API_KEY is missing or placeholder — chat API will return 503.");
    return undefined;
  }
  cachedClient = new Anthropic({ apiKey: key });
  return cachedClient;
}
