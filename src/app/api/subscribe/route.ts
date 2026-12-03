import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const { email } = await req.json();
  if (!email || typeof email !== "string" || !email.includes("@")) {
    return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });
  }

  try {
    await prisma.subscriber.create({ data: { email: email.trim().toLowerCase() } });
  } catch {
    // unique constraint — already subscribed, treat as success
  }

  return NextResponse.json({ ok: true });
}
