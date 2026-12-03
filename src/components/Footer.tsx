import SubscribeForm from "@/components/SubscribeForm";

export default function Footer() {
  const siteName = process.env.SITE_NAME || "Dispatch";
  const year = new Date().getFullYear();

  return (
    <footer id="about" className="border-t border-ink-600 bg-ink-900">
      <div className="mx-auto max-w-wide px-6 py-16">
        <div className="grid gap-10 sm:grid-cols-2">
          <div>
            <p className="eyebrow mb-3">Stay in the loop</p>
            <h2 className="font-display text-2xl text-paper">
              Get the next dispatch in your inbox.
            </h2>
            <p className="mt-2 max-w-sm text-sm text-paper-dim">
              No spam, no schedule — just an email when something new is published.
            </p>
            <div className="mt-5">
              <SubscribeForm />
            </div>
          </div>
          <div className="sm:text-right">
            <p className="eyebrow mb-3 sm:justify-end sm:text-right">Feeds</p>
            <ul className="space-y-1 text-sm text-paper-dim">
              <li>
                <a href="/rss.xml" className="transition hover:text-gold">
                  RSS feed
                </a>
              </li>
              <li>
                <a href="/sitemap.xml" className="transition hover:text-gold">
                  Sitemap
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-14 flex flex-col items-start justify-between gap-2 border-t border-ink-600 pt-6 text-xs text-paper-dim sm:flex-row sm:items-center">
          <span>
            © {year} {siteName}. All dispatches reserved.
          </span>
          <span className="font-mono">Built block by block.</span>
        </div>
      </div>
    </footer>
  );
}
