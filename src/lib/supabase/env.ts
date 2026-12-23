// Endereço e chaves do Supabase. A integração Supabase da Vercel cria estas
// variáveis no projeto; localmente, copie-as para o .env (veja .env.example).

export function supabaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL is not set");
  return url;
}

/**
 * Chave pública. A integração atual da Vercel cria a "publishable key"
 * (NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY); projetos mais antigos usam a "anon key".
 * As duas servem.
 */
export function supabaseAnonKey(): string {
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY;
  if (!key) throw new Error("Supabase public key is not set (NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY)");
  return key;
}

/** Chave secreta (só servidor): "secret key" nova ou "service_role" antiga. */
export function supabaseSecretKey(): string {
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Supabase secret key is not set (SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY)");
  return key;
}

/** Nome do bucket do Supabase Storage onde ficam imagens e vídeos. */
export const MEDIA_BUCKET = "media";
