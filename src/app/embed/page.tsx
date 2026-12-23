import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";

// Janela que o portfólio mostra na página "Sobre mim", dentro da seção
// "Um convite para me conhecer". Só mostra posts publicados.
// Use ?lang=pt ou ?lang=en para os textos fixos (o portfólio manda o idioma atual)
// e ?theme=dark para forçar o modo escuro.
// Os links abrem numa aba nova, fora do portfólio.

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Persona", robots: { index: false, follow: true } };

const TEXT = {
  en: {
    eyebrow: "Persona",
    title: "Latest writing",
    lead: "What I'm thinking about, in my own words.",
    empty: "Nothing published yet. Come back soon.",
    all: "Read everything",
    min: "min read"
  },
  pt: {
    eyebrow: "Persona",
    title: "Escritos recentes",
    lead: "No que ando pensando, nas minhas palavras.",
    empty: "Nada publicado ainda. Volte em breve.",
    all: "Ler tudo",
    min: "min de leitura"
  }
};

export default async function EmbedPage({ searchParams }: { searchParams: { lang?: string; theme?: string } }) {
  const lang = searchParams.lang === "pt" ? "pt" : "en";
  const t = TEXT[lang];

  const posts = await prisma.post.findMany({
    where: { status: "published" },
    orderBy: { publishedAt: "desc" },
    take: 6,
    select: { id: true, title: true, slug: true, excerpt: true, category: true, readingTime: true, publishedAt: true }
  });

  const date = (d: Date | null) =>
    d ? d.toLocaleDateString(lang === "pt" ? "pt-BR" : "en-US", { year: "numeric", month: "short", day: "numeric" }) : "";

  return (
    <div
      lang={lang}
      className={`min-h-screen bg-ink-900 px-5 py-6 sm:px-8 sm:py-8 ${searchParams.theme === "dark" ? "dark" : ""}`}
    >
      <p className="eyebrow mb-2">{t.eyebrow}</p>
      <h1 className="font-display text-3xl font-medium leading-tight text-paper sm:text-4xl">
        {t.title}
        <span className="text-gold">.</span>
      </h1>
      <p className="mt-2 text-sm text-paper-dim">{t.lead}</p>

      {posts.length === 0 ? (
        <p className="mt-8 rounded-sm border border-dashed border-ink-600 px-4 py-10 text-center text-sm text-paper-dim">
          {t.empty}
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-ink-600 border-y border-ink-600">
          {posts.map((post) => (
            <li key={post.id}>
              <a
                href={`/posts/${post.slug}`}
                target="_blank"
                rel="noopener"
                className="group block py-4"
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-wider text-paper-dim">
                  {post.category && <span className="text-gold">{post.category}</span>}
                  <span>{date(post.publishedAt)}</span>
                  <span>
                    {post.readingTime} {t.min}
                  </span>
                </div>
                <h2 className="mt-1 font-display text-xl text-paper transition group-hover:text-gold">
                  {post.title}
                </h2>
                {post.excerpt && <p className="mt-1 line-clamp-2 text-sm text-paper-dim">{post.excerpt}</p>}
              </a>
            </li>
          ))}
        </ul>
      )}

      <a
        href="/posts"
        target="_blank"
        rel="noopener"
        className="mt-6 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-gold transition hover:text-gold-light"
      >
        {t.all} <span aria-hidden="true">↗</span>
      </a>
    </div>
  );
}
