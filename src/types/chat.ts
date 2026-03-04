export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: Date;
  tokenCount?: number;
}

export interface Conversation {
  id: string;
  agentId: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
}
