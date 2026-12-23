"use client";

import { Node, mergeAttributes } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import { useRef } from "react";
import { mediaAlign, mediaWidth, videoEmbedUrl, type MediaAlign } from "@/lib/page/media";

// Fotos, GIFs e vídeos da página livre. São blocos que se arrastam para
// qualquer ponto do texto; com alinhamento à esquerda ou à direita, o texto
// contorna a mídia pelo lado.

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    pageImage: {
      insertPageImage: (attrs: { src: string; alt?: string }) => ReturnType;
    };
    pageVideo: {
      insertPageVideo: (attrs: { src: string; kind: "embed" | "file" }) => ReturnType;
    };
  }
}

const ALIGNS: { value: MediaAlign; label: string }[] = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
  { value: "right", label: "Right" },
  { value: "full", label: "Full" }
];

/** Moldura comum: alça de arrastar, barra de alinhamento e alça de tamanho. */
function MediaFrame({
  props,
  children,
  framed
}: {
  props: NodeViewProps;
  children: React.ReactNode;
  framed: boolean;
}) {
  const { node, selected, updateAttributes, deleteNode, editor } = props;
  const align = mediaAlign(node.attrs.align);
  const width = align === "full" ? 100 : mediaWidth(node.attrs.width);
  const ref = useRef<HTMLDivElement>(null);

  function startResize(e: React.PointerEvent) {
    e.preventDefault();
    e.stopPropagation();
    const column = (editor.view.dom as HTMLElement).getBoundingClientRect().width || 1;
    const startX = e.clientX;
    const startWidth = ref.current?.getBoundingClientRect().width ?? 0;
    const sign = align === "right" ? -1 : 1;
    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);

    const move = (ev: PointerEvent) => {
      const px = startWidth + sign * (ev.clientX - startX) * (align === "center" ? 2 : 1);
      updateAttributes({ width: mediaWidth((px / column) * 100), align: align === "full" ? "center" : align });
    };
    const up = () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", up);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", up);
  }

  return (
    <NodeViewWrapper
      ref={ref}
      as="figure"
      data-align={align}
      className={`page-media group ${selected ? "is-selected" : ""}`}
      style={{ width: `${width}%` }}
    >
      <div data-drag-handle draggable className={`relative cursor-grab active:cursor-grabbing ${framed ? "photo" : ""}`}>
        {children}
        {editor.isEditable && (
          <span
            role="slider"
            aria-label="Resize"
            aria-valuenow={width}
            onPointerDown={startResize}
            className={`absolute -bottom-2 ${align === "right" ? "-left-2" : "-right-2"} h-5 w-5 cursor-ew-resize touch-none rounded-full border-2 border-ink-800 bg-gold shadow ${
              selected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
          />
        )}
      </div>
      {selected && editor.isEditable && (
        <div
          contentEditable={false}
          className="absolute left-1/2 top-2 z-10 flex -translate-x-1/2 gap-1 rounded-sm border border-ink-600 bg-ink-800 p-1 font-mono text-[11px] uppercase tracking-wider shadow-lg"
        >
          {ALIGNS.map((a) => (
            <button
              key={a.value}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => updateAttributes({ align: a.value })}
              className={`rounded-sm px-2 py-1 ${align === a.value ? "bg-gold text-ink-900" : "text-paper-dim hover:text-paper"}`}
            >
              {a.label}
            </button>
          ))}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => deleteNode()}
            className="rounded-sm px-2 py-1 text-margin hover:bg-ink-700"
          >
            Remove
          </button>
        </div>
      )}
    </NodeViewWrapper>
  );
}

function ImageView(props: NodeViewProps) {
  const { src, alt } = props.node.attrs as { src: string; alt?: string };
  return (
    <MediaFrame props={props} framed>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt ?? ""} draggable={false} className="block h-auto w-full select-none" />
    </MediaFrame>
  );
}

function VideoView(props: NodeViewProps) {
  const { src, kind } = props.node.attrs as { src: string; kind: string };
  const embed = kind === "embed" ? videoEmbedUrl(src) : null;
  return (
    <MediaFrame props={props} framed={false}>
      <div className="relative aspect-video w-full overflow-hidden rounded-sm bg-ink-700">
        {embed ? (
          <iframe src={embed} className="pointer-events-none h-full w-full" title="Video" />
        ) : (
          <video src={src} className="pointer-events-none h-full w-full object-cover" muted playsInline />
        )}
        {/* Camada por cima para dar para selecionar e arrastar o vídeo no editor. */}
        <span className="absolute inset-0" />
      </div>
    </MediaFrame>
  );
}

const mediaAttrs = {
  align: { default: "center" },
  width: { default: 50 }
};

export const PageImage = Node.create({
  name: "pageImage",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return { src: { default: null }, alt: { default: "" }, ...mediaAttrs };
  },
  parseHTML() {
    return [{ tag: "figure[data-page-image]" }];
  },
  renderHTML({ HTMLAttributes }) {
    const { src, alt, ...rest } = HTMLAttributes;
    return ["figure", mergeAttributes(rest, { "data-page-image": "" }), ["img", { src, alt }]];
  },
  addNodeView() {
    return ReactNodeViewRenderer(ImageView);
  },
  addCommands() {
    return {
      insertPageImage:
        (attrs) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs: { ...attrs, align: "left", width: 45 } })
    };
  }
});

export const PageVideo = Node.create({
  name: "pageVideo",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return { src: { default: null }, kind: { default: "embed" }, ...mediaAttrs, width: { default: 100 } };
  },
  parseHTML() {
    return [{ tag: "figure[data-page-video]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["figure", mergeAttributes(HTMLAttributes, { "data-page-video": "" })];
  },
  addNodeView() {
    return ReactNodeViewRenderer(VideoView);
  },
  addCommands() {
    return {
      insertPageVideo:
        (attrs) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs: { ...attrs, align: "full", width: 100 } })
    };
  }
});
