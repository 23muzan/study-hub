/**
 * Rate limiter simple en memoria para Edge Runtime.
 * Nota: En Cloudflare Pages cada instancia de Edge function tiene su propio mapa,
 * por lo que el límite es por instancia, no global. Para un límite global estricto
 * se recomienda usar Workers KV o Durable Objects.
 */
const requestCounts = new Map<string, { count: number; resetTime: number }>();

export const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minuto
export const RATE_LIMIT_MAX_REQUESTS = 20; // máximo 20 peticiones por minuto por IP
const MAX_TRACKED_KEYS = 5000;

/** Elimina registros caducados para evitar que el Map crezca sin límite. */
function cleanupExpired(now: number) {
  if (requestCounts.size < MAX_TRACKED_KEYS) return;
  for (const [key, record] of requestCounts) {
    if (now > record.resetTime) requestCounts.delete(key);
  }
  if (requestCounts.size >= MAX_TRACKED_KEYS) {
    const overflow = requestCounts.size - MAX_TRACKED_KEYS + 1;
    let removed = 0;
    for (const key of requestCounts.keys()) {
      requestCounts.delete(key);
      if (++removed >= overflow) break;
    }
  }
}

export function rateLimit(
  ip: string,
  now: number = Date.now()
): { allowed: boolean; remaining: number } {
  cleanupExpired(now);
  const record = requestCounts.get(ip);

  if (!record || now > record.resetTime) {
    requestCounts.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - 1 };
  }

  if (record.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false, remaining: 0 };
  }

  record.count++;
  return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - record.count };
}

export function getClientIP(req: Request): string {
  // Cloudflare inyecta CF-Connecting-IP y el cliente no puede falsificarla.
  const cfIP = req.headers.get("cf-connecting-ip");
  if (cfIP?.trim()) return cfIP.trim();

  const realIP = req.headers.get("x-real-ip");
  if (realIP?.trim()) return realIP.trim();

  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  return "unknown";
}
