import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-wide flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow mb-4">404</p>
      <h1 className="font-display text-4xl text-paper sm:text-5xl">This dispatch got lost in the mail.</h1>
      <p className="mt-4 max-w-sm text-paper-dim">
        The page you're looking for doesn't exist, or was never published.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-sm bg-gold px-5 py-2.5 text-sm font-medium text-ink-900 transition hover:bg-gold-light"
      >
        Back to the front page
      </Link>
    </div>
  );
}
