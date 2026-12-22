import { NextRequest, NextResponse } from "next/server";
import { requireOwner } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify, estimateReadingTime } from "@/lib/utils";
import type { Block } from "@/types/blocks";

// GET /api/posts?search=&category=&tag=&status=&sort=newest|oldest
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search")?.trim();
  const category = searchParams.get("category")?.trim();
  const tag = searchParams.get("tag")?.trim();
  const sort = searchParams.get("sort") ?? "newest";
  const includeDrafts = searchParams.get("includeDrafts") === "true";

  // Only an authenticated admin session may request drafts (used by /admin).
  let allowDrafts = false;
  if (includeDrafts) {
    const owner = await requireOwner();
    allowDrafts = !!owner;
  }

  const where: Record<string, unknown> = allowDrafts ? {} : { status: "published" };

  if (category) where.category = category;
  if (tag) where.tags = { contains: tag, mode: "insensitive" };
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { excerpt: { contains: search, mode: "insensitive" } },
      { tags: { contains: search, mode: "insensitive" } }
    ];
  }

  const posts = await prisma.post.findMany({
    where,
    orderBy: sort === "oldest" ? { publishedAt: "asc" } : { publishedAt: "desc" },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      coverImage: true,
      category: true,
      tags: true,
      status: true,
      featured: true,
      readingTime: true,
      publishedAt: true,
      createdAt: true
    }
  });

  return NextResponse.json({ posts });
}

// POST /api/posts — create a post. Admin only.
export async function POST(req: NextRequest) {
  const owner = await requireOwner();
  if (!owner) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const {
    title,
    excerpt,
    coverImage,
    category,
    tags,
    status,
    featured,
    contentJson,
    styleJson
  } = body as {
    title: string;
    excerpt?: string;
    coverImage?: string;
    category?: string;
    tags?: string;
    status?: string;
    featured?: boolean;
    contentJson: Block[];
    styleJson?: Record<string, unknown>;
  };

  if (!title || !title.trim()) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  const baseSlug = slugify(title);
  let slug = baseSlug;
  let n = 1;
  while (await prisma.post.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${++n}`;
  }

  const readingTime = estimateReadingTime(contentJson ?? []);
  const finalStatus = status === "published" ? "published" : "draft";

  const post = await prisma.post.create({
    data: {
      title: title.trim(),
      slug,
      excerpt: excerpt?.trim() || null,
      coverImage: coverImage || null,
      category: category?.trim() || null,
      tags: tags?.trim() || "",
      status: finalStatus,
      featured: !!featured,
      contentJson: JSON.stringify(contentJson ?? []),
      styleJson: JSON.stringify(styleJson ?? {}),
      readingTime,
      publishedAt: finalStatus === "published" ? new Date() : null
    }
  });

  return NextResponse.json({ post });
}
