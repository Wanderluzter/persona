"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";

export default function AdminNav({ email }: { email: string | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  if (pathname === "/admin/login" || !email) return null;

  async function signOut() {
    setLeaving(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/");
    router.refresh();
  }

  return (
    <div className="border-b border-ink-600 bg-ink-800">
      <div className="mx-auto flex max-w-wide items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-5">
          <Link href="/admin" className="font-mono text-xs uppercase tracking-widest text-gold">
            Studio
          </Link>
          <Link href="/admin/posts/new" className="text-sm text-paper-dim transition hover:text-paper">
            Write
          </Link>
          <Link href="/admin/conta" className="text-sm text-paper-dim transition hover:text-paper">
            Account
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden font-mono text-xs text-paper-dim md:inline">{email}</span>
          <Link href="/" className="text-sm text-paper-dim transition hover:text-paper">
            Site
          </Link>
          <ThemeToggle />
          <button
            onClick={signOut}
            disabled={leaving}
            className="text-sm text-paper-dim transition hover:text-gold disabled:opacity-60"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
