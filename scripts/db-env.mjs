// Descobre as conexões do banco a partir das variáveis que existirem.
//
// A integração Supabase da Vercel costuma criar POSTGRES_PRISMA_URL e
// POSTGRES_URL_NON_POOLING, mas nem sempre cria as duas (e o POSTGRES_PRISMA_URL
// pode vir sem pgbouncer=true). Aqui:
//   pooled (app):        POSTGRES_PRISMA_URL → POSTGRES_URL → DATABASE_URL
//   direct (migrações):  POSTGRES_URL_NON_POOLING → DIRECT_URL → a pooled com a
//                        porta 6543 trocada por 5432 (modo sessão do pooler do Supabase)
// e o pooled ganha pgbouncer=true quando usa a porta 6543.
//
// Uso no build:  node scripts/db-env.mjs prisma migrate deploy
// (roda o comando com POSTGRES_PRISMA_URL e POSTGRES_URL_NON_POOLING preenchidos)

import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

function first(env, names) {
  for (const name of names) {
    const value = env[name]?.trim();
    if (value) return { name, value };
  }
  return null;
}

function setParam(url, key, value) {
  try {
    const u = new URL(url);
    if (!u.searchParams.has(key)) u.searchParams.set(key, value);
    return u.toString();
  } catch {
    return url;
  }
}

function usesPort(url, port) {
  try {
    return new URL(url).port === String(port);
  } catch {
    return false;
  }
}

/** Devolve { pooled, direct, sources } ou lança um erro que diz o que falta. */
export function resolveDbEnv(env = process.env) {
  const pooledVar = first(env, ["POSTGRES_PRISMA_URL", "POSTGRES_URL", "DATABASE_URL"]);
  const directVar = first(env, ["POSTGRES_URL_NON_POOLING", "DIRECT_URL"]);

  if (!pooledVar && !directVar) {
    throw new Error(
      [
        "Nenhuma conexão de banco encontrada.",
        "Na Vercel: Storage → conecte o banco Supabase a este projeto (marque Production, Preview e Development,",
        "sem prefixo personalizado) e faça um Redeploy. Isso cria POSTGRES_PRISMA_URL e POSTGRES_URL_NON_POOLING.",
        "Ou defina à mão POSTGRES_URL (pooler, porta 6543) em Settings → Environment Variables."
      ].join("\n")
    );
  }

  let pooled = pooledVar?.value ?? directVar.value;
  if (usesPort(pooled, 6543)) pooled = setParam(pooled, "pgbouncer", "true");

  let direct = directVar?.value;
  let directSource = directVar?.name;
  if (!direct) {
    try {
      const u = new URL(pooledVar.value);
      if (u.port === "6543") {
        u.port = "5432";
        u.searchParams.delete("pgbouncer");
        u.searchParams.delete("connection_limit");
      }
      direct = u.toString();
      directSource = `${pooledVar.name} (porta 5432)`;
    } catch {
      direct = pooledVar.value;
      directSource = pooledVar.name;
    }
  }

  return { pooled, direct, sources: { pooled: pooledVar?.name ?? directVar.name, direct: directSource } };
}

// Execução direta: node scripts/db-env.mjs <comando...>
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [cmd, ...args] = process.argv.slice(2);
  let db;
  try {
    db = resolveDbEnv();
  } catch (e) {
    console.error(`\n✖ ${e.message}\n`);
    process.exit(1);
  }
  console.log(`Banco: app usa ${db.sources.pooled}; migrações usam ${db.sources.direct}.`);
  if (!cmd) process.exit(0);
  const result = spawnSync(cmd === "prisma" ? "npx" : cmd, cmd === "prisma" ? ["prisma", ...args] : args, {
    stdio: "inherit",
    env: { ...process.env, POSTGRES_PRISMA_URL: db.pooled, POSTGRES_URL_NON_POOLING: db.direct }
  });
  process.exit(result.status ?? 1);
}
