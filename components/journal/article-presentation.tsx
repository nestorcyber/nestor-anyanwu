import { Calendar, Clock, User, Tag } from 'lucide-react'
import { Markdown } from '@/lib/content/markdown'

export interface ArticlePresentationData {
  title: string
  excerpt?: string | null
  coverImage?: string | null
  category?: string | null
  tags?: string[]
  publishedDate?: string | null
  author?: string | null
  content: string
}

function estimateReadingTimeMinutes(content: string): number {
  if (!content) return 1
  const plainText = content
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_`>\[\]()!-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const words = plainText ? plainText.split(' ').length : 0
  return Math.max(1, Math.ceil(words / 200))
}

function formatPublishedDate(dateStr?: string | null): string {
  if (!dateStr) {
    return new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }
  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return dateStr
  return parsed.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function ArticlePresentation({
  article,
}: {
  article: ArticlePresentationData
}) {
  const readingTime = estimateReadingTimeMinutes(article.content)
  const formattedDate = formatPublishedDate(article.publishedDate)
  const tags = Array.isArray(article.tags) ? article.tags.filter(Boolean) : []

  return (
    <article className="w-full max-w-4xl mx-auto bg-white dark:bg-card border border-slate-200/80 dark:border-border rounded-2xl elevated-card-shadow overflow-hidden">
      {/* 1. Hero / Featured Image */}
      {article.coverImage ? (
        <div className="relative w-full aspect-[16/9] max-h-[480px] bg-slate-100 dark:bg-background border-b border-border/60 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.coverImage}
            alt={article.title || 'Article cover image'}
            className="w-full h-full object-cover object-center block"
          />
        </div>
      ) : null}

      {/* Card Body */}
      <div className="p-5 sm:p-8 md:p-10 lg:p-12 space-y-6 sm:space-y-8">
        {/* 2. Article Title & Excerpt */}
        <header className="space-y-4">
          {article.category && (
            <div>
              <span className="inline-block text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-2xl bg-[#0056D2]/10 text-[#0056D2] border border-[#0056D2]/25 dark:bg-[#0056D2]/20 dark:text-[#60A5FA] dark:border-[#0056D2]/40">
                {article.category}
              </span>
            </div>
          )}

          <h1 className="text-2xl sm:text-4xl md:text-[2.5rem] font-extrabold tracking-tight text-foreground leading-[1.16] font-heading break-words">
            {article.title || 'Untitled Article'}
          </h1>

          {article.excerpt && (
            <p className="text-base sm:text-lg text-muted-foreground font-light leading-relaxed">
              {article.excerpt}
            </p>
          )}

          {/* 3. Article Metadata */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 border-t border-border/60 text-xs text-muted-foreground font-mono">
            <span className="inline-flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#0056D2]" />
              <span>{article.author || 'Nestor Anyanwu'}</span>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#0056D2]" />
              <span>{formattedDate}</span>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#0056D2]" />
              <span>{readingTime} min read</span>
            </span>
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Tag className="w-3.5 h-3.5 text-muted-foreground/70 shrink-0" />
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] font-mono px-2 py-0.5 rounded-2xl bg-secondary text-muted-foreground border border-border/70"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* 4. Article Content */}
        <div className="pt-6 border-t border-border/60 min-w-0">
          {article.content ? (
            <Markdown content={article.content} />
          ) : (
            <p className="text-sm text-muted-foreground italic">
              No article content yet.
            </p>
          )}
        </div>
      </div>
    </article>
  )
}
