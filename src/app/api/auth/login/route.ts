import { NextRequest, NextResponse } from "next/server";
import { isOwner, mustChangePassword, ownerEmail } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import { attemptKeys, clientIp, isLocked, recordFailure, recordSuccess } from "@/lib/rateLimit";

const WRONG = "Incorrect email or password.";
const LOCKED = "Too many attempts. Wait 15 minutes and try again.";

// POST /api/auth/login — entra com e-mail e senha (Supabase Auth).
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { email?: unknown; password?: unknown };
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password || password.length > 200) {
    return NextResponse.json({ error: WRONG }, { status: 400 });
  }

  const keys = attemptKeys(clientIp(req.headers), email);
  if (await isLocked(keys)) {
    return NextResponse.json({ error: LOCKED }, { status: 429 });
  }

  // Só o e-mail do dono pode entrar. Outro e-mail recebe a mesma resposta de
  // senha errada, para não revelar qual é o e-mail certo.
  if (!ownerEmail() || email !== ownerEmail()) {
    await recordFailure(keys);
    return NextResponse.json({ error: WRONG }, { status: 401 });
  }

  const supabase = supabaseServer();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data.user || !isOwner(data.user)) {
    await supabase.auth.signOut().catch(() => {});
    if (error?.status === 429) {
      return NextResponse.json({ error: LOCKED }, { status: 429 });
    }
    await recordFailure(keys);
    return NextResponse.json({ error: WRONG }, { status: 401 });
  }

  await recordSuccess(keys);
  return NextResponse.json({ ok: true, mustChangePassword: mustChangePassword(data.user) });
}
