import { NextRequest, NextResponse } from 'next/server'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/supabase/types'
import { getEmailTransporter } from '@/lib/email'
import {
  checkDistributedRateLimit,
  escapeHtml,
  getClientIp,
  stripHeaderControlChars,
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

export async function POST(req: NextRequest) {
  try {
    let body: Record<string, unknown>
    try {
      body = await req.json()
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request payload.' }, { status: 400 })
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
    }

    if (typeof body.hp_field === 'string' && body.hp_field.trim() !== '') {
      return NextResponse.json({ success: true, message: "You're subscribed! Thank you for joining." })
    }

    const ip = getClientIp(req)
    const rate = await checkDistributedRateLimit(`subscribe:${ip}`, 5, 15 * 60 * 1000)
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait before trying again.' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
      )
    }

    const email = typeof body.email === 'string' ? stripHeaderControlChars(body.email).toLowerCase() : ''
    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    const supabase = getServiceClient()
    if (!supabase) {
      console.error('[Subscribe API] Supabase service credentials are not configured.')
      return NextResponse.json(
        { error: 'Newsletter signup is temporarily unavailable. Please reach out via the contact page.' },
        { status: 503 }
      )
    }

    // Persist subscriber in Supabase (upsert cleanly reactivates unsubscribed emails)
    const { data: existing } = await supabase
      .from('newsletter_subscribers')
      .select('id, status')
      .eq('email', email)
      .maybeSingle()

    if (existing?.status === 'subscribed') {
      return NextResponse.json({
        success: true,
        alreadySubscribed: true,
        message: "You're already subscribed. Thank you for staying connected!",
      })
    }

    const nowIso = new Date().toISOString()
    const { error: dbError } = existing
      ? await supabase
          .from('newsletter_subscribers')
          .update({ status: 'subscribed', consent_given: true, updated_at: nowIso })
          .eq('id', existing.id)
      : await supabase.from('newsletter_subscribers').insert({
          email,
          status: 'subscribed',
          source: 'footer',
          consent_given: true,
          created_at: nowIso,
          updated_at: nowIso,
        })

    if (dbError) {
      console.error('[Subscribe API] Database persistence failed:', dbError.message)
      return NextResponse.json(
        { error: 'Unable to save your subscription right now. Please try again shortly.' },
        { status: 500 }
      )
    }

    // Best-effort admin notification email (subscription is already persisted)
    const smtpUser = process.env.SMTP_USER
    const smtpPassword = process.env.SMTP_PASSWORD
    const smtpFrom = process.env.SMTP_FROM || 'contact@nestor.name.ng'
    const contactReceiver = process.env.CONTACT_RECEIVER || 'contact@nestor.name.ng'

    if (smtpUser && smtpPassword) {
      try {
        const transporter = getEmailTransporter()
        await transporter.sendMail({
          from: `"Nestor Anyanwu Newsletter" <${smtpFrom}>`,
          to: contactReceiver,
          replyTo: email,
          subject: `[Newsletter Signup] New subscriber: ${email}`,
          text: `New newsletter subscriber saved to Supabase: ${email}\nSubscribed at: ${nowIso}\n`,
          html: `<p>New newsletter subscriber saved: <strong>${escapeHtml(email)}</strong>.</p>`,
        })
      } catch (mailError) {
        console.error(
          '[Subscribe API] Notification email failed:',
          mailError instanceof Error ? mailError.message : String(mailError)
        )
      }
    }

    return NextResponse.json({
      success: true,
      message: "You're subscribed! Thank you for joining.",
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error)
    console.error('[Subscribe API] Subscription failed:', message)
    return NextResponse.json(
      { error: 'Unable to subscribe right now. Please try again shortly.' },
      { status: 500 }
    )
  }
}
