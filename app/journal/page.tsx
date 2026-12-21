import { Metadata } from "next"
import Footer from "@/components/footer"
import PortfolioCTA from "@/components/portfolio/portfolio-cta"
import { getJournalArticles } from "@/lib/content"
import JournalClient, { JournalArticleItem } from "@/components/journal/journal-client"
import JsonLd from "@/components/seo/json-ld"
import { SITE_IDENTITY, buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo"

export const revalidate = 3600

export const metadata: Metadata = buildPageMetadata({
  title: "Journal, Articles & Technical Essays",
  description:
    "Read articles, technical notes, and essays by Nestor Anyanwu (Nestor Cyber) on tech advocacy, artificial intelligence, software engineering, product development, and design.",
  path: "/journal",
  keywords: [
    "Tech Advocate",
    "AI Generalist",
    "Software Engineering",
    "IT Consulting",
    "Developer Relations",
    "Community Building",
    "Technology Volunteering",
    "Artificial Intelligence",
    "Product Development",
    "Design",
    "Technical Blog",
  ],
})

export default async function JournalPage() {
  const articlesData = await getJournalArticles()

  // Format articles for client component
  const articles: JournalArticleItem[] = articlesData.map((a) => ({
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    coverImage: a.coverImage || "",
    category: a.category || "Technology",
    tags: a.tags || [],
    featured: a.featured || false,
    pinned: a.pinned || false,
    publishedDate: a.publishedDate || "2026-01-15",
    author: a.author || "Nestor Anyanwu",
  }))

  return (
    <>
      <JsonLd
        id="schema-org-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: SITE_IDENTITY.name, path: "/" },
          { name: "Journal", path: "/journal" },
        ])}
      />
      <main className="min-h-screen bg-background bg-grid-pattern">
        <JournalClient articles={articles} />
      </main>
      <PortfolioCTA
        title="Have a Technical Topic or Case Study to Discuss?"
        description="Interested in collaborating on technical writing, technology policy essays, or engineering thought leadership? Let's connect."
        buttonText="Reach Out"
        buttonHref="/contact"
      />
      <Footer />
    </>
  )
}
