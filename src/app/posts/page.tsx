import { prisma } from "@/lib/prisma";
import PostCard from "@/components/PostCard";
import Filters from "@/components/Filters";
import { parseTags } from "@/lib/utils";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Posts" };

interface Props {
  searchParams: { search?: string; category?: string; tag?: string; sort?: string };
}

export default async function PostsPage({ searchParams }: Props) {
  const { search, category, tag, sort = "newest" } = searchParams;

  const where: Record<string, unknown> = { status: "published" };
  if (category) where.category = category;
  if (tag) where.tags = { contains: tag, mode: "insensitive" };
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { excerpt: { contains: search, mode: "insensitive" } },
      { tags: { contains: search, mode: "insensitive" } }
    ];
  }

  const [posts, allPublished] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: sort === "oldest" ? { publishedAt: "asc" } : { publishedAt: "desc" }
    }),
    prisma.post.findMany({ where: { status: "published" }, select: { category: true, tags: true } })
  ]);

  const categories = Array.from(
    new Set(allPublished.map((p) => p.category).filter(Boolean) as string[])
  ).sort();
  const tags = Array.from(
    new Set(allPublished.flatMap((p) => parseTags(p.tags)))
  ).sort();

  return (
    <div className="mx-auto max-w-wide px-6 py-14">
      <div className="mb-10">
        <p className="eyebrow mb-3">Archive</p>
        <h1 className="font-display text-4xl text-paper sm:text-5xl">All posts</h1>
      </div>

      <Filters
        categories={categories}
        tags={tags}
        current={{ search, category, tag, sort }}
        resultCount={posts.length}
      />

      <div className="mt-10 max-w-medium">
        {posts.length === 0 ? (
          <p className="py-16 text-center text-paper-dim">
            No posts match those filters. Try clearing one.
          </p>
        ) : (
          posts.map((post, i) => (
            <PostCard
              key={post.id}
              index={i}
              post={{
                ...post,
                publishedAt: post.publishedAt?.toISOString() ?? null,
                createdAt: post.createdAt.toISOString()
              }}
            />
          ))
        )}
      </div>
    </div>
  );
}
