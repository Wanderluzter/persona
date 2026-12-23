"use client";

import { useState } from "react";
import type { Block, BlockType } from "@/types/blocks";
import { emptyBlock } from "@/types/blocks";
import MediaUploader from "@/components/MediaUploader";
import dynamic from "next/dynamic";

const PageEditor = dynamic(() => import("@/components/page/PageEditor"), { ssr: false });

const BLOCK_LABELS: Record<BlockType, string> = {
  heading: "Heading",
  paragraph: "Paragraph",
  image: "Image",
  gallery: "Gallery",
  video: "Video",
  quote: "Quote",
  code: "Code",
  divider: "Divider",
  columns: "Two columns",
  button: "Button",
  embed: "Custom HTML",
  page: "Free page"
};

interface Props {
  blocks: Block[];
  onChange: (blocks: Block[]) => void;
}

export default function BlockEditor({ blocks, onChange }: Props) {
  const [pickerOpen, setPickerOpen] = useState(false);

  function addBlock(type: BlockType, atIndex?: number) {
    const block = emptyBlock(type);
    const next = [...blocks];
    const insertAt = atIndex ?? next.length;
    next.splice(insertAt, 0, block);
    onChange(next);
    setPickerOpen(false);
  }

  function updateBlock(id: string, data: Partial<Block["data"]>) {
    onChange(blocks.map((b) => (b.id === id ? ({ ...b, data: { ...b.data, ...data } } as Block) : b)));
  }

  function removeBlock(id: string) {
    onChange(blocks.filter((b) => b.id !== id));
  }

  function moveBlock(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <div className="space-y-4">
      {blocks.length === 0 && (
        <p className="rounded-sm border border-dashed border-ink-600 py-10 text-center text-sm text-paper-dim">
          No blocks yet — add one below to start building the layout.
        </p>
      )}

      {blocks.map((block, index) => (
        <div key={block.id} className="rounded-sm border border-ink-600 bg-ink-800">
          <div className="flex items-center justify-between border-b border-ink-600 px-3 py-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-gold">
              {BLOCK_LABELS[block.type]}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => moveBlock(index, -1)}
                disabled={index === 0}
                className="px-1.5 py-0.5 text-xs text-paper-dim hover:text-paper disabled:opacity-30"
                aria-label="Move up"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => moveBlock(index, 1)}
                disabled={index === blocks.length - 1}
                className="px-1.5 py-0.5 text-xs text-paper-dim hover:text-paper disabled:opacity-30"
                aria-label="Move down"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => removeBlock(block.id)}
                className="ml-2 px-1.5 py-0.5 text-xs text-paper-dim hover:text-red-400"
              >
                Remove
              </button>
            </div>
          </div>
          <div className="p-3">
            <BlockFields block={block} onUpdate={(data) => updateBlock(block.id, data)} />
          </div>
        </div>
      ))}

      <div className="relative">
        <button
          type="button"
          onClick={() => setPickerOpen((v) => !v)}
          className="w-full rounded-sm border border-dashed border-ink-600 py-3 text-sm text-paper-dim transition hover:border-gold hover:text-gold"
        >
          + Add block
        </button>
        {pickerOpen && (
          <div className="absolute z-10 mt-2 grid w-full grid-cols-2 gap-1 rounded-sm border border-ink-600 bg-ink-800 p-2 shadow-xl sm:grid-cols-3">
            {(Object.keys(BLOCK_LABELS) as BlockType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => addBlock(type)}
                className="rounded-sm px-3 py-2 text-left text-sm text-paper-dim hover:bg-ink-700 hover:text-gold"
              >
                {BLOCK_LABELS[type]}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function inputCls() {
  return "w-full rounded-sm border border-ink-600 bg-ink-900 px-2.5 py-1.5 text-sm text-paper focus:border-gold";
}

function BlockFields({
  block,
  onUpdate
}: {
  block: Block;
  onUpdate: (data: Record<string, unknown>) => void;
}) {
  switch (block.type) {
    case "heading":
      return (
        <div className="space-y-2">
          <input
            className={inputCls()}
            value={block.data.text}
            onChange={(e) => onUpdate({ text: e.target.value })}
            placeholder="Heading text"
          />
          <div className="flex gap-2">
            <select
              className={inputCls()}
              value={block.data.level}
              onChange={(e) => onUpdate({ level: Number(e.target.value) })}
            >
              <option value={2}>H2 — Large</option>
              <option value={3}>H3 — Medium</option>
              <option value={4}>H4 — Small</option>
            </select>
            <select
              className={inputCls()}
              value={block.data.align ?? "left"}
              onChange={(e) => onUpdate({ align: e.target.value })}
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
            </select>
          </div>
        </div>
      );

    case "paragraph":
      return (
        <div className="space-y-2">
          <textarea
            className={`${inputCls()} ruled leading-8`}
            style={{ backgroundAttachment: "local" }}
            rows={6}
            value={block.data.text}
            onChange={(e) => onUpdate({ text: e.target.value })}
            placeholder="Paragraph text"
          />
          <div className="flex gap-2">
            <select
              className={inputCls()}
              value={block.data.size ?? "base"}
              onChange={(e) => onUpdate({ size: e.target.value })}
            >
              <option value="sm">Small</option>
              <option value="base">Normal</option>
              <option value="lg">Large</option>
            </select>
            <select
              className={inputCls()}
              value={block.data.align ?? "left"}
              onChange={(e) => onUpdate({ align: e.target.value })}
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
            </select>
          </div>
        </div>
      );

    case "image":
      return (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <input
              className={inputCls()}
              value={block.data.url}
              onChange={(e) => onUpdate({ url: e.target.value })}
              placeholder="Image URL, or upload →"
            />
            <MediaUploader accept="image/*" label="Upload" onUploaded={(url) => onUpdate({ url })} />
          </div>
          {block.data.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={block.data.url} alt="" className="max-h-40 rounded-sm" />
          )}
          <input
            className={inputCls()}
            value={block.data.caption ?? ""}
            onChange={(e) => onUpdate({ caption: e.target.value })}
            placeholder="Caption (optional)"
          />
          <div className="flex gap-2">
            <select
              className={inputCls()}
              value={block.data.width ?? "wide"}
              onChange={(e) => onUpdate({ width: e.target.value })}
            >
              <option value="narrow">Narrow</option>
              <option value="wide">Wide</option>
              <option value="full">Full bleed</option>
            </select>
            <label className="flex items-center gap-2 text-xs text-paper-dim">
              <input
                type="checkbox"
                checked={!!block.data.rounded}
                onChange={(e) => onUpdate({ rounded: e.target.checked })}
              />
              Rounded corners
            </label>
          </div>
        </div>
      );

    case "gallery":
      return (
        <div className="space-y-2">
          <MediaUploader
            accept="image/*"
            label="Add image to gallery"
            onUploaded={(url) =>
              onUpdate({ images: [...block.data.images, { url, caption: "" }] })
            }
          />
          <div className="grid grid-cols-4 gap-2">
            {block.data.images.map((img, i) => (
              <div key={i} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt="" className="aspect-square w-full rounded-sm object-cover" />
                <button
                  type="button"
                  onClick={() =>
                    onUpdate({ images: block.data.images.filter((_, idx) => idx !== i) })
                  }
                  className="absolute right-1 top-1 rounded-full bg-ink-900/80 px-1.5 text-xs text-red-400"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <select
            className={inputCls()}
            value={block.data.columns}
            onChange={(e) => onUpdate({ columns: Number(e.target.value) })}
          >
            <option value={2}>2 columns</option>
            <option value={3}>3 columns</option>
            <option value={4}>4 columns</option>
          </select>
        </div>
      );

    case "video":
      return (
        <div className="space-y-2">
          <div className="flex gap-2">
            <select
              className={inputCls()}
              value={block.data.source}
              onChange={(e) => onUpdate({ source: e.target.value })}
            >
              <option value="embed">YouTube / Vimeo link</option>
              <option value="upload">Uploaded file</option>
            </select>
            {block.data.source === "upload" && (
              <MediaUploader
                accept="video/*"
                label="Upload video"
                onUploaded={(url) => onUpdate({ url })}
              />
            )}
          </div>
          <input
            className={inputCls()}
            value={block.data.url}
            onChange={(e) => onUpdate({ url: e.target.value })}
            placeholder={
              block.data.source === "embed" ? "https://youtube.com/watch?v=…" : "Uploaded file URL"
            }
          />
          <input
            className={inputCls()}
            value={block.data.caption ?? ""}
            onChange={(e) => onUpdate({ caption: e.target.value })}
            placeholder="Caption (optional)"
          />
          <select
            className={inputCls()}
            value={block.data.width ?? "wide"}
            onChange={(e) => onUpdate({ width: e.target.value })}
          >
            <option value="narrow">Narrow</option>
            <option value="wide">Wide</option>
            <option value="full">Full bleed</option>
          </select>
        </div>
      );

    case "quote":
      return (
        <div className="space-y-2">
          <textarea
            className={inputCls()}
            rows={2}
            value={block.data.text}
            onChange={(e) => onUpdate({ text: e.target.value })}
            placeholder="Quote text"
          />
          <input
            className={inputCls()}
            value={block.data.attribution ?? ""}
            onChange={(e) => onUpdate({ attribution: e.target.value })}
            placeholder="Attribution (optional)"
          />
        </div>
      );

    case "code":
      return (
        <div className="space-y-2">
          <input
            className={inputCls()}
            value={block.data.language ?? ""}
            onChange={(e) => onUpdate({ language: e.target.value })}
            placeholder="Language label (e.g. javascript)"
          />
          <textarea
            className={`${inputCls()} font-mono`}
            rows={6}
            value={block.data.code}
            onChange={(e) => onUpdate({ code: e.target.value })}
          />
        </div>
      );

    case "divider":
      return (
        <select
          className={inputCls()}
          value={block.data.style}
          onChange={(e) => onUpdate({ style: e.target.value })}
        >
          <option value="line">Line</option>
          <option value="dots">Dots</option>
          <option value="space">Space only</option>
        </select>
      );

    case "columns":
      return (
        <div className="grid grid-cols-2 gap-2">
          <textarea
            className={inputCls()}
            rows={4}
            value={block.data.left}
            onChange={(e) => onUpdate({ left: e.target.value })}
            placeholder="Left column"
          />
          <textarea
            className={inputCls()}
            rows={4}
            value={block.data.right}
            onChange={(e) => onUpdate({ right: e.target.value })}
            placeholder="Right column"
          />
        </div>
      );

    case "button":
      return (
        <div className="space-y-2">
          <input
            className={inputCls()}
            value={block.data.label}
            onChange={(e) => onUpdate({ label: e.target.value })}
            placeholder="Button label"
          />
          <input
            className={inputCls()}
            value={block.data.url}
            onChange={(e) => onUpdate({ url: e.target.value })}
            placeholder="Link URL"
          />
          <select
            className={inputCls()}
            value={block.data.style}
            onChange={(e) => onUpdate({ style: e.target.value })}
          >
            <option value="solid">Solid</option>
            <option value="outline">Outline</option>
          </select>
        </div>
      );

    case "page":
      return <PageEditor doc={block.data.doc} onChange={(doc) => onUpdate({ doc })} />;

    case "embed":
      return (
        <div className="space-y-1">
          <textarea
            className={`${inputCls()} font-mono`}
            rows={5}
            value={block.data.html}
            onChange={(e) => onUpdate({ html: e.target.value })}
            placeholder="<div>Raw HTML / inline CSS</div>"
          />
          <p className="text-[11px] text-paper-dim">
            Escape hatch for full visual control — renders exactly as written.
          </p>
        </div>
      );

    default:
      return null;
  }
}
