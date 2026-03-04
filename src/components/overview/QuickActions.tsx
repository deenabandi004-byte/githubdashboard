"use client";

import Link from "next/link";
import { Brain, MessageCircle, FileText, Search } from "lucide-react";

const actions = [
  { label: "Talk to Orchestrator", href: "/orchestrator", icon: Brain },
  { label: "Scan Reddit", href: "/channels/reddit?prompt=scan", icon: MessageCircle },
  { label: "Draft Quora Answers", href: "/channels/quora?prompt=draft", icon: Search },
  { label: "View This Week's Report", href: "/reports", icon: FileText },
];

export function QuickActions() {
  return (
    <div className="flex flex-wrap gap-2">
      {actions.map(({ label, href, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-4 py-2 text-sm text-[var(--text-primary)] transition hover:border-[var(--border-hover)] hover:bg-[var(--bg-surface-hover)]"
        >
          <Icon className="h-4 w-4" />
          {label}
        </Link>
      ))}
    </div>
  );
}
