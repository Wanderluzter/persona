import slugifyLib from "slugify";
import readingTimeLib from "reading-time";
import type { Block } from "@/types/blocks";
import { pageText } from "@/lib/page/text";

export function slugify(input: string) {
  return slugifyLib(input, { lower: true, strict: true, trim: true });
}

export function blocksToPlainText(blocks: Block[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case "heading":
        case "paragraph":
        case "quote":
          return b.data.text ?? "";
        case "code":
          return b.data.code ?? "";
        case "columns":
          return [b.data.left, b.data.right].join(" ");
        case "page":
          return pageText(b.data.doc);
        default:
          return "";
      }
    })
    .join(" ");
}

export function estimateReadingTime(blocks: Block[]): number {
  const text = blocksToPlainText(blocks);
  const stats = readingTimeLib(text);
  return Math.max(1, Math.ceil(stats.minutes));
}

export function formatDate(date: Date | string | null | undefined) {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export function formatDateShort(date: Date | string | null | undefined) {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export function parseTags(tags: string): string[] {
  return tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}
