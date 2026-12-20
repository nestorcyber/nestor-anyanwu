"use client"

import { useState, useEffect, useCallback, useMemo, useRef } from "react"
import Footer from "@/components/footer"
import PortfolioCTA from "@/components/portfolio/portfolio-cta"
import Lightbox from "@/components/shared/lightbox"
import type { GalleryItem } from "@/lib/content"
import { getOptimizedImageUrl } from "@/lib/cloudinary"
import Link from "next/link"
import {
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Play,
  MapPin,
  Calendar,
  ExternalLink,
  ArrowLeft,
  Image as ImageIcon,
} from "lucide-react"

export default function GalleryPageClient({
  initialImages = [],
  title = "Gallery",
  description = "Moments, people, projects, and experiences from speaking engagements, conferences, community building, and tech advocacy milestones.",
  backLink,
  backLabel,
}: {
  initialImages: GalleryItem[]
  title?: string
  description?: string
  backLink?: string
  backLabel?: string
}) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false)

  const lightboxRef = useRef<HTMLDivElement>(null)

  // Touch swipe handling for mobile lightbox
  const touchStartX = useRef<number | null>(null)
  const touchEndX = useRef<number | null>(null)

  // Sort images
  const processedImages = useMemo(() => {
    const list = [...initialImages]
    list.sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder
      if (a.eventDate && b.eventDate) {
        return new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime()
      }
      return (
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
      )
    })
    return list
  }, [initialImages])

  // Lightbox Controls
  const openLightbox = (item: GalleryItem) => {
    const index = processedImages.findIndex((i) => i.id === item.id)
    if (index !== -1) {
      setLightboxIndex(index)
      document.body.style.overflow = "hidden"
    }
  }

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null)
    document.body.style.overflow = ""
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {})
    }
  }, [])

  const navigatePrev = useCallback(() => {
    if (lightboxIndex === null || processedImages.length === 0) return
    setLightboxIndex((prev) =>
      prev !== null && prev > 0 ? prev - 1 : processedImages.length - 1
    )
  }, [lightboxIndex, processedImages.length])

  const navigateNext = useCallback(() => {
    if (lightboxIndex === null || processedImages.length === 0) return
    setLightboxIndex((prev) =>
      prev !== null && prev < processedImages.length - 1 ? prev + 1 : 0
    )
  }, [lightboxIndex, processedImages.length])

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && lightboxRef.current) {
      lightboxRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {})
    } else if (document.fullscreenElement) {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {})
    }
  }

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return
      if (e.key === "Escape") closeLightbox()
      if (e.key === "ArrowLeft") navigatePrev()
      if (e.key === "ArrowRight") navigateNext()
      if (e.key === "f" || e.key === "F") toggleFullscreen()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [lightboxIndex, closeLightbox, navigatePrev, navigateNext])

  // Touch swipe events for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
    touchEndX.current = null
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX
  }

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return
    const diffX = touchStartX.current - touchEndX.current
    const minSwipeDistance = 50
    if (diffX > minSwipeDistance) {
      navigateNext() // Swiped left -> next
    } else if (diffX < -minSwipeDistance) {
      navigatePrev() // Swiped right -> prev
    }
    touchStartX.current = null
    touchEndX.current = null
  }

  const currentItem = lightboxIndex !== null ? processedImages[lightboxIndex] : null

  return (
    <>
      <main className="min-h-screen min-h-[100dvh] bg-background text-foreground pt-0 pb-24 font-sans">
        {/* Centered Header Bar */}
        <section className="w-full pt-24 sm:pt-28 md:pt-32 pb-8 sm:pb-12 mb-8 sm:mb-10 bg-gradient-to-b from-[#0056D2]/[0.05] via-background to-background dark:from-[#0056D2]/10 dark:via-background dark:to-background border-b border-border/40">
          <div className="site-container">
            {backLink && (
              <div className="mb-4">
                <Link
                  href={backLink}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors group"
                >
                  <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
                  <span>{backLabel || "Back"}</span>
                </Link>
              </div>
            )}
            <div className="text-center flex flex-col items-center justify-center space-y-3 max-w-3xl mx-auto">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-foreground font-heading">
                {title}
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground font-light max-w-2xl leading-relaxed text-center">
                {description}
              </p>
              <div className="w-12 h-1 bg-[#0056D2] rounded-2xl mt-2" />
            </div>
          </div>
        </section>

        {/* Clean 3-Column Editorial Grid Gallery Container */}
        <div className="site-container w-full">
          {processedImages.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-border/70 rounded-2xl bg-card/40 max-w-md mx-auto p-8 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-muted/40 flex items-center justify-center mx-auto text-muted-foreground">
                <ImageIcon className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-foreground">No photos found</h3>
              <p className="text-xs text-muted-foreground font-light">
                No moments in the visual archive yet.
              </p>
            </div>
          ) : (
            /* Responsive 3-Column Uniform Grid with Tight Hairline Gaps */
            <div className="grid grid-cols-2 md:grid-cols-3 gap-1 sm:gap-1.5">
              {processedImages.map((item) => {
                const hasVideo = Boolean(item.videoDuration || item.videoUrl)

                return (
                  <div
                    key={item.id}
                    onClick={() => openLightbox(item)}
                    tabIndex={0}
                    role="button"
                    aria-label={`View photo: ${item.title || "Gallery moment"}`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        openLightbox(item)
                      }
                    }}
                    className="group relative aspect-[5/4] w-full overflow-hidden rounded-2xl bg-secondary dark:bg-card cursor-pointer select-none flex items-center justify-center"
                  >
                    {/* Edge-to-edge full-bleed photo */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getOptimizedImageUrl(item.imageUrl, { width: 700, quality: "auto" })}
                      alt={item.altText || item.title || "Gallery moment"}
                      width={700}
                      height={560}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        const img = e.currentTarget
                        if (!img.src.endsWith("/placeholder.svg")) {
                          img.src = "/placeholder.svg"
                        }
                      }}
                      className="w-full h-full object-cover block group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                    />

                    {/* Top-Left Video Duration Indicator */}
                    {hasVideo && (
                      <div className="absolute top-2.5 left-2.5 z-20 px-2 py-0.5 rounded-2xl bg-black/75 backdrop-blur-md border border-white/20 text-[9px] sm:text-[10px] font-mono text-white font-semibold flex items-center gap-1 shadow-sm pointer-events-none">
                        <Play className="w-2.5 h-2.5 fill-white" />
                        <span>{item.videoDuration || "Video"}</span>
                      </div>
                    )}

                    {/* Hover Quick Expand Button */}
                    <div className="absolute top-2.5 right-2.5 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                      <div className="w-7 h-7 rounded-2xl bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-md">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    {/* Hover Scrim Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 sm:p-4 text-white pointer-events-none">
                      <div className="transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300 space-y-1">
                        {item.category && (
                          <span className="text-[8px] sm:text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-2xl bg-[#0056D2] text-white inline-block">
                            {item.category}
                          </span>
                        )}
                        {item.title && (
                          <h4 className="font-semibold text-xs sm:text-sm text-white line-clamp-1 leading-snug">
                            {item.title}
                          </h4>
                        )}
                        {item.location && (
                          <p className="text-[9px] sm:text-[10px] text-white/80 font-light flex items-center gap-1 line-clamp-1">
                            <MapPin className="w-2.5 h-2.5 shrink-0" />
                            {item.location}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </main>

      {/* Lightbox / High-Res Fullscreen Modal */}
      <Lightbox
        open={lightboxIndex !== null && Boolean(currentItem)}
        onClose={closeLightbox}
        onPrev={navigatePrev}
        onNext={navigateNext}
        ariaLabel="Image Lightbox"
        className="flex-col justify-between p-3 sm:p-6 select-none animate-in fade-in duration-200"
      >
        {currentItem && lightboxIndex !== null && (
          <div
            ref={lightboxRef}
            className="w-full h-full flex flex-col justify-between"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
          {/* Top Controls Bar */}
          <div className="flex items-center justify-between text-white z-50 w-full max-w-7xl mx-auto pb-2">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-white/80 tracking-widest uppercase">
                {lightboxIndex + 1} / {processedImages.length}
              </span>
              {currentItem.category && (
                <span className="hidden sm:inline-block text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-2xl bg-[#0056D2] text-white">
                  {currentItem.category}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={toggleFullscreen}
                className="hidden sm:flex w-9 h-9 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/10 items-center justify-center text-white transition-all cursor-pointer"
                aria-label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                title="Fullscreen (F)"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <button
                onClick={closeLightbox}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-white transition-all cursor-pointer hover:rotate-90 duration-200"
                aria-label="Close viewer"
                title="Close viewer (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Viewer Display (Original Ratio Preserved, Zero Cropping) */}
          <div className="relative w-full flex-1 flex items-center justify-center my-auto overflow-hidden">
            {/* Previous Button */}
            <button
              onClick={navigatePrev}
              className="absolute left-2 sm:left-4 z-50 w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-[#020617]/80 hover:bg-[#0056D2] border border-[#1E293B] flex items-center justify-center text-white transition-all cursor-pointer hover:scale-105 active:scale-95 shadow-lg"
              aria-label="Previous image"
              title="Previous (Left Arrow)"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Media Display Container */}
            <div className="relative max-h-[70vh] sm:max-h-[76vh] max-w-[92vw] sm:max-w-5xl w-full h-full flex items-center justify-center">
              {currentItem.videoUrl ? (
                <video
                  src={currentItem.videoUrl}
                  controls
                  autoPlay
                  className="max-h-[70vh] sm:max-h-[76vh] max-w-full rounded-2xl object-contain shadow-2xl"
                />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={currentItem.imageUrl}
                  alt={currentItem.altText || currentItem.title || "Gallery view"}
                  className="max-h-[70vh] sm:max-h-[76vh] max-w-full object-contain rounded-2xl shadow-2xl transition-all duration-200"
                />
              )}
            </div>

            {/* Next Button */}
            <button
              onClick={navigateNext}
              className="absolute right-2 sm:right-4 z-50 w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-[#020617]/80 hover:bg-[#0056D2] border border-[#1E293B] flex items-center justify-center text-white transition-all cursor-pointer hover:scale-105 active:scale-95 shadow-lg"
              aria-label="Next image"
              title="Next (Right Arrow)"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Lightbox Caption & Details Bar */}
          <div className="max-w-4xl mx-auto w-full p-3 sm:p-4 rounded-2xl bg-[#0F172A]/95 backdrop-blur-md border border-[#1E293B] text-[#F1F5F9] z-50 mt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-1">
                {currentItem.title && (
                  <h3 className="font-bold text-sm sm:text-base leading-snug text-[#F1F5F9]">
                    {currentItem.title}
                  </h3>
                )}
                {currentItem.caption && (
                  <p className="text-xs sm:text-sm text-[#CBD5E1] font-light leading-relaxed max-w-2xl">
                    {currentItem.caption}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-[11px] text-[#CBD5E1] font-mono shrink-0 pt-1 sm:pt-0">
                {currentItem.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-accent" />
                    {currentItem.location}
                  </span>
                )}
                {currentItem.eventDate && (
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-accent" />
                    {currentItem.eventDate}
                  </span>
                )}
                {currentItem.externalLink && (
                  <a
                    href={currentItem.externalLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-accent hover:underline"
                  >
                    <span>Link</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
          </div>
        )}
      </Lightbox>

      {/* Gallery Tailored CTA */}
      <PortfolioCTA
        title="Invite Nestor to Speak or Cover Your Next Tech Event"
        description="Looking for an engaging speaker, workshop facilitator, or technical organizer for your upcoming conference, hackathon, or university summit?"
        buttonText="Get In Touch"
        buttonHref="/contact"
      />

      <Footer />
    </>
  )
}
