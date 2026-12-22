// Endereço e chaves do Supabase. A integração Supabase da Vercel cria estas
// variáveis no projeto; localmente, copie-as para o .env (veja .env.example).

export function supabaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL is not set");
  return url;
}

export function supabaseAnonKey(): string {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!key) throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY is not set");
  return key;
}

/** Nome do bucket do Supabase Storage onde ficam imagens e vídeos. */
export const MEDIA_BUCKET = "media";
