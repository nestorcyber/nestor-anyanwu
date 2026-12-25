import { describe, it, expect } from 'vitest'
import { sanitizeArticleHtml } from '../lib/content/sanitize'
import { extractPublicId, getOptimizedImageUrl } from '../lib/cloudinary'
import {
  checkRateLimit,
  createUnsubscribeToken,
  escapeCdata,
  escapeHtml,
  escapeXml,
  getClientIp,
  safeJsonLd,
  stripHeaderControlChars,
  verifyUnsubscribeToken,
} from '../lib/security'
import {
  SITE_IDENTITY,
  buildPageMetadata,
  buildPersonJsonLd,
  buildWebSiteJsonLd,
  getCanonicalUrl,
} from '../lib/seo'
import { slugify } from '../lib/utils/slug'
import { stripHtmlToText } from '../lib/utils'

describe('sanitizeArticleHtml', () => {
  it('strips script tags and inline event handlers', () => {
    const dirty = '<p onclick="alert(1)">Hello<script>alert(2)</script></p>'
    const clean = sanitizeArticleHtml(dirty)
    expect(clean).not.toContain('<script')
    expect(clean).not.toContain('onclick')
    expect(clean).toContain('<p>Hello</p>')
  })

  it('blocks javascript: URIs including entity-encoded variants', () => {
    const dirty = '<a href="&#106;avascript:alert(1)">click</a>'
    const clean = sanitizeArticleHtml(dirty)
    expect(clean.toLowerCase()).not.toContain('javascript:')
  })

  it('strips nested form tags and dangerous elements', () => {
    const dirty = '<form><form><iframe src="https://evil.test"></iframe></form></form><p>Safe</p>'
    const clean = sanitizeArticleHtml(dirty)
    expect(clean).not.toContain('<form')
    expect(clean).not.toContain('<iframe')
    expect(clean).toContain('<p>Safe</p>')
  })

  it('forces rel="noopener noreferrer" on target="_blank" links', () => {
    const dirty = '<a href="https://example.com" target="_blank">External</a>'
    const clean = sanitizeArticleHtml(dirty)
    expect(clean).toContain('rel="noopener noreferrer"')
  })

  it('drops dangerous CSS style declarations while allowing safe alignment', () => {
    const dirty = '<p style="text-align: center; background-image: url(javascript:alert(1))">Hi</p>'
    const clean = sanitizeArticleHtml(dirty)
    expect(clean).toContain('text-align:center')
    expect(clean).not.toContain('background-image')
    expect(clean).not.toContain('javascript')
  })

  it('preserves rich-text figure data attributes while sanitizing', () => {
    const dirty =
      '<figure data-type="figure-image" data-align="center" data-width="80" class="article-figure" style="width: 80%; max-width: 100%;"><img src="https://res.cloudinary.com/demo/image/upload/v1/nestor/a.jpg" alt="Demo" onerror="alert(1)" /></figure>'
    const clean = sanitizeArticleHtml(dirty)
    expect(clean).toContain('data-type="figure-image"')
    expect(clean).toContain('data-align="center"')
    expect(clean).toContain('data-width="80"')
    expect(clean).not.toContain('onerror')
  })
})

describe('Cloudinary helpers', () => {
  it('extracts public ID from standard versioned URL', () => {
    const url = 'https://res.cloudinary.com/demo/image/upload/v1234567890/nestor/journal/cover.jpg'
    expect(extractPublicId(url)).toBe('nestor/journal/cover')
  })

  it('extracts public ID when transformation segments are present', () => {
    const url = 'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_1200,c_limit/v1234567890/nestor/journal/cover.webp?v=1'
    expect(extractPublicId(url)).toBe('nestor/journal/cover')
  })

  it('returns SVG URLs with query strings untouched', () => {
    const url = 'https://res.cloudinary.com/demo/image/upload/v1/nestor/logo.svg?v=2'
    expect(getOptimizedImageUrl(url, { width: 400 })).toBe(url)
  })
})

describe('Security helpers', () => {
  it('escapes HTML and XML entities', () => {
    expect(escapeHtml('<img src=x onerror="1">')).toBe('&lt;img src=x onerror=&quot;1&quot;&gt;')
    expect(escapeXml("a & 'b'")).toBe('a &amp; &#039;b&#039;')
  })

  it('escapes closing script markers in JSON-LD', () => {
    const out = safeJsonLd({ title: '</script><script>alert(1)</script>' })
    expect(out).not.toContain('</script>')
    expect(out).toContain('\\u003c/script\\u003e')
  })

  it('enforces rate limit threshold', () => {
    const key = `test-limit-${Date.now()}`
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true)
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true)
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(false)
  })

  it('strips SMTP/HTTP header control characters and escapes CDATA terminators', () => {
    expect(stripHeaderControlChars('Hello\r\nBcc: evil@example.com\0')).toBe(
      'Hello Bcc: evil@example.com'
    )
    expect(escapeCdata('foo]]>bar')).toBe('foo]]]]><![CDATA[>bar')
  })

  it('extracts client IP preferring Vercel trusted header', () => {
    const req = new Request('https://www.nestor.name.ng/api/contact', {
      headers: {
        'x-vercel-forwarded-for': '203.0.113.10, 10.0.0.1',
        'x-real-ip': '198.51.100.5',
      },
    })
    expect(getClientIp(req)).toBe('203.0.113.10')
  })

  it('signs and verifies newsletter unsubscribe tokens safely', () => {
    const secret = 'test-hmac-secret'
    const token = createUnsubscribeToken('Reader@Example.com', secret)
    expect(token).toBeTruthy()
    expect(verifyUnsubscribeToken('reader@example.com', token!, secret)).toBe(true)
    expect(verifyUnsubscribeToken('other@example.com', token!, secret)).toBe(false)
    expect(verifyUnsubscribeToken('reader@example.com', `${token!.slice(0, -1)}0`, secret)).toBe(
      false
    )
  })
})

describe('SEO & slug helpers', () => {
  it('normalizes canonical URLs cleanly', () => {
    expect(getCanonicalUrl('/')).toBe('https://www.nestor.name.ng/')
    expect(getCanonicalUrl('/about/')).toBe('https://www.nestor.name.ng/about')
    expect(getCanonicalUrl('journal/test-post')).toBe('https://www.nestor.name.ng/journal/test-post')
  })

  it('emits authoritative WebSite JSON-LD with exact site name identity', () => {
    const schema = buildWebSiteJsonLd()
    expect(schema['@type']).toBe('WebSite')
    expect(schema.name).toBe('Nestor Anyanwu')
    expect(schema.alternateName).toBe('Nestor Cyber')
    expect(schema.url).toBe('https://www.nestor.name.ng/')
  })

  it('omits personal address/location from Person JSON-LD', () => {
    const person = buildPersonJsonLd()
    expect(person['@type']).toBe('Person')
    expect('address' in person).toBe(false)
  })

  it('builds consistent homepage metadata with Open Graph and Twitter site identity', () => {
    const meta = buildPageMetadata({
      title: SITE_IDENTITY.defaultTitle,
      absoluteTitle: true,
      description: SITE_IDENTITY.defaultDescription,
      path: '/',
    })
    expect(meta.alternates?.canonical).toBe('https://www.nestor.name.ng/')
    expect(meta.openGraph?.siteName).toBe('Nestor Anyanwu')
    expect(meta.openGraph?.url).toBe('https://www.nestor.name.ng/')
    expect(meta.twitter?.site).toBe('@nestorcyber')
    expect(meta.twitter?.creator).toBe('@nestorcyber')
  })

  it('slugifies titles consistently', () => {
    expect(slugify('Hello, World! 2026')).toBe('hello-world-2026')
    expect(slugify('  Multiple---Spaces  ')).toBe('multiple-spaces')
  })

  it('strips rich-text HTML tags and decodes common entities for plain-text cards', () => {
    expect(
      stripHtmlToText('<p>Directing ICT&nbsp;initiatives.</p><p><strong></strong>Empowering &amp; mentoring students.</p>')
    ).toBe('Directing ICT initiatives. Empowering & mentoring students.')
    expect(stripHtmlToText('<p></p><p><span style="font-size: 1rem;">Hello&nbsp;&quot;world&quot;</span></p>')).toBe(
      'Hello "world"'
    )
    expect(stripHtmlToText(null)).toBe('')
  })
})
