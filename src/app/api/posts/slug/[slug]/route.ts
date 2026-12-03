import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: { slug: string } }) {
  const post = await prisma.post.findUnique({ where: { slug: params.slug } });
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (post.status !== "published") {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Not found" }, { status: 404 });
  } else {
    prisma.post
      .update({ where: { id: post.id }, data: { views: { increment: 1 } } })
      .catch(() => {});
  }

  return NextResponse.json({ post });
}
