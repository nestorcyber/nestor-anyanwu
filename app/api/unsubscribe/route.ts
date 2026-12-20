import { NextRequest, NextResponse } from 'next/server'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/supabase/types'
import {
  escapeHtml,
  stripHeaderControlChars,
  verifyUnsubscribeToken,
} from '@/lib/security'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) return null
  return createSupabaseClient<Database>(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

async function processUnsubscribe(rawEmail: string, rawToken: string) {
  const email = stripHeaderControlChars(rawEmail).toLowerCase()
  const token = rawToken.trim()

  if (!email || email.length > 254 || !EMAIL_REGEX.test(email) || !token) {
    return { ok: false as const, status: 400, message: 'Invalid unsubscribe link.' }
  }

  if (!verifyUnsubscribeToken(email, token)) {
    return { ok: false as const, status: 403, message: 'Invalid or expired unsubscribe token.' }
  }

  const supabase = getServiceClient()
  if (!supabase) {
    return {
      ok: false as const,
      status: 503,
      message: 'Unsubscribe service is temporarily unavailable.',
    }
  }

  const { error } = await supabase
    .from('newsletter_subscribers')
    .update({ status: 'unsubscribed', updated_at: new Date().toISOString() })
    .eq('email', email)

  if (error) {
    console.error('[Unsubscribe API] Database update failed:', error.message)
    return {
      ok: false as const,
      status: 500,
      message: 'Unable to process your request right now. Please try again shortly.',
    }
  }

  return {
    ok: true as const,
    status: 200,
    email,
    message: 'You have been unsubscribed from future newsletter updates.',
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const result = await processUnsubscribe(
    searchParams.get('email') || '',
    searchParams.get('token') || ''
  )

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${result.ok ? 'Unsubscribed' : 'Unsubscribe Error'} | Nestor Anyanwu</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #F8FAFC; color: #0F172A; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; }
    .card { max-width: 480px; width: 100%; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 5px; padding: 32px; }
    h1 { margin: 0 0 12px; font-size: 20px; }
    p { margin: 0 0 20px; color: #334155; line-height: 1.6; }
    a { display: inline-block; background: #0056D2; color: #FFFFFF; text-decoration: none; font-weight: 600; font-size: 14px; padding: 10px 18px; border-radius: 5px; }
  </style>
</head>
<body>
  <main class="card">
    <h1>${result.ok ? 'You are unsubscribed' : 'Unable to unsubscribe'}</h1>
    <p>${escapeHtml(result.message)}</p>
    <a href="/">Return to homepage</a>
  </main>
</body>
</html>`

  return new NextResponse(html, {
    status: result.status,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request payload.' }, { status: 400 })
  }

  const email = typeof body?.email === 'string' ? body.email : ''
  const token = typeof body?.token === 'string' ? body.token : ''
  const result = await processUnsubscribe(email, token)

  if (!result.ok) {
    return NextResponse.json({ error: result.message }, { status: result.status })
  }

  return NextResponse.json({ success: true, message: result.message })
}
