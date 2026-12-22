"use client";

import { useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { MEDIA_BUCKET } from "@/lib/supabase/env";

interface Props {
  accept?: string;
  onUploaded: (url: string, type: "image" | "video") => void;
  label?: string;
}

export default function MediaUploader({ accept = "image/*,video/*", onUploaded, label }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(file: File) {
    setUploading(true);
    setError("");
    try {
      // 1. pede uma URL assinada (só funciona logado)
      const prep = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType: file.type, size: file.size })
      });
      const ticket = await prep.json();
      if (!prep.ok) throw new Error(ticket.error || "Upload failed");

      // 2. envia o arquivo direto ao Supabase Storage
      const { error: upErr } = await supabaseBrowser()
        .storage.from(MEDIA_BUCKET)
        .uploadToSignedUrl(ticket.path, ticket.token, file, { contentType: file.type });
      if (upErr) throw new Error(upErr.message || "Upload failed");

      // 3. registra na biblioteca de mídia
      const res = await fetch("/api/upload", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: ticket.path, filename: file.name })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      onUploaded(data.url, data.type);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="rounded-sm border border-ink-600 px-3 py-1.5 text-xs text-paper-dim transition hover:border-gold hover:text-gold disabled:opacity-60"
      >
        {uploading ? "Uploading…" : label ?? "Upload file"}
      </button>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
