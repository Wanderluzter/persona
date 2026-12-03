"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

export default function AdminNav() {
  const pathname = usePathname();
  const { data: session } = useSession();

  if (pathname === "/admin/login") return null;

  return (
    <div className="border-b border-ink-600 bg-ink-800">
      <div className="mx-auto flex max-w-wide items-center justify-between px-6 py-3">
        <div className="flex items-center gap-6">
          <Link href="/admin" className="font-mono text-xs uppercase tracking-widest text-gold">
            Studio
          </Link>
          <Link
            href="/admin/posts/new"
            className="text-sm text-paper-dim transition hover:text-paper"
          >
            New post
          </Link>
        </div>
        <div className="flex items-center gap-4">
          {session?.user?.email && (
            <span className="hidden font-mono text-xs text-paper-dim sm:inline">
              {session.user.email}
            </span>
          )}
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="text-sm text-paper-dim transition hover:text-gold"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
