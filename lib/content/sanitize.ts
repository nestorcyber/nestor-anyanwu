import sanitizeHtml from 'sanitize-html'

const ALLOWED_TAGS = [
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
]

/**
 * Parser-based, server-safe HTML sanitizer powered by sanitize-html (htmlparser2).
 * Enforces strict tag/attribute/URI allowlists and safe link attributes without jsdom.
 */
export function sanitizeArticleHtml(html: string): string {
  if (!html) return ''

  return sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel', 'class'],
      img: ['src', 'alt', 'title', 'width', 'height', 'class', 'loading', 'decoding'],
      figure: ['class', 'data-type', 'data-align', 'data-width', 'style'],
      figcaption: ['class'],
      div: ['class', 'style'],
      span: ['class', 'style'],
      p: ['class', 'style'],
      h1: ['class', 'style'],
      h2: ['class', 'style'],
      h3: ['class', 'style'],
      h4: ['class', 'style'],
      h5: ['class', 'style'],
      h6: ['class', 'style'],
      blockquote: ['class', 'style'],
      table: ['class'],
      th: ['class', 'colspan', 'rowspan'],
      td: ['class', 'colspan', 'rowspan'],
      code: ['class'],
      pre: ['class'],
      ul: ['class'],
      ol: ['class'],
      li: ['class'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowProtocolRelative: false,
    allowedStyles: {
      '*': {
        'text-align': [/^(left|right|center|justify)$/i],
        width: [/^\d{1,3}(?:\.\d+)?%$/],
        'max-width': [/^\d{1,3}(?:\.\d+)?%$/],
      },
    },
    transformTags: {
      a: (tagName, attribs) => {
        const nextAttribs: Record<string, string> = { ...attribs }
        if (nextAttribs.target === '_blank') {
          nextAttribs.rel = 'noopener noreferrer'
        }
        return { tagName, attribs: nextAttribs }
      },
    },
  })
}
