import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify, estimateReadingTime } from "@/lib/utils";
import type { Block } from "@/types/blocks";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const post = await prisma.post.findUnique({ where: { id: params.id } });
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ post });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const existing = await prisma.post.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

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

  let slug = existing.slug;
  if (title && title.trim() && slugify(title) !== slugify(existing.title)) {
    const baseSlug = slugify(title);
    slug = baseSlug;
    let n = 1;
    while (await prisma.post.findFirst({ where: { slug, NOT: { id: existing.id } } })) {
      slug = `${baseSlug}-${++n}`;
    }
  }

  const finalStatus = status === "published" ? "published" : "draft";
  const readingTime = estimateReadingTime(contentJson ?? []);

  const post = await prisma.post.update({
    where: { id: params.id },
    data: {
      title: title?.trim() || existing.title,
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
      publishedAt:
        finalStatus === "published" ? existing.publishedAt ?? new Date() : existing.publishedAt
    }
  });

  return NextResponse.json({ post });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.post.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
