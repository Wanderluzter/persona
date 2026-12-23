"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import type { Editor } from "@tiptap/react";
import BlockEditor from "@/components/BlockEditor";
import BlockRenderer from "@/components/BlockRenderer";
import MediaUploader from "@/components/MediaUploader";
import ThemeToggle from "@/components/ThemeToggle";
import { COMPONENTS, COMPONENT_MIME, insertComponent, insertFiles, type ComponentKind } from "@/components/page/actions";
import type { Block, PageBlock, PostStyle } from "@/types/blocks";

// Estúdio de escrita: a folha ocupa quase toda a tela. A barra lateral (abre e
// fecha) tem os componentes para clicar ou arrastar para a folha, os dados do
// post, o estilo e os atalhos. "Preview" mostra o post como vai sair, na hora.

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

interface Draft {
  title: string;
  excerpt: string;
  coverImage: string;
  category: string;
  tags: string;
  featured: boolean;
  blocks: Block[];
  style: PostStyle;
}

type LocalDraft = Draft & { savedAt: number };

function snapshot(d: Draft) {
  return JSON.stringify([d.title, d.excerpt, d.coverImage, d.category, d.tags, d.featured, d.blocks, d.style]);
}

const inputCls =
  "w-full rounded-sm border border-ink-600 bg-ink-800 px-3 py-2 text-sm text-paper focus:border-gold";
const labelCls = "mb-1 block font-mono text-[11px] uppercase tracking-wider text-paper-dim";

const SHORTCUTS: [string, string][] = [
  ["Mod S", "Save draft"],
  ["Mod Shift Enter", "Publish"],
  ["Mod .", "Write / Preview"],
  ["Mod \\", "Show / hide side panel"],
  ["Mod K", "Link"],
  ["Mod B / I / U", "Bold / italic / underline"],
  ["Mod Shift S", "Strikethrough"],
  ["Mod Alt 1 / 2 / 3", "Title / heading / subheading"],
  ["Mod Alt 0", "Plain text"],
  ["Mod Shift 7 / 8", "Numbered / bulleted list"],
  ["Mod Shift B", "Quote"],
  ["Mod Shift L / E / R / J", "Align left / center / right / justify"],
  ["Mod Z / Mod Shift Z", "Undo / redo"],
  ["Esc", "Close panel or preview"]
];

type PanelTab = "insert" | "post" | "style" | "keys";

const wide = () => window.matchMedia("(min-width: 1024px)").matches;

export default function PostEditor({ initial }: { initial: PostEditorInitial }) {
  const router = useRouter();
  const [postId, setPostId] = useState(initial.id);
  const [status, setStatus] = useState(initial.status);
  const [title, setTitle] = useState(initial.title);
  const [excerpt, setExcerpt] = useState(initial.excerpt);
  const [coverImage, setCoverImage] = useState(initial.coverImage);
  const [category, setCategory] = useState(initial.category);
  const [tags, setTags] = useState(initial.tags);
  const [featured, setFeatured] = useState(initial.featured);
  const [blocks, setBlocks] = useState<Block[]>(initial.contentJson);
  const [style, setStyle] = useState<PostStyle>(initial.styleJson);

  const [mode, setMode] = useState<"write" | "preview">("write");
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelTab, setPanelTab] = useState<PanelTab>("insert");
  const [saving, setSaving] = useState<false | "draft" | "published">(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editor, setEditor] = useState<Editor | null>(null);
  const [mod, setMod] = useState("Ctrl");
  const fileRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);

  const draft: Draft = { title, excerpt, coverImage, category, tags, featured, blocks, style };
  const current = snapshot(draft);

  // Último estado salvo no servidor, para saber se há mudanças não salvas.
  const [savedSnap, setSavedSnap] = useState(() =>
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
  const dirty = current !== savedSnap;

  // Rascunho guardado no próprio aparelho enquanto você escreve.
  const localKey = `persona:draft:${postId ?? "new"}`;
  const [restorable, setRestorable] = useState<LocalDraft | null>(null);
  const [restoreKey, setRestoreKey] = useState(0);
  const ready = useRef(false);

  useEffect(() => {
    setMod(/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl");
    if (wide()) setPanelOpen(true);
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(localKey);
      if (raw) {
        const saved = JSON.parse(raw) as LocalDraft;
        if (saved && typeof saved.savedAt === "number" && snapshot(saved) !== savedSnap) setRestorable(saved);
      }
    } catch {
      // localStorage indisponível (modo privado): segue sem rascunho local
    }
    ready.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localKey]);

  useEffect(() => {
    if (!ready.current || restorable) return;
    const timer = window.setTimeout(() => {
      try {
        if (!dirty) window.localStorage.removeItem(localKey);
        else window.localStorage.setItem(localKey, JSON.stringify({ ...draft, savedAt: Date.now() }));
      } catch {
        // sem espaço ou sem permissão: ignora
      }
    }, 800);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, localKey, restorable, dirty]);

  // O título cresce com o texto.
  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [title, mode]);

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

  // Ref para o atalho de teclado sempre chamar a versão atual de save.
  const saveRef = useRef<(next: "draft" | "published") => void>(() => {});

  const save = useCallback(
    async (next: "draft" | "published") => {
      if (saving) return;
      setSaving(next);
      setError("");
      setNotice("");
      const snap = snapshot(draft);
      try {
        const res = await fetch(postId ? `/api/posts/${postId}` : "/api/posts", {
          method: postId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim() || "Untitled",
            excerpt,
            coverImage,
            category,
            tags,
            status: next,
            featured,
            contentJson: blocks,
            styleJson: style
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Save failed");
        try {
          window.localStorage.removeItem(localKey);
        } catch {}
        setSavedSnap(snap);
        setStatus(next);
        setNotice(next === "published" ? "Published" : "Draft saved");
        if (!postId && data.post?.id) {
          setPostId(data.post.id);
          router.replace(`/admin/posts/${data.post.id}/edit`);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Save failed");
      } finally {
        setSaving(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [saving, current, postId, localKey]
  );
  saveRef.current = save;

  // Atalhos do estúdio (os de formatação ficam no editor).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMode((m) => (m === "preview" ? "write" : m));
        if (!wide()) setPanelOpen(false);
        return;
      }
      if (!(e.metaKey || e.ctrlKey)) return;
      if (e.code === "KeyS" && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        saveRef.current("draft");
      } else if (e.key === "Enter" && e.shiftKey) {
        e.preventDefault();
        saveRef.current("published");
      } else if (e.code === "Period") {
        e.preventDefault();
        setMode((m) => (m === "write" ? "preview" : "write"));
      } else if (e.code === "Backslash") {
        e.preventDefault();
        setPanelOpen((o) => !o);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Avisa ao sair com mudanças não salvas no servidor (o rascunho do aparelho fica guardado).
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const isPage = blocks.length === 1 && blocks[0].type === "page";

  function pickFile(accept: string) {
    if (!fileRef.current) return;
    fileRef.current.accept = accept;
    fileRef.current.click();
  }

  function addComponent(kind: ComponentKind) {
    if (!editor) return;
    insertComponent(editor, kind, { pickFile });
    if (!wide()) setPanelOpen(false);
  }

  const keyLabel = (k: string) =>
    k
      .replace(/Mod/g, mod)
      .replace(/Shift/g, "⇧")
      .replace(/Alt/g, mod === "⌘" ? "⌥" : "Alt");

  const statusText = saving
    ? saving === "published"
      ? "Publishing…"
      : "Saving…"
    : error
      ? error
      : dirty
        ? "Unsaved changes · kept on this device"
        : notice || (status === "published" ? "Published" : "Draft");

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-ink-900">
      {/* Barra do topo */}
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-ink-600 bg-ink-800 px-3 sm:px-4">
        <Link href="/admin" className="font-mono text-xs uppercase tracking-widest text-gold" title="Back to the studio">
          ← <span className="hidden sm:inline">Studio</span>
        </Link>
        <span
          className={`ml-2 hidden min-w-0 flex-1 truncate font-mono text-[11px] sm:block ${error ? "text-margin" : "text-paper-dim"}`}
          aria-live="polite"
        >
          {statusText}
        </span>
        <span className="flex-1 sm:hidden" />

        <div className="flex rounded-full border border-ink-600 p-0.5 text-xs" role="tablist" aria-label="Mode">
          {(["write", "preview"] as const).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              title={`${m === "write" ? "Write" : "Preview"} (${mod} .)`}
              className={`rounded-full px-3 py-1 capitalize transition ${
                mode === m ? "bg-gold text-ink-900" : "text-paper-dim hover:text-paper"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <ThemeToggle />
        <button
          type="button"
          onClick={() => setPanelOpen((o) => !o)}
          aria-pressed={panelOpen}
          title={`Side panel (${mod} \\)`}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition ${
            panelOpen ? "bg-ink-700 text-paper" : "text-paper-dim hover:bg-ink-700"
          }`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M15 4v16" />
          </svg>
          <span className="sr-only">Side panel</span>
        </button>
        <button
          type="button"
          onClick={() => save("draft")}
          disabled={!!saving}
          title={`Save draft (${mod} S)`}
          className="hidden rounded-sm border border-ink-600 px-3 py-1.5 text-sm text-paper-dim transition hover:border-gold hover:text-gold disabled:opacity-60 sm:block"
        >
          Save
        </button>
        <button
          type="button"
          onClick={() => save("published")}
          disabled={!!saving}
          title={`Publish (${mod} ⇧ Enter)`}
          className="rounded-sm bg-gold px-3 py-1.5 text-sm font-medium text-ink-900 transition hover:bg-gold-light disabled:opacity-60"
        >
          {status === "published" ? "Update" : "Publish"}
        </button>
      </header>
      <div className="flex items-center justify-between border-b border-ink-600 bg-ink-800 px-4 py-1 sm:hidden">
        <p className={`truncate font-mono text-[11px] ${error ? "text-margin" : "text-paper-dim"}`}>{statusText}</p>
        <button type="button" onClick={() => save("draft")} disabled={!!saving} className="font-mono text-[11px] uppercase text-gold">
          Save
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1">
        {/* Folha */}
        <main className="min-w-0 flex-1 overflow-y-auto">
          {mode === "write" ? (
            <div className="mx-auto max-w-[46rem] px-5 pb-40 pt-10 sm:px-10 sm:pt-16">
              {restorable && (
                <div className="mb-8 rounded-sm border border-gold/50 bg-gold/10 p-4 text-sm text-paper">
                  <p>This device has unsaved writing for this post from {new Date(restorable.savedAt).toLocaleString()}.</p>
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

              <textarea
                ref={titleRef}
                rows={1}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    editor?.commands.focus("start");
                  }
                }}
                placeholder="Title"
                aria-label="Title"
                className="mb-6 w-full resize-none overflow-hidden bg-transparent font-display text-4xl font-medium leading-tight text-paper placeholder:text-paper-dim/50 focus:outline-none sm:text-5xl"
              />

              {isPage ? (
                <PageEditor
                  key={restoreKey}
                  doc={(blocks[0] as PageBlock).data.doc}
                  onChange={(doc) => setBlocks([{ ...(blocks[0] as PageBlock), data: { doc } }])}
                  onReady={setEditor}
                  onError={setError}
                />
              ) : (
                <BlockEditor blocks={blocks} onChange={setBlocks} />
              )}
            </div>
          ) : (
            <Preview title={title} excerpt={excerpt} coverImage={coverImage} category={category} style={style} blocks={blocks} />
          )}
        </main>

        {/* Fundo do painel no celular */}
        {panelOpen && (
          <button
            type="button"
            aria-label="Close side panel"
            onClick={() => setPanelOpen(false)}
            className="absolute inset-0 z-10 bg-black/30 lg:hidden"
          />
        )}

        {/* Barra lateral */}
        <aside
          aria-label="Side panel"
          className={`absolute inset-y-0 right-0 z-20 flex w-[19rem] max-w-[88vw] flex-col border-l border-ink-600 bg-ink-800 shadow-xl transition-transform duration-200 lg:static lg:shadow-none ${
            panelOpen ? "translate-x-0" : "translate-x-full lg:hidden"
          }`}
        >
          <nav className="flex shrink-0 border-b border-ink-600 font-mono text-[11px] uppercase tracking-wider">
            {(
              [
                ["insert", "Insert"],
                ["post", "Post"],
                ["style", "Style"],
                ["keys", "Keys"]
              ] as [PanelTab, string][]
            ).map(([t, label]) => (
              <button
                key={t}
                onClick={() => setPanelTab(t)}
                className={`flex-1 py-3 ${panelTab === t ? "border-b-2 border-gold text-gold" : "text-paper-dim hover:text-paper"}`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            {panelTab === "insert" &&
              (!isPage ? (
                <p className="text-sm text-paper-dim">
                  This post uses the older block editor: add blocks with “+ Add block” on the page. New posts open as a free page.
                </p>
              ) : (
                <div>
                  <p className="mb-4 text-xs text-paper-dim">
                    Click to add at the cursor, or drag onto the page. Drag a photo by itself to move it; with Left or Right the text
                    flows beside it.
                  </p>
                  {(["Text", "Media"] as const).map((group) => (
                    <div key={group} className="mb-5">
                      <p className={labelCls}>{group}</p>
                      <div className="grid grid-cols-2 gap-2">
                        {COMPONENTS.filter((c) => c.group === group).map((c) => (
                          <button
                            key={c.kind}
                            type="button"
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData(COMPONENT_MIME, c.kind);
                              e.dataTransfer.effectAllowed = "copy";
                            }}
                            onClick={() => addComponent(c.kind)}
                            disabled={mode !== "write" || !editor}
                            title={c.hint}
                            className="cursor-grab rounded-sm border border-ink-600 bg-ink-900 px-3 py-2.5 text-left transition hover:border-gold disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <span className="block text-sm text-paper">{c.label}</span>
                            <span className="block text-[11px] leading-tight text-paper-dim">{c.hint}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  <p className="text-[11px] text-paper-dim">Photo and video files can also be dropped or pasted straight onto the page.</p>
                </div>
              ))}

            {panelTab === "post" && (
              <div className="space-y-4">
                <div>
                  <label className={labelCls}>Excerpt</label>
                  <textarea
                    className={inputCls}
                    rows={3}
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    placeholder="One or two sentences shown on cards and search engines"
                  />
                </div>
                <div>
                  <label className={labelCls}>Category</label>
                  <input className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Essays" />
                </div>
                <div>
                  <label className={labelCls}>Tags</label>
                  <input className={inputCls} value={tags} onChange={(e) => setTags(e.target.value)} placeholder="comma, separated, tags" />
                </div>
                <div>
                  <label className={labelCls}>Cover photo</label>
                  <div className="flex items-center gap-2">
                    <input
                      className={inputCls}
                      value={coverImage}
                      onChange={(e) => setCoverImage(e.target.value)}
                      placeholder="Image address"
                    />
                    <MediaUploader accept="image/*" label="Upload" onUploaded={(url) => setCoverImage(url)} />
                  </div>
                  {coverImage && (
                    <div className="photo mt-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={coverImage} alt="" className="block max-h-40 w-full object-cover" />
                    </div>
                  )}
                </div>
                <label className="flex items-center gap-2 text-sm text-paper-dim">
                  <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
                  Feature on the home page
                </label>
              </div>
            )}

            {panelTab === "style" && (
              <div className="space-y-4">
                <div>
                  <label className={labelCls}>Accent color</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={style.accent ?? "#2F4B7C"}
                      onChange={(e) => setStyle({ ...style, accent: e.target.value })}
                      className="h-9 w-14 rounded-sm border border-ink-600 bg-ink-800"
                    />
                    <button
                      type="button"
                      onClick={() => setStyle({ ...style, accent: undefined })}
                      className="text-xs text-paper-dim underline underline-offset-2"
                    >
                      Use the theme blue
                    </button>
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
                    <option value="ink">Follows the reader’s theme</option>
                    <option value="paper">Always the opposite theme</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Custom CSS (advanced)</label>
                  <textarea
                    className={`${inputCls} font-mono`}
                    rows={5}
                    value={style.customCss ?? ""}
                    onChange={(e) => setStyle({ ...style, customCss: e.target.value })}
                    placeholder="article h1 { letter-spacing: -0.02em; }"
                  />
                </div>
              </div>
            )}

            {panelTab === "keys" && (
              <dl className="space-y-2 text-sm">
                {SHORTCUTS.map(([k, label]) => (
                  <div key={k} className="flex items-baseline justify-between gap-3">
                    <dt className="text-paper-dim">{label}</dt>
                    <dd>
                      <kbd className="whitespace-nowrap rounded-sm border border-ink-600 bg-ink-900 px-1.5 py-0.5 font-mono text-[11px] text-paper">
                        {keyLabel(k)}
                      </kbd>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </aside>
      </div>

      <input
        ref={fileRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length && editor) {
            setNotice("Uploading…");
            insertFiles(editor, files)
              .then(() => setNotice(""))
              .catch((err) => setError(err instanceof Error ? err.message : "Upload failed"));
          }
        }}
      />
    </div>
  );
}

/** Prévia: o post como vai aparecer no site. */
function Preview({
  title,
  excerpt,
  coverImage,
  category,
  style,
  blocks
}: {
  title: string;
  excerpt: string;
  coverImage: string;
  category: string;
  style: PostStyle;
  blocks: Block[];
}) {
  const isPaper = style.background === "paper";
  const accent = style.accent && style.accent.toUpperCase() !== "#2F4B7C" ? style.accent : "rgb(var(--c-gold))";
  const width = { narrow: "max-w-narrow", medium: "max-w-medium", wide: "max-w-wide" }[style.maxWidth ?? "medium"];

  return (
    <article style={{ ["--accent" as string]: accent }} className={`min-h-full ${isPaper ? "bg-paper text-ink-900" : ""}`}>
      {style.customCss && <style dangerouslySetInnerHTML={{ __html: style.customCss }} />}
      {coverImage && (
        <div className="mx-auto max-w-wide px-6 pt-10">
          <div className="photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={coverImage} alt="" className="aspect-[21/9] w-full object-cover" />
          </div>
        </div>
      )}
      <div className={`mx-auto px-6 pb-24 ${coverImage ? "pt-12" : "pt-16"} ${width}`}>
        <header className="mb-10">
          {category && (
            <p style={{ color: "var(--accent)" }} className="mb-4 font-mono text-xs font-medium uppercase tracking-wider">
              {category}
            </p>
          )}
          <h1
            className={`text-balance font-display text-4xl font-medium leading-tight sm:text-5xl ${
              isPaper ? "text-ink-900" : "text-paper"
            }`}
          >
            {title || "Untitled"}
          </h1>
          {excerpt && <p className={`mt-4 text-lg ${isPaper ? "text-ink-700" : "text-paper-dim"}`}>{excerpt}</p>}
        </header>
        <BlockRenderer blocks={blocks} />
      </div>
    </article>
  );
}
