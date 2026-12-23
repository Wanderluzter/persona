"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import BlockEditor from "@/components/BlockEditor";
import dynamic from "next/dynamic";
import type { PageBlock } from "@/types/blocks";
import BlockRenderer from "@/components/BlockRenderer";
import MediaUploader from "@/components/MediaUploader";
import type { Block, PostStyle } from "@/types/blocks";

const PageEditor = dynamic(() => import("@/components/page/PageEditor"), { ssr: false });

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

interface LocalDraft {
  title: string;
  excerpt: string;
  coverImage: string;
  category: string;
  tags: string;
  featured: boolean;
  blocks: Block[];
  style: PostStyle;
  savedAt: number;
}

function snapshot(d: Omit<LocalDraft, "savedAt">) {
  return JSON.stringify([d.title, d.excerpt, d.coverImage, d.category, d.tags, d.featured, d.blocks, d.style]);
}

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

  // Rascunho guardado no próprio aparelho enquanto você escreve, para não
  // perder nada se a conexão cair ou o app fechar no celular.
  const localKey = `persona:draft:${initial.id ?? "new"}`;
  const [restorable, setRestorable] = useState<LocalDraft | null>(null);
  const [localSavedAt, setLocalSavedAt] = useState<number | null>(null);
  // Muda quando um rascunho do aparelho é restaurado, para o editor da página recarregar.
  const [restoreKey, setRestoreKey] = useState(0);
  const ready = useRef(false);
  const initialSnap = useRef(
    snapshot({
      title: initial.title,
      excerpt: initial.excerpt,
      coverImage: initial.coverImage,
      category: initial.category,
      tags: initial.tags,
      featured: initial.featured,
      blocks: initial.contentJson,
      style: initial.styleJson
    })
  );

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(localKey);
      if (raw) {
        const draft = JSON.parse(raw) as LocalDraft;
        if (draft && typeof draft.savedAt === "number" && snapshot(draft) !== initialSnap.current) {
          setRestorable(draft);
        }
      }
    } catch {
      // localStorage indisponível (modo privado): segue sem rascunho local
    }
    ready.current = true;
  }, [localKey]);

  useEffect(() => {
    if (!ready.current || restorable) return;
    const timer = window.setTimeout(() => {
      const draft: LocalDraft = {
        title,
        excerpt,
        coverImage,
        category,
        tags,
        featured,
        blocks,
        style,
        savedAt: Date.now()
      };
      try {
        if (snapshot(draft) === initialSnap.current) {
          window.localStorage.removeItem(localKey);
          setLocalSavedAt(null);
        } else {
          window.localStorage.setItem(localKey, JSON.stringify(draft));
          setLocalSavedAt(draft.savedAt);
        }
      } catch {
        // sem espaço ou sem permissão: ignora
      }
    }, 800);
    return () => window.clearTimeout(timer);
  }, [title, excerpt, coverImage, category, tags, featured, blocks, style, localKey, restorable]);

  function restoreLocal() {
    if (!restorable) return;
    setTitle(restorable.title);
    setExcerpt(restorable.excerpt);
    setCoverImage(restorable.coverImage);
    setCategory(restorable.category);
    setTags(restorable.tags);
    setFeatured(restorable.featured);
    setBlocks(restorable.blocks);
    setStyle(restorable.style);
    setRestoreKey((k) => k + 1);
    setRestorable(null);
  }

  function discardLocal() {
    try {
      window.localStorage.removeItem(localKey);
    } catch {}
    setRestorable(null);
  }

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
      try {
        window.localStorage.removeItem(localKey);
      } catch {}
      router.push("/admin");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-8 pb-24 lg:grid-cols-[1fr_320px] lg:pb-0">
      <div>
        {restorable && (
          <div className="mb-6 rounded-sm border border-gold/50 bg-gold/10 p-4 text-sm text-paper">
            <p>
              This device has unsaved writing for this post from{" "}
              {new Date(restorable.savedAt).toLocaleString()}.
            </p>
            <div className="mt-3 flex gap-3">
              <button
                type="button"
                onClick={restoreLocal}
                className="rounded-sm bg-gold px-3 py-1.5 text-xs font-medium text-ink-900"
              >
                Restore it
              </button>
              <button
                type="button"
                onClick={discardLocal}
                className="rounded-sm border border-ink-600 px-3 py-1.5 text-xs text-paper-dim"
              >
                Discard
              </button>
            </div>
          </div>
        )}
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
          <div className="grid gap-4 sm:grid-cols-2">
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

        {tab === "content" &&
          (blocks.length === 1 && blocks[0].type === "page" ? (
            // Página livre sozinha: só a folha, sem a moldura de blocos.
            <PageEditor
              key={restoreKey}
              doc={(blocks[0] as PageBlock).data.doc}
              onChange={(doc) => setBlocks([{ ...(blocks[0] as PageBlock), data: { doc } }])}
            />
          ) : (
            <BlockEditor blocks={blocks} onChange={setBlocks} />
          ))}

        {tab === "style" && (
          <div className="max-w-sm space-y-4">
            <div>
              <label className={labelCls}>Accent color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={style.accent ?? "#2F4B7C"}
                  onChange={(e) => setStyle({ ...style, accent: e.target.value })}
                  className="h-9 w-14 rounded-sm border border-ink-600 bg-ink-800"
                />
                <span className="font-mono text-xs text-paper-dim">{style.accent ?? "#2F4B7C"}</span>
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
                <option value="ink">Paper (site default)</option>
                <option value="paper">Ink (dark page)</option>
              </select>
            </div>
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
            style={{ ["--accent" as string]: style.accent ?? "#2F4B7C" }}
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
        {localSavedAt && (
          <p className="mt-1 text-xs text-paper-dim">
            Kept on this device at {new Date(localSavedAt).toLocaleTimeString()}
          </p>
        )}
      </aside>

      {/* Barra fixa no celular: salvar e publicar sem rolar até o fim. */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-ink-600 bg-ink-800/95 px-4 pt-3 backdrop-blur lg:hidden"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        <button
          onClick={() => save("draft")}
          disabled={saving}
          className="flex-1 rounded-sm border border-ink-600 py-2.5 text-sm text-paper-dim disabled:opacity-60"
        >
          Save draft
        </button>
        <button
          onClick={() => save("published")}
          disabled={saving}
          className="flex-1 rounded-sm bg-gold py-2.5 text-sm font-medium text-ink-900 disabled:opacity-60"
        >
          {initial.status === "published" ? "Update" : "Publish"}
        </button>
      </div>
    </div>
  );
}
