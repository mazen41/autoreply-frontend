/**
 * Server-only rate limiter for the website robot routes.
 *
 * Fixed-window counters kept in memory per server instance. This stops a single
 * visitor (or a script) from burning API credits. Limits reset on restart and are
 * not shared between multiple server instances. For multi-instance production,
 * replace the store with Redis/Upstash behind the same `checkRateLimit` API.
 */

type Bucket = { count: number; resetAt: number }

type Policy = {
  name: string
  perMinute: number
  perDay: number
}

const MINUTE = 60_000
const DAY = 24 * 60 * 60_000

const store = new Map<string, Bucket>()
let lastSweep = 0

function sweep(now: number) {
  if (now - lastSweep < 5 * MINUTE) return
  lastSweep = now
  for (const [key, bucket] of store) {
    if (bucket.resetAt <= now) store.delete(key)
  }
}

function hit(key: string, limit: number, windowMs: number, now: number): { ok: boolean; retryAfter: number } {
  const bucket = store.get(key)
  if (!bucket || bucket.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs })
    return { ok: true, retryAfter: 0 }
  }
  if (bucket.count >= limit) {
    return { ok: false, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) }
  }
  bucket.count += 1
  return { ok: true, retryAfter: 0 }
}

export const POLICIES = {
  chat: { name: 'chat', perMinute: 8, perDay: 60 },
  voice: { name: 'voice', perMinute: 4, perDay: 30 },
} satisfies Record<string, Policy>

// Site-wide daily ceilings so a distributed attack still has a hard cap.
const GLOBAL_DAILY = {
  chat: Number(process.env.ROBOT_GLOBAL_CHAT_PER_DAY) || 3000,
  voice: Number(process.env.ROBOT_GLOBAL_VOICE_PER_DAY) || 1000,
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0].trim().slice(0, 64)
  return (req.headers.get('x-real-ip') || 'unknown').slice(0, 64)
}

export type RateResult = { ok: true } | { ok: false; retryAfter: number; reason: 'minute' | 'day' | 'global' }

export function checkRateLimit(policy: Policy, req: Request): RateResult {
  const now = Date.now()
  sweep(now)
  const ip = clientIp(req)

  const minute = hit(`${policy.name}:min:${ip}`, policy.perMinute, MINUTE, now)
  if (!minute.ok) return { ok: false, retryAfter: minute.retryAfter, reason: 'minute' }

  const day = hit(`${policy.name}:day:${ip}`, policy.perDay, DAY, now)
  if (!day.ok) return { ok: false, retryAfter: day.retryAfter, reason: 'day' }

  const global = hit(`${policy.name}:global:day`, GLOBAL_DAILY[policy.name as 'chat' | 'voice'], DAY, now)
  if (!global.ok) return { ok: false, retryAfter: global.retryAfter, reason: 'global' }

  return { ok: true }
}
