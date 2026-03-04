"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, LayoutDashboard, Brain } from "lucide-react";
import { Sidebar } from "./Sidebar";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--bg-primary)] px-4 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Link href="/" className="font-semibold text-[var(--text-primary)]">
          Offerloop Agents
        </Link>
        <div className="w-9" />
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-56 bg-[var(--bg-primary)] shadow-xl">
            <div className="flex h-14 items-center justify-end border-b border-[var(--border)] px-4">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-3">
              <Sidebar />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
