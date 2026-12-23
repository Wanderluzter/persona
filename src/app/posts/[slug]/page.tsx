import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import BlockRenderer from "@/components/BlockRenderer";
import { formatDate, parseTags } from "@/lib/utils";
import type { Block, PostStyle } from "@/types/blocks";

export const dynamic = "force-dynamic";

async function getPost(slug: string) {
  const post = await prisma.post.findUnique({ where: { slug } });
  if (!post || post.status !== "published") return null;
  prisma.post.update({ where: { id: post.id }, data: { views: { increment: 1 } } }).catch(() => {});
  return post;
}

export async function generateMetadata({
  params
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = await prisma.post.findUnique({ where: { slug: params.slug } });
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    openGraph: {
      title: post.title,
      description: post.excerpt ?? undefined,
      images: post.coverImage ? [post.coverImage] : undefined,
      type: "article"
    }
  };
}

const maxWidthClass: Record<string, string> = {
  narrow: "max-w-narrow",
  medium: "max-w-medium",
  wide: "max-w-wide"
};

export default async function PostPage({ params }: { params: { slug: string } }) {
  const post = await getPost(params.slug);
  if (!post) notFound();

  const blocks = JSON.parse(post.contentJson) as Block[];
  const style = JSON.parse(post.styleJson) as PostStyle;
  const tags = parseTags(post.tags);

  const isPaper = style.background === "paper";
  // O azul padrão segue o tema (claro/escuro); uma cor escolhida no post fica fixa.
  const accent =
    style.accent && style.accent.toUpperCase() !== "#2F4B7C" ? style.accent : "rgb(var(--c-gold))";

  const related = await prisma.post.findMany({
    where: {
      status: "published",
      id: { not: post.id },
      ...(post.category ? { category: post.category } : {})
    },
    orderBy: { publishedAt: "desc" },
    take: 3
  });

  return (
    <article
      style={{ ["--accent" as string]: accent }}
      className={isPaper ? "bg-paper text-ink-900" : ""}
    >
      {style.customCss && <style dangerouslySetInnerHTML={{ __html: style.customCss }} />}

      {post.coverImage && (
        <div className="mx-auto max-w-wide px-6 pt-10">
          <div className="photo">
            <div className="relative aspect-[21/9] w-full overflow-hidden">
              <Image src={post.coverImage} alt="" fill priority className="object-cover" sizes="100vw" />
            </div>
          </div>
        </div>
      )}

      <div
        className={`mx-auto px-6 ${maxWidthClass[style.maxWidth ?? "medium"]} ${
          post.coverImage ? "pt-12" : "pt-16"
        } pb-24`}
      >
        <header className="mb-10">
          <div className="mb-4 flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider">
            {post.category && (
              <span style={{ color: "var(--accent)" }} className="font-medium">
                {post.category}
              </span>
            )}
            <span className={isPaper ? "text-ink-700" : "text-paper-dim"}>
              {formatDate(post.publishedAt)}
            </span>
            <span className={isPaper ? "text-ink-700" : "text-paper-dim"}>
              · {post.readingTime} min read
            </span>
          </div>
          <h1
            className={`text-balance font-display text-4xl font-medium leading-tight sm:text-5xl ${
              isPaper ? "text-ink-900" : "text-paper"
            } ${style.font === "body" ? "font-body font-semibold" : ""}`}
          >
            {post.title}
          </h1>
          {post.excerpt && (
            <p className={`mt-4 text-lg ${isPaper ? "text-ink-700" : "text-paper-dim"}`}>
              {post.excerpt}
            </p>
          )}
        </header>

        <BlockRenderer blocks={blocks} />

        {tags.length > 0 && (
          <div className="mt-14 flex flex-wrap gap-2 border-t border-ink-600/40 pt-6">
            {tags.map((t) => (
              <Link
                key={t}
                href={`/posts?tag=${encodeURIComponent(t)}`}
                className={`font-mono text-xs ${isPaper ? "text-ink-700" : "text-paper-dim"} hover:underline`}
              >
                #{t}
              </Link>
            ))}
          </div>
        )}
      </div>

      {related.length > 0 && (
        <section className="border-t border-ink-600 bg-ink-900 py-16">
          <div className="mx-auto max-w-wide px-6">
            <p className="eyebrow mb-8">Read next</p>
            <div className="grid gap-8 sm:grid-cols-3">
              {related.map((r) => (
                <Link key={r.id} href={`/posts/${r.slug}`} className="group block">
                  {r.coverImage && (
                    <div className="relative mb-3 aspect-video overflow-hidden rounded-sm">
                      <Image
                        src={r.coverImage}
                        alt=""
                        fill
                        className="object-cover transition group-hover:scale-105"
                        sizes="33vw"
                      />
                    </div>
                  )}
                  <h3 className="font-display text-lg text-paper transition group-hover:text-gold">
                    {r.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
