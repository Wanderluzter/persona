import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import PostCard from "@/components/PostCard";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const [featured, recent, count] = await Promise.all([
    prisma.post.findFirst({
      where: { status: "published", featured: true },
      orderBy: { publishedAt: "desc" }
    }),
    prisma.post.findMany({
      where: { status: "published" },
      orderBy: { publishedAt: "desc" },
      take: 6
    }),
    prisma.post.count({ where: { status: "published" } })
  ]);

  const recentExcludingFeatured = recent.filter((p) => p.id !== featured?.id).slice(0, 5);

  return (
    <div>
      {/* Hero */}
      <section className="ruled margin-line border-b border-ink-600">
        <div className="mx-auto max-w-wide px-6 pb-16 pt-14 sm:pt-24">
          <div className="flex items-center gap-3">
            <span className="stamp">Issue {String(count).padStart(3, "0")}</span>
            <span className="rule flex-1" />
            <span className="font-mono text-xs text-paper-dim">{formatDate(new Date())}</span>
          </div>

          <h1 className="mt-8 max-w-3xl text-balance font-display text-5xl font-medium leading-[1.05] text-paper sm:text-7xl">
            Field notes, essays,
            <br />
            and other <span className="text-gold">writing</span>.
          </h1>
          <p className="mt-6 max-w-lg text-lg text-paper-dim">
            A running record of what's worth writing down — published as it happens, filed by
            subject, kept for later.
          </p>
          <div className="mt-8 flex gap-4">
            <Link
              href="/posts"
              className="rounded-sm bg-gold px-5 py-3 text-sm font-medium text-ink-900 transition hover:bg-gold-light"
            >
              Read the posts
            </Link>
          </div>
        </div>
      </section>

      {/* Featured */}
      {featured && (
        <section className="border-b border-ink-600 bg-ink-900">
          <div className="mx-auto max-w-wide px-6 py-16">
            <p className="eyebrow mb-6">Latest post</p>
            <Link href={`/posts/${featured.slug}`} className="group grid gap-8 sm:grid-cols-2">
              {featured.coverImage ? (
                <div className="photo">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={featured.coverImage}
                    alt=""
                    fill
                    className="object-cover transition duration-700 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, 50vw"
                    priority
                  />
                </div>
                </div>
              ) : (
                <div className="flex aspect-[16/10] items-center justify-center rounded-sm border border-ink-600 bg-ink-800">
                  <span className="font-display text-4xl text-ink-600">Aa</span>
                </div>
              )}
              <div className="flex flex-col justify-center">
                {featured.category && (
                  <span className="mb-3 font-mono text-xs uppercase tracking-widest text-gold">
                    {featured.category}
                  </span>
                )}
                <h2 className="text-balance font-display text-3xl text-paper transition group-hover:text-gold sm:text-4xl">
                  {featured.title}
                </h2>
                {featured.excerpt && (
                  <p className="mt-4 text-paper-dim">{featured.excerpt}</p>
                )}
                <span className="mt-6 font-mono text-xs uppercase tracking-widest text-paper-dim">
                  {featured.readingTime} min read →
                </span>
              </div>
            </Link>
          </div>
        </section>
      )}

      {/* Recent */}
      <section className="mx-auto max-w-medium px-6 py-16">
        <div className="mb-8 flex items-baseline justify-between">
          <p className="eyebrow">Recent posts</p>
          <Link href="/posts" className="text-sm text-paper-dim transition hover:text-gold">
            View all →
          </Link>
        </div>

        {recentExcludingFeatured.length === 0 ? (
          <p className="text-paper-dim">
            Nothing published yet. Sign in at <code className="font-mono text-gold">/admin/login</code> to
            write the first one.
          </p>
        ) : (
          <div>
            {recentExcludingFeatured.map((post, i) => (
              <PostCard
                key={post.id}
                index={i}
                post={{
                  ...post,
                  publishedAt: post.publishedAt?.toISOString() ?? null,
                  createdAt: post.createdAt.toISOString()
                }}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
