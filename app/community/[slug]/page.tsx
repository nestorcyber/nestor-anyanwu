import { notFound } from 'next/navigation'
import { getCommunityEntryBySlug, getCommunityEntries } from '@/lib/content'
import { calculateReadingTime } from '@/lib/content/reading-time'
import { getSocialShareImageUrl } from '@/lib/cloudinary'
import { Markdown } from '@/lib/content/markdown'
import EditorialSplitHero from '@/components/shared/editorial-split-hero'
import Footer from '@/components/footer'
import SectionContainer from '@/components/shared/section-container'
import { Users, Award, CheckCircle2 } from 'lucide-react'
import type { Metadata } from 'next'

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
  if (!entry) return { title: 'Community Entry Not Found' }

  const canonicalPath = `/community/${entry.slug}`
  const absoluteUrl = `https://nestor.name.ng${canonicalPath}`
  const description = `${entry.role} | ${entry.duration}`
  const ogImage = getSocialShareImageUrl(entry.coverImage)

  return {
    title: `${entry.organization} | Nestor Cyber Community`,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: entry.organization,
      description,
      url: absoluteUrl,
      siteName: 'Nestor Anyanwu',
      type: 'article',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: entry.organization,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: entry.organization,
      description,
      images: [ogImage],
    },
  }
}

export default async function CommunityDetailPage({ params }: Props) {
  const { slug } = await params
  const entry = await getCommunityEntryBySlug(slug)

  if (!entry) {
    notFound()
  }

  const communityUrl = `https://nestor.name.ng/community/${entry.slug}`
  const reading = calculateReadingTime(entry.description || '')
  const readingTimeLabel = reading.minutes > 0 ? reading.label : null

  return (
    <>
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
