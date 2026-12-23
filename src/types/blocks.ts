// Every post's body is stored as an ordered array of Blocks (contentJson).
// This is what makes layout fully customizable per-post: authors compose
// posts from these building blocks rather than a single rich-text field.

export type BlockType =
  | "heading"
  | "paragraph"
  | "image"
  | "gallery"
  | "video"
  | "quote"
  | "code"
  | "divider"
  | "columns"
  | "button"
  | "embed"
  | "page";

export interface BlockBase {
  id: string;
  type: BlockType;
}

export interface HeadingBlock extends BlockBase {
  type: "heading";
  data: { text: string; level: 2 | 3 | 4; align?: "left" | "center" };
}

export interface ParagraphBlock extends BlockBase {
  type: "paragraph";
  data: { text: string; size?: "sm" | "base" | "lg"; align?: "left" | "center" };
}

export interface ImageBlock extends BlockBase {
  type: "image";
  data: { url: string; caption?: string; width?: "narrow" | "wide" | "full"; rounded?: boolean };
}

export interface GalleryBlock extends BlockBase {
  type: "gallery";
  data: { images: { url: string; caption?: string }[]; columns: 2 | 3 | 4 };
}

export interface VideoBlock extends BlockBase {
  type: "video";
  // source "upload" -> url points at /uploads/*.mp4 served with <video>
  // source "embed"  -> url is a YouTube/Vimeo URL, rendered in an <iframe>
  data: { url: string; source: "upload" | "embed"; caption?: string; width?: "narrow" | "wide" | "full" };
}

export interface QuoteBlock extends BlockBase {
  type: "quote";
  data: { text: string; attribution?: string };
}

export interface CodeBlock extends BlockBase {
  type: "code";
  data: { code: string; language?: string };
}

export interface DividerBlock extends BlockBase {
  type: "divider";
  data: { style: "line" | "dots" | "space" };
}

export interface ColumnsBlock extends BlockBase {
  type: "columns";
  data: { left: string; right: string };
}

export interface ButtonBlock extends BlockBase {
  type: "button";
  data: { label: string; url: string; style: "solid" | "outline" };
}

export interface EmbedBlock extends BlockBase {
  type: "embed";
  // Escape hatch for full customization: raw HTML the author controls.
  data: { html: string };
}

export interface PageBlock extends BlockBase {
  type: "page";
  // Página livre: um documento do editor (formato JSON do TipTap/ProseMirror),
  // com texto formatado, fotos e GIFs que o texto contorna, e vídeos.
  data: { doc: PageDoc };
}

/** Nó do documento da página livre (formato JSON do ProseMirror). */
export interface PageNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: PageNode[];
  text?: string;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
}
export type PageDoc = PageNode;

export type Block =
  | HeadingBlock
  | ParagraphBlock
  | ImageBlock
  | GalleryBlock
  | VideoBlock
  | QuoteBlock
  | CodeBlock
  | DividerBlock
  | ColumnsBlock
  | ButtonBlock
  | EmbedBlock
  | PageBlock;

export interface PostStyle {
  accent?: string; // hex, overrides the gold accent for this post
  maxWidth?: "narrow" | "medium" | "wide";
  font?: "display" | "body"; // body font for the whole post
  coverOverlay?: boolean; // dark gradient overlay on the cover image
  background?: "ink" | "paper"; // dark or light reading mode for this post
  customCss?: string; // scoped raw CSS, escape hatch for full visual control
}

export function emptyBlock(type: BlockType): Block {
  const id = crypto.randomUUID();
  switch (type) {
    case "heading":
      return { id, type, data: { text: "New heading", level: 2, align: "left" } };
    case "paragraph":
      return { id, type, data: { text: "Write something…", size: "base", align: "left" } };
    case "image":
      return { id, type, data: { url: "", caption: "", width: "wide", rounded: false } };
    case "gallery":
      return { id, type, data: { images: [], columns: 3 } };
    case "video":
      return { id, type, data: { url: "", source: "embed", caption: "", width: "wide" } };
    case "quote":
      return { id, type, data: { text: "A memorable line.", attribution: "" } };
    case "code":
      return { id, type, data: { code: "console.log('hello')", language: "javascript" } };
    case "divider":
      return { id, type, data: { style: "line" } };
    case "columns":
      return { id, type, data: { left: "Left column text.", right: "Right column text." } };
    case "button":
      return { id, type, data: { label: "Read more", url: "#", style: "solid" } };
    case "embed":
      return { id, type, data: { html: "<div>Custom HTML/CSS here</div>" } };
    case "page":
      return { id, type, data: { doc: { type: "doc", content: [{ type: "paragraph" }] } } };
  }
}
