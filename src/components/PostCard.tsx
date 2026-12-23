import Link from "next/link";
import Image from "next/image";
import { formatDateShort } from "@/lib/utils";

export interface PostCardData {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  coverImage?: string | null;
  category?: string | null;
  readingTime: number;
  publishedAt?: string | null;
  createdAt: string;
}

export default function PostCard({ post, index }: { post: PostCardData; index?: number }) {
  const date = post.publishedAt ?? post.createdAt;

  return (
    <Link
      href={`/posts/${post.slug}`}
      className="group block animate-rise border-b border-ink-600 py-8 first:pt-0 last:border-b-0"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {typeof index === "number" && (
          <span className="hidden font-mono text-xs text-paper-dim sm:block sm:pt-2">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}

        {post.coverImage && (
          <div className="photo w-full sm:w-48 sm:shrink-0">
          <div className="relative aspect-[4/3] w-full overflow-hidden">
            <Image
              src={post.coverImage}
              alt=""
              fill
              className="object-cover transition duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, 192px"
            />
          </div>
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-wider text-paper-dim">
            {post.category && <span className="text-gold">{post.category}</span>}
            <span>{formatDateShort(date)}</span>
            <span>· {post.readingTime} min read</span>
          </div>
          <h3 className="font-display text-xl text-paper transition group-hover:text-gold sm:text-2xl">
            {post.title}
          </h3>
          {post.excerpt && (
            <p className="mt-2 line-clamp-2 text-sm text-paper-dim">{post.excerpt}</p>
          )}
        </div>
      </div>
    </Link>
  );
}
