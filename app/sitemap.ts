import type { MetadataRoute } from "next"
import { getJournalArticles, getPortfolioProjects, getCommunityEntries } from "@/lib/content"
import { getCanonicalUrl } from "@/lib/seo"

export const revalidate = 300

function safeDate(value?: string | null): Date {
  if (!value) return new Date()
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: getCanonicalUrl("/"), lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: getCanonicalUrl("/about"), lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: getCanonicalUrl("/portfolio"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: getCanonicalUrl("/projects"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: getCanonicalUrl("/experience"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: getCanonicalUrl("/certifications"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: getCanonicalUrl("/memberships"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: getCanonicalUrl("/community"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: getCanonicalUrl("/community/roadmap"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: getCanonicalUrl("/community/gallery"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: getCanonicalUrl("/journal"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: getCanonicalUrl("/gallery"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: getCanonicalUrl("/contact"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: getCanonicalUrl("/privacy"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: getCanonicalUrl("/terms"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: getCanonicalUrl("/cookies"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ]

  const [articlesResult, projectsResult, communitiesResult] = await Promise.allSettled([
    getJournalArticles(),
    getPortfolioProjects(),
    getCommunityEntries(),
  ])

  const articles = articlesResult.status === "fulfilled" ? articlesResult.value : []
  const projects = projectsResult.status === "fulfilled" ? projectsResult.value : []
  const communities = communitiesResult.status === "fulfilled" ? communitiesResult.value : []

  const journalRoutes: MetadataRoute.Sitemap = articles
    .filter((article) => article.slug?.trim())
    .map((article) => ({
      url: getCanonicalUrl(`/journal/${encodeURIComponent(article.slug.trim())}`),
      lastModified: safeDate(article.lastUpdated || article.publishedDate),
      changeFrequency: "monthly",
      priority: 0.7,
    }))

  const portfolioRoutes: MetadataRoute.Sitemap = projects
    .filter((project) => project.slug?.trim())
    .map((project) => ({
      url: getCanonicalUrl(`/portfolio/${encodeURIComponent(project.slug.trim())}`),
      lastModified: safeDate(project.completionDate),
      changeFrequency: "monthly",
      priority: 0.8,
    }))

  const communityRoutes: MetadataRoute.Sitemap = communities
    .filter((entry) => entry.slug?.trim())
    .map((entry) => ({
      url: getCanonicalUrl(`/community/${encodeURIComponent(entry.slug.trim())}`),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    }))

  const seen = new Set<string>()
  return [...staticRoutes, ...journalRoutes, ...portfolioRoutes, ...communityRoutes].filter((item) => {
    if (seen.has(item.url)) return false
    seen.add(item.url)
    return true
  })
}
