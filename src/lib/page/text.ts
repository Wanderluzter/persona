import type { PageNode } from "@/types/blocks";

/** Texto puro da página livre, para tempo de leitura e buscas. */
export function pageText(node: PageNode | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.text ?? "";
  return (node.content ?? []).map(pageText).join(" ");
}
