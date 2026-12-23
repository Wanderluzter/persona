import Image from "next/image";
import type { Block } from "@/types/blocks";
import PageRenderer from "@/components/page/PageRenderer";

function getYoutubeEmbed(url: string) {
  const match = url.match(/(?:youtu\.be\/|v=|embed\/)([a-zA-Z0-9_-]{11})/);
  if (match) return `https://www.youtube.com/embed/${match[1]}`;
  if (url.includes("vimeo.com")) {
    const id = url.split("/").pop();
    return `https://player.vimeo.com/video/${id}`;
  }
  return url;
}

const widthClass: Record<string, string> = {
  narrow: "max-w-xl",
  wide: "max-w-3xl",
  full: "max-w-none"
};

export default function BlockRenderer({ blocks }: { blocks: Block[] }) {
  return (
    <div className="post-prose space-y-8">
      {blocks.map((block) => (
        <BlockItem key={block.id} block={block} />
      ))}
    </div>
  );
}

function BlockItem({ block }: { block: Block }) {
  switch (block.type) {
    case "heading": {
      const Tag = (`h${block.data.level}` as unknown) as "h2" | "h3" | "h4";
      const sizes = { 2: "text-3xl sm:text-4xl", 3: "text-2xl sm:text-3xl", 4: "text-xl sm:text-2xl" };
      return (
        <Tag
          className={`text-balance font-display font-medium text-paper ${sizes[block.data.level]} ${
            block.data.align === "center" ? "text-center" : ""
          }`}
        >
          {block.data.text}
        </Tag>
      );
    }
    case "paragraph": {
      const sizes = { sm: "text-sm", base: "text-base", lg: "text-lg" };
      return (
        <p
          className={`text-paper/90 ${sizes[block.data.size ?? "base"]} ${
            block.data.align === "center" ? "text-center" : ""
          }`}
        >
          {block.data.text}
        </p>
      );
    }
    case "image": {
      if (!block.data.url) return null;
      return (
        <figure className={`mx-auto ${widthClass[block.data.width ?? "wide"]}`}>
          <div className={block.data.rounded ? "" : "photo"}>
            <div className="relative aspect-video w-full overflow-hidden">
              <Image
                src={block.data.url}
                alt={block.data.caption ?? ""}
                fill
                className={`object-cover ${block.data.rounded ? "rounded-md" : ""}`}
                sizes="100vw"
              />
            </div>
          </div>
          {block.data.caption && (
            <figcaption className="mt-2 text-center font-mono text-xs text-paper-dim">
              {block.data.caption}
            </figcaption>
          )}
        </figure>
      );
    }
    case "gallery": {
      const cols = { 2: "grid-cols-2", 3: "grid-cols-2 sm:grid-cols-3", 4: "grid-cols-2 sm:grid-cols-4" };
      return (
        <div className={`grid gap-3 ${cols[block.data.columns]}`}>
          {block.data.images.map((img, i) => (
            <div key={i} className="photo">
              <div className="relative aspect-square overflow-hidden">
                <Image src={img.url} alt={img.caption ?? ""} fill className="object-cover" sizes="33vw" />
              </div>
            </div>
          ))}
        </div>
      );
    }
    case "video": {
      if (!block.data.url) return null;
      return (
        <figure className={`mx-auto ${widthClass[block.data.width ?? "wide"]}`}>
          <div className="relative aspect-video w-full overflow-hidden rounded-sm bg-ink-900">
            {block.data.source === "upload" ? (
              <video src={block.data.url} controls className="h-full w-full object-cover" />
            ) : (
              <iframe
                src={getYoutubeEmbed(block.data.url)}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )}
          </div>
          {block.data.caption && (
            <figcaption className="mt-2 text-center font-mono text-xs text-paper-dim">
              {block.data.caption}
            </figcaption>
          )}
        </figure>
      );
    }
    case "quote":
      return (
        <blockquote className="border-l-2 border-gold py-1 pl-6">
          <p className="text-balance font-display text-2xl italic text-paper">“{block.data.text}”</p>
          {block.data.attribution && (
            <cite className="mt-3 block font-mono text-xs not-italic text-paper-dim">
              — {block.data.attribution}
            </cite>
          )}
        </blockquote>
      );
    case "code":
      return (
        <div className="overflow-hidden rounded-sm border border-ink-600 bg-ink-900">
          {block.data.language && (
            <div className="border-b border-ink-600 px-4 py-1.5 font-mono text-[11px] uppercase tracking-wider text-paper-dim">
              {block.data.language}
            </div>
          )}
          <pre className="overflow-x-auto p-4 font-mono text-sm text-paper">
            <code>{block.data.code}</code>
          </pre>
        </div>
      );
    case "divider":
      if (block.data.style === "space") return <div className="h-4" />;
      if (block.data.style === "dots")
        return (
          <div className="flex justify-center gap-2 py-2 font-mono text-gold" aria-hidden>
            <span>·</span>
            <span>·</span>
            <span>·</span>
          </div>
        );
      return <hr className="border-ink-600" />;
    case "columns":
      return (
        <div className="grid gap-6 sm:grid-cols-2">
          <p className="text-paper-dim">{block.data.left}</p>
          <p className="text-paper-dim">{block.data.right}</p>
        </div>
      );
    case "button":
      return (
        <div>
          <a
            href={block.data.url}
            className={
              block.data.style === "outline"
                ? "inline-block rounded-sm border border-gold px-5 py-2.5 text-sm font-medium text-gold transition hover:bg-gold hover:text-ink-900"
                : "inline-block rounded-sm bg-gold px-5 py-2.5 text-sm font-medium text-ink-900 transition hover:bg-gold-light"
            }
          >
            {block.data.label}
          </a>
        </div>
      );
    case "page":
      return <PageRenderer doc={block.data.doc} />;
    case "embed":
      return <div dangerouslySetInnerHTML={{ __html: block.data.html }} />;
    default:
      return null;
  }
}
