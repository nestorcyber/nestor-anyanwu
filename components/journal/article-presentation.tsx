import { Markdown } from '@/lib/content/markdown'
import EditorialSplitHero from '@/components/shared/editorial-split-hero'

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

export default function ArticlePresentation({
  article,
  shareUrl,
}: {
  article: ArticlePresentationData
  shareUrl?: string
}) {
  return (
    <div className="w-full">
      {/* Full-Height Split Editorial Hero: Cover Image Left, Editorial Text & Share Bar Right */}
      <EditorialSplitHero
        title={article.title || 'Untitled Article'}
        coverImage={article.coverImage}
        coverAlt={article.title || 'Article cover image'}
        author={article.author || 'Nestor Anyanwu'}
        category={article.category || 'Journal'}
        shareUrl={shareUrl}
      />

      {/* Standard Left-Aligned Blog Article Body (No boxed card, no excerpt repeat) */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-10 sm:pt-14 pb-6">
        <article className="max-w-3xl text-left">
          <div className="min-w-0">
            {article.content ? (
              <Markdown content={article.content} />
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No article content yet.
              </p>
            )}
          </div>
        </article>
      </div>
    </div>
  )
}
