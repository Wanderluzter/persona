"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Cliente do Supabase no navegador. Usado só para enviar arquivos com uma URL
 * assinada que o servidor gerou; não guarda nem lê sessão.
 */
export function supabaseBrowser() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!,
    { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
  );
}
