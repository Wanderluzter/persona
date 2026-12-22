import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

// POST /api/auth/logout — encerra a sessão neste aparelho.
export async function POST() {
  await supabaseServer().auth.signOut();
  return NextResponse.json({ ok: true });
}
