import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'del',
  'blockquote',
  'code',
  'pre',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'a',
  'img',
  'hr',
  'span',
  'div',
  'figure',
  'figcaption',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
])

const ALLOWED_ATTRS = new Set([
  'href',
  'src',
  'alt',
  'title',
  'class',
  'style',
  'target',
  'rel',
  'width',
  'height',
])

const SAFE_URI_RE = /^(?:(?:https?|mailto):|\/|#)/i

/**
 * Pure, zero-dependency server-safe HTML sanitizer (avoids jsdom/isomorphic-dompurify
 * serverless runtime crashes while enforcing the exact tag/attribute allowlist).
 */
function sanitizeArticleHtml(html: string): string {
  if (!html) return ''

  // Remove dangerous block elements and their inner contents completely
  let cleaned = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<\s*(script|style|iframe|object|embed|noscript|svg|math)\b[^>]*>[\s\S]*?<\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|style|iframe|object|embed|noscript|svg|math|link|meta|base)\b[^>]*\/?>/gi, '')

  // Filter remaining HTML tags against the allowlist
  cleaned = cleaned.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (fullMatch, rawTag: string, rawAttrs: string) => {
    const tag = rawTag.toLowerCase()
    if (!ALLOWED_TAGS.has(tag)) {
      return ''
    }

    const isClosing = fullMatch.startsWith('</')
    if (isClosing) {
      return `</${tag}>`
    }

    const selfClosing = rawAttrs.trimEnd().endsWith('/') || tag === 'br' || tag === 'hr' || tag === 'img'
    const safeAttrs: string[] = []

    const attrRe = /([a-zA-Z0-9:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g
    let match: RegExpExecArray | null
    while ((match = attrRe.exec(rawAttrs)) !== null) {
      const attrName = match[1].toLowerCase()
      if (!ALLOWED_ATTRS.has(attrName) || attrName.startsWith('on')) {
        continue
      }

      const attrVal = match[2] ?? match[3] ?? match[4] ?? ''
      if (attrName === 'href' || attrName === 'src') {
        const trimmedVal = attrVal.trim()
        if (trimmedVal && !SAFE_URI_RE.test(trimmedVal)) {
          continue
        }
      }

      if (attrName === 'style' && /expression\s*\(|javascript:|url\s*\(/i.test(attrVal)) {
        continue
      }

      const escapedVal = attrVal.replace(/"/g, '&quot;')
      safeAttrs.push(`${attrName}="${escapedVal}"`)
    }

    const attrString = safeAttrs.length > 0 ? ` ${safeAttrs.join(' ')}` : ''
    return selfClosing && tag !== 'div' && tag !== 'span'
      ? `<${tag}${attrString} />`
      : `<${tag}${attrString}>`
  })

  return cleaned
}

function formatMarkdownSpacing(rawContent: string): string {
  if (!rawContent) return ''
  return rawContent.replace(/\n{3,}/g, (match) => {
    const extraLines = match.length - 2
    return '\n\n' + '&nbsp;\n\n'.repeat(extraLines)
  })
}

export function Markdown({ content }: { content: string }) {
  if (!content) return null

  const trimmed = content.trim()
  const isHtml =
    /^<(?:p|h[1-6]|div|figure|blockquote|ul|ol|pre|hr|img|table)\b/i.test(trimmed) ||
    (trimmed.startsWith('<') && trimmed.endsWith('>'))

  if (isHtml) {
    const cleanHtml = sanitizeArticleHtml(content)

    return (
      <div
        className="article-content text-foreground/95 font-normal text-[17px] md:text-[18px] leading-[1.82] space-y-6"
        dangerouslySetInnerHTML={{ __html: cleanHtml }}
      />
    )
  }

  const formattedContent = formatMarkdownSpacing(content)

  return (
    <div className="article-content prose prose-slate dark:prose-invert max-w-none prose-headings:font-heading prose-headings:font-extrabold prose-headings:mt-10 prose-headings:mb-4 prose-p:my-6 prose-p:leading-relaxed md:prose-p:leading-loose prose-a:text-[#0056D2]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => {
            const isBlank =
              !children ||
              children === '&nbsp;' ||
              (Array.isArray(children) && children.length === 1 && children[0] === '&nbsp;')

            if (isBlank) {
              return <div className="h-6 sm:h-8 w-full my-4" aria-hidden="true" />
            }

            return <p className="my-6 leading-relaxed md:leading-loose">{children}</p>
          },
        }}
      >
        {formattedContent}
      </ReactMarkdown>
    </div>
  )
}
