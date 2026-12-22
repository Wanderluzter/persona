import type { CookieOptions } from "@supabase/ssr";

/**
 * Cookies da sessão: httpOnly (scripts da página não leem), SameSite=Lax e,
 * em produção, só por HTTPS. O navegador nunca precisa ler a sessão: login,
 * troca de senha e envio de arquivos passam pelo servidor.
 */
export function hardened(options: CookieOptions): CookieOptions {
  return {
    ...options,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production"
  };
}
