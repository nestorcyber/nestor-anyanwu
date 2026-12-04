import { notFound } from 'next/navigation'
import { getCommunityEntryBySlug, getCommunityEntries } from '@/lib/content'
import { calculateReadingTime } from '@/lib/content/reading-time'
import { Markdown } from '@/lib/content/markdown'
import EditorialSplitHero from '@/components/shared/editorial-split-hero'
import Footer from '@/components/footer'
import SectionContainer from '@/components/shared/section-container'
import { Users, Award, CheckCircle2 } from 'lucide-react'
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
  const entries = await getCommunityEntries()
  return entries.map((entry) => ({
    slug: entry.slug,
  }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const entry = await getCommunityEntryBySlug(slug)
  if (!entry) return { title: 'Community Story Not Found', robots: { index: false, follow: true } }

  const description = entry.achievements?.[0]
    ? `${entry.role} (${entry.duration}) — ${entry.achievements[0]} | Nestor Anyanwu (Nestor Cyber).`
    : `${entry.role} at ${entry.organization} (${entry.duration}) — Community leadership and volunteering impact by Nestor Anyanwu (Nestor Cyber).`

  return buildPageMetadata({
    title: `${entry.organization} — ${entry.role}`,
    description,
    path: `/community/${entry.slug}`,
    image: entry.coverImage,
    imageAlt: `${entry.organization} — ${entry.role} | Nestor Anyanwu`,
    type: 'article',
    authors: [SITE_IDENTITY.name],
    keywords: [...(entry.tags || []), entry.organization, 'Community Leadership'],
  })
}

export default async function CommunityDetailPage({ params }: Props) {
  const { slug } = await params
  const entry = await getCommunityEntryBySlug(slug)

  if (!entry) {
    notFound()
  }

  const communityPath = `/community/${entry.slug}`
  const communityUrl = getCanonicalUrl(communityPath)
  const reading = calculateReadingTime(entry.description || '')
  const readingTimeLabel = reading.minutes > 0 ? reading.label : null

  return (
    <>
      <JsonLd
        id="schema-org-community-article"
        data={buildArticleJsonLd({
          title: `${entry.organization} — ${entry.role}`,
          description:
            entry.achievements?.[0] ||
            `${entry.role} at ${entry.organization} (${entry.duration}).`,
          path: communityPath,
          image: entry.coverImage,
          authorName: SITE_IDENTITY.name,
          section: 'Community Leadership',
          keywords: entry.tags,
        })}
      />
      <JsonLd
        id="schema-org-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: SITE_IDENTITY.name, path: '/' },
          { name: 'Community', path: '/community' },
          { name: entry.organization, path: communityPath },
        ])}
      />
      <main className="min-h-screen bg-background text-foreground pt-0 pb-20">
      {/* Full-Height Split Editorial Hero: Cover Image Left, Editorial Text & Share Bar Right */}
      <EditorialSplitHero
        title={entry.organization}
        subtitle={entry.role}
        coverImage={entry.coverImage}
        coverAlt={entry.organization}
        author="Nestor Anyanwu"
        category="Community Leadership"
        dateLabel={entry.duration}
        readingTimeLabel={readingTimeLabel}
        shareUrl={communityUrl}
      />

      <SectionContainer className="pt-10 sm:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Description */}
          <div className="lg:col-span-8 space-y-6">
            <h2 className="text-xl font-bold uppercase tracking-wide text-foreground border-b border-border/40 pb-3">
              Overview & Leadership Story
            </h2>
            <div className="text-muted-foreground text-base">
              <Markdown content={entry.description} />
            </div>

            {/* Achievements */}
            {entry.achievements.length > 0 && (
              <div className="pt-6 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-foreground flex items-center gap-2">
                  <Award className="w-4 h-4 text-accent" />
                  Key Achievements & Impact
                </h3>
                <div className="space-y-2.5">
                  {entry.achievements.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 border border-border/40 bg-card/30">
                      <CheckCircle2 className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-foreground font-medium">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Stats Sidebar */}
          {entry.impactStats.length > 0 && (
            <aside className="lg:col-span-4 space-y-6 p-6 border border-border bg-card/40">
              <h3 className="text-xs font-bold uppercase tracking-widest text-foreground border-b border-border/40 pb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-accent" />
                Impact Metrics
              </h3>
              <div className="space-y-4">
                {entry.impactStats.map((stat, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="text-3xl font-black text-accent">{stat.value}</div>
                    <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          )}
        </div>
      </SectionContainer>
      </main>
      <Footer />
    </>
  )
}
