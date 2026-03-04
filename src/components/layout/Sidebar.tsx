"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Brain,
  MessageCircle,
  Search,
  Mail,
  Calendar,
  FileText,
  BarChart3,
  Settings,
  Instagram,
  Linkedin,
  Twitter,
  Users,
  Megaphone,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusDot } from "@/components/shared/StatusDot";
import { useAgents } from "@/hooks/useAgents";

const channelRoutes: { id: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "reddit", label: "Reddit", icon: MessageCircle },
  { id: "quora", label: "Quora", icon: MessageCircle },
  { id: "seo", label: "SEO", icon: Search },
  { id: "llm-seo", label: "LLM SEO", icon: Search },
  { id: "x-twitter", label: "X / Twitter", icon: Twitter },
  { id: "linkedin", label: "LinkedIn", icon: Linkedin },
  { id: "tiktok", label: "TikTok", icon: MessageCircle },
  { id: "instagram", label: "Instagram", icon: Instagram },
];

const growthRoutes = [
  { id: "community", label: "Community", icon: Users },
  { id: "paid-ads", label: "Paid Ads", icon: Megaphone },
  { id: "email-nurture", label: "Email & Nurture", icon: Mail },
];

export function Sidebar() {
  const pathname = usePathname();
  const { runtimeByAgent } = useAgents();

  const navLink = (href: string, label: string, Icon: React.ComponentType<{ className?: string }>) => {
    const isActive = pathname === href;
    return (
      <Link
        href={href}
        className={cn(
          "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
          isActive
            ? "bg-violet-500/10 text-violet-400"
            : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
        )}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="truncate">{label}</span>
      </Link>
    );
  };

  const channelLink = (id: string, label: string, Icon: React.ComponentType<{ className?: string }>) => {
    const href = `/channels/${id}`;
    const isActive = pathname === href;
    const runtime = runtimeByAgent[id];
    const status = runtime?.status ?? "placeholder";
    return (
      <Link
        key={id}
        href={href}
        className={cn(
          "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
          isActive
            ? "bg-violet-500/10 text-violet-400"
            : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
        )}
      >
        <StatusDot status={status} pulse={status === "active"} className="h-2 w-2 shrink-0" />
        <Icon className="h-4 w-4 shrink-0" />
        <span className="truncate">{label}</span>
      </Link>
    );
  };

  return (
    <aside className="flex h-full w-56 flex-col border-r border-[var(--border)] bg-[var(--bg-primary)]">
      <div className="flex h-14 items-center gap-2 border-b border-[var(--border)] px-4">
        <span className="font-semibold text-[var(--text-primary)]">Offerloop Agents</span>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        <div className="space-y-0.5">
          <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
            Main
          </div>
          {navLink("/", "Overview", LayoutDashboard)}
          {navLink("/orchestrator", "Orchestrator", Brain)}
        </div>

        <div className="space-y-0.5">
          <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
            Channels
          </div>
          {channelRoutes.map(({ id, label, icon: Icon }) => channelLink(id, label, Icon))}
        </div>

        <div className="space-y-0.5">
          <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
            Growth
          </div>
          {growthRoutes.map(({ id, label, icon: Icon }) => channelLink(id, label, Icon))}
        </div>

        <div className="space-y-0.5">
          <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
            System
          </div>
          {navLink("/calendar", "Calendar", Calendar)}
          {navLink("/reports", "Reports", FileText)}
          {navLink("/analytics", "Analytics", BarChart3)}
          {navLink("/settings", "Settings", Settings)}
        </div>
      </nav>
    </aside>
  );
}
