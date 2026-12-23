"use client";

import { useRef, useState } from "react";
import { uploadMedia } from "@/lib/upload";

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
      const data = await uploadMedia(file);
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
