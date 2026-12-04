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
  ]

  const [articles, projects, communities] = await Promise.all([
    getJournalArticles(),
    getPortfolioProjects(),
    getCommunityEntries(),
  ])

  const journalRoutes: MetadataRoute.Sitemap = articles.map((article) => ({
    url: getCanonicalUrl(`/journal/${article.slug}`),
    lastModified: safeDate(article.publishedDate),
    changeFrequency: "monthly",
    priority: 0.7,
  }))

  const portfolioRoutes: MetadataRoute.Sitemap = projects.map((project) => ({
    url: getCanonicalUrl(`/portfolio/${project.slug}`),
    lastModified: safeDate(project.completionDate),
    changeFrequency: "monthly",
    priority: 0.8,
  }))

  const communityRoutes: MetadataRoute.Sitemap = communities.map((entry) => ({
    url: getCanonicalUrl(`/community/${entry.slug}`),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }))

  return [...staticRoutes, ...journalRoutes, ...portfolioRoutes, ...communityRoutes]
}
