import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDateShort } from "@/lib/utils";
import DeletePostButton from "@/components/DeletePostButton";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const posts = await prisma.post.findMany({ orderBy: { updatedAt: "desc" } });

  const published = posts.filter((p) => p.status === "published").length;
  const drafts = posts.filter((p) => p.status === "draft").length;

  return (
    <div>
      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="eyebrow mb-2">Studio</p>
          <h1 className="font-display text-3xl text-paper">
            {posts.length} post{posts.length === 1 ? "" : "s"}
            <span className="ml-3 text-base font-body text-paper-dim">
              {published} published · {drafts} draft{drafts === 1 ? "" : "s"}
            </span>
          </h1>
        </div>
        <Link
          href="/admin/posts/new"
          className="rounded-sm bg-gold px-4 py-2.5 text-sm font-medium text-ink-900 transition hover:bg-gold-light"
        >
          + New post
        </Link>
      </div>

      {posts.length === 0 ? (
        <p className="rounded-sm border border-dashed border-ink-600 py-16 text-center text-paper-dim">
          No posts yet. Create your first one.
        </p>
      ) : (
        <div className="overflow-hidden rounded-sm border border-ink-600">
          <table className="w-full text-left text-sm">
            <thead className="bg-ink-800 font-mono text-xs uppercase tracking-wider text-paper-dim">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Views</th>
                <th className="px-4 py-3">Updated</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-600">
              {posts.map((post) => (
                <tr key={post.id} className="text-paper hover:bg-ink-800/50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/posts/${post.id}/edit`} className="hover:text-gold">
                      {post.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[11px] uppercase ${
                        post.status === "published"
                          ? "bg-moss/20 text-moss"
                          : "bg-paper-dim/20 text-paper-dim"
                      }`}
                    >
                      {post.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-paper-dim">{post.category || "—"}</td>
                  <td className="px-4 py-3 text-paper-dim">{post.views}</td>
                  <td className="px-4 py-3 text-paper-dim">{formatDateShort(post.updatedAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-3">
                      {post.status === "published" && (
                        <Link
                          href={`/posts/${post.slug}`}
                          target="_blank"
                          className="text-paper-dim hover:text-gold"
                        >
                          View
                        </Link>
                      )}
                      <Link
                        href={`/admin/posts/${post.id}/edit`}
                        className="text-paper-dim hover:text-gold"
                      >
                        Edit
                      </Link>
                      <DeletePostButton id={post.id} title={post.title} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
