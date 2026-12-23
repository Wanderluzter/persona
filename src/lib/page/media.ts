// Regras de mídia da página livre, usadas pelo editor e pela página publicada.

/** Endereço http(s) válido, ou null. */
export function safeUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  try {
    const u = new URL(raw.trim());
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

/** Link de texto: http(s) ou mailto. */
export function safeLink(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const v = raw.trim();
  if (/^mailto:[^\s]+$/i.test(v)) return v;
  return safeUrl(v);
}

/**
 * Converte um link do YouTube ou do Vimeo no endereço do player embutido.
 * Qualquer outro site devolve null (não vira iframe).
 */
export function videoEmbedUrl(raw: unknown): string | null {
  const url = safeUrl(raw);
  if (!url) return null;
  const u = new URL(url);
  const host = u.hostname.replace(/^www\.|^m\./, "");

  let id: string | null = null;
  if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (u.pathname === "/watch") id = u.searchParams.get("v");
    else {
      const m = u.pathname.match(/^\/(embed|shorts|live)\/([^/?#]+)/);
      if (m) id = m[2];
    }
  }
  if (id && /^[A-Za-z0-9_-]{6,20}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`;

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const m = u.pathname.match(/(\d{6,12})/);
    if (m) return `https://player.vimeo.com/video/${m[1]}`;
  }
  return null;
}

export type MediaAlign = "left" | "center" | "right" | "full";

export function mediaAlign(raw: unknown): MediaAlign {
  return raw === "left" || raw === "right" || raw === "full" ? raw : "center";
}

/** Largura em % da coluna de texto, entre 20 e 100. */
export function mediaWidth(raw: unknown, fallback = 50): number {
  const n = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(100, Math.max(20, Math.round(n)));
}

/** Cor de texto permitida (tintas do tema, hex ou rgb), ou null. */
export function safeColor(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const v = raw.trim();
  if (/^var\(--ink-(blue|red|pencil)\)$/.test(v)) return v;
  return /^#[0-9a-f]{3,8}$/i.test(v) || /^rgba?\([\d\s.,%]+\)$/i.test(v) ? v : null;
}
