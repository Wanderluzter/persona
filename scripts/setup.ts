/**
 * npm run setup            → prepara o Supabase e cria a sua conta com uma senha temporária
 * npm run setup -- --reset → gera uma nova senha temporária (se você esquecer a sua)
 *
 * Precisa no .env (ou no ambiente):
 *   NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY (ou SUPABASE_SERVICE_ROLE_KEY), OWNER_EMAIL
 *
 * O que faz:
 *   1. cria o bucket "media" (público para leitura, até 50 MB, só imagem e vídeo)
 *   2. cria a conta do OWNER_EMAIL no Supabase Auth, já confirmada, com uma
 *      senha temporária aleatória que aparece UMA vez no terminal
 *   3. marca a conta para trocar a senha no primeiro login
 *
 * A senha não é gravada em lugar nenhum além do Supabase Auth (com hash).
 */
import { randomBytes } from "crypto";
import { createClient } from "@supabase/supabase-js";
import { loadDotEnv } from "./loadEnv";

function tempPassword() {
  // 18 bytes aleatórios → 24 caracteres
  return randomBytes(18).toString("base64url");
}

async function main() {
  loadDotEnv();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const reset = process.argv.includes("--reset");

  if (!url || !key || !email) {
    throw new Error("Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) and OWNER_EMAIL first.");
  }

  const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  console.log(`Projeto Supabase: ${new URL(url).host} (confira se é o mesmo conectado ao Persona na Vercel)`);
  console.log(`Conta do estúdio: ${email}\n`);

  // 1. bucket de mídia
  const bucketOptions = {
    public: true,
    fileSizeLimit: "50MB",
    allowedMimeTypes: [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "video/mp4",
      "video/webm",
      "video/quicktime"
    ]
  };
  const { data: bucket } = await admin.storage.getBucket("media");
  if (bucket) {
    const { error } = await admin.storage.updateBucket("media", bucketOptions);
    if (error) throw error;
    console.log("✓ Bucket \"media\" já existia; regras de tamanho e tipo conferidas.");
  } else {
    const { error } = await admin.storage.createBucket("media", bucketOptions);
    if (error) throw error;
    console.log("✓ Bucket \"media\" criado.");
  }

  // 2. conta do dono
  let existing = null as null | { id: string; email_confirmed_at?: string | null };
  for (let page = 1; page < 50 && !existing; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 100 });
    if (error) throw error;
    existing = data.users.find((u) => u.email?.toLowerCase() === email) ?? null;
    if (data.users.length < 100) break;
  }

  if (existing && !existing.email_confirmed_at) {
    const { error } = await admin.auth.admin.updateUserById(existing.id, { email_confirm: true });
    if (error) throw error;
    console.log(`✓ A conta ${email} não estava confirmada; agora está.`);
  }

  if (existing && !reset) {
    console.log(`✓ A conta ${email} já existe. Para gerar uma nova senha temporária: npm run setup -- --reset`);
    return;
  }

  const password = tempPassword();
  if (existing) {
    const { error } = await admin.auth.admin.updateUserById(existing.id, {
      password,
      app_metadata: { must_change_password: true }
    });
    if (error) throw error;
    console.log(`✓ Nova senha temporária para ${email}.`);
  } else {
    const { error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { must_change_password: true }
    });
    if (error) throw error;
    console.log(`✓ Conta ${email} criada.`);
  }

  console.log("\n  Senha temporária (aparece só agora):\n");
  console.log(`    ${password}\n`);
  console.log("  Entre em /admin/login com ela. O Persona pede uma senha nova antes de qualquer coisa.\n");
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
