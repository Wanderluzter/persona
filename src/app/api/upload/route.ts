import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

// NOTE for production: this saves files to the local filesystem, which is
// fine for a single-server / VPS deploy but does NOT persist on serverless
// hosts like Vercel (the filesystem is ephemeral there). If you deploy to
// Vercel, swap this handler to upload to S3 / Cloudinary / Vercel Blob
// instead — everything else (Media table, MediaUploader component) stays
// the same, only the storage call changes.

const MAX_BYTES = 50 * 1024 * 1024; // 50MB
const ALLOWED = {
  image: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  video: ["video/mp4", "video/webm", "video/quicktime"]
};

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File too large (50MB max)" }, { status: 400 });
  }

  const isImage = ALLOWED.image.includes(file.type);
  const isVideo = ALLOWED.video.includes(file.type);
  if (!isImage && !isVideo) {
    return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = path.extname(file.name) || (isImage ? ".jpg" : ".mp4");
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), bytes);

  const url = `/uploads/${filename}`;

  const media = await prisma.media.create({
    data: { url, type: isImage ? "image" : "video", filename: file.name }
  });

  return NextResponse.json({ url, type: media.type, id: media.id });
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const media = await prisma.media.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return NextResponse.json({ media });
}
