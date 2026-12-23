import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

export default function Navbar() {
  const siteName = process.env.SITE_NAME || "Persona";

  return (
    <header className="sticky top-0 z-40 border-b border-ink-600 bg-ink-800/90 backdrop-blur">
      <div className="mx-auto flex max-w-wide items-center justify-between px-6 py-4">
        <Link href="/" className="font-display text-2xl font-medium tracking-tight text-paper">
          {siteName}
          <span className="text-gold">.</span>
        </Link>
        <nav className="flex items-center gap-6 font-mono text-xs uppercase tracking-[0.15em] text-paper-dim">
          <Link href="/posts" className="transition hover:text-gold">
            Posts
          </Link>
          <Link href="/#about" className="hidden transition hover:text-gold sm:inline">
            About
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
