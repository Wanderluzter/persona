import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseAnonKey, supabaseSecretKey, supabaseUrl } from "./env";
import { hardened } from "./cookies";

/**
 * Cliente do Supabase para páginas e rotas do servidor. Lê e grava a sessão
 * nos cookies da requisição (cookies httpOnly, nada fica no localStorage).
 */
export function supabaseServer() {
  const cookieStore = cookies();
  return createServerClient(supabaseUrl(), supabaseAnonKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(list: { name: string; value: string; options: CookieOptions }[]) {
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, hardened(options)));
        } catch {
          // Chamado de um Server Component, onde cookies não podem ser gravados.
          // O middleware já renova a sessão, então dá para ignorar.
        }
      }
    }
  });
}

/**
 * Cliente com a chave de serviço (service role). Só roda no servidor e só é
 * usado depois de conferir que quem pede é o dono do site. Nunca vai ao navegador.
 */
export function supabaseAdmin() {
  return createClient(supabaseUrl(), supabaseSecretKey(), {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}
