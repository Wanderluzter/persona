"use client";

import type { Editor } from "@tiptap/react";
import type { JSONContent } from "@tiptap/core";
import { uploadMedia } from "@/lib/upload";
import { safeUrl, videoEmbedUrl } from "@/lib/page/media";

// Componentes que a barra lateral põe na folha, com clique (no cursor) ou
// arrastando (no ponto onde soltar).

export type ComponentKind =
  | "text"
  | "title"
  | "heading"
  | "quote"
  | "bullets"
  | "numbers"
  | "divider"
  | "photo"
  | "gif"
  | "video"
  | "videoFile";

/** Tipo usado no arrastar e soltar da barra lateral para a folha. */
export const COMPONENT_MIME = "application/x-persona-component";

export const COMPONENTS: { kind: ComponentKind; label: string; hint: string; group: "Text" | "Media" }[] = [
  { kind: "text", label: "Text", hint: "A plain paragraph", group: "Text" },
  { kind: "title", label: "Title", hint: "Big heading", group: "Text" },
  { kind: "heading", label: "Heading", hint: "Section heading", group: "Text" },
  { kind: "quote", label: "Quote", hint: "A pulled quote", group: "Text" },
  { kind: "bullets", label: "List", hint: "Bulleted list", group: "Text" },
  { kind: "numbers", label: "Numbered", hint: "Numbered list", group: "Text" },
  { kind: "divider", label: "Divider", hint: "A line across", group: "Text" },
  { kind: "photo", label: "Photo", hint: "Upload a photo or GIF", group: "Media" },
  { kind: "gif", label: "GIF / link", hint: "Image or GIF from a link", group: "Media" },
  { kind: "video", label: "Video link", hint: "YouTube or Vimeo", group: "Media" },
  { kind: "videoFile", label: "Video file", hint: "Upload an mp4", group: "Media" }
];

function textNode(kind: ComponentKind): JSONContent | null {
  switch (kind) {
    case "text":
      return { type: "paragraph" };
    case "title":
      return { type: "heading", attrs: { level: 1 } };
    case "heading":
      return { type: "heading", attrs: { level: 2 } };
    case "quote":
      return { type: "blockquote", content: [{ type: "paragraph" }] };
    case "bullets":
      return { type: "bulletList", content: [{ type: "listItem", content: [{ type: "paragraph" }] }] };
    case "numbers":
      return { type: "orderedList", content: [{ type: "listItem", content: [{ type: "paragraph" }] }] };
    case "divider":
      return { type: "horizontalRule" };
    default:
      return null;
  }
}

function insert(editor: Editor, node: JSONContent, pos?: number) {
  const chain = editor.chain().focus();
  if (typeof pos === "number") chain.insertContentAt(pos, node).run();
  else chain.insertContent(node).run();
}

export function promptImageLink(editor: Editor, pos?: number) {
  const src = safeUrl(window.prompt("Image or GIF address (https://…)"));
  if (src) insert(editor, { type: "pageImage", attrs: { src, alt: "", align: "left", width: 45 } }, pos);
}

export function promptVideoLink(editor: Editor, pos?: number) {
  const raw = window.prompt("YouTube or Vimeo link");
  if (!raw) return;
  if (!videoEmbedUrl(raw)) {
    window.alert("Only YouTube and Vimeo links can be embedded. To use your own video, upload the file.");
    return;
  }
  insert(editor, { type: "pageVideo", attrs: { src: raw.trim(), kind: "embed", align: "full", width: 100 } }, pos);
}

/**
 * Põe um componente na folha. Fotos e vídeos de arquivo:
 * - pelo clique, `pickFile` abre o seletor de arquivos;
 * - soltos com o mouse, viram um espaço vazio com os botões de enviar/linkar
 *   (o navegador não deixa abrir o seletor a partir de um soltar).
 */
export function insertComponent(
  editor: Editor,
  kind: ComponentKind,
  opts: { pos?: number; pickFile?: (accept: string) => void } = {}
) {
  const node = textNode(kind);
  if (node) return insert(editor, node, opts.pos);

  if (kind === "gif") return promptImageLink(editor, opts.pos);
  if (kind === "video") return promptVideoLink(editor, opts.pos);

  const isVideo = kind === "videoFile";
  if (opts.pickFile && opts.pos === undefined) {
    return opts.pickFile(isVideo ? "video/mp4,video/webm,video/quicktime" : "image/*");
  }
  insert(
    editor,
    isVideo
      ? { type: "pageVideo", attrs: { src: null, kind: "file", align: "full", width: 100 } }
      : { type: "pageImage", attrs: { src: null, alt: "", align: "left", width: 45 } },
    opts.pos
  );
}

/** Envia arquivos (soltos, colados ou escolhidos) e põe cada um na folha. */
export async function insertFiles(editor: Editor, files: File[], pos?: number) {
  const media = files.filter((f) => f.type.startsWith("image/") || f.type.startsWith("video/"));
  for (const file of media) {
    const { url, type } = await uploadMedia(file);
    insert(
      editor,
      type === "video"
        ? { type: "pageVideo", attrs: { src: url, kind: "file", align: "full", width: 100 } }
        : { type: "pageImage", attrs: { src: url, alt: "", align: "left", width: 45 } },
      pos
    );
  }
  return media.length > 0;
}
