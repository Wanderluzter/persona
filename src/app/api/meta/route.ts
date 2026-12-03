import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseTags } from "@/lib/utils";

export async function GET() {
  const posts = await prisma.post.findMany({
    where: { status: "published" },
    select: { category: true, tags: true }
  });

  const categories = new Set<string>();
  const tags = new Set<string>();

  for (const p of posts) {
    if (p.category) categories.add(p.category);
    parseTags(p.tags).forEach((t) => tags.add(t));
  }

  return NextResponse.json({
    categories: Array.from(categories).sort(),
    tags: Array.from(tags).sort()
  });
}
