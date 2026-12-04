import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getJournalArticleBySlug, getJournalArticles } from '@/lib/content'
import ArticlePresentation from '@/components/journal/article-presentation'
import Footer from '@/components/footer'
import { ArrowUpRight } from 'lucide-react'
import type { Metadata } from 'next'
import JsonLd from '@/components/seo/json-ld'
import {
  SITE_IDENTITY,
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  getCanonicalUrl,
} from '@/lib/seo'

interface Props {
  params: Promise<{ slug: string }>
}

export const revalidate = 3600
export const dynamicParams = true

export async function generateStaticParams() {
  const articles = await getJournalArticles()
  return articles.map((article) => ({
    slug: article.slug,
  }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const article = await getJournalArticleBySlug(slug)
  if (!article) return { title: 'Article Not Found', robots: { index: false, follow: true } }

  const displayTitle = article.seoTitle || article.title
  const rawDesc = article.seoDescription || article.excerpt || article.title
  const displayDescription = rawDesc.toLowerCase().includes('nestor cyber')
    ? rawDesc
    : rawDesc.toLowerCase().includes('nestor')
      ? rawDesc
      : `${rawDesc} — By Nestor Anyanwu (Nestor Cyber).`

  return buildPageMetadata({
    title: displayTitle,
    description: displayDescription,
    path: `/journal/${article.slug}`,
    image: article.coverImage,
    imageAlt: `${displayTitle} — Nestor Anyanwu (Nestor Cyber)`,
    type: 'article',
    publishedTime: article.publishedDate,
    authors: [article.author || SITE_IDENTITY.name],
    keywords: [...(article.tags || []), article.category || 'Journal'],
  })
}

export default async function JournalDetailPage({ params }: Props) {
  const { slug } = await params
  const article = await getJournalArticleBySlug(slug)
  const allArticles = await getJournalArticles()

  if (!article) {
    notFound()
  }

  // Calculate related articles matching category or tags
  const relatedArticles = allArticles
    .filter((a) => a.slug !== slug && (a.category === article.category || a.tags.some((t) => article.tags.includes(t))))
    .slice(0, 3)

  const articlePath = `/journal/${article.slug}`
  const articleUrl = getCanonicalUrl(articlePath)

  const articleJsonLd = buildArticleJsonLd({
    title: article.title,
    description: article.seoDescription || article.excerpt || article.title,
    path: articlePath,
    image: article.coverImage,
    datePublished: article.publishedDate,
    authorName: article.author || SITE_IDENTITY.name,
    section: article.category || 'Journal',
    keywords: article.tags,
  })

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: SITE_IDENTITY.name, path: '/' },
    { name: 'Journal', path: '/journal' },
    { name: article.title, path: articlePath },
  ])

  return (
    <>
      <JsonLd id="schema-org-article" data={articleJsonLd} />
      <JsonLd id="schema-org-breadcrumb" data={breadcrumbJsonLd} />
      <main className="min-h-screen bg-background text-foreground pt-0 pb-16 md:pb-24">
        {/* Split Hero + Editorial Article Content */}
        <div className="mb-12 md:mb-20">
          <ArticlePresentation article={article} shareUrl={articleUrl} />
        </div>

        <div className="max-w-7xl mx-auto px-4 md:px-8">
          {/* Related Articles (Full-Width Responsive Grid with Balanced Padding) */}
          {relatedArticles.length > 0 && (
            <div className="w-full pt-10 border-t border-border space-y-6 mb-12 md:mb-20">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-extrabold text-foreground font-heading">
                  Related Articles
                </h3>
                <Link
                  href="/journal"
                  className="text-xs font-mono font-bold text-[#0056D2] hover:underline uppercase tracking-wider flex items-center gap-1"
                >
                  <span>All Articles</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                {relatedArticles.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/journal/${rel.slug}`}
                    className="group relative w-full h-[190px] sm:h-[210px] rounded-2xl overflow-hidden border border-border bg-card shadow-md hover:border-[#0056D2] flex flex-col justify-end p-5 transition-all cursor-pointer"
                  >
                    {rel.coverImage ? (
                      <Image
                        src={rel.coverImage}
                        alt={rel.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500 brightness-90"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#0F172A] via-[#0056D2]/60 to-[#020617] flex items-center justify-center" />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-[#020617]/95 via-[#020617]/60 to-transparent z-0" />

                    <div className="relative z-10 flex items-end justify-between gap-3">
                      <div className="space-y-1 flex-1 min-w-0">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#CBD5E1] block">
                          {rel.publishedDate}
                        </span>
                        <h4 className="text-sm sm:text-base font-extrabold text-[#F1F5F9] leading-snug group-hover:text-[#0056D2] transition-colors line-clamp-2 font-heading">
                          {rel.title}
                        </h4>
                      </div>

                      <div className="w-8 h-8 rounded-2xl bg-[#0F172A]/80 backdrop-blur-md border border-[#1E293B] flex items-center justify-center text-[#F1F5F9] group-hover:bg-[#0056D2] transition-all shrink-0">
                        <ArrowUpRight className="w-4 h-4" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
