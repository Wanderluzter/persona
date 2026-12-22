import { NextRequest, NextResponse } from "next/server";
import { getOwner } from "@/lib/auth";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase/server";
import { attemptKeys, clientIp, isLocked, recordFailure, recordSuccess } from "@/lib/rateLimit";

const MIN_PASSWORD_LENGTH = 12;

// POST /api/auth/password — troca a senha. Pede a senha atual de novo.
export async function POST(req: NextRequest) {
  const user = await getOwner();
  if (!user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as { current?: unknown; next?: unknown };
  const current = typeof body.current === "string" ? body.current : "";
  const next = typeof body.next === "string" ? body.next : "";

  if (next.length < MIN_PASSWORD_LENGTH || next.length > 200) {
    return NextResponse.json(
      { error: `The new password needs at least ${MIN_PASSWORD_LENGTH} characters.` },
      { status: 400 }
    );
  }
  if (next === current) {
    return NextResponse.json({ error: "The new password must be different from the current one." }, { status: 400 });
  }
  if (next.toLowerCase().includes(user.email.split("@")[0].toLowerCase())) {
    return NextResponse.json({ error: "Don't use your email in the password." }, { status: 400 });
  }

  const keys = attemptKeys(clientIp(req.headers), user.email);
  if (await isLocked(keys)) {
    return NextResponse.json({ error: "Too many attempts. Wait 15 minutes and try again." }, { status: 429 });
  }

  const supabase = supabaseServer();
  const check = await supabase.auth.signInWithPassword({ email: user.email, password: current });
  if (check.error) {
    await recordFailure(keys);
    return NextResponse.json({ error: "The current password is not right." }, { status: 401 });
  }
  await recordSuccess(keys);

  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) {
    return NextResponse.json({ error: error.message || "Could not change the password." }, { status: 400 });
  }

  // A marca de senha temporária fica em app_metadata, que só a chave de serviço altera.
  if (user.app_metadata?.must_change_password) {
    await supabaseAdmin().auth.admin.updateUserById(user.id, {
      app_metadata: { must_change_password: false }
    });
    await supabase.auth.refreshSession();
  }

  return NextResponse.json({ ok: true });
}
