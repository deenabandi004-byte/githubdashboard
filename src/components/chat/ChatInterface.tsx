"use client";

import { useEffect, useRef } from "react";
import { ChatMessage as ChatMessageComponent } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import type { ChatMessage } from "@/hooks/useChat";

export function ChatInterface({
  messages,
  loading,
  error,
  onSend,
  placeholder,
}: {
  messages: ChatMessage[];
  loading: boolean;
  error: string | null;
  onSend: (message: string) => void;
  placeholder?: string;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto space-y-4 p-4">
        {messages.length === 0 && !loading && !error && (
          <p className="text-sm text-[var(--text-muted)]">
            Send a message to start the conversation.
          </p>
        )}
        {error && (
          <p className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400">
            {error}
          </p>
        )}
        {messages.map((m) => (
          <ChatMessageComponent
            key={m.id}
            role={m.role}
            content={m.content}
            createdAt={m.createdAt}
          />
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-[var(--text-muted)]">
            <LoadingSpinner className="h-4 w-4" />
            <span className="text-sm">Thinking…</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <div className="border-t border-[var(--border)] p-4">
        <ChatInput
          onSend={onSend}
          disabled={loading}
          placeholder={placeholder}
        />
      </div>
    </div>
  );
}
