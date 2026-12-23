"use client";

import { supabaseBrowser } from "@/lib/supabase/browser";
import { MEDIA_BUCKET } from "@/lib/supabase/env";

/**
 * Envia uma imagem, GIF ou vídeo para o Supabase Storage e devolve o endereço
 * público. Passos: URL assinada (só logado) → envio direto → registro na biblioteca.
 */
export async function uploadMedia(file: File): Promise<{ url: string; type: "image" | "video" }> {
  const prep = await fetch("/api/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contentType: file.type, size: file.size })
  });
  const ticket = await prep.json();
  if (!prep.ok) throw new Error(ticket.error || "Upload failed");

  const { error } = await supabaseBrowser()
    .storage.from(MEDIA_BUCKET)
    .uploadToSignedUrl(ticket.path, ticket.token, file, { contentType: file.type });
  if (error) throw new Error(error.message || "Upload failed");

  const res = await fetch("/api/upload", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path: ticket.path, filename: file.name })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Upload failed");
  return { url: data.url, type: data.type };
}
