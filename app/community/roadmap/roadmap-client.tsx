"use client"

import React, { useState, useMemo } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Calendar, Search, Users2, X } from "lucide-react"
import type { CommunityEntry } from "@/lib/content"
import { stripHtmlToText } from "@/lib/utils"
import Footer from "@/components/footer"
import CommunityCTA from "@/components/community/community-cta"

interface RoadmapClientProps {
  entries: CommunityEntry[]
}

const PILLAR_CATEGORIES = [
  "All",
  "Community & DevRel",
  "Technical & Systems",
  "Design & Brand Staging",
  "Media & Documentation",
  "Logistics & Hospitality",
  "Event Setup & Staging",
] as const

type PillarCategory = typeof PILLAR_CATEGORIES[number]

function getInitiativeCategory(entry: CommunityEntry): PillarCategory {
  const text = `${entry.organization} ${entry.role} ${entry.tags?.join(" ") || ""} ${entry.description}`.toLowerCase()
  if (
    text.includes("media") ||
    text.includes("photo") ||
    text.includes("camera") ||
    text.includes("press") ||
    text.includes("video") ||
    text.includes("documentation")
  ) {
    return "Media & Documentation"
  }
  if (
    text.includes("design") ||
    text.includes("brand") ||
    text.includes("visual") ||
    text.includes("graphic") ||
    text.includes("collateral")
  ) {
    return "Design & Brand Staging"
  }
  if (
    text.includes("ict") ||
    text.includes("tech") ||
    text.includes("code") ||
    text.includes("developer") ||
    text.includes("web") ||
    text.includes("software") ||
    text.includes("systems") ||
    text.includes("infrastructure")
  ) {
    return "Technical & Systems"
  }
  if (
    text.includes("logistics") ||
    text.includes("front desk") ||
    text.includes("hospitality") ||
    text.includes("check-in") ||
    text.includes("protocol") ||
    text.includes("welfare")
  ) {
    return "Logistics & Hospitality"
  }
  if (
    text.includes("setup") ||
    text.includes("staging") ||
    text.includes("stage") ||
    text.includes("hall") ||
    text.includes("venue")
  ) {
    return "Event Setup & Staging"
  }
  return "Community & DevRel"
}

export default function RoadmapClient({ entries }: RoadmapClientProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("All")

  // Filter items based on search and contribution category
  const filteredEntries = useMemo(() => {
    return entries.filter((item) => {
      const category = getInitiativeCategory(item)

      if (selectedCategory !== "All" && category !== selectedCategory) {
        return false
      }

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase()
        const matchText = `${item.organization} ${item.role} ${item.description} ${item.achievements?.join(" ") || ""} ${item.tags?.join(" ") || ""}`.toLowerCase()
        if (!matchText.includes(query)) {
          return false
        }
      }

      return true
    })
  }, [entries, selectedCategory, searchQuery])

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col w-full font-sans">
      {/* Top Hero Section (Aligned with Subpage Standard) */}
      <div className="w-full bg-card/40 border-b border-border/70 pt-18 sm:pt-20 md:pt-22 pb-8 md:pb-10">
        <div className="site-container space-y-3">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-foreground tracking-tight font-heading leading-[1.18]">
            Community &amp; <span className="text-[#0056D2]">Volunteering</span>{" "}
            <span className="inline-flex items-center gap-2 sm:gap-3 whitespace-nowrap">
              Roadmap
              <span className="inline-flex items-center justify-center text-[#0056D2] w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 shrink-0 drop-shadow-[0_4px_12px_rgba(0,86,210,0.3)] align-middle">
                <svg
                  viewBox="0 0 24 24"
                  className="w-full h-full fill-current"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.79-4-4-4-.495 0-.965.084-1.4.238C14.55 2.475 13.18 1.6 11.6 1.6s-2.95.875-3.6 2.148c-.435-.154-.905-.238-1.4-.238-2.21 0-4 1.79-4 4 0 .495.084.965.238 1.4C1.575 9.55.7 10.92.7 12.5s.875 2.95 2.148 3.6c-.154.435-.238.905-.238 1.4 0 2.21 1.79 4 4 4 .495 0 .965-.084 1.4-.238.65 1.273 2.02 2.148 3.6 2.148s2.95-.875 3.6-2.148c.435.154.905.238 1.4.238 2.21 0 4-1.79 4-4 0-.495-.084-.965-.238-1.4 1.273-.65 2.148-2.02 2.148-3.6zm-12.28 4.22l-4.24-4.24 1.41-1.41 2.83 2.83 6.36-6.36 1.41 1.41-7.77 7.77z" />
                </svg>
              </span>
            </span>
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-muted-foreground font-normal leading-relaxed max-w-3xl">
            Explore a chronological roadmap documenting technology volunteering, student engineering chapters, developer conferences, and tech advocacy initiatives.
          </p>
        </div>
      </div>

      {/* Main Content Section */}
      <main className="flex-1 w-full relative py-10 md:py-14">
        <div className="site-container space-y-8">
          {/* Search & Category Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-6">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 no-scrollbar">
              {PILLAR_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 text-xs font-semibold rounded-2xl border transition-all cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat
                      ? "bg-[#0056D2] text-white border-[#0056D2] shadow-xs font-bold"
                      : "bg-secondary/70 text-muted-foreground border-border/80 hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72 shrink-0">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search initiatives..."
                className="w-full pl-10 pr-9 py-2 text-xs sm:text-sm bg-secondary/70 border border-border/80 rounded-2xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#0056D2]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Side Road + Connected Plain Split Cards (Matching Career Roadmap Layout) */}
          {filteredEntries.length > 0 ? (
            <div className="relative max-w-6xl mx-auto">
              {/* Continuous Vertical Side Road */}
              <div
                aria-hidden="true"
                className="absolute left-4 sm:left-6 md:left-8 top-3 bottom-3 w-5 sm:w-6 md:w-7 -translate-x-1/2 pointer-events-none rounded-2xl bg-[#0F172A] border-x-2 border-[#0056D2]/60 shadow-[0_0_24px_rgba(0,86,210,0.2)] overflow-hidden"
              >
                {/* Dashed Center Highway Lane Line */}
                <div
                  className="w-[2px] h-full mx-auto opacity-90"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(to bottom, #0056D2 0px, #0056D2 12px, transparent 12px, transparent 24px)",
                  }}
                />
                {/* Top & Bottom Soft Road Edge Fades */}
                <div className="absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-background/70 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-background/80 to-transparent" />
              </div>

              {/* Scrollable Vertical List of Plain Split Experience Cards */}
              <div className="space-y-6 sm:space-y-7 md:space-y-8 py-2">
                {filteredEntries.map((item, idx) => {
                  const stepLabel = String(idx + 1).padStart(2, "0")
                  const descriptionText = stripHtmlToText(item.description)
                  const hasImage = Boolean(
                    item.coverImage && !item.coverImage.includes("placeholder")
                  )
                  const coverSrc = hasImage
                    ? item.coverImage
                    : item.gallery && item.gallery[0]
                      ? item.gallery[0]
                      : null

                  const imageContent = coverSrc ? (
                    <Image
                      src={coverSrc}
                      alt={item.organization}
                      fill
                      sizes="(max-width: 768px) 100vw, 300px"
                      className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground/50">
                      <Users2 className="w-8 h-8" />
                    </div>
                  )

                  return (
                    <div
                      key={item.id || item.slug || idx}
                      className="relative pl-11 sm:pl-16 md:pl-20"
                    >
                      {/* Horizontal Connector Bridge Linking Side Road to Card */}
                      <div
                        aria-hidden="true"
                        className="absolute left-4 sm:left-6 md:left-8 top-10 md:top-1/2 -translate-y-1/2 w-7 sm:w-10 md:w-12 h-[2.5px] pointer-events-none flex items-center justify-end bg-[#0056D2]"
                      >
                        <span className="w-2 h-2 rounded-2xl translate-x-1/2 bg-[#0056D2] shadow-[0_0_10px_rgba(0,86,210,0.75)]" />
                      </div>

                      {/* Road Checkpoint Milestone Node */}
                      <div
                        aria-hidden="true"
                        className="absolute left-4 sm:left-6 md:left-8 top-10 md:top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-2xl bg-[#020617] border-2 border-[#0056D2] shadow-[0_0_18px_rgba(0,86,210,0.4)] flex items-center justify-center z-10 select-none"
                      >
                        <span className="text-[11px] sm:text-xs font-mono font-bold text-[#F1F5F9] tracking-tight">
                          {stepLabel}
                        </span>
                      </div>

                      {/* Compact Plain Split Card: Photo Left, Details Right */}
                      <article className="group relative bg-card border border-border hover:border-[#0056D2]/60 rounded-2xl overflow-hidden flex flex-col md:flex-row md:min-h-[195px] transition-all duration-300 shadow-sm hover:shadow-md">
                        {/* Left Panel: Compact Experience Photo */}
                        <div className="relative w-full md:w-[30%] lg:w-[28%] shrink-0 h-44 sm:h-48 md:h-auto bg-secondary/45 dark:bg-secondary/25 border-b md:border-b-0 md:border-r border-border overflow-hidden">
                          {item.slug ? (
                            <Link
                              href={`/community/${item.slug}`}
                              prefetch={false}
                              className="block relative w-full h-full"
                              aria-label={`View ${item.organization}`}
                            >
                              {imageContent}
                            </Link>
                          ) : (
                            imageContent
                          )}
                        </div>

                        {/* Right Panel: Organization, Date, Role, Description & View More */}
                        <div className="flex-1 flex flex-col justify-between p-4 sm:p-5 md:p-6 bg-card space-y-3">
                          <div className="space-y-2">
                            {/* Top Header: Student Club / Organization & Date */}
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 pb-2 border-b border-border/60">
                              <div className="space-y-0.5 min-w-0">
                                <h3 className="text-lg sm:text-xl font-bold text-foreground font-heading tracking-tight leading-snug group-hover:text-[#0056D2] transition-colors">
                                  {item.slug ? (
                                    <Link href={`/community/${item.slug}`} prefetch={false}>
                                      {item.organization}
                                    </Link>
                                  ) : (
                                    item.organization
                                  )}
                                </h3>
                                {item.role && (
                                  <p className="text-xs sm:text-[13px] font-medium text-muted-foreground">
                                    {item.role}
                                  </p>
                                )}
                              </div>

                              {item.duration && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-mono font-medium text-muted-foreground px-2 py-0.5 rounded-2xl bg-secondary/70 border border-border/80 whitespace-nowrap self-start shrink-0">
                                  <Calendar className="w-3 h-3 text-[#0056D2]" />
                                  <span>{item.duration}</span>
                                </span>
                              )}
                            </div>

                            {/* Concise Description */}
                            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-normal line-clamp-2">
                              {descriptionText}
                            </p>
                          </div>

                          {/* Footer: Tags & View More Button */}
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-1">
                            {item.tags && item.tags.length > 0 ? (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {item.tags.slice(0, 3).map((tag, tIdx) => (
                                  <span
                                    key={tIdx}
                                    className="text-[11px] font-medium px-2 py-0.5 rounded-2xl border border-border bg-secondary/60 text-foreground/80"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <div />
                            )}

                            {item.slug && (
                              <Link
                                href={`/community/${item.slug}`}
                                prefetch={false}
                                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-[#0056D2] hover:bg-[#0044a8] text-white text-xs font-bold transition-colors shadow-xs shrink-0 self-start sm:self-auto"
                              >
                                <span>View More</span>
                                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                              </Link>
                            )}
                          </div>
                        </div>
                      </article>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="text-center py-16 bg-card rounded-2xl border border-border/80 space-y-3">
              <p className="text-base font-bold text-foreground">No matching community initiatives found.</p>
              <p className="text-xs text-muted-foreground">
                Try clearing your search query or selecting a different category filter.
              </p>
              <button
                onClick={() => {
                  setSelectedCategory("All")
                  setSearchQuery("")
                }}
                className="mt-2 text-xs font-bold text-[#0056D2] underline cursor-pointer"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Bottom CTA */}
      <CommunityCTA
        title="Ready to Partner on a Community Initiative?"
        description="Whether you are organizing a regional tech summit, looking for a technical workshop facilitator, or launching a grassroots student bootcamp, let's connect."
        buttonText="Propose A Collaboration"
        buttonHref="/contact"
      />

      {/* Global Footer */}
      <Footer />
    </div>
  )
}
