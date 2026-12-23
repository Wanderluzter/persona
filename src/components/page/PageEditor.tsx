"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import { PageImage, PageVideo } from "./extensions";
import { uploadMedia } from "@/lib/upload";
import { safeLink, safeUrl, videoEmbedUrl } from "@/lib/page/media";
import type { PageDoc } from "@/types/blocks";

// Página livre: uma folha em branco onde você escreve, formata o texto e
// solta fotos, GIFs e vídeos. Arraste uma foto pela própria imagem para
// qualquer ponto do texto; com "Left" ou "Right", o texto passa ao lado dela.

export const EMPTY_PAGE: PageDoc = { type: "doc", content: [{ type: "paragraph" }] };

const INKS = [
  { label: "Ink", value: null },
  { label: "Blue", value: "#2F4B7C" },
  { label: "Red", value: "#B4513F" },
  { label: "Pencil", value: "#7A746A" }
];

function Btn({
  onClick,
  active,
  title,
  children,
  disabled
}: {
  onClick: () => void;
  active?: boolean;
  title: string;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`h-9 min-w-9 shrink-0 rounded-sm px-2 text-sm transition disabled:opacity-40 ${
        active ? "bg-gold text-ink-900" : "text-paper-dim hover:bg-ink-700 hover:text-paper"
      }`}
    >
      {children}
    </button>
  );
}

function Sep() {
  return <span className="mx-1 h-6 w-px shrink-0 bg-ink-600" aria-hidden="true" />;
}

function Toolbar({ editor, onUpload, uploading }: { editor: Editor; onUpload: (accept: string) => void; uploading: boolean }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: e.isActive("heading", { level: 1 })
        ? "h1"
        : e.isActive("heading", { level: 2 })
          ? "h2"
          : e.isActive("heading", { level: 3 })
            ? "h3"
            : "p",
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      link: e.isActive("link"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      align: (["left", "center", "right", "justify"] as const).find((a) => e.isActive({ textAlign: a })) ?? "left",
      color: (e.getAttributes("textStyle").color as string | undefined) ?? null,
      canUndo: e.can().undo(),
      canRedo: e.can().redo()
    })
  });

  const chain = () => editor.chain().focus();

  function setBlock(v: string) {
    if (v === "p") chain().setParagraph().run();
    else chain().toggleHeading({ level: Number(v.slice(1)) as 1 | 2 | 3 }).run();
  }

  function setLink() {
    const current = editor.getAttributes("link").href as string | undefined;
    const raw = window.prompt("Link (leave empty to remove)", current ?? "https://");
    if (raw === null) return;
    const href = safeLink(raw);
    if (!raw.trim() || !href) chain().extendMarkRange("link").unsetLink().run();
    else chain().extendMarkRange("link").setLink({ href }).run();
  }

  function imageFromLink() {
    const raw = window.prompt("Image or GIF address (https://…)");
    const src = safeUrl(raw);
    if (src) chain().insertPageImage({ src }).run();
  }

  function videoFromLink() {
    const raw = window.prompt("YouTube or Vimeo link");
    if (!raw) return;
    if (!videoEmbedUrl(raw)) {
      window.alert("Only YouTube and Vimeo links can be embedded. To use your own video, upload the file.");
      return;
    }
    chain().insertPageVideo({ src: raw.trim(), kind: "embed" }).run();
  }

  return (
    <div className="sticky top-0 z-30 -mx-4 border-b border-ink-600 bg-ink-800/95 px-2 py-1.5 backdrop-blur sm:mx-0 sm:rounded-t-sm sm:border sm:border-b-0">
      <div className="flex items-center gap-0.5 overflow-x-auto [scrollbar-width:none]">
        <select
          aria-label="Text style"
          value={s.block}
          onChange={(e) => setBlock(e.target.value)}
          className="h-9 shrink-0 rounded-sm border border-ink-600 bg-ink-800 px-2 text-sm text-paper"
        >
          <option value="p">Text</option>
          <option value="h1">Title</option>
          <option value="h2">Heading</option>
          <option value="h3">Subheading</option>
        </select>
        <Sep />
        <Btn title="Bold" active={s.bold} onClick={() => chain().toggleBold().run()}>
          <b>B</b>
        </Btn>
        <Btn title="Italic" active={s.italic} onClick={() => chain().toggleItalic().run()}>
          <i className="font-display">I</i>
        </Btn>
        <Btn title="Underline" active={s.underline} onClick={() => chain().toggleUnderline().run()}>
          <u>U</u>
        </Btn>
        <Btn title="Strikethrough" active={s.strike} onClick={() => chain().toggleStrike().run()}>
          <s>S</s>
        </Btn>
        <Btn title="Link" active={s.link} onClick={setLink}>
          ↗
        </Btn>
        <Sep />
        {INKS.map((ink) => (
          <Btn
            key={ink.label}
            title={`${ink.label} ink`}
            active={s.color === ink.value || (!s.color && !ink.value)}
            onClick={() => (ink.value ? chain().setColor(ink.value).run() : chain().unsetColor().run())}
          >
            <span
              className="inline-block h-3.5 w-3.5 rounded-full border border-ink-600"
              style={{ background: ink.value ?? "#262420" }}
            />
          </Btn>
        ))}
        <Sep />
        {(["left", "center", "right", "justify"] as const).map((a) => (
          <Btn key={a} title={`Align ${a}`} active={s.align === a} onClick={() => chain().setTextAlign(a).run()}>
            <AlignIcon align={a} />
          </Btn>
        ))}
        <Sep />
        <Btn title="Bulleted list" active={s.bullet} onClick={() => chain().toggleBulletList().run()}>
          •≡
        </Btn>
        <Btn title="Numbered list" active={s.ordered} onClick={() => chain().toggleOrderedList().run()}>
          1.
        </Btn>
        <Btn title="Quote" active={s.quote} onClick={() => chain().toggleBlockquote().run()}>
          “”
        </Btn>
        <Btn title="Divider" onClick={() => chain().setHorizontalRule().run()}>
          —
        </Btn>
        <Sep />
        <Btn title="Add photo or GIF" disabled={uploading} onClick={() => onUpload("image/*")}>
          {uploading ? "…" : "Photo"}
        </Btn>
        <Btn title="Photo or GIF from a link" onClick={imageFromLink}>
          GIF
        </Btn>
        <Btn title="Embed a YouTube or Vimeo video" onClick={videoFromLink}>
          Video
        </Btn>
        <Btn title="Upload a video file" disabled={uploading} onClick={() => onUpload("video/mp4,video/webm,video/quicktime")}>
          ↑ Video
        </Btn>
        <Sep />
        <Btn title="Undo" disabled={!s.canUndo} onClick={() => chain().undo().run()}>
          ↶
        </Btn>
        <Btn title="Redo" disabled={!s.canRedo} onClick={() => chain().redo().run()}>
          ↷
        </Btn>
      </div>
    </div>
  );
}

function AlignIcon({ align }: { align: "left" | "center" | "right" | "justify" }) {
  const widths = { left: [14, 10, 14, 8], center: [14, 10, 14, 8], right: [14, 10, 14, 8], justify: [14, 14, 14, 14] }[align];
  return (
    <svg width="16" height="14" viewBox="0 0 16 14" aria-hidden="true" className="inline-block">
      {widths.map((w, i) => {
        const x = align === "center" ? (16 - w) / 2 : align === "right" ? 16 - w - 1 : 1;
        return <rect key={i} x={x} y={1 + i * 3.4} width={w} height="1.6" rx="0.8" fill="currentColor" />;
      })}
    </svg>
  );
}

export default function PageEditor({ doc, onChange }: { doc: PageDoc | undefined; onChange: (doc: PageDoc) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const editorRef = useRef<Editor | null>(null);

  async function insertFiles(editor: Editor, files: File[], pos?: number) {
    const media = files.filter((f) => f.type.startsWith("image/") || f.type.startsWith("video/"));
    if (media.length === 0) return false;
    setUploading(true);
    setError("");
    try {
      for (const file of media) {
        const { url, type } = await uploadMedia(file);
        const node =
          type === "video"
            ? { type: "pageVideo", attrs: { src: url, kind: "file", align: "full", width: 100 } }
            : { type: "pageImage", attrs: { src: url, alt: "", align: "left", width: 45 } };
        if (typeof pos === "number") editor.chain().focus().insertContentAt(pos, node).run();
        else editor.chain().focus().insertContent(node).run();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
    return true;
  }

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: { openOnClick: false, autolink: true, protocols: ["mailto"] }
      }),
      TextStyle,
      Color,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: "Start writing. Drop photos, GIFs or videos anywhere on the page." }),
      PageImage,
      PageVideo
    ],
    content: doc ?? EMPTY_PAGE,
    editorProps: {
      attributes: { class: "page page-editing", spellcheck: "true" },
      handleDrop(view, event, _slice, moved) {
        const files = Array.from(event.dataTransfer?.files ?? []);
        if (moved || files.length === 0 || !editorRef.current) return false;
        const coords = view.posAtCoords({ left: event.clientX, top: event.clientY });
        event.preventDefault();
        insertFiles(editorRef.current, files, coords?.pos);
        return true;
      },
      handlePaste(_view, event) {
        const files = Array.from(event.clipboardData?.files ?? []);
        if (files.length === 0 || !editorRef.current) return false;
        event.preventDefault();
        insertFiles(editorRef.current, files);
        return true;
      }
    },
    onUpdate({ editor: e }) {
      onChange(e.getJSON() as PageDoc);
    }
  });

  editorRef.current = editor;

  function pickFile(accept: string) {
    if (!fileRef.current) return;
    fileRef.current.accept = accept;
    fileRef.current.click();
  }

  if (!editor) {
    return <div className="min-h-[60vh] rounded-sm border border-ink-600 bg-ink-800" aria-busy="true" />;
  }

  return (
    <div>
      <Toolbar editor={editor} onUpload={pickFile} uploading={uploading} />
      <input
        ref={fileRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length) insertFiles(editor, files);
        }}
      />
      {error && <p className="border-x border-ink-600 bg-ink-800 px-4 py-2 text-sm text-margin">{error}</p>}
      <div
        className="sheet min-h-[70vh] cursor-text border-ink-600 bg-ink-800 px-4 py-8 sm:rounded-b-sm sm:border sm:px-12 sm:py-12"
        onClick={(e) => {
          if (e.target === e.currentTarget) editor.chain().focus("end").run();
        }}
      >
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
