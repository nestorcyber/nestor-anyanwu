import crypto from 'crypto'
import type { NextRequest } from 'next/server'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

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

/**
 * Distributed serverless-safe rate limiter backed by Supabase RPC
 * `public.check_api_rate_limit`, with automatic fallback to in-memory limiting
 * if service credentials or the RPC are not yet configured.
 */
export async function checkDistributedRateLimit(
  key: string,
  limit = 5,
  windowMs = 15 * 60 * 1000
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (url && serviceKey) {
    try {
      const supabase = createSupabaseClient(url, serviceKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
      const windowSeconds = Math.max(1, Math.round(windowMs / 1000))
      const { data, error } = await supabase.rpc('check_api_rate_limit', {
        p_key: key,
        p_limit: limit,
        p_window_seconds: windowSeconds,
      })

      if (!error && Array.isArray(data) && data.length > 0) {
        const row = data[0] as { allowed?: boolean; retry_after_seconds?: number }
        if (typeof row.allowed === 'boolean') {
          return {
            allowed: row.allowed,
            retryAfterSeconds: Math.max(0, Number(row.retry_after_seconds ?? 0)),
          }
        }
      }
    } catch {
      // Fall back to in-memory rate limiting when DB is temporarily unavailable
    }
  }

  return checkRateLimit(key, limit, windowMs)
}

function getUnsubscribeSecret(): string | null {
  const secret = process.env.UNSUBSCRIBE_SECRET?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  return secret || null
}

/** Generate a deterministic HMAC-SHA256 unsubscribe token for an email address. */
export function createUnsubscribeToken(email: string, secretOverride?: string): string | null {
  const secret = secretOverride ?? getUnsubscribeSecret()
  if (!secret) return null
  const normalized = email.trim().toLowerCase()
  return crypto
    .createHmac('sha256', secret)
    .update(`unsubscribe:${normalized}`)
    .digest('hex')
}

/** Timing-safe verification of a newsletter unsubscribe token. */
export function verifyUnsubscribeToken(
  email: string,
  token: string,
  secretOverride?: string
): boolean {
  if (!email || !token) return false
  const expected = createUnsubscribeToken(email, secretOverride)
  if (!expected) return false
  const expectedBuf = Buffer.from(expected, 'utf8')
  const providedBuf = Buffer.from(token.trim(), 'utf8')
  if (expectedBuf.length !== providedBuf.length) return false
  return crypto.timingSafeEqual(expectedBuf, providedBuf)
}
