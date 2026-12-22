import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

/**
 * Só uma pessoa escreve no Persona: a dona do e-mail em OWNER_EMAIL.
 * Qualquer outra conta que exista no Supabase Auth não consegue nada aqui.
 */
export function ownerEmail(): string | null {
  const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
  return email || null;
}

export function isOwner(user: Pick<User, "email"> | null | undefined): boolean {
  const owner = ownerEmail();
  return !!owner && !!user?.email && user.email.toLowerCase() === owner;
}

/** A senha atual é temporária (criada por `npm run setup`) e precisa ser trocada. */
export function mustChangePassword(user: Pick<User, "app_metadata">): boolean {
  return user.app_metadata?.must_change_password === true;
}

/** Usuário logado, se for o dono. Confere a sessão no Supabase Auth a cada chamada. */
export async function getOwner(): Promise<User | null> {
  const supabase = supabaseServer();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  return isOwner(user) ? user : null;
}

/**
 * Para rotas que escrevem: exige o dono e uma senha já trocada.
 * Devolve o usuário ou null (a rota responde 401).
 */
export async function requireOwner(): Promise<User | null> {
  const user = await getOwner();
  if (!user || mustChangePassword(user)) return null;
  return user;
}

/**
 * Para páginas do estúdio. O middleware já faz isso; repetir aqui garante que
 * nenhuma página do estúdio abre sem login mesmo se o middleware falhar.
 */
export async function requireOwnerPage(opts: { allowTemporary?: boolean } = {}): Promise<User> {
  const user = await getOwner();
  if (!user) redirect("/admin/login");
  if (!opts.allowTemporary && mustChangePassword(user)) redirect("/admin/conta");
  return user;
}
