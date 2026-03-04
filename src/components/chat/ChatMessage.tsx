"use client";

import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";

export function ChatMessage({
  role,
  content,
  createdAt,
  className,
}: {
  role: "user" | "assistant";
  content: string;
  createdAt?: Date;
  className?: string;
}) {
  const isUser = role === "user";
  return (
    <div
      className={cn(
        "flex w-full",
        isUser ? "justify-end" : "justify-start",
        className
      )}
    >
      <div
        className={cn(
          "max-w-[85%] rounded-xl px-4 py-3",
          isUser
            ? "bg-violet-500/20 text-[var(--text-primary)]"
            : "bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-primary)]"
        )}
      >
        {isUser ? (
          <p className="text-sm whitespace-pre-wrap">{content}</p>
        ) : (
          <div className="prose prose-invert prose-sm max-w-none">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        )}
        {createdAt && (
          <p className="mt-1 text-[10px] text-[var(--text-muted)]">
            {createdAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </p>
        )}
      </div>
    </div>
  );
}
