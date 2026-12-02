export const DEFAULT_WORDS_PER_MINUTE = 200

export interface ReadingTimeResult {
  wordCount: number
  minutes: number
  label: string
}

/**
 * Extracts readable words from structured HTML or Markdown article content,
 * excluding HTML tags, image URLs, formatting syntax, and empty blocks.
 */
export function countArticleWords(content: string): number {
  if (!content || !content.trim()) return 0

  let text = content

  // Remove script/style blocks if any exist
  text = text.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')

  // Remove Markdown image syntax ![alt](url) -> keep alt text only if present, drop URL
  text = text.replace(/!\[([^\]]*)\]\([^)]+\)/g, ' $1 ')

  // Replace Markdown links [label](url) -> keep label text only, drop URL
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, ' $1 ')

  // Strip all HTML tags (removes <img> src/alt attributes, formatting tags, etc., keeping inner text & figcaption once)
  text = text.replace(/<[^>]+>/g, ' ')

  // Decode common HTML entities
  text = text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")

  // Strip standalone URLs
  text = text.replace(/https?:\/\/\S+/gi, ' ')

  // Strip residual Markdown formatting tokens
  text = text.replace(/[#*_`~>|\\]/g, ' ')

  const words = text
    .trim()
    .split(/\s+/)
    .filter((token) => /[a-zA-Z0-9\u00C0-\u024F]/.test(token))

  return words.length
}

/**
 * Automatically calculates estimated reading time from article content.
 * Default reading speed is 200 words per minute, rounded up with a 1-minute minimum for non-empty articles.
 */
export function calculateReadingTime(
  content: string,
  wordsPerMinute: number = DEFAULT_WORDS_PER_MINUTE
): ReadingTimeResult {
  const safeWpm = wordsPerMinute > 0 ? wordsPerMinute : DEFAULT_WORDS_PER_MINUTE
  const wordCount = countArticleWords(content)
  const minutes = wordCount === 0 ? 0 : Math.max(1, Math.ceil(wordCount / safeWpm))
  const label = minutes === 0 ? '0 min read' : `${minutes} min read`

  return {
    wordCount,
    minutes,
    label,
  }
}
