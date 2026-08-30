type Entry = { count: number; resetAt: number };
const buckets = new Map<string, Entry>();
export type RateLimitPolicy = { limit: number; windowMs: number };
export const RATE_LIMITS = {
  login: { limit: 10, windowMs: 15 * 60_000 },
  register: { limit: 5, windowMs: 60 * 60_000 },
  passwordReset: { limit: 5, windowMs: 60 * 60_000 },
  emailVerification: { limit: 5, windowMs: 60 * 60_000 },
  hostApplication: { limit: 5, windowMs: 60 * 60_000 },
  stayRequest: { limit: 20, windowMs: 60 * 60_000 },
  conversation: { limit: 20, windowMs: 60_000 },
  message: { limit: 60, windowMs: 60_000 },
  upload: { limit: 10, windowMs: 60_000 },
  review: { limit: 10, windowMs: 60 * 60_000 },
  report: { limit: 10, windowMs: 60 * 60_000 },
  admin: { limit: 30, windowMs: 60_000 },
  search: { limit: 60, windowMs: 60_000 },
  ai: { limit: 10, windowMs: 60 * 60_000 },
} satisfies Record<string, RateLimitPolicy>;
let lastSweep = 0;
function sweep(now: number) {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [key, value] of buckets)
    if (value.resetAt <= now) buckets.delete(key);
}
export function checkRateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  sweep(now);
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfter: 0 };
  }
  current.count += 1;
  return {
    allowed: current.count <= limit,
    retryAfter: Math.ceil((current.resetAt - now) / 1000),
  };
}
export function rateLimitKey(
  request: Request,
  scope: string,
  identity = "anonymous",
) {
  const forwarded = request.headers
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "unknown";
  return `${scope}:${ip}:${identity.toLowerCase()}`;
}
export function resetRateLimitsForTests() {
  buckets.clear();
  lastSweep = 0;
}
export const rateLimitStorage = process.env.RATE_LIMIT_STORE ?? "memory";
