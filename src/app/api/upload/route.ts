import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { requireOwner } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { supabaseAdmin } from "@/lib/supabase/server";
import { MEDIA_BUCKET } from "@/lib/supabase/env";

// Envio de imagens e vídeos para o Supabase Storage (bucket "media").
// O arquivo não passa pela Vercel (que limita o corpo da requisição a 4,5 MB):
//   1. POST  /api/upload  → confere o login e devolve uma URL assinada de envio
//   2. o navegador envia o arquivo direto ao Supabase com essa URL
//   3. PUT   /api/upload  → registra o arquivo na biblioteca de mídia
// O bucket também recusa sozinho arquivos acima de 50 MB ou de outro tipo
// (configurado por `npm run setup`).

const MAX_BYTES = 50 * 1024 * 1024; // 50MB
const ALLOWED: Record<string, { type: "image" | "video"; ext: string }> = {
  "image/jpeg": { type: "image", ext: ".jpg" },
  "image/png": { type: "image", ext: ".png" },
  "image/webp": { type: "image", ext: ".webp" },
  "image/gif": { type: "image", ext: ".gif" },
  "video/mp4": { type: "video", ext: ".mp4" },
  "video/webm": { type: "video", ext: ".webm" },
  "video/quicktime": { type: "video", ext: ".mov" }
};
const PATH_RE = /^\d{4}\/\d{2}\/[a-z0-9-]+\.(jpg|png|webp|gif|mp4|webm|mov)$/;

export async function POST(req: NextRequest) {
  if (!(await requireOwner())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { contentType, size } = (await req.json().catch(() => ({}))) as {
    contentType?: string;
    size?: number;
  };
  const kind = contentType ? ALLOWED[contentType] : undefined;
  if (!kind) return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
  if (typeof size !== "number" || size <= 0 || size > MAX_BYTES) {
    return NextResponse.json({ error: "File too large (50MB max)" }, { status: 400 });
  }

  const now = new Date();
  const path = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${Date.now()}-${randomBytes(4).toString("hex")}${kind.ext}`;

  const storage = supabaseAdmin().storage.from(MEDIA_BUCKET);
  const { data, error } = await storage.createSignedUploadUrl(path);
  if (error || !data) {
    return NextResponse.json({ error: "Could not prepare the upload" }, { status: 500 });
  }

  return NextResponse.json({ path: data.path, token: data.token, type: kind.type });
}

export async function PUT(req: NextRequest) {
  if (!(await requireOwner())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { path, filename } = (await req.json().catch(() => ({}))) as {
    path?: string;
    filename?: string;
  };
  if (!path || !PATH_RE.test(path)) {
    return NextResponse.json({ error: "Invalid file" }, { status: 400 });
  }
  const ext = path.slice(path.lastIndexOf("."));
  const type = [".mp4", ".webm", ".mov"].includes(ext) ? "video" : "image";

  const storage = supabaseAdmin().storage.from(MEDIA_BUCKET);
  const url = storage.getPublicUrl(path).data.publicUrl;

  const media = await prisma.media.create({
    data: { url, path, type, filename: (filename || path).slice(0, 200) }
  });

  return NextResponse.json({ url, type: media.type, id: media.id });
}

export async function GET() {
  if (!(await requireOwner())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const media = await prisma.media.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return NextResponse.json({ media });
}
