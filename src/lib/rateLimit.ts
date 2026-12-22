import { createHash } from "crypto";
import { prisma } from "@/lib/prisma";

// Limite de tentativas de login, guardado no banco (funciona entre instâncias
// da Vercel). O Supabase Auth tem limites próprios por IP; este soma um limite
// por e-mail e por IP contado só nas tentativas erradas.

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS_PER_EMAIL = 5;
const MAX_FAILS_PER_IP = 10;

function hashKey(kind: string, value: string) {
  return createHash("sha256").update(`${kind}:${value.trim().toLowerCase()}`).digest("hex");
}

export function attemptKeys(ip: string, email: string) {
  return { ip: hashKey("ip", ip), email: hashKey("email", email) };
}

/** true quando um dos dois já errou demais na janela de 15 minutos. */
export async function isLocked(keys: { ip: string; email: string }): Promise<boolean> {
  const since = new Date(Date.now() - WINDOW_MS);
  const [byEmail, byIp] = await Promise.all([
    prisma.loginAttempt.count({ where: { key: keys.email, success: false, createdAt: { gte: since } } }),
    prisma.loginAttempt.count({ where: { key: keys.ip, success: false, createdAt: { gte: since } } })
  ]);
  return byEmail >= MAX_FAILS_PER_EMAIL || byIp >= MAX_FAILS_PER_IP;
}

export async function recordFailure(keys: { ip: string; email: string }) {
  await prisma.loginAttempt.createMany({
    data: [
      { key: keys.email, success: false },
      { key: keys.ip, success: false }
    ]
  });
}

/** Login certo: zera os erros desse e-mail e IP e apaga registros com mais de um dia. */
export async function recordSuccess(keys: { ip: string; email: string }) {
  await prisma.loginAttempt.deleteMany({
    where: {
      OR: [
        { key: { in: [keys.email, keys.ip] }, success: false },
        { createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } }
      ]
    }
  });
}

export function clientIp(headers: Headers): string {
  return (
    headers.get("x-real-ip") ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
