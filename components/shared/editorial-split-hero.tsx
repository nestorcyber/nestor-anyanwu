import EditorialShareBar from '@/components/shared/editorial-share-bar'
import { ImageReveal, ScrollReveal } from '@/components/motion'
import { getOptimizedImageUrl } from '@/lib/cloudinary'

export interface EditorialSplitHeroProps {
  title: string
  coverImage?: string | null
  coverAlt?: string
  author?: string | null
  category?: string | null
  subtitle?: string | null
  dateLabel?: string | null
  readingTimeLabel?: string | null
  shareUrl?: string
}

export default function EditorialSplitHero({
  title,
  coverImage,
  coverAlt,
  author,
  category,
  subtitle,
  dateLabel,
  readingTimeLabel,
  shareUrl,
}: EditorialSplitHeroProps) {
  const hasImage = Boolean(coverImage)

  return (
    <section className="relative w-full border-b border-border overflow-hidden bg-background">
      {/* Split Background Layer: Soft Tinted Panel (#F0F4F9 / #0B1324) covering right side from top to bottom */}
      <div
        className={`pointer-events-none absolute inset-y-0 right-0 bg-[#F0F4F9] dark:bg-[#0B1324] ${
          hasImage ? 'w-full lg:w-[54%]' : 'w-full'
        }`}
        aria-hidden="true"
      />

      {/* Subtle Brand Accent Glow on Right Panel */}
      <div
        className={`pointer-events-none absolute inset-y-0 right-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(0,86,210,0.08)_0%,_transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top_right,_rgba(0,86,210,0.18)_0%,_transparent_65%)] ${
          hasImage ? 'w-full lg:w-[54%]' : 'w-full'
        }`}
        aria-hidden="true"
      />

      {/* Foreground Content Container: Padded clear of the fixed navbar so the image is never covered */}
      <div className="relative z-10 max-w-[90rem] mx-auto px-4 md:px-8 pt-24 sm:pt-28 pb-12 sm:pb-16 lg:min-h-[100dvh] lg:pt-24 lg:pb-10 flex items-center">
        <div
          className={`w-full grid grid-cols-1 ${
            hasImage ? 'lg:grid-cols-12 gap-8 lg:gap-12 items-center' : ''
          }`}
        >
          {/* Left Side: Large Framed Cover Image (Clear of navbar, overlapping split edge) */}
          {hasImage && (
            <ImageReveal className="lg:col-span-7 w-full" delay={0.05}>
              <div className="relative w-full aspect-[16/10] sm:aspect-[4/3] lg:aspect-auto lg:h-[74vh] lg:min-h-[520px] lg:max-h-[680px] rounded-2xl overflow-hidden border border-border/70 bg-slate-200 dark:bg-slate-900 shadow-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={coverImage}
                  src={getOptimizedImageUrl(coverImage!, { width: 1200, quality: 'auto' })}
                  alt={coverAlt || title}
                  width={1200}
                  height={800}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-cover object-center block"
                />
              </div>
            </ImageReveal>
          )}

          {/* Right Side: Editorial Headline, Bold Byline & Share Bar */}
          <ScrollReveal
            variant="fade-up"
            delay={0.12}
            className={`${
              hasImage ? 'lg:col-span-5 lg:pl-4' : 'max-w-3xl'
            } flex flex-col justify-center text-foreground`}
          >
            <div className="max-w-xl space-y-5">
              {/* Editorial Headline */}
              <h1 className="article-editorial-title text-3xl sm:text-4xl lg:text-[2.75rem] xl:text-[3.15rem] font-extrabold tracking-[-0.03em] leading-[1.12] text-foreground break-words">
                {title || 'Untitled Article'}
              </h1>

              {/* Optional Subtitle (e.g., Community Role) */}
              {subtitle && (
                <p className="text-base sm:text-lg text-[#0056D2] dark:text-[#60A5FA] font-semibold leading-snug">
                  {subtitle}
                </p>
              )}

              {/* Byline + Date & Automatic Reading Time */}
              {(author || category || dateLabel || readingTimeLabel) && (
                <div className="space-y-1.5 pt-1">
                  {(author || category) && (
                    <p className="text-sm sm:text-[15px] text-muted-foreground font-normal leading-relaxed">
                      {author && (
                        <>
                          <span>by </span>
                          <strong className="font-bold text-foreground">{author}</strong>
                        </>
                      )}
                      {author && category && <span> in </span>}
                      {category && (
                        <strong className="font-bold text-foreground">{category}</strong>
                      )}
                    </p>
                  )}

                  {(dateLabel || readingTimeLabel) && (
                    <div className="flex flex-wrap items-center gap-2 text-[13px] sm:text-sm text-muted-foreground font-medium">
                      {dateLabel && <span>{dateLabel}</span>}
                      {dateLabel && readingTimeLabel && (
                        <span className="text-border select-none" aria-hidden="true">
                          |
                        </span>
                      )}
                      {readingTimeLabel && (
                        <span className="text-foreground/85 font-semibold">
                          {readingTimeLabel}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Interactive Share Buttons Row */}
              <EditorialShareBar title={title} url={shareUrl} variant="surface" />
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}
