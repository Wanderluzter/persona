import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

// Sempre lê o banco na hora (sem isso, o build congelaria a lista de posts).
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.SITE_URL || "http://localhost:3000";
  const posts = await prisma.post.findMany({
    where: { status: "published" },
    select: { slug: true, updatedAt: true }
  });

  return [
    { url: siteUrl, lastModified: new Date() },
    { url: `${siteUrl}/posts`, lastModified: new Date() },
    ...posts.map((p) => ({ url: `${siteUrl}/posts/${p.slug}`, lastModified: p.updatedAt }))
  ];
}
