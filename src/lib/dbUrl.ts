// Mesma regra de scripts/db-env.mjs, para o app em produção: acha a conexão
// pelo pooler entre as variáveis que existirem e garante pgbouncer=true na
// porta 6543 (sem isso o Prisma falha com "prepared statement already exists").

export function pooledDatabaseUrl(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const raw = [env.POSTGRES_PRISMA_URL, env.POSTGRES_URL, env.DATABASE_URL, env.POSTGRES_URL_NON_POOLING]
    .map((v) => v?.trim())
    .find(Boolean);
  if (!raw) return undefined;
  try {
    const u = new URL(raw);
    if (u.port === "6543" && !u.searchParams.has("pgbouncer")) u.searchParams.set("pgbouncer", "true");
    return u.toString();
  } catch {
    return raw;
  }
}
