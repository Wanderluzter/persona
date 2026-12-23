"use client";

import { useEffect, useRef } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import { Extension } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import { NodeSelection } from "@tiptap/pm/state";
import { PageImage, PageVideo } from "./extensions";
import { COMPONENT_MIME, insertComponent, insertFiles, type ComponentKind } from "./actions";
import { safeLink } from "@/lib/page/media";
import type { PageDoc } from "@/types/blocks";

// A folha onde você escreve. Selecione um trecho para formatar (menu que
// aparece em cima da seleção). Componentes vêm da barra lateral, por clique
// ou arrastando; arquivos de foto e vídeo também podem ser soltos ou colados.

export const EMPTY_PAGE: PageDoc = { type: "doc", content: [{ type: "paragraph" }] };

const INKS = [
  { label: "Ink", value: null, swatch: "rgb(var(--c-paper))" },
  { label: "Blue", value: "var(--ink-blue)", swatch: "var(--ink-blue)" },
  { label: "Red", value: "var(--ink-red)", swatch: "var(--ink-red)" },
  { label: "Pencil", value: "var(--ink-pencil)", swatch: "var(--ink-pencil)" }
];

export function promptLink(editor: Editor) {
  const current = editor.getAttributes("link").href as string | undefined;
  const raw = window.prompt("Link (leave empty to remove)", current ?? "https://");
  if (raw === null) return;
  const href = safeLink(raw);
  const chain = editor.chain().focus().extendMarkRange("link");
  if (!raw.trim() || !href) chain.unsetLink().run();
  else chain.setLink({ href }).run();
}

function Btn({
  onClick,
  active,
  title,
  children
}: {
  onClick: () => void;
  active?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`h-8 min-w-8 shrink-0 rounded-sm px-1.5 text-sm transition ${
        active ? "bg-gold text-ink-900" : "text-paper-dim hover:bg-ink-700 hover:text-paper"
      }`}
    >
      {children}
    </button>
  );
}

function AlignIcon({ align }: { align: "left" | "center" | "right" | "justify" }) {
  const widths = align === "justify" ? [14, 14, 14, 14] : [14, 10, 14, 8];
  return (
    <svg width="16" height="14" viewBox="0 0 16 14" aria-hidden="true" className="inline-block">
      {widths.map((w, i) => {
        const x = align === "center" ? (16 - w) / 2 : align === "right" ? 16 - w - 1 : 1;
        return <rect key={i} x={x} y={1 + i * 3.4} width={w} height="1.6" rx="0.8" fill="currentColor" />;
      })}
    </svg>
  );
}

/** Menu de formatação que aparece sobre o texto selecionado. */
function FormatMenu({ editor }: { editor: Editor }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h1: e.isActive("heading", { level: 1 }),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      link: e.isActive("link"),
      quote: e.isActive("blockquote"),
      align: (["left", "center", "right", "justify"] as const).find((a) => e.isActive({ textAlign: a })) ?? "left",
      color: (e.getAttributes("textStyle").color as string | undefined) ?? null
    })
  });
  const chain = () => editor.chain().focus();
  const Sep = () => <span className="mx-0.5 h-5 w-px shrink-0 bg-ink-600" aria-hidden="true" />;

  return (
    <BubbleMenu
      editor={editor}
      shouldShow={({ state, from, to }) => from !== to && !(state.selection instanceof NodeSelection)}
      className="flex max-w-[92vw] items-center gap-0.5 overflow-x-auto rounded-md border border-ink-600 bg-ink-800 p-1 shadow-xl [scrollbar-width:none]"
    >
      <Btn title="Title" active={s.h1} onClick={() => chain().toggleHeading({ level: 1 }).run()}>
        <span className="font-display font-semibold">T</span>
      </Btn>
      <Btn title="Heading" active={s.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()}>
        <span className="font-display">H</span>
      </Btn>
      <Btn title="Subheading" active={s.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()}>
        <span className="font-display text-xs">h</span>
      </Btn>
      <Sep />
      <Btn title="Bold (Ctrl/⌘ B)" active={s.bold} onClick={() => chain().toggleBold().run()}>
        <b>B</b>
      </Btn>
      <Btn title="Italic (Ctrl/⌘ I)" active={s.italic} onClick={() => chain().toggleItalic().run()}>
        <i className="font-display">I</i>
      </Btn>
      <Btn title="Underline (Ctrl/⌘ U)" active={s.underline} onClick={() => chain().toggleUnderline().run()}>
        <u>U</u>
      </Btn>
      <Btn title="Strikethrough" active={s.strike} onClick={() => chain().toggleStrike().run()}>
        <s>S</s>
      </Btn>
      <Btn title="Link (Ctrl/⌘ K)" active={s.link} onClick={() => promptLink(editor)}>
        ↗
      </Btn>
      <Btn title="Quote" active={s.quote} onClick={() => chain().toggleBlockquote().run()}>
        “
      </Btn>
      <Sep />
      {INKS.map((ink) => (
        <Btn
          key={ink.label}
          title={`${ink.label} ink`}
          active={s.color === ink.value || (!s.color && !ink.value)}
          onClick={() => (ink.value ? chain().setColor(ink.value).run() : chain().unsetColor().run())}
        >
          <span className="inline-block h-3.5 w-3.5 rounded-full border border-ink-600" style={{ background: ink.swatch }} />
        </Btn>
      ))}
      <Sep />
      {(["left", "center", "right", "justify"] as const).map((a) => (
        <Btn key={a} title={`Align ${a}`} active={s.align === a} onClick={() => chain().setTextAlign(a).run()}>
          <AlignIcon align={a} />
        </Btn>
      ))}
    </BubbleMenu>
  );
}

export default function PageEditor({
  doc,
  onChange,
  onReady,
  onError
}: {
  doc: PageDoc | undefined;
  onChange: (doc: PageDoc) => void;
  onReady?: (editor: Editor | null) => void;
  onError?: (message: string) => void;
}) {
  const editorRef = useRef<Editor | null>(null);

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
      Placeholder.configure({
        placeholder: "Start writing. Open the side panel for photos, GIFs and videos."
      }),
      PageImage,
      PageVideo,
      Extension.create({
        name: "personaShortcuts",
        addKeyboardShortcuts() {
          return {
            "Mod-k": () => {
              promptLink(this.editor as Editor);
              return true;
            }
          };
        }
      })
    ],
    content: doc ?? EMPTY_PAGE,
    editorProps: {
      attributes: { class: "page page-editing", spellcheck: "true" },
      handleDOMEvents: {
        dragover(_view, event) {
          if (event.dataTransfer?.types.includes(COMPONENT_MIME)) {
            event.preventDefault();
            event.dataTransfer.dropEffect = "copy";
            return true;
          }
          return false;
        }
      },
      handleDrop(view, event, _slice, moved) {
        const ed = editorRef.current;
        if (moved || !ed || !event.dataTransfer) return false;
        const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;

        const kind = event.dataTransfer.getData(COMPONENT_MIME) as ComponentKind;
        if (kind) {
          event.preventDefault();
          insertComponent(ed, kind, { pos });
          return true;
        }
        const files = Array.from(event.dataTransfer.files ?? []);
        if (files.length === 0) return false;
        event.preventDefault();
        insertFiles(ed, files, pos).catch((e) => onError?.(e instanceof Error ? e.message : "Upload failed"));
        return true;
      },
      handlePaste(_view, event) {
        const ed = editorRef.current;
        const files = Array.from(event.clipboardData?.files ?? []);
        if (files.length === 0 || !ed) return false;
        event.preventDefault();
        insertFiles(ed, files).catch((e) => onError?.(e instanceof Error ? e.message : "Upload failed"));
        return true;
      }
    },
    onUpdate({ editor: e }) {
      onChange(e.getJSON() as PageDoc);
    }
  });

  editorRef.current = editor;

  useEffect(() => {
    onReady?.(editor);
    return () => onReady?.(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor]);

  if (!editor) return <div className="min-h-[60vh]" aria-busy="true" />;

  return (
    <>
      <FormatMenu editor={editor} />
      <EditorContent editor={editor} />
    </>
  );
}
