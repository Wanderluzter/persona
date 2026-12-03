"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import BlockEditor from "@/components/BlockEditor";
import BlockRenderer from "@/components/BlockRenderer";
import MediaUploader from "@/components/MediaUploader";
import type { Block, PostStyle } from "@/types/blocks";

export interface PostEditorInitial {
  id?: string;
  title: string;
  excerpt: string;
  coverImage: string;
  category: string;
  tags: string;
  status: string;
  featured: boolean;
  contentJson: Block[];
  styleJson: PostStyle;
}

const inputCls =
  "w-full rounded-sm border border-ink-600 bg-ink-800 px-3 py-2 text-sm text-paper focus:border-gold";
const labelCls = "mb-1 block font-mono text-xs uppercase tracking-wider text-paper-dim";

export default function PostEditor({ initial }: { initial: PostEditorInitial }) {
  const router = useRouter();
  const [title, setTitle] = useState(initial.title);
  const [excerpt, setExcerpt] = useState(initial.excerpt);
  const [coverImage, setCoverImage] = useState(initial.coverImage);
  const [category, setCategory] = useState(initial.category);
  const [tags, setTags] = useState(initial.tags);
  const [featured, setFeatured] = useState(initial.featured);
  const [blocks, setBlocks] = useState<Block[]>(initial.contentJson);
  const [style, setStyle] = useState<PostStyle>(initial.styleJson);
  const [tab, setTab] = useState<"content" | "style" | "preview">("content");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(status: "draft" | "published") {
    setSaving(true);
    setError("");

    const payload = {
      title,
      excerpt,
      coverImage,
      category,
      tags,
      status,
      featured,
      contentJson: blocks,
      styleJson: style
    };

    try {
      const url = initial.id ? `/api/posts/${initial.id}` : "/api/posts";
      const method = initial.id ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      router.push("/admin");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div>
        <div className="mb-6 space-y-4">
          <div>
            <label className={labelCls}>Title</label>
            <input
              className={`${inputCls} font-display text-lg`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Post title"
            />
          </div>
          <div>
            <label className={labelCls}>Excerpt</label>
            <textarea
              className={inputCls}
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="One or two sentences shown on cards and search engines"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Category</label>
              <input
                className={inputCls}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Essays"
              />
            </div>
            <div>
              <label className={labelCls}>Tags</label>
              <input
                className={inputCls}
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="comma, separated, tags"
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Cover image</label>
            <div className="flex items-center gap-2">
              <input
                className={inputCls}
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="Image URL, or upload →"
              />
              <MediaUploader
                accept="image/*"
                label="Upload"
                onUploaded={(url) => setCoverImage(url)}
              />
            </div>
            {coverImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={coverImage} alt="" className="mt-2 max-h-40 rounded-sm" />
            )}
          </div>
          <label className="flex items-center gap-2 text-sm text-paper-dim">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
            Feature on landing page
          </label>
        </div>

        <div className="mb-4 flex gap-1 border-b border-ink-600">
          {(["content", "style", "preview"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 font-mono text-xs uppercase tracking-wider ${
                tab === t ? "border-b-2 border-gold text-gold" : "text-paper-dim hover:text-paper"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === "content" && <BlockEditor blocks={blocks} onChange={setBlocks} />}

        {tab === "style" && (
          <div className="max-w-sm space-y-4">
            <div>
              <label className={labelCls}>Accent color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={style.accent ?? "#C98A2C"}
                  onChange={(e) => setStyle({ ...style, accent: e.target.value })}
                  className="h-9 w-14 rounded-sm border border-ink-600 bg-ink-800"
                />
                <span className="font-mono text-xs text-paper-dim">{style.accent ?? "#C98A2C"}</span>
              </div>
            </div>
            <div>
              <label className={labelCls}>Content width</label>
              <select
                className={inputCls}
                value={style.maxWidth ?? "medium"}
                onChange={(e) => setStyle({ ...style, maxWidth: e.target.value as PostStyle["maxWidth"] })}
              >
                <option value="narrow">Narrow</option>
                <option value="medium">Medium</option>
                <option value="wide">Wide</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Reading mode</label>
              <select
                className={inputCls}
                value={style.background ?? "ink"}
                onChange={(e) => setStyle({ ...style, background: e.target.value as PostStyle["background"] })}
              >
                <option value="ink">Dark (site default)</option>
                <option value="paper">Light</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm text-paper-dim">
              <input
                type="checkbox"
                checked={style.coverOverlay !== false}
                onChange={(e) => setStyle({ ...style, coverOverlay: e.target.checked })}
              />
              Dark gradient over cover image
            </label>
            <div>
              <label className={labelCls}>Custom CSS (advanced)</label>
              <textarea
                className={`${inputCls} font-mono`}
                rows={6}
                value={style.customCss ?? ""}
                onChange={(e) => setStyle({ ...style, customCss: e.target.value })}
                placeholder="article h1 { letter-spacing: -0.02em; }"
              />
              <p className="mt-1 text-[11px] text-paper-dim">
                Injected as a scoped &lt;style&gt; tag on this post's page only.
              </p>
            </div>
          </div>
        )}

        {tab === "preview" && (
          <div
            className={`rounded-sm border border-ink-600 p-8 ${
              style.background === "paper" ? "bg-paper text-ink-900" : "bg-ink-900"
            }`}
            style={{ ["--accent" as string]: style.accent ?? "#C98A2C" }}
          >
            <h2 className="mb-6 font-display text-3xl">{title || "Untitled post"}</h2>
            <BlockRenderer blocks={blocks} />
          </div>
        )}
      </div>

      <aside className="h-fit rounded-sm border border-ink-600 bg-ink-800 p-4">
        <p className={labelCls}>Publish</p>
        {error && <p className="mb-2 text-xs text-red-400">{error}</p>}
        <div className="space-y-2">
          <button
            onClick={() => save("draft")}
            disabled={saving}
            className="w-full rounded-sm border border-ink-600 py-2 text-sm text-paper-dim transition hover:border-gold hover:text-gold disabled:opacity-60"
          >
            Save draft
          </button>
          <button
            onClick={() => save("published")}
            disabled={saving}
            className="w-full rounded-sm bg-gold py-2 text-sm font-medium text-ink-900 transition hover:bg-gold-light disabled:opacity-60"
          >
            {initial.status === "published" ? "Update & publish" : "Publish"}
          </button>
        </div>
        <p className="mt-4 text-xs text-paper-dim">
          Current status: <span className="text-paper">{initial.status}</span>
        </p>
      </aside>
    </div>
  );
}
