import type { NextRequest } from 'next/server'

/** Strip CR/LF, null bytes, and backslashes to prevent SMTP and HTTP header injection. */
export function stripHeaderControlChars(value: string): string {
  return value.replace(/[\r\n\0\\]+/g, ' ').trim()
}

/** Escape HTML special characters for safe interpolation inside HTML templates or XML. */
export function escapeHtml(str: string): string {
  if (!str) return ''
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

/** Escape XML special characters cleanly. */
export function escapeXml(str: string): string {
  return escapeHtml(str)
}

/** Escape CDATA closing markers so untrusted text cannot terminate a CDATA section early. */
export function escapeCdata(str: string): string {
  return (str || '').replace(/]]>/g, ']]]]><![CDATA[>')
}

/** Serialize data safely for embedding inside <script type="application/ld+json">. */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

type RateLimitBucket = {
  count: number
  resetAt: number
}

const rateLimitStore = new Map<string, RateLimitBucket>()
const MAX_BUCKET_ENTRIES = 2000

/** Extract the client IP address, preferring platform-trusted Vercel headers. */
export function getClientIp(req: Request | NextRequest): string {
  const vercelIp = req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()
  if (vercelIp) return vercelIp
  const realIp = req.headers.get('x-real-ip')?.trim()
  if (realIp) return realIp
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) {
    const parts = forwarded.split(',').map((p) => p.trim()).filter(Boolean)
    if (parts.length > 0) return parts[parts.length - 1]
  }
  return 'anonymous'
}

/** Fixed-window in-memory rate limiter for public POST endpoints with hard cap eviction. */
export function checkRateLimit(
  key: string,
  limit = 5,
  windowMs = 15 * 60 * 1000
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now()

  if (rateLimitStore.size > MAX_BUCKET_ENTRIES) {
    for (const [entryKey, bucket] of rateLimitStore.entries()) {
      if (bucket.resetAt <= now) {
        rateLimitStore.delete(entryKey)
      }
    }
    // Hard cap: evict oldest entries even if unexpired to prevent memory exhaustion
    if (rateLimitStore.size > MAX_BUCKET_ENTRIES) {
      const overflow = rateLimitStore.size - MAX_BUCKET_ENTRIES
      let removed = 0
      for (const entryKey of rateLimitStore.keys()) {
        rateLimitStore.delete(entryKey)
        removed += 1
        if (removed >= overflow) break
      }
    }
  }

  const existing = rateLimitStore.get(key)
  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, retryAfterSeconds: 0 }
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    }
  }

  existing.count += 1
  return { allowed: true, retryAfterSeconds: 0 }
}
