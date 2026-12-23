import type { CSSProperties, ReactNode } from "react";
import type { PageDoc, PageNode } from "@/types/blocks";
import { mediaAlign, mediaWidth, safeColor, safeLink, safeUrl, videoEmbedUrl } from "@/lib/page/media";

// Mostra a página livre publicada. Monta o HTML a partir do JSON do editor,
// nó por nó, só com os tipos conhecidos: nada do documento entra como HTML cru.

function textAlignStyle(node: PageNode): CSSProperties | undefined {
  const a = node.attrs?.textAlign;
  return a === "center" || a === "right" || a === "justify" ? { textAlign: a } : undefined;
}

function renderText(node: PageNode, key: number): ReactNode {
  let out: ReactNode = node.text ?? "";
  for (const mark of node.marks ?? []) {
    switch (mark.type) {
      case "bold":
        out = <strong>{out}</strong>;
        break;
      case "italic":
        out = <em>{out}</em>;
        break;
      case "underline":
        out = <u>{out}</u>;
        break;
      case "strike":
        out = <s>{out}</s>;
        break;
      case "code":
        out = <code>{out}</code>;
        break;
      case "link": {
        const href = safeLink(mark.attrs?.href);
        if (href) {
          out = (
            <a href={href} target="_blank" rel="noopener noreferrer nofollow">
              {out}
            </a>
          );
        }
        break;
      }
      case "textStyle": {
        const color = safeColor(mark.attrs?.color);
        if (color) out = <span style={{ color }}>{out}</span>;
        break;
      }
    }
  }
  return <span key={key}>{out}</span>;
}

function children(node: PageNode): ReactNode {
  return (node.content ?? []).map((child, i) => renderNode(child, i));
}

function Media({ node, k, inner, framed }: { node: PageNode; k: number; inner: ReactNode; framed: boolean }) {
  const align = mediaAlign(node.attrs?.align);
  const width = align === "full" ? 100 : mediaWidth(node.attrs?.width, node.type === "pageVideo" ? 100 : 50);
  return (
    <figure key={k} className="page-media" data-align={align} style={{ width: `${width}%` }}>
      <div className={framed ? "photo" : ""}>{inner}</div>
    </figure>
  );
}

function renderNode(node: PageNode, key: number): ReactNode {
  switch (node.type) {
    case "text":
      return renderText(node, key);
    case "paragraph":
      return (
        <p key={key} style={textAlignStyle(node)}>
          {children(node)}
        </p>
      );
    case "heading": {
      const level = Number(node.attrs?.level);
      const Tag = level === 1 ? "h2" : level === 2 ? "h3" : "h4";
      return (
        <Tag key={key} data-level={level} style={textAlignStyle(node)}>
          {children(node)}
        </Tag>
      );
    }
    case "bulletList":
      return <ul key={key}>{children(node)}</ul>;
    case "orderedList": {
      const start = Number(node.attrs?.start) || 1;
      return (
        <ol key={key} start={start}>
          {children(node)}
        </ol>
      );
    }
    case "listItem":
      return <li key={key}>{children(node)}</li>;
    case "blockquote":
      return <blockquote key={key}>{children(node)}</blockquote>;
    case "codeBlock":
      return (
        <pre key={key}>
          <code>{(node.content ?? []).map((c) => c.text ?? "").join("")}</code>
        </pre>
      );
    case "horizontalRule":
      return <hr key={key} />;
    case "hardBreak":
      return <br key={key} />;
    case "pageImage": {
      const src = safeUrl(node.attrs?.src);
      if (!src) return null;
      const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : "";
      return (
        <Media
          key={key}
          k={key}
          node={node}
          framed
          inner={
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={alt} loading="lazy" className="block h-auto w-full" />
          }
        />
      );
    }
    case "pageVideo": {
      const embed = node.attrs?.kind === "embed" ? videoEmbedUrl(node.attrs?.src) : null;
      const file = node.attrs?.kind === "file" ? safeUrl(node.attrs?.src) : null;
      if (!embed && !file) return null;
      return (
        <Media
          key={key}
          k={key}
          node={node}
          framed={false}
          inner={
            <div className="relative aspect-video w-full overflow-hidden rounded-sm bg-ink-700">
              {embed ? (
                <iframe
                  src={embed}
                  title="Video"
                  className="h-full w-full"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video src={file!} controls playsInline className="h-full w-full object-cover" />
              )}
            </div>
          }
        />
      );
    }
    default:
      return null;
  }
}

export default function PageRenderer({ doc }: { doc: PageDoc | undefined }) {
  if (!doc) return null;
  return <div className="page">{children(doc)}</div>;
}
