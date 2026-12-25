import "server-only";

/**
 * Counts hits per key in this server's memory. Each Vercel instance keeps its own count, so this
 * stops a person or a simple script from flooding the team or running up the AI bill, not a
 * determined attack. The hard ceiling on spend is the monthly limit set in the Claude Console.
 */
const hits = new Map<string, { count: number; resetAt: number }>();

export function allow(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, h] of hits) if (h.resetAt <= now) hits.delete(k);
  const hit = hits.get(key);
  if (!hit || hit.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  hit.count += 1;
  return hit.count <= limit;
}
