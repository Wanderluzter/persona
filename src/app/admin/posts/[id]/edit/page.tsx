import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import PostEditor from "@/components/PostEditor";
import type { Block, PostStyle } from "@/types/blocks";
import { requireOwnerPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function EditPostPage({ params }: { params: { id: string } }) {
  await requireOwnerPage();
  const post = await prisma.post.findUnique({ where: { id: params.id } });
  if (!post) notFound();

  return (
    <div>
      <p className="eyebrow mb-2">Editing</p>
      <h1 className="mb-8 font-display text-3xl text-paper">{post.title}</h1>
      <PostEditor
        initial={{
          id: post.id,
          title: post.title,
          excerpt: post.excerpt ?? "",
          coverImage: post.coverImage ?? "",
          category: post.category ?? "",
          tags: post.tags,
          status: post.status,
          featured: post.featured,
          contentJson: JSON.parse(post.contentJson) as Block[],
          styleJson: JSON.parse(post.styleJson) as PostStyle
        }}
      />
    </div>
  );
}
